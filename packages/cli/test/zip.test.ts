import { randomBytes } from "node:crypto";
import { mkdtemp, open, readFile, rm, stat, writeFile, type FileHandle } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { crc32, deflateRawSync } from "node:zlib";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ZipError } from "../src/bundle/zip-format";
import { withZip } from "../src/bundle/zip-reader";
import { ZipWriter } from "../src/bundle/zip-writer";
import { sha256, zipOf, type ZipFile } from "./fixtures";

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "aceworkflow-zip-"));
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

function file(path: string, content: string | Uint8Array): ZipFile {
  return { path, bytes: typeof content === "string" ? Buffer.from(content) : content };
}

async function saved(bytes: Uint8Array): Promise<string> {
  const path = join(dir, "bundle.aceworkflow");
  await writeFile(path, bytes);
  return path;
}

async function digestOf(bytes: Uint8Array): Promise<Record<string, string>> {
  return withZip(await saved(bytes), async (zip) => Object.fromEntries((await zip.digest()).files));
}

function digestsOf(files: readonly ZipFile[]): Record<string, string> {
  return Object.fromEntries(files.map(({ path, bytes }) => [path, sha256(bytes)]));
}

/** An entry as another tool may write it. Every field may be made to lie. */
interface ForeignEntry {
  name: string;
  /** What the archive holds: `content` deflated, unless given. */
  data?: Uint8Array;
  content?: string;
  method?: number;
  flags?: number;
  crc?: number;
  compressedSize?: number;
  uncompressedSize?: number;
  /** Set in the local header only, where they differ from the central one. */
  local?: { name?: string; crc?: number; extra?: Uint8Array };
  centralExtra?: Uint8Array;
  /** Bytes between this entry and the one before. */
  gap?: Uint8Array;
  /** Where the central directory says the entry is, if not where it is. */
  offset?: number;
}

