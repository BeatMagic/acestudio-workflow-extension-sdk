import { access, constants, open, rename, stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import { SIGNATURE_BLOCK_PATH, type TrustedRoot } from "@timedomain/workflowext-verifier";
import { hashFile } from "./bundle/hash";
import {
  bundleFilename,
  deriveBundleName,
  deriveDeveloperId,
  deriveExtensionId,
  MANIFEST_PATH,
  MAX_MANIFEST_BYTES,
} from "./bundle/manifest";
import { listSourceTree, PackError, packTree, readTreeManifest, type SourceTree } from "./bundle/pack";
import { withWorkingFile } from "./bundle/working-file";
import { ZipError } from "./bundle/zip-format";
import { withZip } from "./bundle/zip-reader";
import { ZipWriter } from "./bundle/zip-writer";
import type { Ctx } from "./context";
import { classifyCredential, type CredentialKind } from "./credentials/classify";
import { checkDeveloperSlug, developerIdOf } from "./credentials/developer-id";
import { resolveCredential, TOKEN_ENV_VAR } from "./credentials/resolve";
import { ExitCode, exitForServiceCode } from "./exit-codes";
import { prefersAdHoc, setPrefersAdHoc } from "./settings";
import {
  malformedResponse,
  mintAdhocIdentity,
  requestRelease,
  type ServiceError,
  type SignedResult,
} from "./submit/client";
import { signInto, uploadPort, type UnsignedBundle } from "./submit/sign";
import { requestWithUpload } from "./submit/upload";
import { lookupDeveloper } from "./trust/registry";
import { defaultRoots, loadRoots, RootsError } from "./verify/roots";
import { verifyBundle } from "./verify/verify";

const SIGN_OUTPUT_DIR = "dist";
const RELEASE_CHANNELS = ["test", "production"];

function requirePositional(ctx: Ctx, name: string): string | null {
  const value = ctx.positionals[0];
  if (value === undefined || value.length === 0) {
    ctx.reporter.failure(`missing required argument: ${name}`, "usage");
    return null;
  }
  return value;
}

/** Resolves a user-supplied path against the injected cwd; absolute paths pass through. */
function atCwd(ctx: Ctx, p: string): string {
  return resolve(ctx.cwd, p);
}

/** The trust anchor: an explicit --roots file (resolved against cwd) or the embedded default. */
async function resolveRoots(ctx: Ctx): Promise<TrustedRoot[]> {
  return ctx.options.roots !== undefined ? loadRoots(atCwd(ctx, ctx.options.roots)) : defaultRoots();
}

function signedFilename(result: SignedResult): string {
  if (result.filename !== null && result.filename.length > 0) return result.filename;
  return bundleFilename(result.extensionId, result.version);
}

function maskBearer(bearer: string): string {
  return bearer.length > 12 ? `${bearer.slice(0, 5)}…${bearer.slice(-4)}` : "…";
}

async function isReadableFile(path: string): Promise<boolean> {
  try {
    await access(path, constants.R_OK);
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

function serviceFailure(ctx: Ctx, error: ServiceError): number {
  ctx.reporter.failure(error.message, error.code);
  return exitForServiceCode(error.code);
}

type Acquired = { ok: true; bearer: string; developerId?: string } | { ok: false; exit: ExitCode };

/**
 * `--token` and `ACEWORKFLOW_TOKEN` outrank whatever `login` stored, which is
 * right — they are said at the call — but silently is wrong: a forgotten export
 * in a shell then signs as something other than the identity the user set up,
 * and the first sign that says so is the one the service refuses. Warns only
 * when a stored credential *would* have been used, so the ordinary CI run —
 * injected token, empty store — stays quiet.
 */
async function warnIfShadowingStored(ctx: Ctx, source: "flag" | "env", declared: string | null): Promise<void> {
  const shadowed = await ctx.store.get(ctx.service.url.origin, declared ?? undefined);
  if (shadowed === null) return;
  const named = source === "flag" ? "--token" : TOKEN_ENV_VAR;
  ctx.reporter.warn(`${named} is signing instead of the credential stored for ${ctx.service.url.origin}`);
}

/**
 * Resolves the bearer for the target service, or — with `--ad-hoc` — mints one
 * under the identity the bundle declares. Emits the failure itself and hands
 * back the exit code, so callers just `return acquired.exit`.
 *
 * `declared` is the developer id from the manifest, which is where an ad-hoc
 * developer chooses it (ADR 0098 §3). It is the authority on *which* identity
 * this submission is for; the stored credential and the trust registry are
 * only ways to check that claim before the service does.
 *
 * `mayMint` is false for what no ad-hoc identity can do.
 */
async function acquireBearer(ctx: Ctx, declared: string | null, mayMint = true): Promise<Acquired> {
  const resolved = await resolveCredential({
    explicitToken: ctx.options.token,
    env: ctx.env,
    store: ctx.store,
    origin: ctx.service.url.origin,
    ...(declared !== null ? { developerId: declared } : {}),
  });

  if (resolved !== null) {
    if (resolved.source !== "store") await warnIfShadowingStored(ctx, resolved.source, declared);
    const refusal = await checkClaimedIdentity(ctx, declared, classifyCredential(resolved.bearer));
    if (refusal !== null) return refusal;
    return resolved.developerId !== undefined
      ? { ok: true, bearer: resolved.bearer, developerId: resolved.developerId }
      : { ok: true, bearer: resolved.bearer };
  }

  // Either said now, or said once at `login --ad-hoc` and remembered. The
  // stored answer is an explicit choice recorded, not a silent fallback: with
  // neither, a missing credential is still an error rather than a quiet mint.
  const adHoc = mayMint && (ctx.options.adHoc || (await prefersAdHoc(ctx.service.url.origin, ctx.appDataDir)));

  if (adHoc) {
    if (declared === null) {
      ctx.reporter.failure(
        "cannot tell which developer id to mint under: this bundle declares no readable manifest id",
        "usage",
      );
      return { ok: false, exit: ExitCode.Usage };
    }
    const local = checkDeveloperSlug(declared);
    if (!local.ok) {
      ctx.reporter.failure(local.message, "bad-slug");
      return { ok: false, exit: ExitCode.Usage };
    }
    // A mint under a registered identity is refused by the service anyway
    // (`elevated-tier-conflict`); catching it here means not leaving a useless
    // identity behind on the way to finding out.
    const refusal = await checkClaimedIdentity(ctx, declared, "ad-hoc");
    if (refusal !== null) return refusal;
    const minted = await mintAndStore(ctx, declared);
    if (!minted.ok) return minted;
    ctx.reporter.step(`✓ minted ad-hoc identity  ${minted.developerId ?? declared}`);
    return minted;
  }

  // The prompt tail of the resolution order. Only a real interactive TTY
  // reaches here; a token is offered (not a silent ad-hoc mint — that stays
  // behind the explicit --ad-hoc), and a pasted token is stored for continuity.
  if (ctx.interactive) {
    const token = await ctx.prompter.line(
      `No credential for ${ctx.service.url.origin}. Paste an API token (or leave blank to cancel): `,
    );
    if (token.length > 0) {
      await ctx.store.set(ctx.service.url.origin, { bearer: token });
      return { ok: true, bearer: token };
    }
  }

  ctx.reporter.failure(
    mayMint
      ? "no credential for this service; run `aceworkflow login`, pass --token, or pass --ad-hoc"
      : "no credential for this service; run `aceworkflow login` or pass --token",
    "missing-credential",
  );
  return { ok: false, exit: ExitCode.MissingCredential };
}

/**
 * The one thing this client can settle about the identity a bundle claims
 * before the service does: whether the bundle claims a *registered* identity
 * while the credential in hand is an ad-hoc secret. Registered identities are
 * granted in the web portal and published in the signed trust registry, so it
 * is a fact to read rather than guess, and the service would refuse it
 * (`elevated-tier-conflict`). Stopping here also avoids minting an identity
 * that could never sign.
 *
 * There is no mismatch warning to give any more. Credentials are filed per
 * identity, so a bundle is never handed one belonging to a different developer
 * id — it is handed the right one, or none, and ad-hoc mode mints the right one
 * on the spot. A registered *token* stays opaque (the submission API resolves a
 * bearer server-side and offers no way to ask), so a tiered credential's own
 * mismatch remains the service's `namespace-violation`, which exits
 * IdentityRefused.
 *
 * Returns a failure to hand straight back, or null to carry on.
 */
async function checkClaimedIdentity(ctx: Ctx, declared: string | null, kind: CredentialKind): Promise<Acquired | null> {
  if (declared === null || kind !== "ad-hoc") return null;

  const standing = await lookupDeveloper(ctx.service.url, declared, {
    roots: await registryRoots(ctx),
    ...(ctx.appDataDir !== undefined ? { dir: ctx.appDataDir } : {}),
  });
  if (standing.known && standing.registered) {
    ctx.reporter.failure(
      `"${declared}" is a registered ${standing.tier} identity (${standing.displayName}); ` +
        "an ad-hoc credential cannot sign under it — sign in with that identity's API token",
      "elevated-tier-conflict",
    );
    return { ok: false, exit: ExitCode.IdentityRefused };
  }
  return null;
}

/** The trust anchor the registry is checked against — the same one verify uses. */
async function registryRoots(ctx: Ctx): Promise<TrustedRoot[]> {
  try {
    return await resolveRoots(ctx);
  } catch {
    // No anchor means no verifiable registry, which lookupDeveloper reports as
    // unknown; an empty list gets there without a second error path.
    return [];
  }
}

/** Mints under a chosen id and caches the result, id included, for continuity. */
async function mintAndStore(ctx: Ctx, developerId: string): Promise<Acquired> {
  const mint = await mintAdhocIdentity(ctx.service.url, developerId);
  if (!mint.ok) {
    ctx.reporter.failure(mint.error.message, mint.error.code);
    return { ok: false, exit: exitForServiceCode(mint.error.code) };
  }
  // The service echoes the id it recorded; store that rather than what was
  // asked for, so the cache can never disagree with the identity it names.
  await ctx.store.set(ctx.service.url.origin, {
    bearer: mint.value.secret,
    developerId: mint.value.developerId,
  });
  return { ok: true, bearer: mint.value.secret, developerId: mint.value.developerId };
}

/** Lists a source directory, or reports why it cannot be packed. */
async function readSourceTree(ctx: Ctx, dir: string): Promise<SourceTree | null> {
  let tree: SourceTree;
  try {
    tree = await listSourceTree(dir);
  } catch (error) {
    if (!(error instanceof PackError)) throw error;
    ctx.reporter.failure(error.message, "pack-failed");
    return null;
  }
  warnLeftOut(ctx, tree.symlinks, "symbolic link", "a bundle holds regular files only");
  warnLeftOut(ctx, tree.bundles, "bundle", "an extension does not contain other extensions, or older versions of itself");
  return tree;
}

function warnLeftOut(ctx: Ctx, paths: readonly string[], what: string, why: string): void {
  if (paths.length === 0) return;
  const [plural, more] = paths.length === 1 ? ["", ""] : ["s", ", …"];
  ctx.reporter.warn(`left out ${paths.length} ${what}${plural} (${paths[0]}${more}): ${why}`);
}

function sizeOf({ files }: SourceTree): number {
  return files.reduce((sum, file) => sum + file.size, 0);
}

export async function cmdPack(ctx: Ctx): Promise<number> {
  const dir = requirePositional(ctx, "<dir>");
  if (dir === null) return ExitCode.Usage;

  const tree = await readSourceTree(ctx, atCwd(ctx, dir));
  if (tree === null) return ExitCode.Generic;

  const name = deriveBundleName(await readTreeManifest(tree));
  const outPath =
    ctx.options.out !== undefined ? atCwd(ctx, ctx.options.out) : name !== null ? join(ctx.cwd, name) : null;
  if (outPath === null) {
    ctx.reporter.failure("cannot derive an output name from the manifest; pass -o <file>", "usage");
    return ExitCode.Usage;
  }

  await withWorkingFile(outPath, async (path) => {
    const file = await open(path, "wx");
    try {
      await packTree(tree, new ZipWriter(file), ctx.reporter.track("packing", sizeOf(tree)));
    } finally {
      await file.close();
    }
    await rename(path, outPath);
  });
  ctx.reporter.result(`packed ${dir} → ${outPath} (${tree.files.length} entries)`, {
    command: "pack",
    output: outPath,
    entries: tree.files.length,
  });
  return ExitCode.Success;
}

export async function cmdVerify(ctx: Ctx): Promise<number> {
  const bundle = requirePositional(ctx, "<bundle.aceworkflow>");
  if (bundle === null) return ExitCode.Usage;

  let roots;
  try {
    roots = await resolveRoots(ctx);
  } catch (error) {
    if (error instanceof RootsError) {
      ctx.reporter.failure(error.message, "no-trusted-roots");
      return ExitCode.Generic;
    }
    throw error;
  }

  const path = atCwd(ctx, bundle);
  if (!(await isReadableFile(path))) {
    ctx.reporter.failure(`cannot read ${bundle}`, "io-error");
    return ExitCode.Generic;
  }

  const result = await verifyBundle(path, roots, ctx.reporter.track("verifying", (await stat(path)).size));
  if (!result.ok && "malformed" in result) {
    ctx.reporter.failure(`not a valid bundle: ${result.malformed}`, "malformed-archive");
    return ExitCode.VerifyFailed;
  }
  if (!result.ok) {
    const detail = result.verdict.detail !== undefined ? ` (${result.verdict.detail})` : "";
    ctx.reporter.failure(`verify rejected: ${result.verdict.reason}${detail}`, "verify-rejected");
    return ExitCode.VerifyFailed;
  }
  const { payload } = result.verdict;
  ctx.reporter.result(`verified ${bundle}: ACCEPT (${payload.extensionId} ${payload.version})`, {
    command: "verify",
    ok: true,
    extensionId: payload.extensionId,
    developerId: payload.developerId,
    version: payload.version,
    signedAt: payload.signedAt,
  });
  return ExitCode.Success;
}

type Checked = { ok: true; verified: boolean | null; bundleSha256: string } | { ok: false; reason: string };

/**
 * Checks a signed bundle as a client would, and hashes it either way.
 * `verified` is null when there was no check, by the user's choice or for want
 * of a trust anchor.
 */
async function selfVerify(ctx: Ctx, path: string): Promise<Checked> {
  const { size } = await stat(path);
  let roots: TrustedRoot[] | null = null;
  if (!ctx.options.noVerify) {
    try {
      roots = await resolveRoots(ctx);
    } catch (error) {
      if (!(error instanceof RootsError)) throw error;
      // No trust anchor to check against — announce loudly and continue rather
      // than block signing. This is a config gap (no root embedded yet), not a
      // bad bundle; --no-verify silences it deliberately.
      ctx.reporter.step(`! self-verify skipped: ${error.message}`);
    }
  }
  if (roots === null) {
    const bundleSha256 = await hashFile(path, ctx.reporter.track("hashing", size));
    return { ok: true, verified: null, bundleSha256 };
  }
  const check = await verifyBundle(path, roots, ctx.reporter.track("verifying", size));
  if (check.ok) return { ok: true, verified: true, bundleSha256: check.bundleSha256 };
  return { ok: false, reason: "malformed" in check ? check.malformed : check.verdict.reason };
}

/** What `sign` and `submit` are given: its manifest, for the identity it names, and its content. */
interface SigningInput extends UnsignedBundle {
  manifest: Uint8Array | null;
}

/** Opens a prebuilt bundle to be signed, or reports why it cannot be. */
async function openUnsignedBundle(ctx: Ctx, bundle: string): Promise<SigningInput | null> {
  const path = atCwd(ctx, bundle);
  if (!(await isReadableFile(path))) {
    ctx.reporter.failure(`cannot read ${bundle}`, "io-error");
    return null;
  }
  try {
    return await withZip(path, async (zip) => {
      const reserved = zip.entries.find((entry) => /^_signature(\/|$)/.test(entry.path));
      if (reserved !== undefined) {
        ctx.reporter.failure(
          `the bundle carries a reserved "${reserved.path}" entry; pass the unsigned bundle — the signature block goes there`,
          "already-signed",
        );
        return null;
      }
      const manifest = zip.entries.find((entry) => entry.path === MANIFEST_PATH);
      return {
        manifest:
          manifest === undefined || manifest.uncompressedSize > MAX_MANIFEST_BYTES
            ? null
            : await zip.read(MANIFEST_PATH, MAX_MANIFEST_BYTES),
        size: zip.size,
        write: async (writer, onBytes) => {
          await withZip(path, (again) => again.copyTo(writer, onBytes));
          await writer.finish();
        },
      };
    });
  } catch (error) {
    if (!(error instanceof ZipError)) throw error;
    ctx.reporter.failure(`malformed archive: ${error.message}`, "malformed-archive");
    return null;
  }
}

/**
 * The spine of `sign` and `submit`: gets a credential, builds the bundle next
 * to where it goes, has it signed there, and moves it into place once `check`
 * has passed. `outDir` is where it goes without `-o`.
 */
async function signTo(
  ctx: Ctx,
  outDir: string,
  input: SigningInput,
  check: (path: string, signed: SignedResult) => Promise<Checked>,
): Promise<{ outPath: string; signed: SignedResult; checked: Extract<Checked, { ok: true }> } | { exit: number }> {
  // Before anything long: packing can take minutes, and would be for nothing.
  const acquired = await acquireBearer(ctx, deriveDeveloperId(input.manifest));
  if (!acquired.ok) return { exit: acquired.exit };

  const outAt = (name: string): string =>
    ctx.options.out !== undefined ? atCwd(ctx, ctx.options.out) : join(outDir, name);
  const expected = outAt(deriveBundleName(input.manifest) ?? "signed.aceworkflow");
  return withWorkingFile(expected, async (path) => {
    let outcome;
    try {
      outcome = await signInto(ctx, acquired.bearer, input, path);
    } catch (error) {
      if (!(error instanceof ZipError)) throw error;
      ctx.reporter.failure(`malformed archive: ${error.message}`, "malformed-archive");
      return { exit: exitForServiceCode("malformed-archive") };
    }
    if (!outcome.ok) return { exit: serviceFailure(ctx, outcome.error) };

    const { value: signed, settled } = outcome;
    const checked = await check(path, signed);
    if (!checked.ok) {
      // Only other roots could make the same signature pass. Then the upload need not be repeated.
      const wrongRoots = checked.reason === "bad-chain";
      if (!wrongRoots) await settled();
      const hint = wrongRoots
        ? "; if this signing service has a root of its own, run the same command again with it in --roots"
        : "";
      ctx.reporter.failure(`self-verify failed: ${checked.reason}${hint}`, "verify-rejected");
      return { exit: ExitCode.VerifyFailed };
    }
    const outPath = outAt(signedFilename(signed));
    await rename(path, outPath);
    await settled();
    return { outPath, signed, checked };
  });
}

export async function cmdSubmit(ctx: Ctx): Promise<number> {
  const bundle = requirePositional(ctx, "<bundle.aceworkflow>");
  if (bundle === null) return ExitCode.Usage;
  const input = await openUnsignedBundle(ctx, bundle);
  if (input === null) return ExitCode.Generic;

  const done = await signTo(ctx, ctx.cwd, input, async (path) => ({
    ok: true,
    verified: null,
    bundleSha256: await hashFile(path),
  }));
  if ("exit" in done) return done.exit;
  const { outPath, signed, checked } = done;
  ctx.reporter.result(`signed ${signed.extensionId} ${signed.version} → ${outPath}`, {
    command: "submit",
    output: outPath,
    extensionId: signed.extensionId,
    developerId: signed.developerId,
    version: signed.version,
    signedAt: signed.signedAt,
    bundleSha256: checked.bundleSha256,
  });
  return ExitCode.Success;
}

export async function cmdSign(ctx: Ctx): Promise<number> {
  const input = requirePositional(ctx, "<dir|bundle>");
  if (input === null) return ExitCode.Usage;
  const inputPath = atCwd(ctx, input);

  let isDirectory: boolean;
  try {
    isDirectory = (await stat(inputPath)).isDirectory();
  } catch {
    ctx.reporter.failure(`cannot read ${input}`, "io-error");
    return ExitCode.Generic;
  }

  let unsigned: SigningInput | null;
  if (isDirectory) {
    const tree = await readSourceTree(ctx, inputPath);
    if (tree === null) return ExitCode.Generic;
    unsigned = {
      manifest: await readTreeManifest(tree),
      size: sizeOf(tree),
      write: async (writer, onBytes) => {
        await packTree(tree, writer, onBytes);
        ctx.reporter.step(`✓ packed        ${input} (${tree.files.length} entries)`);
      },
    };
  } else {
    unsigned = await openUnsignedBundle(ctx, input);
    if (unsigned === null) return ExitCode.Generic;
  }

  const done = await signTo(ctx, join(ctx.cwd, SIGN_OUTPUT_DIR), unsigned, async (path, signed) => {
    const checked = await selfVerify(ctx, path);
    if (checked.ok) {
      ctx.reporter.step(
        `✓ signed        extension-id=${signed.extensionId} version=${signed.version} sha256=${checked.bundleSha256}`,
      );
      if (checked.verified === true) ctx.reporter.step(`✓ verified      reference-verifier: ACCEPT`);
    }
    return checked;
  });
  if ("exit" in done) return done.exit;
  const { outPath, signed, checked } = done;
  ctx.reporter.step(`→ wrote         ${outPath}`);
  ctx.reporter.result(`signed ${signed.extensionId} ${signed.version} → ${outPath}`, {
    command: "sign",
    output: outPath,
    extensionId: signed.extensionId,
    developerId: signed.developerId,
    version: signed.version,
    signedAt: signed.signedAt,
    bundleSha256: checked.bundleSha256,
    verified: checked.verified,
  });
  return ExitCode.Success;
}

/** Makes a signed bundle the version that Studio installs by itself (BeatMagic/ACE-Studio#6748). */
export async function cmdRelease(ctx: Ctx): Promise<number> {
  const bundle = requirePositional(ctx, "<signed bundle>");
  if (bundle === null) return ExitCode.Usage;
  const { channel, installIfMissing, adHoc } = ctx.options;
  if (channel === undefined || !RELEASE_CHANNELS.includes(channel)) {
    ctx.reporter.failure("release needs --channel test or --channel production", "usage");
    return ExitCode.Usage;
  }
  if (adHoc) {
    ctx.reporter.failure("an ad-hoc identity cannot release; use an API token with the release scope", "usage");
    return ExitCode.Usage;
  }
  const path = atCwd(ctx, bundle);
  if (!(await isReadableFile(path))) {
    ctx.reporter.failure(`cannot read ${bundle}`, "io-error");
    return ExitCode.Generic;
  }

  let extensionId: string | null;
  let size: number;
  try {
    [extensionId, size] = await withZip(path, async (zip) => {
      if (!zip.entries.some((entry) => entry.path === SIGNATURE_BLOCK_PATH)) return [null, zip.size];
      return [deriveExtensionId(await zip.read(MANIFEST_PATH, MAX_MANIFEST_BYTES)), zip.size];
    });
  } catch (error) {
    if (!(error instanceof ZipError)) throw error;
    ctx.reporter.failure(`not a valid bundle: ${error.message}`, "malformed-archive");
    return ExitCode.VerifyFailed;
  }
  if (extensionId === null) {
    ctx.reporter.failure(`${bundle} is not a signed bundle; sign it first`, "not-signed");
    return ExitCode.VerifyFailed;
  }

  const acquired = await acquireBearer(ctx, developerIdOf(extensionId), false);
  if (!acquired.ok) return acquired.exit;

  // The registry checks the same, but only once the whole bundle has arrived.
  const checked = await selfVerify(ctx, path);
  if (!checked.ok) {
    ctx.reporter.failure(`self-verify failed: ${checked.reason}`, "verify-rejected");
    return ExitCode.VerifyFailed;
  }
  if (checked.verified === true) ctx.reporter.step(`✓ verified      reference-verifier: ACCEPT`);

  const { bundleSha256 } = checked;
  const { url } = ctx.service;
  const key = ["release", url.href, extensionId, channel, String(installIfMissing), bundleSha256];
  const port = uploadPort(ctx, acquired.bearer, size);
  const answer = await requestWithUpload(port, {
    path,
    size,
    key,
    mayRepeatRequest: true,
    request: () =>
      requestRelease(url, acquired.bearer, { extensionId, channel, bundleSha256, bundleSize: size, installIfMissing }),
  });
  if (!answer.ok) {
    const { error } = answer;
    if (answer.unsupported) error.message = `the signing service at ${url.origin} cannot release a bundle yet`;
    return serviceFailure(ctx, error);
  }
  await port.tickets.forget(key);

  const released = parseReleased(answer.response.body);
  if (released === null) {
    return serviceFailure(ctx, malformedResponse(answer.response.status, "the release answer has an unexpected body"));
  }
  const { version, sequence, offered } = released;
  ctx.reporter.result(
    offered
      ? `released ${extensionId} ${version} to ${channel}`
      : `released ${extensionId} ${version} to ${channel}, where no Studio is offered it: a higher version covers them all`,
    { command: "release", extensionId, channel, version, sequence, offered, bundleSha256 },
  );
  return ExitCode.Success;
}

function parseReleased(body: Buffer): { version: string; sequence: number; offered: boolean } | null {
  try {
    const { version, sequence, offered } = JSON.parse(body.toString("utf-8")) as Record<string, unknown>;
    return typeof version === "string" && typeof sequence === "number" && typeof offered === "boolean"
      ? { version, sequence, offered }
      : null;
  } catch {
    return null;
  }
}

/**
 * Switches a service to ad-hoc signing. `login` sets the credential a service
 * signs with, so this replaces what was stored rather than layering over it: a
 * token left behind would go on being resolved first and the switch would do
 * nothing. Clearing the whole service is the point — the mode belongs to the
 * service, not to one credential within it.
 *
 * Discarding is announced rather than guarded. Nothing here is unrecoverable
 * (an ad-hoc secret is re-minted on the next sign, a token re-pasted by
 * `login --token`), so a prompt would only stand between the user and what
 * they just asked for.
 */
async function enterAdHocMode(ctx: Ctx, origin: string): Promise<ExitCode> {
  if (await ctx.store.remove(origin)) {
    ctx.reporter.warn(`discarded the credential stored for ${origin}; ad-hoc identities are minted on the next sign`);
  }
  await setPrefersAdHoc(origin, true, ctx.appDataDir);
  ctx.reporter.result(`signing ${origin} ad-hoc; identities come from each bundle's manifest`, {
    command: "login",
    origin,
    kind: "ad-hoc",
  });
  return ExitCode.Success;
}

export async function cmdLogin(ctx: Ctx): Promise<number> {
  const origin = ctx.service.url.origin;

  // `login --ad-hoc` records how you sign this service; it does not mint
  // anything. There is nothing to mint yet: an ad-hoc identity is chosen in the
  // manifest (ADR 0098 §3), a developer may hold several, and which one a given
  // bundle needs is not knowable until there is a bundle. So the useful thing
  // to remember is the *mode*, and `sign` mints the right identity on demand.
  if (ctx.options.adHoc) {
    if (ctx.options.token !== undefined) {
      ctx.reporter.failure("--ad-hoc and --token are different ways to sign; pass one", "usage");
      return ExitCode.Usage;
    }
    return enterAdHocMode(ctx, origin);
  }

  if (ctx.options.token !== undefined) {
    const token = ctx.options.token.trim();
    if (token.length === 0) {
      ctx.reporter.failure("empty --token", "usage");
      return ExitCode.Usage;
    }
    await ctx.store.set(origin, { bearer: token });
    await setPrefersAdHoc(origin, false, ctx.appDataDir);
    return reportLogin(ctx, origin, token, undefined);
  }

  if (!ctx.interactive) {
    ctx.reporter.failure("login needs --token or --ad-hoc in a non-interactive session", "usage");
    return ExitCode.Usage;
  }

  const kind = await ctx.prompter.choice("Sign in as", ["registered", "ad-hoc"]);
  if (kind === "ad-hoc") {
    return enterAdHocMode(ctx, origin);
  }
  const token = await ctx.prompter.line("Paste your API token: ");
  if (token.length === 0) {
    ctx.reporter.failure("no token entered", "usage");
    return ExitCode.Usage;
  }
  await ctx.store.set(origin, { bearer: token });
  await setPrefersAdHoc(origin, false, ctx.appDataDir);
  return reportLogin(ctx, origin, token, undefined);
}

function reportLogin(ctx: Ctx, origin: string, bearer: string, developerId: string | undefined): number {
  const kind = classifyCredential(bearer);
  const human =
    developerId !== undefined
      ? `logged in to ${origin} as ad-hoc identity ${developerId}`
      : `logged in to ${origin} (${kind} credential)`;
  ctx.reporter.result(human, { command: "login", origin, kind, ...(developerId !== undefined ? { developerId } : {}) });
  return ExitCode.Success;
}

export async function cmdLogout(ctx: Ctx): Promise<number> {
  const origin = ctx.service.url.origin;
  // Every identity's credential, and the mode itself: logging out of a service
  // and still silently minting against it on the next sign would be a surprise.
  const removed = await ctx.store.remove(origin);
  const wasAdHoc = await prefersAdHoc(origin, ctx.appDataDir);
  if (wasAdHoc) await setPrefersAdHoc(origin, false, ctx.appDataDir);
  const forgot = removed || wasAdHoc;
  ctx.reporter.result(forgot ? `logged out of ${origin}` : `no stored credential for ${origin}`, {
    command: "logout",
    origin,
    removed: forgot,
  });
  return ExitCode.Success;
}

export async function cmdWhoami(ctx: Ctx): Promise<number> {
  const origin = ctx.service.url.origin;
  const resolved = await resolveCredential({
    explicitToken: ctx.options.token,
    env: ctx.env,
    store: ctx.store,
    origin,
  });
  if (resolved === null) {
    // Ad-hoc mode is a real answer to "who am I here", not an absence: there is
    // no credential yet because none is minted until a bundle names an identity.
    if (await prefersAdHoc(origin, ctx.appDataDir)) {
      ctx.reporter.result(`${origin}: ad-hoc, identities come from each bundle's manifest`, {
        command: "whoami",
        origin,
        kind: "ad-hoc",
        source: "settings",
      });
      return ExitCode.Success;
    }
    ctx.reporter.failure(`no credential for ${origin}`, "missing-credential");
    return ExitCode.MissingCredential;
  }
  const kind = classifyCredential(resolved.bearer);
  const label =
    kind === "unknown" ? "credential present (kind resolved by the service)" : `${kind} credential`;
  ctx.reporter.result(`${label} for ${origin} (from ${resolved.source})`, {
    command: "whoami",
    origin,
    kind,
    source: resolved.source,
    credential: maskBearer(resolved.bearer),
  });
  return ExitCode.Success;
}
