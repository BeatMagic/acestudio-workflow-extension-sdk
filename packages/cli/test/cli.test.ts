import { mkdtemp, mkdir, open, readdir, readFile, rm, symlink, truncate, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { run, type RunDeps } from "../src/app";
import { ExitCode } from "../src/exit-codes";
import { credentialKey, pickCredential } from "../src/credentials/store";
import type { CredentialStore, StoredCredential } from "../src/credentials/store";
import { withZip } from "../src/bundle/zip-reader";
import { FakeService, type FakeServiceOptions } from "./fake-service";
import {
  FIXTURE_SIGNED_AT,
  makeTestSigner,
  rootsFileContent,
  sha256,
  signFiles,
  zipOf,
  type ZipFile,
} from "./fixtures";

const SERVICE = "https://svc.example";

class MemoryStore implements CredentialStore {
  readonly map = new Map<string, StoredCredential>();
  async get(origin: string, developerId?: string): Promise<StoredCredential | null> {
    return pickCredential((key) => this.map.get(key), origin, developerId);
  }
  async set(origin: string, credential: StoredCredential): Promise<void> {
    this.map.set(credentialKey(origin, credential.developerId), credential);
  }
  async remove(origin: string): Promise<boolean> {
    const keys = [...this.map.keys()].filter((key) => key === origin || key.startsWith(`${origin}#`));
    for (const key of keys) this.map.delete(key);
    return keys.length > 0;
  }
}

let dir: string;
let out: string[];
let err: string[];
let store: MemoryStore;
let service: FakeService | null;

async function startService(options: FakeServiceOptions = {}): Promise<FakeService> {
  service = await FakeService.start(await makeTestSigner(), options);
  return service;
}

function deps(argv: string[], overrides: Partial<RunDeps> = {}): RunDeps {
  return {
    argv,
    env: {},
    cwd: dir,
    out: (t) => out.push(t),
    err: (t) => err.push(t),
    store,
    stdinIsTTY: false,
    stdoutIsTTY: false,
    configDir: join(dir, "config"),
    sleep: () => Promise.resolve(),
    ...overrides,
  };
}

const EXTENSION: ZipFile[] = [
  { path: "dist/index.js", bytes: Buffer.from("export const x = 1;\n") },
  { path: "manifest.json", bytes: Buffer.from('{"id":"team.demo","version":"1.2.0","name":"Demo"}') },
];
const IDENTITY = { extensionId: "team.demo", developerId: "team", version: "1.2.0" };

async function makeExtensionDir(): Promise<string> {
  const ext = join(dir, "ext");
  await mkdir(join(ext, "dist"), { recursive: true });
  for (const { path, bytes } of EXTENSION) await writeFile(join(ext, path), bytes);
  return ext;
}

/** The same extension as a prebuilt bundle. */
async function makeBundle(): Promise<string> {
  const path = join(dir, "prebuilt.aceworkflow");
  await writeFile(path, await zipOf(EXTENSION));
  return path;
}

async function makeSignedBundle(files: ZipFile[] = EXTENSION): Promise<string> {
  const path = join(dir, "signed.aceworkflow");
  await writeFile(path, await zipOf(await signFiles(await makeTestSigner(), files, IDENTITY), FIXTURE_SIGNED_AT));
  return path;
}

/** The trust anchor of the fake service. */
async function rootsFile(): Promise<string> {
  const path = join(dir, "roots.json");
  await writeFile(path, rootsFileContent(await makeTestSigner()));
  return path;
}

function jsonOutput(): Record<string, unknown> {
  expect(out).toHaveLength(1);
  return JSON.parse(out[0]!) as Record<string, unknown>;
}

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "aceworkflow-cli-"));
  out = [];
  err = [];
  store = new MemoryStore();
  service = null;
});
afterEach(async () => {
  await service?.stop();
  await rm(dir, { recursive: true, force: true });
});

describe("help and version", () => {
  it("prints help and exits 0", async () => {
    expect(await run(deps(["--help"]))).toBe(ExitCode.Success);
    expect(out.join("")).toContain("aceworkflow");
  });

  it("exits 2 with no command", async () => {
    expect(await run(deps([]))).toBe(ExitCode.Usage);
  });

  it("rejects an unknown command with usage exit", async () => {
    expect(await run(deps(["frobnicate"]))).toBe(ExitCode.Usage);
  });
});

describe("pack", () => {
  it("packs a dir to a manifest-derived name", async () => {
    const ext = await makeExtensionDir();
    const code = await run(deps(["pack", ext]));
    expect(code).toBe(ExitCode.Success);
    expect(existsSync(join(dir, "demo-1.2.0.aceworkflow"))).toBe(true);
  });

  it("resolves a relative input path against the injected cwd", async () => {
    await makeExtensionDir(); // creates <cwd>/ext
    const code = await run(deps(["pack", "ext"])); // relative; deps() cwd is the temp dir
    expect(code).toBe(ExitCode.Success);
    expect(existsSync(join(dir, "demo-1.2.0.aceworkflow"))).toBe(true);
  });
});

