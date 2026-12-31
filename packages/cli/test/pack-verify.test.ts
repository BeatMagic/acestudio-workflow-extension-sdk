import { existsSync } from "node:fs";
import { mkdtemp, mkdir, open, readdir, readFile, rm, symlink, utimes, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { deriveBundleName, deriveDeveloperId } from "../src/bundle/manifest";
import { listSourceTree, PackError, packTree, readTreeManifest } from "../src/bundle/pack";
import { withWorkingFile } from "../src/bundle/working-file";
import { ZipWriter } from "../src/bundle/zip-writer";
import { defaultRoots, loadRoots } from "../src/verify/roots";
import { verifyBundle, type VerifyResult } from "../src/verify/verify";
import {
  FIXTURE_SIGNED_AT,
  makeTestSigner,
  rootsFileContent,
  rootsOf,
  signFiles,
  withZipOf,
  type TestSigner,
  type ZipFile,
} from "./fixtures";

const MANIFEST = '{"id":"team.demo","version":"1.2.0","displayName":"Demo"}';
const IDENTITY = { extensionId: "team.demo", developerId: "team", version: "1.2.0" };

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "aceworkflow-pack-"));
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
  vi.restoreAllMocks();
});

async function writeTree(): Promise<void> {
  await writeFile(join(dir, "manifest.json"), MANIFEST);
  await mkdir(join(dir, "dist"), { recursive: true });
  await writeFile(join(dir, "dist", "index.js"), "export const x = 1;\n");
}

describe("pack", () => {
  it("lists a source tree as sorted POSIX paths, with sizes", async () => {
    await writeTree();
    const tree = await listSourceTree(dir);
    expect(tree.files.map(({ path, size }) => [path, size])).toEqual([
      ["dist/index.js", 20],
      ["manifest.json", MANIFEST.length],
    ]);
    const manifest = await readTreeManifest(tree);
    expect(deriveBundleName(manifest)).toBe("demo-1.2.0.aceworkflow");
    expect(deriveDeveloperId(manifest)).toBe("team");
  });

  it("leaves out symbolic links, to files and to directories, and lists them", async () => {
    await writeTree();
    await symlink(join(dir, "manifest.json"), join(dir, "dist", "link.json"));
    await symlink(join(dir, "dist"), join(dir, "linked"));
    const tree = await listSourceTree(dir);
    expect(tree.files.map(({ path }) => path)).toEqual(["dist/index.js", "manifest.json"]);
    expect(tree.symlinks.sort()).toEqual(["dist/link.json", "linked"]);
  });

  it("does not pack what an interrupted run left behind", async () => {
    await writeTree();
    await writeFile(join(dir, "dist", ".aceworkflow-demo-1.2.0.aceworkflow.0a1b2c3d.partial"), "half a bundle");
    expect((await listSourceTree(dir)).files).toHaveLength(2);
  });

  it("refuses a tree carrying a reserved _signature entry", async () => {
    await mkdir(join(dir, "_signature"), { recursive: true });
    await writeFile(join(dir, "_signature", "block.json"), "{}");
    await expect(listSourceTree(dir)).rejects.toBeInstanceOf(PackError);
  });

  it("refuses an empty directory", async () => {
    await expect(listSourceTree(dir)).rejects.toBeInstanceOf(PackError);
  });

  it("gives no manifest when there is none, or one the service would not take", async () => {
    await writeFile(join(dir, "a.txt"), "a");
    expect(await readTreeManifest(await listSourceTree(dir))).toBeNull();
    await writeFile(join(dir, "manifest.json"), Buffer.alloc(1024 * 1024 + 1, " "));
    expect(await readTreeManifest(await listSourceTree(dir))).toBeNull();
  });

  it("produces identical bytes for identical trees, and reports each byte once", async () => {
    await writeTree();
    await writeFile(join(dir, "large.bin"), Buffer.alloc(3 * 1024 * 1024, "large"));
    const tree = await listSourceTree(dir);
    const pack = async (name: string): Promise<{ bytes: Buffer; reported: number }> => {
      const path = join(dir, name);
      const file = await open(path, "wx");
      let reported = 0;
      await packTree(tree, new ZipWriter(file), (bytes) => (reported += bytes));
      await file.close();
      return { bytes: await readFile(path), reported };
    };
    const first = await pack("a.zip");
    const second = await pack("b.zip");
    expect(first.bytes.equals(second.bytes)).toBe(true);
    expect(first.reported).toBe(tree.files.reduce((sum, { size }) => sum + size, 0));
  });
});

