import { randomBytes } from "node:crypto";
import { rmSync } from "node:fs";
import { mkdir, readdir, rm, stat } from "node:fs/promises";
import { basename, dirname, join } from "node:path";

const PREFIX = ".aceworkflow-";
const SUFFIX = ".partial";
/** No run takes this long: the service keeps an unfinished upload for a day. */
const ABANDONED_AFTER = 2 * 24 * 60 * 60 * 1000;
const STOP_SIGNALS = ["SIGINT", "SIGTERM", "SIGHUP"] as const;

/** Whether a file is one of ours. It may lie in the very directory that is being packed. */
export function isWorkingFile(name: string): boolean {
  return name.startsWith(PREFIX) && name.endsWith(SUFFIX);
}

/**
 * Lends `use` a path to build `outPath` at. It is in the same directory, so
 * that renaming it to `outPath` is all that is left to do, and nobody ever
 * sees half a bundle there. No other run gets the same path, because the
 * bundle is opened by it again and again. Whatever `use` leaves behind is
 * deleted, also when the user interrupts it: it may be gigabytes.
 */
export async function withWorkingFile<T>(outPath: string, use: (path: string) => Promise<T>): Promise<T> {
  const dir = dirname(outPath);
  const path = join(dir, `${PREFIX}${basename(outPath)}.${randomBytes(4).toString("hex")}${SUFFIX}`);
  await mkdir(dir, { recursive: true });
  await removeAbandoned(dir);

  const stop = (signal: NodeJS.Signals): void => {
    forget();
    rmSync(path, { force: true });
    // With the listener gone this ends the process the way the signal does by itself.
    process.kill(process.pid, signal);
  };
  const forget = (): void => {
    for (const signal of STOP_SIGNALS) process.off(signal, stop);
  };
  for (const signal of STOP_SIGNALS) process.on(signal, stop);
  try {
    return await use(path);
  } finally {
    forget();
    await rm(path, { force: true });
  }
}

/** Deletes what runs left behind that were killed before they could do it. */
async function removeAbandoned(dir: string): Promise<void> {
  for (const name of (await readdir(dir)).filter(isWorkingFile)) {
    const path = join(dir, name);
    try {
      if (Date.now() - (await stat(path)).mtimeMs > ABANDONED_AFTER) await rm(path);
    } catch {
      // Another run was faster, or it is not ours to delete.
    }
  }
}