describe("symbolic links", () => {
  it.each(["pack", "sign"])("says how many %s left out", async (command) => {
    const { origin } = await startService({ official: ["wxst_test"] });
    const ext = await makeExtensionDir();
    await symlink(join(ext, "manifest.json"), join(ext, "dist", "manifest.json"));
    await symlink(join(ext, "dist"), join(ext, "lib"));
    const argv = [command, ext, "--service", origin, "--token", "wxst_test", "--no-verify", "--json"];
    expect(await run(deps(argv))).toBe(ExitCode.Success);
    expect(err.join("")).toMatch(/warning: left out 2 symbolic links \((dist\/manifest\.json|lib), …\)/);
    jsonOutput();
  });
});

describe("service override banner", () => {
  it("announces an overridden service on stderr", async () => {
    const ext = await makeExtensionDir();
    await run(deps(["pack", ext, "--service", SERVICE]));
    expect(err.join("")).toContain("(overridden)");
  });

  it("says nothing about the backend on the default path", async () => {
    const ext = await makeExtensionDir();
    await run(deps(["pack", ext]));
    expect(err.join("")).not.toContain("overridden");
  });

  it("still warns under --json, and keeps stdout clean", async () => {
    const ext = await makeExtensionDir();
    await run(deps(["pack", ext, "--service", SERVICE, "--json"]));
    expect(err.join("")).toContain("(overridden)");
    expect(out.join("")).not.toContain("overridden");
  });

  it("still warns under --quiet", async () => {
    const ext = await makeExtensionDir();
    await run(deps(["pack", ext, "--service", SERVICE, "--quiet"]));
    expect(err.join("")).toContain("(overridden)");
  });
});

describe("--json on error paths", () => {
  it("emits a JSON error object for an unknown option", async () => {
    const code = await run(deps(["sign", "--bogus", "--json"]));
    expect(code).toBe(ExitCode.Usage);
    const parsed = JSON.parse(out.join("")) as { code: string };
    expect(parsed.code).toBe("usage");
  });

  it("emits a JSON error object when no command is given", async () => {
    const code = await run(deps(["--json"]));
    expect(code).toBe(ExitCode.Usage);
    expect(JSON.parse(out.join("")) as { code: string }).toMatchObject({ code: "usage" });
  });
});

describe("submit credential handling", () => {
  it("exits 3 (missing-credential) with no token and no --ad-hoc", async () => {
    const code = await run(deps(["submit", await makeBundle(), "--service", SERVICE]));
    expect(code).toBe(ExitCode.MissingCredential);
  });

  it("maps a 429 to exit 5 (rate-limited)", async () => {
    const svc = await startService();
    svc.fault = () => ({ status: 429, code: "rate-limited" });
    const code = await run(deps(["submit", await makeBundle(), "--service", svc.origin, "--token", "wxst_test"]));
    expect(code).toBe(ExitCode.RateLimited);
    // Asking for a signature again would only use up more of the quota.
    expect(svc.requests).toEqual(["POST /signatures"]);
  });

  it("prompts for a token on an interactive TTY when nothing is cached", async () => {
    const { origin } = await startService();
    let asked = false;
    const prompter = {
      async line(): Promise<string> {
        asked = true;
        return "wxst_pasted";
      },
      async choice(): Promise<string> {
        return "registered";
      },
    };
    const outPath = join(dir, "out.aceworkflow");
    const code = await run(
      deps(["submit", await makeBundle(), "--service", origin, "-o", outPath, "--json"], {
        stdinIsTTY: true,
        stdoutIsTTY: true,
        prompter,
      }),
    );
    expect(asked).toBe(true);
    expect(code).toBe(ExitCode.Success);
    // The pasted token is stored for continuity.
    expect(store.map.get(origin)?.bearer).toBe("wxst_pasted");
    expect(jsonOutput()).toEqual({
      command: "submit",
      output: outPath,
      ...IDENTITY,
      signedAt: FIXTURE_SIGNED_AT,
      bundleSha256: sha256(await readFile(outPath)),
    });
  });
});

