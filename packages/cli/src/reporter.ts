export interface Streams {
  out: (text: string) => void;
  err: (text: string) => void;
}

/** How often the progress line is redrawn, in milliseconds. */
const PROGRESS_INTERVAL = 100;
const CLEAR_LINE = "\r\x1b[K";

/**
 * Human-vs-machine output, one place. Progress steps and notes go to stderr
 * and are suppressed under `--quiet` or `--json`, so stdout stays clean for
 * piping. In `--json` mode every terminal path emits exactly one object on
 * stdout — a result object on success, `{ error, code }` on failure — so an
 * agent or script parses one line regardless of outcome.
 */
export class Reporter {
  #progressShown = false;

  constructor(
    private readonly opts: { json: boolean; quiet: boolean; terminal: boolean },
    private readonly streams: Streams,
  ) {}

  /** A progress step (the ✓/→ lines). Never in JSON or quiet mode. */
  step(text: string): void {
    if (this.opts.json || this.opts.quiet) return;
    this.#clearProgress();
    this.streams.err(`${text}\n`);
  }

  /**
   * Shows how far something long has come, on one line that the next output
   * replaces. Returns the function to report more bytes to. Shown only on a
   * terminal: elsewhere it would fill a log.
   */
  track(label: string, total: number): (bytes: number) => void {
    if (this.opts.json || this.opts.quiet || !this.opts.terminal) return () => undefined;
    let done = 0;
    let shownAt = 0;
    return (bytes) => {
      done += bytes;
      const now = Date.now();
      if (now - shownAt < PROGRESS_INTERVAL) return;
      shownAt = now;
      const percent = total === 0 ? 100 : Math.floor((done / total) * 100);
      this.streams.err(`${CLEAR_LINE}  ${label} ${formatBytes(done)} of ${formatBytes(total)} (${percent}%)`);
      this.#progressShown = true;
    };
  }

  /**
   * Something the user should know happened but that is not an error. Always
   * stderr, and never suppressed: a caution nobody sees under `--quiet` is not
   * worth emitting, and stderr keeps `--json`'s one-object stdout contract.
   */
  warn(text: string): void {
    this.#clearProgress();
    this.streams.err(`warning: ${text}\n`);
  }

  result(human: string, data: Record<string, unknown>): void {
    this.#clearProgress();
    if (this.opts.json) this.streams.out(`${JSON.stringify(data)}\n`);
    else this.streams.out(`${human}\n`);
  }

  failure(message: string, code: string): void {
    this.#clearProgress();
    if (this.opts.json) this.streams.out(`${JSON.stringify({ error: message, code })}\n`);
    else this.streams.err(`error: ${message}\n`);
  }

  #clearProgress(): void {
    if (this.#progressShown) this.streams.err(CLEAR_LINE);
    this.#progressShown = false;
  }
}

export function formatBytes(bytes: number): string {
  const units = ["B", "KiB", "MiB", "GiB", "TiB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${unit === 0 ? value : value.toFixed(1)} ${units[unit]}`;
}
