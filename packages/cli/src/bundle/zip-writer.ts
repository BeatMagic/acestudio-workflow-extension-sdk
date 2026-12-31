import type { FileHandle } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { crc32, createDeflateRaw, deflateRawSync } from "node:zlib";
import {
  CENTRAL_HEADER_SIZE,
  CENTRAL_SIG,
  chunkSizeFor,
  END_SIG,
  END_SIZE,
  LOCAL_HEADER_SIZE,
  LOCAL_SIG,
  METHOD_DEFLATE,
  METHOD_STORE,
  UINT16_MAX,
  UINT32_MAX,
  ZIP64_END_SIG,
  ZIP64_END_SIZE,
  ZIP64_EXTRA_ID,
  ZIP64_LOCATOR_SIG,
  ZIP64_LOCATOR_SIZE,
  ZipError,
} from "./zip-format";

/** The content of one entry. It may be read twice. */
export interface ZipSource {
  size: number;
  read(): AsyncIterable<Uint8Array> | Iterable<Uint8Array>;
}

/** An entry's data as it is in the archive, and what both of its headers say about it. */
export interface StoredData {
  method: number;
  crc: number;
  compressedSize: number;
  uncompressedSize: number;
  /** MS-DOS format. */
  time: number;
  date: number;
}

/** A larger file is stored as it is when this much of its beginning does not compress. */
const PROBE_SIZE = 1024 * 1024;

const FLAG_UTF8 = 0x0800;
const VERSION_DEFLATE = 20;
const VERSION_ZIP64 = 45;

/**
 * Writes a zip archive to a file, one entry after another, with only a piece of
 * an entry in memory. An entry's header is written after its data, into the
 * space kept for it, so no entry needs a data descriptor.
 *
 * The update registry takes a bundle only in this layout: entries from offset 0
 * on without gaps, the list of entries right behind them, no comment.
 *
 * The output depends only on what is added: the same input gives the same
 * bytes, which is what lets an interrupted upload continue.
 */
export class ZipWriter {
  readonly #file: FileHandle;
  /** The list of entries so far, one header each. */
  readonly #central: Uint8Array[] = [];
  #position = 0;

  constructor(file: FileHandle) {
    this.#file = file;
  }

  /** Deflates the content, or stores it where that is not smaller. */
  async add(path: string, source: ZipSource, modifiedAtSeconds: number): Promise<void> {
    const name = encodeName(path);
    const at = this.#position + localHeaderSize(name, source.size);
    let written = await this.#compress(path, source, at, await isWorthDeflating(source));
    if (written.method === METHOD_DEFLATE && written.compressedSize >= source.size) {
      written = await this.#compress(path, source, at, false);
    }
    await this.#seal(name, { ...written, uncompressedSize: source.size, ...dosDateTime(modifiedAtSeconds) });
  }

