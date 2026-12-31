import { rmSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { basename, dirname, join } from "node:path";

const PREFIX = ".aceworkflow-";
const SUFFIX = ".partial";
const STOP_SIGNALS = ["SIGINT", "SIGTERM", "SIGHUP"] as const;

/** Whether a file is one of ours. It may lie in the very directory that is being packed. */
export function isWorkingFile(name: string): boolean {
  return name.startsWith(PREFIX) && name.endsWith(SUFFIX);
}

/**
 * Lends `use` a path to build `outPath` at. It is in the same directory, so
 * that renaming it to `outPath` is all that is left to do, and nobody ever
 * sees half a bundle there. Whatever `use` leaves behind is deleted, also when
 * the user interrupts it: it may be gigabytes.
 */
export async function withWorkingFile<T>(outPath: string, use: (path: string) => Promise<T>): Promise<T> {
  const path = join(dirname(outPath), `${PREFIX}${basename(outPath)}${SUFFIX}`);
  await mkdir(dirname(path), { recursive: true });
  // Left by a run that was killed, or in use by another one, which then fails
  // to rename it instead of both writing to one file.
  await rm(path, { force: true });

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
