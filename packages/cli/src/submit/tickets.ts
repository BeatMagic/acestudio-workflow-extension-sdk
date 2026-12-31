import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { appDataDir } from "../credentials/store";

/**
 * Remembers which upload belongs to which command, so that running an
 * interrupted command again continues it. The service knows everything else
 * about an upload, and gives it to nobody but the credential that started it,
 * so nothing here is secret.
 */
export class UploadTickets {
  readonly #dir: string;

  constructor(dir: string = appDataDir()) {
    this.#dir = join(dir, "uploads");
  }

  /** The upload last started under this key. The service may no longer have it. */
  async find(key: readonly string[]): Promise<string | null> {
    try {
      const { uploadId } = JSON.parse(await readFile(this.#path(key), "utf-8")) as { uploadId?: unknown };
      return typeof uploadId === "string" ? uploadId : null;
    } catch {
      return null;
    }
  }

  async remember(key: readonly string[], uploadId: string): Promise<void> {
    try {
      await mkdir(this.#dir, { recursive: true, mode: 0o700 });
      await writeFile(this.#path(key), `${JSON.stringify({ uploadId })}\n`, { mode: 0o600 });
    } catch {
      // Then an interrupted upload starts over, which is no reason to stop this one.
    }
  }

  async forget(key: readonly string[]): Promise<void> {
    try {
      await rm(this.#path(key), { force: true });
    } catch {
      // The command has its result by now. At worst the next one asks for an upload that is gone.
    }
  }

  #path(key: readonly string[]): string {
    return join(this.#dir, `${createHash("sha256").update(JSON.stringify(key)).digest("hex")}.json`);
  }
}