  /** Takes over an entry of another archive, compressed as it is there. */
  async copy(path: string, stored: StoredData, data: AsyncIterable<Uint8Array>): Promise<void> {
    const name = encodeName(path);
    let at = this.#position + localHeaderSize(name, stored.uncompressedSize, stored.compressedSize);
    for await (const chunk of data) {
      await writeAt(this.#file, chunk, at);
      at += chunk.length;
    }
    await this.#seal(name, stored);
  }

  /** Writes both headers of the entry whose data is already in place. */
  async #seal(name: Uint8Array, stored: StoredData): Promise<void> {
    const { compressedSize, uncompressedSize } = stored;
    const start = this.#position;
    const wideSizes = needsWideSizes(uncompressedSize, compressedSize);
    const wideOffset = start >= UINT32_MAX;
    // Everything from the version to the length of the name, which both headers have.
    const shared = Buffer.alloc(24);
    shared.writeUInt16LE(wideSizes || wideOffset ? VERSION_ZIP64 : VERSION_DEFLATE, 0);
    shared.writeUInt16LE(name.every((byte) => byte < 0x80) ? 0 : FLAG_UTF8, 2);
    shared.writeUInt16LE(stored.method, 4);
    shared.writeUInt16LE(stored.time, 6);
    shared.writeUInt16LE(stored.date, 8);
    shared.writeUInt32LE(stored.crc, 10);
    shared.writeUInt32LE(wideSizes ? UINT32_MAX : compressedSize, 14);
    shared.writeUInt32LE(wideSizes ? UINT32_MAX : uncompressedSize, 18);
    shared.writeUInt16LE(name.length, 22);
    const sizes = wideSizes ? [uncompressedSize, compressedSize] : [];

    const localExtra = zip64Extra(sizes);
    const local = Buffer.alloc(LOCAL_HEADER_SIZE);
    local.writeUInt32LE(LOCAL_SIG, 0);
    shared.copy(local, 4);
    local.writeUInt16LE(localExtra.length, 28);
    await writeAt(this.#file, Buffer.concat([local, name, localExtra]), start);

    const centralExtra = zip64Extra(wideOffset ? [...sizes, start] : sizes);
    const central = Buffer.alloc(CENTRAL_HEADER_SIZE);
    central.writeUInt32LE(CENTRAL_SIG, 0);
    central.writeUInt16LE(VERSION_DEFLATE, 4);
    shared.copy(central, 6);
    central.writeUInt16LE(centralExtra.length, 30);
    central.writeUInt32LE(wideOffset ? UINT32_MAX : start, 42);
    this.#central.push(Buffer.concat([central, name, centralExtra]));
    this.#position = start + local.length + name.length + localExtra.length + compressedSize;
  }

  /**
   * Writes the list of entries and ends the file there. More entries may be
   * added afterwards: they go where the list was, and this is called again.
   */
  async finish(): Promise<void> {
    const offset = this.#position;
    const central = Buffer.concat(this.#central);
    const entries = this.#central.length;
    const wide = entries >= UINT16_MAX || central.length >= UINT32_MAX || offset >= UINT32_MAX;
    const parts: Uint8Array[] = [central];
    if (wide) {
      const record = Buffer.alloc(ZIP64_END_SIZE + ZIP64_LOCATOR_SIZE);
      record.writeUInt32LE(ZIP64_END_SIG, 0);
      // Counted from after this field.
      record.writeBigUInt64LE(BigInt(ZIP64_END_SIZE - 12), 4);
      record.writeUInt16LE(VERSION_ZIP64, 12);
      record.writeUInt16LE(VERSION_ZIP64, 14);
      record.writeBigUInt64LE(BigInt(entries), 24);
      record.writeBigUInt64LE(BigInt(entries), 32);
      record.writeBigUInt64LE(BigInt(central.length), 40);
      record.writeBigUInt64LE(BigInt(offset), 48);
      record.writeUInt32LE(ZIP64_LOCATOR_SIG, ZIP64_END_SIZE);
      record.writeBigUInt64LE(BigInt(offset + central.length), ZIP64_END_SIZE + 8);
      record.writeUInt32LE(1, ZIP64_END_SIZE + 16);
      parts.push(record);
    }
    const end = Buffer.alloc(END_SIZE);
    end.writeUInt32LE(END_SIG, 0);
    end.writeUInt16LE(Math.min(entries, UINT16_MAX), 8);
    end.writeUInt16LE(Math.min(entries, UINT16_MAX), 10);
    end.writeUInt32LE(Math.min(central.length, UINT32_MAX), 12);
    end.writeUInt32LE(Math.min(offset, UINT32_MAX), 16);
    parts.push(end);
    const tail = Buffer.concat(parts);
    await writeAt(this.#file, tail, offset);
    // What was here before may have been longer.
    await this.#file.truncate(offset + tail.length);
  }

  async #compress(
    path: string,
    source: ZipSource,
    at: number,
    deflate: boolean,
  ): Promise<Pick<StoredData, "method" | "crc" | "compressedSize">> {
    let size = 0;
    let crc = 0;
    let position = at;
    async function* content(): AsyncGenerator<Uint8Array> {
      for await (const chunk of source.read()) {
        size += chunk.length;
        crc = crc32(chunk, crc);
        yield chunk;
      }
    }
    const store = async (chunks: AsyncIterable<Uint8Array>): Promise<void> => {
      for await (const chunk of chunks) {
        await writeAt(this.#file, chunk, position);
        position += chunk.length;
      }
    };
    if (deflate) await pipeline(content, createDeflateRaw({ chunkSize: chunkSizeFor(source.size) }), store);
    else await store(content());
    if (size !== source.size) throw new ZipError(`${path} changed while it was being read`);
    return { method: deflate ? METHOD_DEFLATE : METHOD_STORE, crc, compressedSize: position - at };
  }
}

/**
 * Whether to try. Deflating gigabytes of model weights or audio only to throw
 * the result away takes minutes, so for a large file its beginning decides.
 */
async function isWorthDeflating(source: ZipSource): Promise<boolean> {
  if (source.size <= PROBE_SIZE) return true;
  const chunks: Uint8Array[] = [];
  let length = 0;
  for await (const chunk of source.read()) {
    chunks.push(chunk);
    length += chunk.length;
    if (length >= PROBE_SIZE) break;
  }
  const probe = Buffer.concat(chunks).subarray(0, PROBE_SIZE);
  return deflateRawSync(probe).length < probe.length;
}

function encodeName(path: string): Uint8Array {
  const name = new TextEncoder().encode(path);
  if (name.length > UINT16_MAX) throw new ZipError(`entry path is too long: ${path}`);
  return name;
}

/** The zip64 record of a local header has both sizes or neither. */
function needsWideSizes(uncompressedSize: number, compressedSize: number): boolean {
  return uncompressedSize >= UINT32_MAX || compressedSize >= UINT32_MAX;
}

/** `compressedSize` may be left out where the data is only compressed if that makes it smaller. */
function localHeaderSize(name: Uint8Array, uncompressedSize: number, compressedSize = 0): number {
  return LOCAL_HEADER_SIZE + name.length + (needsWideSizes(uncompressedSize, compressedSize) ? 20 : 0);
}

/** Holds exactly the values that their own field is too small for, in the format's order. */
function zip64Extra(values: number[]): Buffer {
  if (values.length === 0) return Buffer.alloc(0);
  const extra = Buffer.alloc(4 + 8 * values.length);
  extra.writeUInt16LE(ZIP64_EXTRA_ID, 0);
  extra.writeUInt16LE(8 * values.length, 2);
  values.forEach((value, i) => extra.writeBigUInt64LE(BigInt(value), 4 + 8 * i));
  return extra;
}

/** MS-DOS date/time pair from Unix seconds, clamped to the format's 1980 floor. */
function dosDateTime(unixSeconds: number): { date: number; time: number } {
  const at = new Date(Math.max(unixSeconds, 315532800) * 1000);
  const date =
    ((Math.min(at.getUTCFullYear(), 2107) - 1980) << 9) | ((at.getUTCMonth() + 1) << 5) | at.getUTCDate();
  const time = (at.getUTCHours() << 11) | (at.getUTCMinutes() << 5) | (at.getUTCSeconds() >> 1);
  return { date, time };
}

/** One write may take less than it was given, on a full disk for one. */
async function writeAt(file: FileHandle, bytes: Uint8Array, position: number): Promise<void> {
  let written = 0;
  while (written < bytes.length) {
    const { bytesWritten } = await file.write(bytes, written, bytes.length - written, position + written);
    written += bytesWritten;
  }
}