describe("the working file", () => {
  it("is next to the output, and gone when the work fails", async () => {
    let used = "";
    const attempt = withWorkingFile(join(dir, "new", "out.aceworkflow"), async (path) => {
      used = path;
      await writeFile(path, "half a bundle");
      throw new Error("no luck");
    });
    await expect(attempt).rejects.toThrow("no luck");
    expect(used.startsWith(join(dir, "new"))).toBe(true);
    expect(await readdir(join(dir, "new"))).toEqual([]);
  });

  it("deletes what a killed run left there, but not what another run is using", async () => {
    const abandoned = ".aceworkflow-a.0a1b2c3d.partial";
    const inUse = ".aceworkflow-a.4e5f6071.partial";
    for (const name of [abandoned, inUse]) await writeFile(join(dir, name), "half a bundle");
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    await utimes(join(dir, abandoned), threeDaysAgo, threeDaysAgo);
    await withWorkingFile(join(dir, "a"), async (path) => {
      await writeFile(path, "");
      expect((await readdir(dir)).sort()).toEqual([inUse, basename(path)].sort());
    });
  });

  it("is gone when the user interrupts, and the signal takes its usual course", async () => {
    const kill = vi.spyOn(process, "kill").mockReturnValue(true);
    const before = process.listenerCount("SIGINT");
    await withWorkingFile(join(dir, "out.aceworkflow"), async (path) => {
      await writeFile(path, "half a bundle");
      process.emit("SIGINT", "SIGINT");
      expect(existsSync(path)).toBe(false);
      expect(kill).toHaveBeenCalledWith(process.pid, "SIGINT");
    });
    expect(process.listenerCount("SIGINT")).toBe(before);
  });
});

describe("verify", () => {
  const files: ZipFile[] = [
    { path: "manifest.json", bytes: Buffer.from(MANIFEST) },
    { path: "dist/index.js", bytes: Buffer.from("export const x = 1;\n") },
  ];
  let signer: TestSigner;
  beforeEach(async () => {
    signer = await makeTestSigner();
  });

  const verdictOn = (signed: ZipFile[]): Promise<VerifyResult> =>
    withZipOf(signed, FIXTURE_SIGNED_AT, (path) => verifyBundle(path, rootsOf(signer)));

  it("accepts a bundle signed under a trusted root", async () => {
    const result = await verdictOn(await signFiles(signer, files, IDENTITY));
    expect(result).toMatchObject({ ok: true, verdict: { payload: { ...IDENTITY, signedAt: FIXTURE_SIGNED_AT } } });
  });

  it.each<[string, (signed: ZipFile[]) => ZipFile[], object]>([
    [
      "a file altered after signing",
      (signed) => signed.map((f) => (f.path === "dist/index.js" ? { ...f, bytes: Buffer.from("evil") } : f)),
      { reason: "file-hash-mismatch", detail: "dist/index.js" },
    ],
    [
      "a file added after signing",
      (signed) => [...signed, { path: "extra.js", bytes: Buffer.from("evil") }],
      { reason: "unlisted-file", detail: "extra.js" },
    ],
    [
      "a file removed after signing",
      (signed) => signed.filter((f) => f.path !== "dist/index.js"),
      { reason: "missing-file", detail: "dist/index.js" },
    ],
    [
      "no signature",
      (signed) => signed.filter((f) => f.path !== "_signature/block.json"),
      { reason: "missing-signature-block" },
    ],
  ])("rejects %s", async (_, change, verdict) => {
    const signed = await signFiles(signer, files, IDENTITY);
    expect(await verdictOn(change(signed))).toEqual({ ok: false, verdict: { ok: false, ...verdict } });
  });

  it("reports a malformed archive distinctly from a verdict", async () => {
    await writeFile(join(dir, "bad"), new Uint8Array([1, 2, 3, 4]));
    expect(await verifyBundle(join(dir, "bad"), [])).toMatchObject({ ok: false, malformed: expect.any(String) });
  });
});

describe("roots", () => {
  it("exposes the embedded production root as the default trust anchor", () => {
    const roots = defaultRoots();
    expect(roots.some((root) => root.keyId === "root-1")).toBe(true);
    expect(roots[0]!.publicKey).toHaveLength(32);
  });

  it("loads a base64 root file", async () => {
    const path = join(dir, "roots.json");
    await writeFile(path, rootsFileContent(await makeTestSigner()));
    const roots = await loadRoots(path);
    expect(roots).toHaveLength(1);
    expect(roots[0]!.keyId).toBe("root-1");
    expect(roots[0]!.publicKey).toHaveLength(32);
  });
});
