import { createHash } from "node:crypto";
import { open, type FileHandle } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { crc32, createInflateRaw } from "node:zlib";
import {
  CENTRAL_HEADER_SIZE,
  CENTRAL_SIG,
  CHUNK_SIZE,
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
import type { StoredData, ZipWriter } from "./zip-writer";

/** One file of the archive. */
export interface ZipEntry extends StoredData {
  path: string;
  localOffset: number;
}

export interface ZipDigests {
  /** Of the whole archive, in lowercase hex. */
  sha256: string;
  /** Path to SHA-256 of the unpacked file. */
  files: Map<string, string>;
}

/** Told how many more bytes have been dealt with. */
export type OnBytes = (bytes: number) => void;

const MAX_COMMENT = 0xffff;
const FLAG_ENCRYPTED = 0x0001;
/** Sizes and checksum follow the data, and the local header may leave them out. */
const FLAG_DATA_DESCRIPTOR = 0x0008;

// ignoreBOM keeps entry names byte-faithful — no silent BOM stripping.
const strictUtf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

/** Opens the archive for as long as `use` runs. */
export async function withZip<T>(path: string, use: (zip: ZipReader) => Promise<T>): Promise<T> {
  const file = await open(path, "r");
  try {
    return await use(await ZipReader.open(file));
  } finally {
    await file.close();
  }
}

interface CentralDirectory {
  entries: number;
  offset: number;
  size: number;
}

/**
 * Reads an `.aceworkflow` of any size with only a piece of it in memory, besides
 * its list of files. It is strict on purpose: store and deflate only, no
 * encryption, no second disk, no duplicate path, every size and checksum
 * verified, and no header that disagrees with another, because two readers
 * could then see two different bundles.
 *
 * The update registry has the same rules (`src/release/archive.ts` in the
 * signing service), so change the two together. It also refuses a comment and
 * bytes that no header accounts for. Those are read past here, because `copyTo`
 * leaves them behind.
 */
export class ZipReader {
  readonly #file: FileHandle;
  readonly #directory: CentralDirectory;
  readonly size: number;
  /** The files, without directory entries, in the order their data is stored. */
  readonly entries: readonly ZipEntry[];

  private constructor(file: FileHandle, size: number, directory: CentralDirectory, entries: ZipEntry[]) {
    this.#file = file;
    this.#directory = directory;
    this.size = size;
    this.entries = entries;
  }

  static async open(file: FileHandle): Promise<ZipReader> {
    const { size } = await file.stat();
    const directory = await findCentralDirectory(file, size);
    return new ZipReader(file, size, directory, await readCentralDirectory(file, directory));
  }

  /** One small file, whole. Null when there is none of that name. */
  async read(path: string, maxBytes: number): Promise<Uint8Array | null> {
    const entry = this.entries.find((candidate) => candidate.path === path);
    if (entry === undefined) return null;
    if (entry.uncompressedSize > maxBytes) throw new ZipError(`${path} is larger than ${maxBytes} bytes`);
    const cursor = new FileCursor(this.#file, entry.localOffset, this.#directory.offset);
    const chunks: Uint8Array[] = [];
    await this.#openData(cursor, entry);
    await unpack(cursor, entry, (chunk) => chunks.push(chunk));
    return Buffer.concat(chunks);
  }

  /** Hashes the archive and every file in it in one pass, checking each file against its headers. */
  async digest(onBytes?: OnBytes): Promise<ZipDigests> {
    const whole = createHash("sha256");
    const files = new Map<string, string>();
    const cursor = new FileCursor(this.#file, 0, this.size, (chunk) => {
      whole.update(chunk);
      onBytes?.(chunk.length);
    });
    for (const entry of this.entries) {
      await this.#openData(cursor, entry);
      const hash = createHash("sha256");
      await unpack(cursor, entry, (chunk) => hash.update(chunk));
      files.set(entry.path, hash.digest("hex"));
    }
    await cursor.skipTo(this.size);
    return { sha256: whole.digest("hex"), files };
  }

  /**
   * Copies every file to another archive as it is compressed here. What is no
   * file stays behind: directory entries, comments, and bytes between entries.
   * The content is not checked, so `digest` the result.
   */
  async copyTo(writer: ZipWriter, onBytes?: OnBytes): Promise<void> {
    const cursor = new FileCursor(this.#file, 0, this.#directory.offset, (chunk) => onBytes?.(chunk.length));
    for (const entry of this.entries) {
      await this.#openData(cursor, entry);
      await writer.copy(entry.path, entry, cursor.take(entry.compressedSize));
    }
  }

  /** Moves on to the entry's data, checking the header in front of it. */
  async #openData(cursor: FileCursor, entry: ZipEntry): Promise<void> {
    if (entry.localOffset < cursor.position) throw new ZipError("entries overlap");
    await cursor.skipTo(entry.localOffset);
    await checkLocalHeader(cursor, entry);
    if (cursor.position + entry.compressedSize > this.#directory.offset) {
      throw new ZipError("entry data is out of bounds");
    }
  }
}

function viewOf(bytes: Uint8Array): DataView {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

function uint64(view: DataView, offset: number): number {
  const value = view.getBigUint64(offset, true);
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) throw new ZipError("a zip64 value is out of range");
  return Number(value);
}

async function findCentralDirectory(file: FileHandle, size: number): Promise<CentralDirectory> {
  if (size < END_SIZE) throw new ZipError("archive is too small to be a zip");
  const tailStart = Math.max(0, size - END_SIZE - MAX_COMMENT - ZIP64_LOCATOR_SIZE);
  const tail = await new FileCursor(file, tailStart, size).bytes(size - tailStart);
  const view = viewOf(tail);
  const end = findEnd(view);
  const short = {
    disk: view.getUint16(end + 4, true),
    centralDisk: view.getUint16(end + 6, true),
    entriesOnDisk: view.getUint16(end + 8, true),
    entries: view.getUint16(end + 10, true),
    size: view.getUint32(end + 12, true),
    offset: view.getUint32(end + 16, true),
  };

  const locator = end - ZIP64_LOCATOR_SIZE;
  if (locator < 0 || view.getUint32(locator, true) !== ZIP64_LOCATOR_SIG) {
    if (short.disk !== 0 || short.centralDisk !== 0 || short.entriesOnDisk !== short.entries) {
      throw new ZipError("multi-disk archives are not supported");
    }
    if (short.offset + short.size > tailStart + end) throw new ZipError("central directory is out of bounds");
    return short;
  }

  const recordOffset = uint64(view, locator + 8);
  const locatorOffset = tailStart + locator;
  if (recordOffset + ZIP64_END_SIZE > locatorOffset) throw new ZipError("zip64 record is out of bounds");
  const record = viewOf(await new FileCursor(file, recordOffset, locatorOffset).bytes(ZIP64_END_SIZE));
  // The size counts from after itself, and has to lead exactly to the locator.
  if (record.getUint32(0, true) !== ZIP64_END_SIG || recordOffset + 12 + uint64(record, 4) !== locatorOffset) {
    throw new ZipError("malformed zip64 record");
  }
  const entries = uint64(record, 32);
  const directory = { entries, size: uint64(record, 40), offset: uint64(record, 48) };
  const onOneDisk =
    view.getUint32(locator + 4, true) === 0 &&
    view.getUint32(locator + 16, true) === 1 &&
    record.getUint32(16, true) === 0 &&
    record.getUint32(20, true) === 0 &&
    uint64(record, 24) === entries;
  if (!onOneDisk) throw new ZipError("multi-disk archives are not supported");
  // A reader that knows no zip64 must not see another archive than this one.
  const agrees = (value: number, wide: number, unset: number): boolean => value === wide || value === unset;
  if (
    !agrees(short.entries, entries, UINT16_MAX) ||
    !agrees(short.size, directory.size, UINT32_MAX) ||
    !agrees(short.offset, directory.offset, UINT32_MAX)
  ) {
    throw new ZipError("zip64 record disagrees with the end-of-central-directory record");
  }
  if (directory.offset + directory.size > recordOffset) throw new ZipError("central directory is out of bounds");
  return directory;
}

/** The last record whose comment reaches exactly to the end of the file. */
function findEnd(view: DataView): number {
  const last = view.byteLength - END_SIZE;
  for (let offset = last; offset >= Math.max(0, last - MAX_COMMENT); offset -= 1) {
    if (view.getUint32(offset, true) === END_SIG && offset + view.getUint16(offset + 20, true) === last) return offset;
  }
  throw new ZipError("no end-of-central-directory record found");
}

async function readCentralDirectory(file: FileHandle, directory: CentralDirectory): Promise<ZipEntry[]> {
  const entries: ZipEntry[] = [];
  const seenPaths = new Set<string>();
  const end = directory.offset + directory.size;
  const cursor = new FileCursor(file, directory.offset, end);
  const take = (length: number): Promise<Uint8Array> => {
    if (cursor.position + length > end) throw new ZipError("malformed central directory");
    return cursor.bytes(length);
  };
  for (let i = 0; i < directory.entries; i += 1) {
    const header = viewOf(await take(CENTRAL_HEADER_SIZE));
    if (header.getUint32(0, true) !== CENTRAL_SIG) throw new ZipError("malformed central directory");
    const nameLength = header.getUint16(28, true);
    const extraLength = header.getUint16(30, true);
    const variable = await take(nameLength + extraLength + header.getUint16(32, true));

    if ((header.getUint16(8, true) & FLAG_ENCRYPTED) !== 0) throw new ZipError("encrypted entries are not supported");
    const method = header.getUint16(10, true);
    if (method !== METHOD_STORE && method !== METHOD_DEFLATE) {
      throw new ZipError(`unsupported compression method ${method}`);
    }
    const [uncompressedSize, compressedSize, localOffset, disk] = widen(
      variable.subarray(nameLength, nameLength + extraLength),
      [
        { value: header.getUint32(24, true), unset: UINT32_MAX },
        { value: header.getUint32(20, true), unset: UINT32_MAX },
        { value: header.getUint32(42, true), unset: UINT32_MAX },
        { value: header.getUint16(34, true), unset: UINT16_MAX },
      ],
    ) as [number, number, number, number];
    if (disk !== 0) throw new ZipError("multi-disk archives are not supported");
    if (method === METHOD_STORE && compressedSize !== uncompressedSize) {
      throw new ZipError("stored entry size mismatch");
    }

    let path: string;
    try {
      path = strictUtf8.decode(variable.subarray(0, nameLength));
    } catch {
      throw new ZipError("entry name is not valid UTF-8");
    }
    if (seenPaths.has(path)) throw new ZipError(`duplicate entry path: ${path}`);
    seenPaths.add(path);
    if (path.endsWith("/")) {
      if (uncompressedSize !== 0) throw new ZipError("directory entry carries data");
      continue;
    }
    if (localOffset + LOCAL_HEADER_SIZE + compressedSize > directory.offset) {
      throw new ZipError("entry data is out of bounds");
    }
    entries.push({
      path,
      method,
      crc: header.getUint32(16, true),
      compressedSize,
      uncompressedSize,
      time: header.getUint16(12, true),
      date: header.getUint16(14, true),
      localOffset,
    });
  }
  if (cursor.position !== end) throw new ZipError("central directory size mismatch");
  return entries.sort((a, b) => a.localOffset - b.localOffset);
}

/**
 * Replaces the header values too big for their field with the ones from the
 * zip64 extra field, which holds exactly those, in this order. A record that is
 * missing, or that holds anything else, is refused: two readers could differ
 * on what it means.
 */
function widen(extra: Uint8Array, fields: { value: number; unset: number }[]): number[] {
  const record = zip64Record(extra);
  const wideLength = fields
    .filter(({ value, unset }) => value === unset)
    .reduce((sum, { unset }) => sum + (unset === UINT32_MAX ? 8 : 4), 0);
  if ((record?.length ?? 0) !== wideLength || (record !== null && wideLength === 0)) {
    throw new ZipError("zip64 field disagrees with the entry's header");
  }
  if (record === null) return fields.map(({ value }) => value);
  const view = viewOf(record);
  let next = 0;
  return fields.map(({ value, unset }) => {
    if (value !== unset) return value;
    const at = next;
    next += unset === UINT32_MAX ? 8 : 4;
    return unset === UINT32_MAX ? uint64(view, at) : view.getUint32(at, true);
  });
}

/** The walk is strict: a subrecord that overruns the field is malformed, not skipped. */
function zip64Record(extra: Uint8Array): Uint8Array | null {
  const view = viewOf(extra);
  let found: Uint8Array | null = null;
  let next = 0;
  while (next < extra.length) {
    if (next + 4 > extra.length) throw new ZipError("malformed extra field");
    const id = view.getUint16(next, true);
    const start = next + 4;
    next = start + view.getUint16(next + 2, true);
    if (next > extra.length) throw new ZipError("malformed extra field");
    if (id !== ZIP64_EXTRA_ID) continue;
    if (found !== null) throw new ZipError("malformed extra field");
    found = extra.subarray(start, next);
  }
  return found;
}

/** Hands out an entry's content in pieces, and checks it against the headers. */
async function unpack(cursor: FileCursor, entry: ZipEntry, consume: (chunk: Uint8Array) => void): Promise<void> {
  const tooLong = (): ZipError => new ZipError("entry inflates past its declared size");
  let length = 0;
  let crc = 0;
  const accept = (chunk: Uint8Array): void => {
    length += chunk.length;
    if (length > entry.uncompressedSize) throw tooLong();
    crc = crc32(chunk, crc);
    consume(chunk);
  };
  if (entry.method === METHOD_STORE) {
    for await (const chunk of cursor.take(entry.compressedSize)) accept(chunk);
  } else {
    const inflater = createInflateRaw({ chunkSize: chunkSizeFor(entry.uncompressedSize) });
    let ended = false;
    try {
      await pipeline(cursor.take(entry.compressedSize), inflater, async (inflated: AsyncIterable<Uint8Array>) => {
        for await (const chunk of inflated) accept(chunk);
        ended = true;
      });
    } catch (error) {
      // The pipeline may report that it was aborted instead of what aborted it.
      if (length > entry.uncompressedSize) throw tooLong();
      if (String((error as { code?: unknown }).code).startsWith("Z_")) {
        throw new ZipError("entry data is not valid deflate");
      }
      // Data that ends early aborts it too, over the bytes behind. Those are refused below.
      if (!ended) throw error;
    }
    // No unpacked file shows them, so no signed hash would cover them.
    if (inflater.bytesWritten !== entry.compressedSize) {
      throw new ZipError("bytes are hidden behind the end of the entry's deflate data");
    }
  }
  if (length !== entry.uncompressedSize) throw new ZipError("entry inflates short of its declared size");
  if (crc !== entry.crc) throw new ZipError(`entry checksum mismatch: ${entry.path}`);
}

/**
 * The central directory drives the read, but a parser that goes by the local
 * headers would see another archive wherever the two disagree.
 */
async function checkLocalHeader(cursor: FileCursor, entry: ZipEntry): Promise<void> {
  const header = viewOf(await cursor.bytes(LOCAL_HEADER_SIZE));
  if (header.getUint32(0, true) !== LOCAL_SIG) throw new ZipError("local header mismatch");
  const flags = header.getUint16(6, true);
  if ((flags & FLAG_ENCRYPTED) !== 0) throw new ZipError("encrypted entries are not supported");
  const nameLength = header.getUint16(26, true);
  const variable = await cursor.bytes(nameLength + header.getUint16(28, true));
  // Strict UTF-8 round-trips byte-exact, so encoding the path compares the original bytes.
  let agrees =
    header.getUint16(8, true) === entry.method &&
    Buffer.from(entry.path, "utf-8").equals(variable.subarray(0, nameLength));
  if ((flags & FLAG_DATA_DESCRIPTOR) === 0) {
    const [uncompressedSize, compressedSize] = widen(variable.subarray(nameLength), [
      { value: header.getUint32(22, true), unset: UINT32_MAX },
      { value: header.getUint32(18, true), unset: UINT32_MAX },
    ]);
    agrees &&=
      header.getUint32(14, true) === entry.crc &&
      uncompressedSize === entry.uncompressedSize &&
      compressedSize === entry.compressedSize;
  } else {
    zip64Record(variable.subarray(nameLength));
  }
  if (!agrees) throw new ZipError("local header disagrees with the central directory");
}

/** Reads a range of a file from front to back, in exact amounts. */
class FileCursor {
  readonly #file: FileHandle;
  readonly #end: number;
  readonly #onChunk: ((chunk: Uint8Array) => void) | undefined;
  /** Where the next read from the file starts. `#rest` is what was read and not yet taken. */
  #next: number;
  #rest: Uint8Array = new Uint8Array(0);

  constructor(file: FileHandle, start: number, end: number, onChunk?: (chunk: Uint8Array) => void) {
    this.#file = file;
    this.#next = start;
    this.#end = end;
    this.#onChunk = onChunk;
  }

  get position(): number {
    return this.#next - this.#rest.length;
  }

  async bytes(length: number): Promise<Uint8Array> {
    if (length <= this.#rest.length) return this.#fromRest(length);
    const chunks: Uint8Array[] = [];
    for await (const chunk of this.take(length)) chunks.push(chunk);
    return Buffer.concat(chunks);
  }

  async *take(length: number): AsyncGenerator<Uint8Array, void, undefined> {
    let left = length;
    while (left > 0) {
      if (this.#rest.length === 0) await this.#fill();
      const chunk = this.#fromRest(Math.min(left, this.#rest.length));
      left -= chunk.length;
      yield chunk;
    }
  }

  async skipTo(position: number): Promise<void> {
    while (this.position < position) {
      if (this.#rest.length === 0) await this.#fill();
      this.#fromRest(Math.min(position - this.position, this.#rest.length));
    }
  }

  #fromRest(length: number): Uint8Array {
    const chunk = this.#rest.subarray(0, length);
    this.#rest = this.#rest.subarray(length);
    return chunk;
  }

  async #fill(): Promise<void> {
    // A new buffer each time: whoever took the last chunk may still be reading it.
    const buffer = Buffer.allocUnsafeSlow(Math.min(CHUNK_SIZE, this.#end - this.#next));
    const { bytesRead } = await this.#file.read(buffer, 0, buffer.length, this.#next);
    if (bytesRead === 0) throw new ZipError("the archive ends too early");
    this.#rest = buffer.subarray(0, bytesRead);
    this.#next += bytesRead;
    this.#onChunk?.(this.#rest);
  }
}
