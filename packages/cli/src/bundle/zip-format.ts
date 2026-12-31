/** What the zip reader and writer have to agree on. */

/** The archive is not one this CLI reads or writes. The message says why. */
export class ZipError extends Error {}

export const LOCAL_SIG = 0x04034b50;
export const CENTRAL_SIG = 0x02014b50;
export const END_SIG = 0x06054b50;
export const ZIP64_END_SIG = 0x06064b50;
export const ZIP64_LOCATOR_SIG = 0x07064b50;

export const LOCAL_HEADER_SIZE = 30;
export const CENTRAL_HEADER_SIZE = 46;
export const END_SIZE = 22;
export const ZIP64_END_SIZE = 56;
export const ZIP64_LOCATOR_SIZE = 20;

export const ZIP64_EXTRA_ID = 0x0001;
export const METHOD_STORE = 0;
export const METHOD_DEFLATE = 8;

/** A field holding its largest value says that the zip64 record has the real one. */
export const UINT16_MAX = 0xffff;
export const UINT32_MAX = 0xffffffff;

/** How much of a file is in memory at a time. */
export const CHUNK_SIZE = 256 * 1024;

/**
 * A buffer size for a file of this many bytes, with one to spare to see that it
 * ends. A full chunk for each of 100,000 small files would keep the garbage
 * collector busy for minutes.
 */
export function chunkSizeFor(size: number): number {
  // zlib takes no less than 64.
  return Math.min(CHUNK_SIZE, Math.max(size + 1, 64));
}
