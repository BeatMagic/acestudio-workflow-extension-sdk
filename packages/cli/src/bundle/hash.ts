import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { CHUNK_SIZE } from "./zip-format";
import type { OnBytes } from "./zip-reader";

/** The SHA-256 of a file of any size, in lowercase hex. */
export async function hashFile(path: string, onBytes?: OnBytes): Promise<string> {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path, { highWaterMark: CHUNK_SIZE }) as AsyncIterable<Buffer>) {
    hash.update(chunk);
    onBytes?.(chunk.length);
  }
  return hash.digest("hex");
}