describe("ad-hoc identity", () => {
  /** A service that mints and signs, and whose trust registry may name `partnerco`. */
  const mockService = ({ registry = false } = {}): Promise<FakeService> =>
    startService(registry ? { registry: { partnerco: "verified-partner" } } : {});

  const signArgs = (ext: string) => [
    "sign",
    ext,
    "--service",
    service!.origin,
    "--no-verify",
    "-o",
    join(dir, "o.aceworkflow"),
  ];

  it("mints under the developer id the manifest declares, asking nothing", async () => {
    const svc = await mockService();
    const ext = await makeExtensionDir(); // manifest id is `team.demo`
    expect(await run(deps([...signArgs(ext), "--ad-hoc"]))).toBe(ExitCode.Success);
    expect(svc.mints).toEqual([{ developerId: "team" }]);
    expect(store.map.get(credentialKey(svc.origin, "team"))).toEqual({ bearer: "wxsa_minted", developerId: "team" });
  });

  it("refuses to mint under a reserved slug, without reaching the service", async () => {
    const svc = await mockService();
    const ext = join(dir, "reserved");
    await mkdir(ext, { recursive: true });
    await writeFile(join(ext, "manifest.json"), '{"id":"acestudio.demo","version":"1.0.0","name":"Demo"}');
    expect(await run(deps([...signArgs(ext), "--ad-hoc"]))).toBe(ExitCode.Usage);
    expect(svc.mints).toEqual([]);
    expect(err.join("")).toContain("reserved for ACE");
  });

  it("refuses to mint under an identity the trust registry says is registered", async () => {
    const roots = await rootsFile();
    const svc = await mockService({ registry: true });
    const ext = join(dir, "partner");
    await mkdir(ext, { recursive: true });
    await writeFile(join(ext, "manifest.json"), '{"id":"partnerco.demo","version":"1.0.0","name":"Demo"}');
    // The service would refuse this with elevated-tier-conflict; catching it
    // here also means no useless identity is left behind.
    const code = await run(deps([...signArgs(ext), "--ad-hoc", "--roots", roots]));
    expect(code, err.join("")).toBe(ExitCode.IdentityRefused);
    expect(svc.mints).toEqual([]);
    expect(err.join("")).toContain("verified-partner");
  });

  it("refuses a cached ad-hoc credential against a registered identity too", async () => {
    const roots = await rootsFile();
    await mockService({ registry: true });
    await store.set(service!.origin, { bearer: "wxsa_cached", developerId: "partnerco" });
    const ext = join(dir, "partner2");
    await mkdir(ext, { recursive: true });
    await writeFile(join(ext, "manifest.json"), '{"id":"partnerco.demo","version":"1.0.0","name":"Demo"}');
    const code = await run(deps([...signArgs(ext), "--roots", roots]));
    expect(code, err.join("")).toBe(ExitCode.IdentityRefused);
  });

  it("signs under a cached ad-hoc identity without minting a second one", async () => {
    const svc = await mockService({ registry: true });
    await store.set(service!.origin, { bearer: "wxsa_cached", developerId: "team" });
    const ext = await makeExtensionDir();
    expect(await run(deps(signArgs(ext)))).toBe(ExitCode.Success);
    expect(svc.mints).toEqual([]);
  });

  it("leaves another identity's ad-hoc credential alone rather than signing with it", async () => {
    const svc = await mockService({ registry: true });
    await store.set(service!.origin, { bearer: "wxsa_cached", developerId: "someone-else" });
    const ext = await makeExtensionDir(); // manifest id is `team.demo`
    // An ad-hoc secret is bound to the id it was minted under, so it is no more
    // usable for `team` than no credential at all. Nothing is warned about and
    // nothing is minted: `--ad-hoc` was not asked for, so this is the ordinary
    // missing-credential path.
    expect(await run(deps(signArgs(ext)))).toBe(ExitCode.MissingCredential);
    expect(svc.mints).toEqual([]);
    expect(store.map.get(credentialKey(svc.origin, "someone-else"))).toEqual({
      bearer: "wxsa_cached",
      developerId: "someone-else",
    });
  });

  it("rejects --developer-id, which no longer exists", async () => {
    await mockService();
    const ext = await makeExtensionDir();
    expect(await run(deps([...signArgs(ext), "--developer-id", "acme"]))).toBe(ExitCode.Usage);
  });

  it("records ad-hoc at login without minting anything, and needs no terminal", async () => {
    // There is nothing to mint at login: the identity lives in a manifest, and
    // which one is needed is not knowable until there is a bundle.
    const svc = await mockService();
    expect(await run(deps(["login", "--ad-hoc", "--service", service!.origin]))).toBe(ExitCode.Success);
    expect(svc.mints).toEqual([]);
  });

  it("mints without --ad-hoc once login recorded it", async () => {
    const svc = await mockService();
    await run(deps(["login", "--ad-hoc", "--service", service!.origin]));
    const ext = await makeExtensionDir();
    expect(await run(deps(signArgs(ext)))).toBe(ExitCode.Success);
    expect(svc.mints).toEqual([{ developerId: "team" }]);
  });

  it("still refuses to mint when nothing said ad-hoc", async () => {
    const svc = await mockService();
    const ext = await makeExtensionDir();
    expect(await run(deps(signArgs(ext)))).toBe(ExitCode.MissingCredential);
    expect(svc.mints).toEqual([]);
  });

  it("forgets the recorded mode at logout, so signing stops minting", async () => {
    const svc = await mockService();
    await run(deps(["login", "--ad-hoc", "--service", service!.origin]));
    expect(await run(deps(["logout", "--service", service!.origin]))).toBe(ExitCode.Success);
    const ext = await makeExtensionDir();
    expect(await run(deps(signArgs(ext)))).toBe(ExitCode.MissingCredential);
    expect(svc.mints).toEqual([]);
  });

  it("mints a second identity rather than reusing the first one's credential", async () => {
    // One developer, two identities, one service. Keying credentials by origin
    // alone made the second unsignable.
    const svc = await mockService();
    await run(deps(["login", "--ad-hoc", "--service", service!.origin]));
    await run(deps(signArgs(await makeExtensionDir())));

    const other = join(dir, "other");
    await mkdir(other, { recursive: true });
    await writeFile(join(other, "manifest.json"), '{"id":"team-labs.demo","version":"1.0.0","name":"Demo"}');
    expect(await run(deps(signArgs(other)))).toBe(ExitCode.Success);

    expect(svc.mints).toEqual([{ developerId: "team" }, { developerId: "team-labs" }]);
    expect(store.map.get(`${svc.origin}#team`)?.bearer).toBe("wxsa_minted");
    expect(store.map.get(`${svc.origin}#team-labs`)?.bearer).toBe("wxsa_minted");
  });

  it("replaces a stored token when `login --ad-hoc` follows it, and says so", async () => {
    // `login` sets what a service signs with. Leaving the token behind would
    // let it go on being resolved first, making the switch a silent no-op.
    const svc = await mockService();
    await run(deps(["login", "--token", "wxst_stored", "--service", service!.origin]));
    err = [];
    await run(deps(["login", "--ad-hoc", "--service", service!.origin]));
    expect(store.map.get(svc.origin)).toBeUndefined();
    expect(err.join("")).toContain("discarded the credential stored for");

    expect(await run(deps(signArgs(await makeExtensionDir())))).toBe(ExitCode.Success);
    expect(svc.mints).toEqual([{ developerId: "team" }]);
  });

  it("says nothing about discarding when there was no credential to discard", async () => {
    await mockService();
    await run(deps(["login", "--ad-hoc", "--service", service!.origin]));
    expect(err.join("")).not.toContain("discarded");
  });

  it("warns when --token signs instead of the stored credential", async () => {
    await mockService();
    await run(deps(["login", "--token", "wxst_stored", "--service", service!.origin]));
    err = [];
    await run(deps([...signArgs(await makeExtensionDir()), "--token", "wxst_passed"]));
    expect(err.join("")).toContain("--token is signing instead of the credential stored for");
  });

  it("stays quiet when an injected token has no stored credential to shadow", async () => {
    // The ordinary CI run: a token in the environment and an empty store. A
    // warning here would fire on every pipeline and mean nothing.
    await mockService();
    await run(
      deps(signArgs(await makeExtensionDir()), { env: { ACEWORKFLOW_TOKEN: "wxst_ci" } }),
    );
    expect(err.join("")).not.toContain("is signing instead of");
  });

  it("goes back to the token when `login --token` follows ad-hoc mode", async () => {
    const svc = await mockService();
    await run(deps(["login", "--ad-hoc", "--service", service!.origin]));
    await run(deps(["login", "--token", "wxst_stored", "--service", service!.origin]));

    expect(await run(deps(signArgs(await makeExtensionDir())))).toBe(ExitCode.Success);
    expect(svc.mints).toEqual([]);
  });
});

