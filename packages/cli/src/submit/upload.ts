import {
  endpoint,
  errorOf,
  isMissingRoute,
  IDLE_TIMEOUT,
  malformedResponse,
  networkError,
  type ServiceError,
} from "./client";
import { send, type HttpRequest, type HttpResponse } from "./http";
import type { UploadTickets } from "./tickets";

/** How many parts are on their way at once. */
const PARALLEL_PARTS = 4;

/** With the waits in between, enough to sit out about a minute without a network. */
const MAX_ATTEMPTS = 8;
const MAX_WAIT = 30 * 1000;

/** The service takes five times a bundle's size for one upload, and counts a part in full even if it is cut off. */
const MAX_SENDS_PER_PART = 5;

/** The registry reads the whole bundle before it answers. */
const COMPLETE_TIMEOUT = 30 * 60 * 1000;

/** The service may ask for parts again that it had listed, though not without end. */
const MAX_ROUNDS = 3;

export interface UploadPort {
  service: URL;
  bearer: string;
  tickets: UploadTickets;
  sleep: (ms: number, signal?: AbortSignal) => Promise<void>;
  /** Told when parts are about to be sent, and how much of the bundle is there already. */
  onStart?: (parts: { total: number; arrived: number; arrivedBytes: number }) => void;
  /** Told how much more has been sent. A part that has to be sent again takes its bytes back. */
  onSent?: (bytes: number) => void;
  /** Told when the whole bundle is there and only the result is missing. */
  onArrived?: () => void;
}

export interface UploadJob {
  /** The bundle to upload, which nobody changes meanwhile. */
  path: string;
  size: number;
  /** What the upload is for, down to the bundle's hash. The same key continues the same upload. */
  key: readonly string[];
  /** Asks for the result. A 202 answer says to upload the bundle first. */
  request: () => Promise<HttpResponse>;
  /** Whether asking again costs nothing. Every signing request counts against the sender's daily quota. */
  mayRepeatRequest?: boolean;
}

export type UploadOutcome =
  | { ok: true; response: HttpResponse }
  /** `unsupported` when the service does not know the request itself, as an older one may not. */
  | { ok: false; error: ServiceError; unsupported: boolean };

interface UploadState {
  uploadId: string;
  partSize: number;
  partCount: number;
  arrived: ReadonlySet<number>;
}

/**
 * Makes a request that may need the bundle uploaded first, and answers with its
 * result either way. An upload that an earlier run started is continued. The
 * caller forgets the ticket once it has put the result to use.
 */
export async function requestWithUpload(port: UploadPort, job: UploadJob): Promise<UploadOutcome> {
  try {
    const upload = new Upload(port, job);
    try {
      return { ok: true, response: await upload.run() };
    } catch (error) {
      if (!(error instanceof Refused) || error.reason.code !== "upload-exhausted") throw error;
      // It takes no more bytes, in this run or a later one.
      await port.tickets.forget(job.key);
      return { ok: true, response: await upload.run() };
    }
  } catch (error) {
    if (!(error instanceof Refused)) throw error;
    const { reason, unsupported } = error;
    if (!unsupported && (mayPass(reason) || isMissingRoute(reason)) && (await port.tickets.find(job.key)) !== null) {
      reason.message += "; run the same command again to continue the upload";
    }
    return { ok: false, error: reason, unsupported };
  }
}

/** Ends the upload with the service's answer, or the lack of one. */
class Refused extends Error {
  readonly reason: ServiceError;
  readonly unsupported: boolean;

  constructor(reason: ServiceError, unsupported = false) {
    super(reason.message);
    this.reason = reason;
    this.unsupported = unsupported;
  }
}

class Upload {
  readonly #port: UploadPort;
  readonly #job: UploadJob;

  constructor(port: UploadPort, job: UploadJob) {
    this.#port = port;
    this.#job = job;
  }

  async run(): Promise<HttpResponse> {
    const { tickets } = this.#port;
    const known = await tickets.find(this.#job.key);
    let state = known === null ? null : await this.#continue(known);
    if (state === null) {
      const response = await this.#retry(this.#job.request, { attempts: this.#job.mayRepeatRequest ? MAX_ATTEMPTS : 1 });
      if (response.status === 404 && isMissingRoute(errorOf(response))) throw new Refused(errorOf(response), true);
      if (response.status !== 202) return this.#accept(response);
      state = this.#readState(response);
      await tickets.remember(this.#job.key, state.uploadId);
    }

    const { uploadId } = state;
    for (let round = 1; ; round += 1) {
      await this.#sendMissing(state);
      this.#port.onArrived?.();
      const response = await this.#retry(() => this.#call("POST", `${uploadId}/complete`, COMPLETE_TIMEOUT));
      if (codeOf(response) !== "parts-missing" || round === MAX_ROUNDS) return this.#accept(response);
      state = this.#readState(this.#accept(await this.#status(uploadId)));
    }
  }

  /** Null when the service no longer has the upload, or it was another credential's. */
  async #continue(uploadId: string): Promise<UploadState | null> {
    const response = await this.#status(uploadId);
    return response.status === 404 ? null : this.#readState(this.#accept(response));
  }

  async #sendMissing(state: UploadState): Promise<void> {
    const missing: number[] = [];
    let arrivedBytes = 0;
    for (let part = 1; part <= state.partCount; part += 1) {
      if (state.arrived.has(part)) arrivedBytes += this.#rangeOf(state, part).size;
      else missing.push(part);
    }
    if (missing.length === 0) return;
    this.#port.onStart?.({ total: state.partCount, arrived: state.partCount - missing.length, arrivedBytes });

    const stop = new AbortController();
    const next = missing.values();
    const sendParts = async (): Promise<void> => {
      for (const part of next) await this.#sendPart(state, part, stop.signal);
    };
    const senders = Array.from({ length: PARALLEL_PARTS }, sendParts);
    try {
      await Promise.all(senders);
    } catch (error) {
      stop.abort();
      await Promise.allSettled(senders);
      throw error;
    }
  }

