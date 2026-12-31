import { createReadStream } from "node:fs";
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { isValidArchivePath } from "@timedomain/workflowext-verifier";
import { PACK_MODIFIED_AT } from "./constants";
import { BUNDLE_EXTENSION } from "./constants";
import { MANIFEST_PATH, MAX_MANIFEST_BYTES } from "./manifest";
import { isWorkingFile } from "./working-file";
import { chunkSizeFor } from "./zip-format";
import type { OnBytes } from "./zip-reader";
import type { ZipWriter } from "./zip-writer";

export class PackError extends Error {}

/** One regular file to pack. */
export interface SourceFile {
  /** Its path in the archive: relative and POSIX. */
  path: string;
  /** Its path on disk. */
  source: string;
  size: number;
}

export interface SourceTree {
  /** Sorted by path, so that packing is reproducible. */
  files: SourceFile[];
  /** Archive-style paths of the symbolic links that were left out. */
  symlinks: string[];
  /** The same for bundles. `sign` writes to `dist/`, which is often the very directory it signs. */
  bundles: string[];
}

/**
 * Lists what a bundle of a source directory holds. Only regular files are
 * included, so a symlink can never pull content from outside the tree into the
 * bundle.
 */
export async function listSourceTree(dir: string): Promise<SourceTree> {
  const tree: SourceTree = { files: [], symlinks: [], bundles: [] };
  await walk(dir, dir, tree);
  if (tree.files.length === 0) {
    throw new PackError(`no files found under ${dir}`);
  }
  for (const { path } of tree.files) {
    if (path.startsWith("_signature/") || path === "_signature") {
      throw new PackError(
        `"${path}" is reserved for the signature block; the service inserts it — pack the unsigned tree`,
      );
    }
    if (!isValidArchivePath(path)) {
      throw new PackError(`archive path is not allowed: ${path}`);
    }
  }
  tree.files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return tree;
}

async function walk(root: string, dir: string, tree: SourceTree): Promise<void> {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const source = join(dir, entry.name);
    // sep → "/" so archive paths are POSIX regardless of host OS.
    const path = relative(root, source).split(sep).join("/");
    if (entry.isDirectory()) {
      await walk(root, source, tree);
    } else if (entry.isSymbolicLink()) {
      tree.symlinks.push(path);
    } else if (entry.isFile() && entry.name.endsWith(BUNDLE_EXTENSION)) {
      tree.bundles.push(path);
    } else if (entry.isFile() && !isWorkingFile(entry.name)) {
      tree.files.push({ path, source, size: (await stat(source)).size });
    }
    // Sockets and devices are skipped: they have no content to pack.
  }
}

/** The tree's manifest, or null when there is none that could be one. */
export async function readTreeManifest({ files }: SourceTree): Promise<Uint8Array | null> {
  const manifest = files.find((file) => file.path === MANIFEST_PATH);
  if (manifest === undefined || manifest.size > MAX_MANIFEST_BYTES) return null;
  return readFile(manifest.source);
}

/**
 * Packs the files into `writer`. Every entry gets the same modified-at, so the
 * same tree always produces the same bytes.
 */
export async function packTree({ files }: SourceTree, writer: ZipWriter, onBytes?: OnBytes): Promise<void> {
  for (const { path, source, size } of files) {
    let reported = 0;
    async function* read(): AsyncGenerator<Uint8Array> {
      let position = 0;
      const content = createReadStream(source, { highWaterMark: chunkSizeFor(size) });
      for await (const chunk of content as AsyncIterable<Buffer>) {
        position += chunk.length;
        // The writer may read a file twice, which is no progress.
        if (position > reported) {
          onBytes?.(position - reported);
          reported = position;
        }
        yield chunk;
      }
    }
    await writer.add(path, { size, read }, PACK_MODIFIED_AT);
  }
  await writer.finish();
}
