import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { writeManifestJson } from "@timedomain/acestudio-workflow-extension-sdk";
import { run } from "../src/app";
import { FileCredentialStore } from "../src/credentials/store";
import { ExitCode } from "../src/exit-codes";

/**
 * The real end-to-end driver (AC 4 of BeatMagic/ACE-Studio#1675): CLI → live signing service →
 * signed bundle → reference verifier. Everything else in this suite talks to a
 * fake service, so this is the only place the wire is actually exercised — and the
 * only place a client/service disagreement can surface before a developer hits
 * it.
 *
 * Two things it deliberately does not do:
 *
 * - **It does not hand-write the manifest.** The fixture goes through the SDK's
 *   `writeManifestJson`, which is the function every scaffolded extension's
 *   build calls. A hand-written fixture is how the service came to require a
 *   key the shipping toolchain never emitted while every test stayed green.
 * - **It does not skip verification.** The signed result is checked against the
 *   CLI's embedded production root, because every environment shares one root
 *   and differs only in its intermediate. `ACEWORKFLOW_E2E_ROOTS` overrides that
 *   for an environment with a root of its own; there is no path that signs
 *   without checking, since checking *is* the acceptance criterion.
 *
 * Skipped unless `ACEWORKFLOW_E2E=1`. Point it at an environment with
 * `ACEWORKFLOW_E2E_SERVICE`. It signs anonymously by default — an ad-hoc mint
 * needs no credential — under the developer id `ACEWORKFLOW_E2E_DEVELOPER_ID`
 * puts in the manifest; set `ACEWORKFLOW_TOKEN` instead to exercise the
 * registered path.
 *
 * The release tests need `ACEWORKFLOW_E2E_RELEASE_TOKEN`, a token that may
 * submit, and release `acestudio.e2e-dir` and `acestudio.e2e-zip` on the test
 * channel. They leave releases behind, so they are for a local service.
 */
const ENABLED = process.env.ACEWORKFLOW_E2E === "1";
const RELEASE_TOKEN = process.env.ACEWORKFLOW_E2E_RELEASE_TOKEN;

const DEVELOPER_ID = process.env.ACEWORKFLOW_E2E_DEVELOPER_ID ?? "aceworkflow-e2e";
const MIB = 1024 * 1024;

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "aceworkflow-e2e-"));
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

/** The bundle root, built the way `npm run build` builds one: the SDK
 * emits the manifest, so this fixture cannot drift from what a real
 * extension ships. */
async function buildExtension(id: string): Promise<string> {
  const bundleRoot = join(dir, "dist");
  await mkdir(join(bundleRoot, "assets"), { recursive: true });
  await writeManifestJson(
    {
      id,
      name: `E2E Demo ${id}`,
      version: "0.0.1",
      publisher: "ACE Studio CI",
      description: "Signed by the aceworkflow end-to-end driver.",
      lifecycle: "one-shot",
      capabilities: [],
      entry: "index.js",
    },
    bundleRoot,
  );
  await writeFile(join(bundleRoot, "index.js"), "export const answer = 42;\n");
  await writeFile(join(bundleRoot, "assets", "说明.txt"), "text\n".repeat(1000));
  return bundleRoot;
}

/** An extension of ours, which Studio may keep up to date. The SDK writes no `privileged` block. */
async function buildManagedExtension(id: string): Promise<string> {
  const bundleRoot = await buildExtension(id);
  const path = join(bundleRoot, "manifest.json");
  const manifest = JSON.parse(await readFile(path, "utf-8")) as Record<string, unknown>;
  await writeFile(path, JSON.stringify({ ...manifest, privileged: { managedUpdates: true } }));
  return bundleRoot;
}

/** Runs one command against the live service and returns everything it printed. */
async function aceworkflow(args: string[], env: NodeJS.ProcessEnv = process.env): Promise<string> {
  const service = process.env.ACEWORKFLOW_E2E_SERVICE;
  expect(service, "set ACEWORKFLOW_E2E_SERVICE").toBeDefined();
  const argv = [...args, "--service", service!, "-y"];
  if (process.env.ACEWORKFLOW_E2E_ROOTS !== undefined) argv.push("--roots", process.env.ACEWORKFLOW_E2E_ROOTS);
  const printed: string[] = [];
  const code = await run({
    argv,
    env,
    cwd: dir,
    out: (t) => printed.push(t),
    err: (t) => printed.push(t),
    // A private store and cache dir, so a CI run never reads or writes the
    // credentials or trust-registry cache this machine happens to have.
    store: new FileCredentialStore(join(dir, "credentials")),
    configDir: join(dir, "config"),
    stdinIsTTY: false,
    stdoutIsTTY: false,
  });
  const transcript = printed.join("");
  expect(code, transcript).toBe(ExitCode.Success);
  // The verify step is the acceptance criterion, so assert it ran rather
  // than inferring it from the exit code — `--no-verify` also exits 0.
  expect(transcript).toContain("reference-verifier: ACCEPT");
  return transcript;
}

describe.skipIf(!ENABLED)("sign against a live service", () => {
  // No token in the environment means the anonymous path, which is the one
  // every developer meets first. The identity comes from the manifest
  // (ADR 0098 §3), so there is nothing further to pass.
  const anonymously = process.env.ACEWORKFLOW_TOKEN === undefined ? ["--ad-hoc"] : [];

  it("signs a freshly packed extension, and the reference verifier accepts the result", async () => {
    const bundleRoot = await buildExtension(`${DEVELOPER_ID}.e2e-demo`);
    await aceworkflow(["sign", bundleRoot, "-o", join(dir, "signed.aceworkflow"), ...anonymously]);
  });

  // Not for a service that takes whole bundles only: this is over its limit.
  it("signs an extension that takes several parts to upload", { timeout: 120_000 }, async () => {
    const bundleRoot = await buildExtension(`${DEVELOPER_ID}.e2e-demo`);
    await writeFile(join(bundleRoot, "assets", "noise.bin"), randomBytes(40 * MIB));
    const signed = join(dir, "signed.aceworkflow");
    const transcript = await aceworkflow(["sign", bundleRoot, "-o", signed, ...anonymously]);
    expect(transcript).toMatch(/uploading .* in 3 parts/);
  });
});

describe.skipIf(!ENABLED || RELEASE_TOKEN === undefined)("release to a live registry", () => {
  const env = { ...process.env, ACEWORKFLOW_TOKEN: RELEASE_TOKEN };

  async function signAndRelease(input: string): Promise<void> {
    const signed = join(dir, "signed.aceworkflow");
    await aceworkflow(["sign", input, "-o", signed], env);
    const transcript = await aceworkflow(["release", signed, "--channel", "test"], env);
    expect(transcript).toMatch(/released acestudio\.e2e-\w+ 0\.0\.1 to test/);
  }

  it("releases a bundle signed from a directory", { timeout: 60_000 }, async () => {
    await signAndRelease(await buildManagedExtension("acestudio.e2e-dir"));
  });

  // The zip tool writes directory entries and extra fields, and here a comment
  // and something in front of the archive as well.
  it("releases a bundle signed from an archive of the zip tool", { timeout: 60_000 }, async () => {
    const bundleRoot = await buildManagedExtension("acestudio.e2e-zip");
    const zipped = join(dir, "zipped.aceworkflow");
    const exec = promisify(execFile);
    await exec("zip", ["-r", zipped, "."], { cwd: bundleRoot });
    const commented = exec("zip", ["-z", zipped]);
    commented.child.stdin!.end("a comment\n");
    await commented;
    await signAndRelease(zipped);
  });
});