  async #sendPart(state: UploadState, part: number, signal: AbortSignal): Promise<void> {
    const { path, start, end, size } = this.#rangeOf(state, part);
    let sent = 0;
    const report = (bytes: number): void => {
      sent += bytes;
      this.#port.onSent?.(bytes);
    };
    const response = await this.#retry(async (attempt) => {
      if (attempt > 1) {
        // It may have arrived although the answer did not.
        const status = await this.#status(state.uploadId, signal);
        if (status.status !== 200) return status;
        if (this.#readState(status).arrived.has(part)) return status;
        report(-sent);
      }
      return this.#call("PUT", `${state.uploadId}/parts/${part}`, IDLE_TIMEOUT, {
        signal,
        body: { path, start, end },
        onSent: report,
      });
    }, { attempts: MAX_SENDS_PER_PART, signal });
    // Whoever completed the upload had all of its parts.
    if (codeOf(response) !== "upload-complete") this.#accept(response);
    report(size - sent);
  }

  #rangeOf({ partSize }: UploadState, part: number): { path: string; start: number; end: number; size: number } {
    const start = (part - 1) * partSize;
    const end = Math.min(start + partSize, this.#job.size);
    return { path: this.#job.path, start, end, size: end - start };
  }

  #status(uploadId: string, signal?: AbortSignal): Promise<HttpResponse> {
    return this.#retry(() => this.#call("GET", uploadId, IDLE_TIMEOUT, { signal }), { signal });
  }

  #call(
    method: HttpRequest["method"],
    path: string,
    idleTimeout: number,
    options: Pick<HttpRequest, "body" | "signal" | "onSent"> = {},
  ): Promise<HttpResponse> {
    const { service, bearer } = this.#port;
    const url = endpoint(service, `uploads/${path}`);
    return send({ method, url, headers: { authorization: `Bearer ${bearer}` }, idleTimeout, ...options });
  }

  /** Repeats what is safe to repeat while the network or the service fails it, with longer and longer waits. */
  async #retry(
    attemptOnce: (attempt: number) => Promise<HttpResponse>,
    { attempts = MAX_ATTEMPTS, signal }: { attempts?: number; signal?: AbortSignal | undefined } = {},
  ): Promise<HttpResponse> {
    for (let attempt = 1; ; attempt += 1) {
      let response: HttpResponse | null = null;
      let failure: unknown;
      try {
        response = await attemptOnce(attempt);
        if (response.status < 400 || !mayPass(errorOf(response))) return response;
      } catch (error) {
        if (error instanceof Refused || signal?.aborted === true) throw error;
        failure = error;
      }
      if (attempt === attempts) {
        if (response !== null) return response;
        throw new Refused(networkError(failure, this.#port.service));
      }
      await this.#port.sleep(waitBefore(attempt + 1, response), signal);
    }
  }

  #accept(response: HttpResponse): HttpResponse {
    if (response.status < 200 || response.status > 299) throw new Refused(errorOf(response));
    return response;
  }

  /** Reads an upload ticket, which `GET /uploads/<id>` answers with the parts that arrived added. */
  #readState(response: HttpResponse): UploadState {
    let ticket: { uploadId?: unknown; partSize?: unknown; partCount?: unknown; arrivedParts?: unknown } | null;
    try {
      ticket = JSON.parse(response.body.toString("utf-8")) as typeof ticket;
    } catch {
      ticket = null;
    }
    const { uploadId, partSize, partCount, arrivedParts = [] } = ticket ?? {};
    if (
      typeof uploadId !== "string" ||
      typeof partSize !== "number" ||
      partSize <= 0 ||
      typeof partCount !== "number" ||
      !Array.isArray(arrivedParts) ||
      partCount !== Math.ceil(this.#job.size / partSize)
    ) {
      throw new Refused(malformedResponse(response.status, "the service answered with an unusable upload ticket"));
    }
    return { uploadId, partSize, partCount, arrived: new Set(arrivedParts as number[]) };
  }
}

function codeOf(response: HttpResponse): string | null {
  return response.status < 400 ? null : errorOf(response).code;
}

/** Whether the same request may well be answered differently in a moment. A used-up daily quota is not. */
function mayPass({ status, code }: ServiceError): boolean {
  return status === 0 || status >= 500 || (status === 429 && code !== "quota-exceeded");
}

function waitBefore(attempt: number, response: HttpResponse | null): number {
  const asked = Number(response?.headers["retry-after"]);
  if (asked > 0) return Math.min(asked * 1000, 2 * MAX_WAIT);
  const longest = Math.min(1000 * 2 ** (attempt - 2), MAX_WAIT);
  // Spread out, so that parts that failed together do not come back together.
  return longest * (0.5 + Math.random() / 2);
}