describe("sign", () => {
  const signArgs = (input: string, ...more: string[]) => [
    "sign",
    input,
    "--service",
    service!.origin,
    "--token",
    "wxst_test",
    ...more,
  ];

  it("signs a directory, uploads it, checks the result, and writes it to dist/", async () => {
    const svc = await startService();
    const ext = await makeExtensionDir();
    expect(await run(deps(signArgs(ext, "--roots", await rootsFile()))), err.join("")).toBe(ExitCode.Success);

    const outPath = join(dir, "dist", "demo-1.2.0.aceworkflow");
    const written = await readFile(outPath);
    expect(out.join("")).toBe(`signed team.demo 1.2.0 → ${outPath}\n`);
    const steps = err.map((line) => line.replace(/ {2,}/, " ").trimEnd()).filter((line) => /^[✓→↑]/.test(line));
    expect(steps).toEqual([
      `✓ packed ${ext} (2 entries)`,
      expect.stringMatching(/^↑ uploading \d+ B in 1 part$/),
      "✓ uploaded waiting for the service",
      "✓ submitted POST /signatures",
      `✓ signed extension-id=team.demo version=1.2.0 sha256=${sha256(written)}`,
      "✓ verified reference-verifier: ACCEPT",
      `→ wrote ${outPath}`,
    ]);

    // What was signed is what was uploaded, and the signed bundle is that with the block added.
    const [uploaded] = svc.uploaded as [Buffer];
    expect(svc.signatureRequests).toEqual([
      {
        manifest: Buffer.from(EXTENSION[1]!.bytes).toString("base64"),
        files: Object.fromEntries(EXTENSION.map(({ path, bytes }) => [path, sha256(bytes)])),
        bundleSize: uploaded.length,
      },
    ]);
    const centralDirectory = uploaded.readUInt32LE(uploaded.length - 6);
    expect(written.subarray(0, centralDirectory).equals(uploaded.subarray(0, centralDirectory))).toBe(true);
    // Neither the working file nor the saved ticket is left.
    expect(await readdir(join(dir, "dist"))).toEqual(["demo-1.2.0.aceworkflow"]);
    expect(await readdir(join(dir, "config", "uploads"))).toEqual([]);
  });

  it("signs a prebuilt bundle at once when the service asks for no upload, with one JSON object", async () => {
    const svc = await startService({ official: ["wxst_test"] });
    const outPath = join(dir, "o.aceworkflow");
    const argv = signArgs(await makeBundle(), "--no-verify", "--json", "-o", outPath);
    expect(await run(deps(argv, { stderrIsTTY: true }))).toBe(ExitCode.Success);
    expect(svc.requests).toEqual(["POST /signatures"]);
    expect(jsonOutput()).toEqual({
      command: "sign",
      output: outPath,
      ...IDENTITY,
      signedAt: FIXTURE_SIGNED_AT,
      bundleSha256: sha256(await readFile(outPath)),
      verified: null,
    });
    expect(err.join("")).toBe(`service: ${svc.origin} (overridden)\n`);
  });

  it("gives the same signed bundle for the same files, from a directory or a bundle", async () => {
    await startService();
    const [a, b] = [join(dir, "a.aceworkflow"), join(dir, "b.aceworkflow")];
    expect(await run(deps(signArgs(await makeExtensionDir(), "--no-verify", "-o", a)))).toBe(ExitCode.Success);
    expect(await run(deps(signArgs(await makeBundle(), "--no-verify", "-o", b)))).toBe(ExitCode.Success);
    expect((await readFile(a)).equals(await readFile(b))).toBe(true);
  });

  it("continues an interrupted upload when the command is run again", async () => {
    const svc = await startService({ partSize: 100 });
    const ext = await makeExtensionDir();
    svc.fault = (request) => (request.endsWith("/parts/3") ? "lost" : undefined);
    const outPath = join(dir, "o.aceworkflow");
    expect(await run(deps(signArgs(ext, "--no-verify", "-o", outPath)))).toBe(ExitCode.Generic);
    expect(err.join("")).toContain("run the same command again to continue the upload");
    expect(existsSync(outPath)).toBe(false);

    svc.fault = () => undefined;
    err = [];
    expect(await run(deps(signArgs(ext, "--no-verify", "-o", outPath)))).toBe(ExitCode.Success);
    expect(svc.count("POST /signatures")).toBe(1);
    expect(svc.count("PUT /uploads/<id>/parts/1")).toBe(1);
    expect(err.join("")).toMatch(/continuing after \d of \d parts/);
  });

  it("draws its progress over one line, on a terminal only", async () => {
    await startService();
    const argv = signArgs(await makeExtensionDir(), "--no-verify");
    await run(deps(argv));
    expect(err.join("")).not.toContain("\r");
    err = [];
    await run(deps(argv, { stderrIsTTY: true }));
    expect(err.join("")).toMatch(/\r\x1b\[K {2}packing [\d.]+ B of 70 B \(\d+%\)\r\x1b\[K✓ packed/);
    err = [];
    await run(deps([...argv, "--quiet"], { stderrIsTTY: true }));
    expect(err.join("")).not.toContain("\r");
  });

  it("skips self-verify with a warning when the roots resolve empty", async () => {
    await startService();
    const emptyRoots = join(dir, "empty-roots.json");
    await writeFile(emptyRoots, "[]");
    expect(await run(deps(signArgs(await makeExtensionDir(), "--roots", emptyRoots)))).toBe(ExitCode.Success);
    expect(err.join("")).toContain("self-verify skipped");
  });

  it("self-verify against the default production root rejects a foreign signature (exit 8)", async () => {
    // The fake service signs under the throwaway test root, which does not
    // chain to the embedded production root.
    await startService();
    const outPath = join(dir, "o.aceworkflow");
    expect(await run(deps(signArgs(await makeExtensionDir(), "-o", outPath)))).toBe(ExitCode.VerifyFailed);
    expect(existsSync(outPath)).toBe(false);
  });

  it("does not upload again when only the roots were wrong", async () => {
    const svc = await startService();
    const argv = signArgs(await makeExtensionDir());
    expect(await run(deps(argv))).toBe(ExitCode.VerifyFailed);
    expect(err.join("")).toContain("run the same command again with it in --roots");
    expect(await run(deps([...argv, "--roots", await rootsFile()])), err.join("")).toBe(ExitCode.Success);
    expect(svc.count("POST /signatures")).toBe(1);
    expect(svc.uploaded).toHaveLength(1);
    expect(await readdir(join(dir, "config", "uploads"))).toEqual([]);
  });

  it("keeps two runs with the same output apart", async () => {
    const svc = await startService();
    const ext = await makeExtensionDir();
    const outPath = join(dir, "o.aceworkflow");
    const argv = signArgs(ext, "--no-verify", "-o", outPath);
    svc.fault = (request, timesBefore) => (request.includes("/parts/") && timesBefore === 0 ? "lost" : undefined);
    const between: { exit?: number; output?: Buffer } = {};
    const sleep = async (): Promise<void> => {
      await writeFile(join(ext, "dist", "index.js"), "export const x = 2;\n");
      between.exit = await run(deps(argv));
      between.output = await readFile(outPath);
    };
    expect(await run(deps(argv, { sleep })), err.join("")).toBe(ExitCode.Success);
    expect(between.exit).toBe(ExitCode.Success);

    // Each run uploaded the files it had signed, and wrote them with the block.
    const contentOf = async (bytes: Buffer): Promise<Record<string, string>> => {
      const path = join(dir, "read.zip");
      await writeFile(path, bytes);
      return Object.fromEntries((await withZip(path, (zip) => zip.digest())).files);
    };
    const [first, second] = svc.signatureRequests.map(({ files }) => files);
    expect(first).not.toEqual(second);
    expect(await contentOf(svc.uploaded[0]!)).toEqual(second);
    expect(await contentOf(svc.uploaded[1]!)).toEqual(first);
    const block = { "_signature/block.json": expect.any(String) as string };
    expect(await contentOf(between.output!)).toEqual({ ...second, ...block });
    expect(await contentOf(await readFile(outPath))).toEqual({ ...first, ...block });
  });

  it("succeeds where the app-data folder cannot be reached", async () => {
    await startService();
    await writeFile(join(dir, "no-folder"), "");
    const argv = signArgs(await makeExtensionDir(), "--no-verify");
    expect(await run(deps(argv, { configDir: join(dir, "no-folder") })), err.join("")).toBe(ExitCode.Success);
  });

  it("does not take a missing route in mid-upload for an older service", async () => {
    const svc = await startService();
    svc.fault = (request) => (request.includes("/parts/") ? "unrouted" : undefined);
    expect(await run(deps(signArgs(await makeExtensionDir())))).toBe(ExitCode.Generic);
    expect(svc.requests).not.toContain("POST /submissions");
    expect(err.join("")).toContain("run the same command again to continue the upload");
  });

  it.each([
    ["another extension", { identity: { ...IDENTITY, extensionId: "team.other" } }, "extension team.other"],
    ["another file", { files: { "dist/index.js": sha256(Buffer.from("evil")), "manifest.json": sha256(Buffer.from("x")) } }, "file-hash-mismatch"],
  ])("refuses a signature for %s, without any roots", async (_, signsInstead, reason) => {
    const { origin } = await startService({ signsInstead });
    const outPath = join(dir, "o.aceworkflow");
    const argv = ["submit", await makeBundle(), "--service", origin, "--token", "wxst_test", "-o", outPath];
    expect(await run(deps(argv))).not.toBe(ExitCode.Success);
    expect(err.join("")).toContain(`the service signed something else: ${reason}`);
    expect(existsSync(outPath)).toBe(false);
  });

  it("does not pack the bundles it wrote into the signed directory before", async () => {
    const svc = await startService({ official: ["wxst_test"] });
    await makeExtensionDir();
    const argv = signArgs("ext", "--no-verify", "-o", join("ext", "dist", "demo.aceworkflow"));
    expect(await run(deps(argv))).toBe(ExitCode.Success);
    expect(await run(deps(argv))).toBe(ExitCode.Success);
    const [first, second] = svc.signatureRequests;
    expect(second).toEqual(first);
    expect(err.join("")).toContain("warning: left out 1 bundle (dist/demo.aceworkflow): ");
  });

  it.each<[string, () => Promise<string>, string, ExitCode]>([
    ["no archive", () => writeInput(Buffer.from("not a zip at all, but long enough")), "malformed-archive", ExitCode.Generic],
    ["a signed bundle", () => makeSignedBundle(), "already-signed", ExitCode.Generic],
    ["a bundle without a manifest", async () => writeInput(await zipOf([EXTENSION[0]!])), "manifest-missing", ExitCode.Generic],
    [
      "a manifest over 1 MiB",
      async () => writeInput(await zipOf([{ path: "manifest.json", bytes: Buffer.alloc(1024 * 1024 + 1, " ") }])),
      "manifest-invalid",
      ExitCode.ManifestInvalid,
    ],
  ])("refuses %s without asking the service", async (_, input, code, exit) => {
    const svc = await startService();
    expect(await run(deps(signArgs(await input(), "--json")))).toBe(exit);
    expect(jsonOutput()).toMatchObject({ code });
    expect(svc.requests).toEqual([]);
    if (existsSync(join(dir, "dist"))) expect(await readdir(join(dir, "dist"))).toEqual([]);
  });

  async function writeInput(bytes: Buffer): Promise<string> {
    const path = join(dir, "input.aceworkflow");
    await writeFile(path, bytes);
    return path;
  }

  it("passes on why the service turned a bundle down", async () => {
    const svc = await startService();
    svc.fault = () => ({ status: 413, code: "too-many-files" });
    expect(await run(deps(signArgs(await makeExtensionDir())))).toBe(ExitCode.BundleTooLarge);
    expect(err.join("")).toContain("error: refused: too-many-files");
  });

  describe("by a service that only takes whole bundles", () => {
    it("sends the bundle to POST /submissions", async () => {
      const svc = await startService({ legacy: true });
      const outPath = join(dir, "o.aceworkflow");
      const argv = signArgs(await makeExtensionDir(), "--roots", await rootsFile(), "-o", outPath);
      expect(await run(deps(argv)), err.join("")).toBe(ExitCode.Success);
      expect(svc.requests).toEqual(["POST /signatures", "POST /submissions"]);
      expect(err.join("")).toContain("✓ submitted     POST /submissions");
      expect(err.join("")).toContain("reference-verifier: ACCEPT");
      await withZip(outPath, async (zip) => {
        expect([...(await zip.digest()).files.keys()]).toEqual([
          ...EXTENSION.map(({ path }) => path),
          "_signature/block.json",
        ]);
      });
    });

    it.each([
      ["wxst_test", 33, "32.0 MiB"],
      ["wxsa_test", 17, "16.0 MiB when signing ad-hoc"],
    ])("explains its limits instead of sending too much with %s", async (token, mib, limit) => {
      const svc = await startService({ legacy: true });
      const ext = await makeExtensionDir();
      await writeFile(join(ext, "noise.bin"), randomBytes(mib * 1024 * 1024));
      expect(await run(deps(["sign", ext, "--service", svc.origin, "--token", token]))).toBe(ExitCode.BundleTooLarge);
      expect(err.join("")).toContain("this signing service still takes whole bundles only");
      expect(err.join("")).toContain(limit);
      expect(svc.requests).not.toContain("POST /submissions");
    });

    it("explains them when the bundle unpacks to too much", async () => {
      const svc = await startService({ legacy: true });
      const ext = await makeExtensionDir();
      await writeFile(join(ext, "zeros.bin"), "");
      await truncate(join(ext, "zeros.bin"), 97 * 1024 * 1024);
      expect(await run(deps(signArgs(ext, "--json")))).toBe(ExitCode.BundleTooLarge);
      expect(jsonOutput()).toMatchObject({ code: "bundle-too-large" });
      expect(svc.requests).not.toContain("POST /submissions");
    });
  });
});

describe("release", () => {
  const releaseArgs = (bundle: string, ...more: string[]) => [
    "release",
    bundle,
    "--service",
    service!.origin,
    "--token",
    "wxst_test",
    "--channel",
    "test",
    ...more,
  ];

  it("uploads a signed bundle and says where it was released", async () => {
    const svc = await startService({ partSize: 200 });
    const bundle = await makeSignedBundle();
    const bytes = await readFile(bundle);
    const argv = releaseArgs(bundle, "--roots", await rootsFile(), "--install-if-missing", "--json");
    expect(await run(deps(argv)), out.join("")).toBe(ExitCode.Success);
    const request = { extensionId: "team.demo", channel: "test", bundleSha256: sha256(bytes) };
    expect(svc.releaseRequests).toEqual([{ ...request, bundleSize: bytes.length, installIfMissing: true }]);
    expect(svc.uploaded[0]!.equals(bytes)).toBe(true);
    expect(jsonOutput()).toEqual({ command: "release", ...request, version: "1.2.0", sequence: 7, offered: true });
  });

  it("uploads nothing when the registry has the bundle already", async () => {
    const svc = await startService();
    const argv = releaseArgs(await makeSignedBundle(), "--roots", await rootsFile());
    expect(await run(deps(argv))).toBe(ExitCode.Success);
    svc.requests.length = 0;
    expect(await run(deps(argv))).toBe(ExitCode.Success);
    expect(svc.requests).toEqual(["POST /releases"]);
    expect(out.join("")).toContain("released team.demo 1.2.0 to test\n");
  });

  it("repeats a request that could not be answered", async () => {
    const svc = await startService();
    svc.fault = (request, timesBefore) =>
      request === "POST /releases" && timesBefore < 2 ? { status: 500, code: "index-not-published" } : undefined;
    expect(await run(deps(releaseArgs(await makeSignedBundle(), "--no-verify")))).toBe(ExitCode.Success);
    expect(svc.count("POST /releases")).toBe(3);
  });

  it.each<[string, () => Promise<string>, string]>([
    ["an unsigned bundle", () => makeBundle(), "not-signed"],
    [
      "a bundle changed after signing",
      async () => {
        const path = await makeSignedBundle();
        const file = await open(path, "r+");
        const at = (await readFile(path)).indexOf("export");
        await file.write(Buffer.from("import"), 0, 6, at);
        await file.close();
        return path;
      },
      "verify-rejected",
    ],
  ])("refuses %s before it is uploaded (exit 8)", async (_, bundle, code) => {
    const svc = await startService();
    const argv = releaseArgs(await bundle(), "--roots", await rootsFile(), "--json");
    expect(await run(deps(argv))).toBe(ExitCode.VerifyFailed);
    expect(jsonOutput()).toMatchObject({ code });
    expect(svc.requests).toEqual([]);
  });

  it.each([[[]], [["--channel", "beta"]]])("needs a channel that exists: %j", async (channel) => {
    const code = await run(deps(["release", await makeSignedBundle(), "--token", "wxst_test", ...channel]));
    expect(code).toBe(ExitCode.Usage);
    expect(err.join("")).toContain("--channel test or --channel production");
  });

  it("never mints an identity, which could not release", async () => {
    const svc = await startService();
    await run(deps(["login", "--ad-hoc", "--service", svc.origin]));
    const argv = ["release", await makeSignedBundle(), "--channel", "test", "--service", svc.origin];
    expect(await run(deps(argv))).toBe(ExitCode.MissingCredential);
    expect(await run(deps([...argv, "--ad-hoc"]))).toBe(ExitCode.Usage);
    expect(svc.mints).toEqual([]);
  });

  it("says so when the service cannot release yet", async () => {
    const svc = await startService({ legacy: true });
    expect(await run(deps(releaseArgs(await makeSignedBundle(), "--no-verify")))).toBe(ExitCode.Generic);
    expect(err.join("")).toContain(`the signing service at ${svc.origin} cannot release a bundle yet`);
  });
});

describe("service alias", () => {
  it("resolves --service <alias> from the config dir and names it in the banner", async () => {
    const configDir = join(dir, "cfg");
    await mkdir(configDir, { recursive: true });
    await writeFile(join(configDir, "config.json"), JSON.stringify({ services: { dev: "https://dev.example" } }));
    const ext = await makeExtensionDir();
    await run(deps(["pack", ext, "--service", "dev"], { configDir }));
    expect(err.join("")).toContain("dev → https://dev.example");
    expect(err.join("")).toContain("(overridden)");
  });

  it("errors on an unknown --service name with no matching alias", async () => {
    const ext = await makeExtensionDir();
    const code = await run(deps(["pack", ext, "--service", "staging"], { configDir: join(dir, "nonexistent") }));
    expect(code).toBe(ExitCode.Usage);
  });
});

describe("verify", () => {
  it("accepts a good bundle with an explicit root (exit 0)", async () => {
    const argv = ["verify", await makeSignedBundle(), "--roots", await rootsFile(), "--json"];
    expect(await run(deps(argv))).toBe(ExitCode.Success);
    expect(jsonOutput()).toEqual({ command: "verify", ok: true, ...IDENTITY, signedAt: FIXTURE_SIGNED_AT });
  });

  it("rejects a truncated bundle with exit 8", async () => {
    const bundle = join(dir, "bad.aceworkflow");
    await writeFile(bundle, "nonsense");
    expect(await run(deps(["verify", bundle, "--roots", await rootsFile()]))).toBe(ExitCode.VerifyFailed);
  });
});

describe("login / whoami / logout", () => {
  it("stores a token, reports it, then clears it", async () => {
    expect(await run(deps(["login", "--token", "wxst_stored", "--service", SERVICE]))).toBe(ExitCode.Success);
    expect(store.map.get(SERVICE)?.bearer).toBe("wxst_stored");

    out = [];
    expect(await run(deps(["whoami", "--service", SERVICE, "--json"]))).toBe(ExitCode.Success);
    const info = JSON.parse(out.join("")) as { kind: string; source: string };
    expect(info.kind).toBe("registered");
    expect(info.source).toBe("store");

    expect(await run(deps(["logout", "--service", SERVICE]))).toBe(ExitCode.Success);
    expect(store.map.has(SERVICE)).toBe(false);
  });

  it("whoami exits 3 when no credential is present", async () => {
    expect(await run(deps(["whoami", "--service", SERVICE]))).toBe(ExitCode.MissingCredential);
  });

  it("bare login refuses in a non-interactive session", async () => {
    const code = await run(deps(["login", "--service", SERVICE, "--json"], { stdinIsTTY: false, stdoutIsTTY: false }));
    expect(code).toBe(ExitCode.Usage);
    expect(JSON.parse(out.join("")) as { code: string }).toMatchObject({ code: "usage" });
  });

  it("refuses an empty --token instead of persisting an unusable credential", async () => {
    const code = await run(deps(["login", "--token", "  ", "--service", SERVICE, "--json"]));
    expect(code).toBe(ExitCode.Usage);
    expect(JSON.parse(out.join("")) as { code: string }).toMatchObject({ code: "usage" });
  });

  it("stores a --token trimmed of surrounding whitespace", async () => {
    const code = await run(deps(["login", "--token", "  wxst_padded  ", "--service", SERVICE]));
    expect(code).toBe(ExitCode.Success);
    expect(store.map.get(SERVICE)?.bearer).toBe("wxst_padded");
  });

  it("treats a truthy CI value as non-interactive even on a TTY", async () => {
    // With CI set, a bare login must refuse rather than prompt and hang a pipeline.
    const code = await run(
      deps(["login", "--service", SERVICE], { stdinIsTTY: true, stdoutIsTTY: true, env: { CI: "1" } }),
    );
    expect(code).toBe(ExitCode.Usage);
  });
});