/** Builds an archive by hand, since this package's own writer makes only tidy ones. */
function foreignZip(entries: ForeignEntry[], { comment = "", tail = "" } = {}): Buffer {
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let position = 0;
  const push = (bytes: Uint8Array): void => {
    parts.push(bytes);
    position += bytes.length;
  };
  for (const entry of entries) {
    const content = Buffer.from(entry.content ?? "");
    const method = entry.method ?? 8;
    const data = entry.data ?? (method === 8 ? deflateRawSync(content) : content);
    const flags = entry.flags ?? 0;
    const crc = entry.crc ?? crc32(content);
    const compressed = entry.compressedSize ?? data.length;
    const uncompressed = entry.uncompressedSize ?? content.length;
    const described = (flags & 0x0008) !== 0;
    push(entry.gap ?? new Uint8Array(0));
    const offset = entry.offset ?? position;

    const localName = Buffer.from(entry.local?.name ?? entry.name);
    const localExtra = entry.local?.extra ?? new Uint8Array(0);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(flags, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt32LE(0x5a8b6c4d, 10);
    local.writeUInt32LE(described ? 0 : (entry.local?.crc ?? crc), 14);
    local.writeUInt32LE(described ? 0 : compressed, 18);
    local.writeUInt32LE(described ? 0 : uncompressed, 22);
    local.writeUInt16LE(localName.length, 26);
    local.writeUInt16LE(localExtra.length, 28);
    push(Buffer.concat([local, localName, localExtra, data]));
    if (described) {
      const descriptor = Buffer.alloc(16);
      descriptor.writeUInt32LE(0x08074b50, 0);
      descriptor.writeUInt32LE(crc, 4);
      descriptor.writeUInt32LE(compressed, 8);
      descriptor.writeUInt32LE(uncompressed, 12);
      push(descriptor);
    }

    const name = Buffer.from(entry.name);
    const extra = entry.centralExtra ?? new Uint8Array(0);
    const header = Buffer.alloc(46);
    header.writeUInt32LE(0x02014b50, 0);
    header.writeUInt16LE(20, 6);
    header.writeUInt16LE(flags, 8);
    header.writeUInt16LE(method, 10);
    header.writeUInt32LE(0x5a8b6c4d, 12);
    header.writeUInt32LE(crc, 16);
    header.writeUInt32LE(compressed, 20);
    header.writeUInt32LE(uncompressed, 24);
    header.writeUInt16LE(name.length, 28);
    header.writeUInt16LE(extra.length, 30);
    header.writeUInt32LE(offset, 42);
    central.push(Buffer.concat([header, name, extra]));
  }
  push(Buffer.from(tail));
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(position, 16);
  end.writeUInt16LE(Buffer.byteLength(comment), 20);
  return Buffer.concat([...parts, directory, end, Buffer.from(comment)]);
}

/**
 * Reads an archive by its local headers alone, front to back, and returns the
 * compressed data of each entry. Fails unless entries, central directory and end
 * record follow each other without a byte in between or behind.
 */
function tidyEntries(bytes: Buffer): Record<string, string> {
  const found: Record<string, string> = {};
  let at = 0;
  while (bytes.readUInt32LE(at) === 0x04034b50) {
    expect(bytes.readUInt16LE(at + 6) & 0x0008, "data descriptor").toBe(0);
    const nameLength = bytes.readUInt16LE(at + 26);
    const start = at + 30 + nameLength + bytes.readUInt16LE(at + 28);
    const end = start + bytes.readUInt32LE(at + 18);
    found[bytes.toString("utf-8", at + 30, at + 30 + nameLength)] = bytes.toString("hex", start, end);
    at = end;
  }
  const directory = at;
  while (bytes.readUInt32LE(at) === 0x02014b50) {
    at += 46 + bytes.readUInt16LE(at + 28) + bytes.readUInt16LE(at + 30) + bytes.readUInt16LE(at + 32);
  }
  expect(bytes.readUInt32LE(at)).toBe(0x06054b50);
  expect(bytes.readUInt32LE(at + 16)).toBe(directory);
  expect(bytes.readUInt16LE(at + 20), "comment").toBe(0);
  expect(at + 22).toBe(bytes.length);
  return found;
}

/** Writes with `fill`, then hands the finished archive to `use`. */
async function written<T>(fill: (writer: ZipWriter) => Promise<void>, use: (path: string) => Promise<T>): Promise<T> {
  const path = join(dir, "written.aceworkflow");
  const handle = await open(path, "wx");
  try {
    const writer = new ZipWriter(sparse(handle));
    await fill(writer);
    await writer.finish();
  } finally {
    await handle.close();
  }
  return use(path);
}

/** Leaves out writes of nothing but zeros, so that gigabytes of them take no space on the disk. */
function sparse(handle: FileHandle): FileHandle {
  return new Proxy(handle, {
    get(target, key) {
      if (key === "write") {
        return async (bytes: Uint8Array, offset: number, length: number, position: number) =>
          length === ZEROS.length && ZEROS.equals(bytes.subarray(offset, offset + length))
            ? { bytesWritten: length }
            : target.write(bytes, offset, length, position);
      }
      const value: unknown = Reflect.get(target, key, target);
      return typeof value === "function" ? (value.bind(target) as unknown) : value;
    },
  });
}

const ZEROS = Buffer.alloc(1024 * 1024);
const GIB = 1024 ** 3;

/** An entry of zeros, stored. Its checksum is not worked out: these tests never read it. */
async function addZeros(writer: ZipWriter, path: string, size: number): Promise<void> {
  async function* zeros(): AsyncGenerator<Uint8Array> {
    for (let left = size; left > 0; left -= ZEROS.length) yield ZEROS.subarray(0, left);
  }
  await writer.copy(path, { method: 0, crc: 0, compressedSize: size, uncompressedSize: size, time: 0, date: 33 }, zeros());
}

describe("writing and reading", () => {
  const files = [
    file("manifest.json", '{"id":"team.demo","version":"1.0.0"}'),
    file("dist/index.js", "x".repeat(4096)),
    file("dist/空.txt", ""),
    file("assets/noise.bin", randomBytes(300_000)),
  ];

  it("gives back what was written, and hashes the archive along the way", async () => {
    const bytes = await zipOf(files);
    await withZip(await saved(bytes), async (zip) => {
      expect(zip.entries.map((entry) => entry.path)).toEqual(files.map((entry) => entry.path));
      const { sha256: whole, files: digests } = await zip.digest();
      expect(whole).toBe(sha256(bytes));
      expect(Object.fromEntries(digests)).toEqual(digestsOf(files));
      for (const { path, bytes: content } of files) {
        expect(sha256((await zip.read(path, content.length))!), path).toBe(sha256(content));
      }
      expect(await zip.read("absent", 10)).toBeNull();
      await expect(zip.read("dist/index.js", 4095)).rejects.toThrow("larger than 4095 bytes");
    });
  });

  it("reports every byte it reads", async () => {
    const bytes = await zipOf(files);
    let reported = 0;
    await withZip(await saved(bytes), (zip) => zip.digest((count) => (reported += count)));
    expect(reported).toBe(bytes.length);
  });

  it("writes the same bytes for the same files, and others for another time", async () => {
    const first = await zipOf(files);
    expect((await zipOf(files)).equals(first)).toBe(true);
    expect((await zipOf(files, 1_700_000_000)).equals(first)).toBe(false);
  });

  it("stores what deflate would not make smaller, whatever its size", async () => {
    const mixed = Buffer.concat([randomBytes(1024 * 1024), Buffer.alloc(1024 * 1024)]);
    const bytes = await zipOf([
      file("text", "x".repeat(4096)),
      file("noise", randomBytes(4096)),
      file("large noise", randomBytes(3 * 1024 * 1024)),
      file("large text", Buffer.alloc(3 * 1024 * 1024, "text")),
      file("large, noise at first", mixed),
    ]);
    await withZip(await saved(bytes), async (zip) => {
      expect(zip.entries.map((entry) => entry.method)).toEqual([8, 0, 0, 8, 0]);
      await zip.digest();
    });
  });

  it("goes on after it was finished, in the place of the old list of entries", async () => {
    const [first, ...others] = files as [ZipFile, ...ZipFile[]];
    const add = (writer: ZipWriter, { path, bytes }: ZipFile): Promise<void> =>
      writer.add(path, { size: bytes.length, read: () => [bytes] }, 0);
    await written(
      async (writer) => {
        await add(writer, first);
        await writer.finish();
        for (const other of others) await add(writer, other);
      },
      async (path) => expect((await readFile(path)).equals(await zipOf(files))).toBe(true),
    );
  });

  it("notices a file that changes while it is being packed", async () => {
    await expect(
      written(
        (writer) => writer.add("a", { size: 5, read: () => [Buffer.from("four")] }, 0),
        () => Promise.resolve(),
      ),
    ).rejects.toThrow("a changed while it was being read");
  });
});

describe("zip64", () => {
  it("holds more entries than the format's first version can count", { timeout: 60_000 }, async () => {
    const count = 70_000;
    await written(
      async (writer) => {
        for (let i = 0; i < count; i += 1) {
          await writer.copy(`f${i}`, { method: 0, crc: 0, compressedSize: 0, uncompressedSize: 0, time: 0, date: 33 }, nothing());
        }
      },
      (path) =>
        withZip(path, async (zip) => {
          expect(zip.entries).toHaveLength(count);
          expect((await zip.digest()).files.size).toBe(count);
        }),
    );
  });

  it("holds a file over 4 GiB, and files behind it", async () => {
    const size = 5 * GIB + 7;
    await written(
      async (writer) => {
        await addZeros(writer, "model.bin", size);
        await writer.add("manifest.json", { size: 2, read: () => [Buffer.from("{}")] }, 0);
      },
      async (path) => {
        expect((await stat(path)).size).toBeGreaterThan(size);
        await withZip(path, async (zip) => {
          expect(zip.entries.map((entry) => [entry.path, entry.uncompressedSize])).toEqual([
            ["model.bin", size],
            ["manifest.json", 2],
          ]);
          expect(zip.entries[1]!.localOffset).toBeGreaterThan(size);
          expect(Buffer.from((await zip.read("manifest.json", 2))!).toString()).toBe("{}");
        });
      },
    );
  });

  it("refuses a zip64 record that disagrees with the old one", async () => {
    await written(
      async (writer) => {
        await addZeros(writer, "model.bin", 5 * GIB);
      },
      async (path) => {
        const handle = await open(path, "r+");
        const { size } = await handle.stat();
        // The count in the end record, which has room for the true one.
        await handle.write(Buffer.from([2, 0, 2, 0]), 0, 4, size - 14);
        await handle.close();
        await expect(withZip(path, () => Promise.resolve())).rejects.toThrow("zip64 record disagrees");
      },
    );
  });
});

async function* nothing(): AsyncGenerator<Uint8Array> {}

describe("archives from other tools", () => {
  const untidy = foreignZip(
    [
      { name: "manifest.json", content: '{"id":"team.demo"}', gap: Buffer.from("#!/bin/sh\n") },
      { name: "dist/", method: 0 },
      // An empty deflate stream has two bytes.
      { name: "assets/", data: Buffer.from([3, 0]) },
      { name: "dist/index.js", content: "x".repeat(500), flags: 0x0008, local: { extra: Buffer.from("UT\x01\x00x") } },
      { name: "dist/说明.txt", content: "plain", method: 0, gap: Buffer.from("forgotten") },
    ],
    { comment: "made by hand", tail: "between" },
  );

  it("reads past gaps, comments, descriptors, extra fields and empty directory entries", async () => {
    expect(await digestOf(untidy)).toEqual({
      "manifest.json": sha256(Buffer.from('{"id":"team.demo"}')),
      "dist/index.js": sha256(Buffer.from("x".repeat(500))),
      "dist/说明.txt": sha256(Buffer.from("plain")),
    });
  });

  it("copies them into a tidy archive with the compressed data as it was", async () => {
    const source = await saved(untidy);
    await written(
      (writer) => withZip(source, (zip) => zip.copyTo(writer)),
      async (path) => {
        const copy = await readFile(path);
        expect(tidyEntries(copy)).toEqual({
          "manifest.json": deflateRawSync('{"id":"team.demo"}').toString("hex"),
          "dist/index.js": deflateRawSync("x".repeat(500)).toString("hex"),
          "dist/说明.txt": Buffer.from("plain").toString("hex"),
        });
        // The time the other tool gave the files is kept too.
        expect(copy.readUInt32LE(10)).toBe(0x5a8b6c4d);
        expect(await digestOf(copy)).toEqual(await digestOf(untidy));
      },
    );
  });

  const deflated = deflateRawSync("content");
  it.each<[string, ForeignEntry[], string]>([
    ["a file named twice", [{ name: "a" }, { name: "a" }], "duplicate entry path: a"],
    ["an encrypted file", [{ name: "a", flags: 1 }], "encrypted"],
    ["another compression method", [{ name: "a", method: 12 }], "unsupported compression method 12"],
    ["a directory with content", [{ name: "a/", content: "x" }], "directory entry carries data"],
    ["another checksum", [{ name: "a", content: "x", crc: 1 }], "entry checksum mismatch: a"],
    ["data that is not deflate", [{ name: "a", content: "x", data: Buffer.from([7, 7, 7]) }], "not valid deflate"],
    ["deflate data that ends early", [{ name: "a", content: "content", data: deflated.subarray(0, 4) }], "not valid deflate"],
    [
      "bytes behind the deflate data",
      [{ name: "a", content: "content", data: Buffer.concat([deflated, Buffer.from("hidden")]) }],
      "hidden behind the end",
    ],
    [
      "very many of them",
      [{ name: "a", content: "content", data: Buffer.concat([deflated, randomBytes(3 * 1024 * 1024)]) }],
      "hidden behind the end",
    ],
    ["more content than declared", [{ name: "a", content: "content", uncompressedSize: 6 }], "past its declared size"],
    [
      "much more of it",
      [{ name: "a", content: "x".repeat(3 * 1024 * 1024), uncompressedSize: 6 }],
      "past its declared size",
    ],
    ["less content than declared", [{ name: "a", content: "content", uncompressedSize: 8 }], "short of its declared size"],
    ["two sizes for stored data", [{ name: "a", method: 0, content: "x", uncompressedSize: 2 }], "stored entry size mismatch"],
    ["another name in the local header", [{ name: "a", local: { name: "b" } }], "local header disagrees"],
    ["another checksum in the local header", [{ name: "a", local: { crc: 5 } }], "local header disagrees"],
    ["entries over each other", [{ name: "a", content: "x" }, { name: "b", offset: 0 }], "entries overlap"],
    ["an entry that starts outside", [{ name: "a", offset: 5000 }], "out of bounds"],
    ["an extra field cut short", [{ name: "a", centralExtra: Buffer.from([1, 0, 8, 0, 1]) }], "malformed extra field"],
    [
      "a zip64 record nothing asks for",
      [{ name: "a", centralExtra: Buffer.from([1, 0, 8, 0, 1, 0, 0, 0, 0, 0, 0, 0]) }],
      "zip64 field disagrees",
    ],
  ])("refuses %s", async (_, entries, message) => {
    const attempt = digestOf(foreignZip(entries));
    await expect(attempt).rejects.toBeInstanceOf(ZipError);
    await expect(attempt).rejects.toThrow(message);
  });

  it("refuses a name that is not UTF-8", async () => {
    const bytes = foreignZip([{ name: "aa" }]);
    const patched = Buffer.from(bytes.toString("latin1").replaceAll("aa", "\xff\xfe"), "latin1");
    await expect(digestOf(patched)).rejects.toThrow("entry name is not valid UTF-8");
  });

  it("refuses an archive cut short, at any length", async () => {
    const bytes = await zipOf([file("manifest.json", "{}")]);
    for (let length = 0; length < bytes.length; length += 1) {
      await expect(digestOf(bytes.subarray(0, length)), `${length} bytes`).rejects.toBeInstanceOf(ZipError);
    }
  });

  it("refuses an archive with bytes behind its end", async () => {
    const bytes = Buffer.concat([await zipOf([file("manifest.json", "{}")]), Buffer.from("more")]);
    await expect(digestOf(bytes)).rejects.toThrow("no end-of-central-directory record found");
  });
});
