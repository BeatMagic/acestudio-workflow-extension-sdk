import { createReadStream, createWriteStream } from "node:fs";
import * as http from "node:http";
import * as https from "node:https";
import { pipeline } from "node:stream/promises";
import { version } from "../version";

/** Cloudflare's managed firewall rules refuse a request without either, and Node adds neither. */
const EXPECTED_HEADERS = { "user-agent": `aceworkflow/${version()}`, accept: "*/*" };

/** A stretch of a file on disk, `end` not included. */
export interface FileRange {
  path: string;
  start: number;
  end: number;
}

export interface HttpRequest {
  method: "GET" | "POST" | "PUT";
  url: URL;
  headers?: Record<string, string>;
  body?: Uint8Array | FileRange;
  /** How long the connection may be silent, in milliseconds. */
  idleTimeout: number;
  signal?: AbortSignal | undefined;
  /** Told how many more bytes of the body have been handed over for sending. */
  onSent?: ((bytes: number) => void) | undefined;
  /** The file that the body of a 200 answer goes to. It may be the one that was sent. */
  saveTo?: string;
}

export interface HttpResponse {
  status: number;
  headers: http.IncomingHttpHeaders;
  /** Empty when it was saved to a file. */
  body: Buffer;
}

/**
 * Sends a request and reads its whole answer. Files are streamed.
 *
 * Not `fetch`: that gives up when an answer takes more than five minutes, which
 * checking a very large release can, and only a dependency could change it. It
 * also loses an answer that comes before the whole body was sent.
 */
export async function send(request: HttpRequest): Promise<HttpResponse> {
  const { method, url, headers, body, idleTimeout, signal, onSent, saveTo } = request;
  const length = body === undefined ? 0 : body instanceof Uint8Array ? body.length : body.end - body.start;
  const outgoing = (url.protocol === "https:" ? https : http).request(url, {
    method,
    headers: { ...EXPECTED_HEADERS, ...headers, ...(method === "GET" ? {} : { "content-length": String(length) }) },
    timeout: idleTimeout,
    ...(signal !== undefined ? { signal } : {}),
  });
  outgoing.on("timeout", () => {
    outgoing.destroy(new Error(`no answer for ${idleTimeout / 1000} seconds`));
  });
  const answered = new Promise<http.IncomingMessage>((resolve, reject) => {
    outgoing.on("response", resolve);
    outgoing.on("error", reject);
  });

  const file =
    body === undefined || body instanceof Uint8Array
      ? null
      : createReadStream(body.path, { start: body.start, end: body.end - 1 });
  if (file === null) {
    outgoing.end(body as Uint8Array | undefined);
  } else {
    file.on("data", (chunk) => onSent?.(chunk.length));
    file.on("error", (error) => outgoing.destroy(error));
    file.pipe(outgoing);
  }

  try {
    const response = await answered;
    const status = response.statusCode ?? 0;
    const chunks: Buffer[] = [];
    if (status === 200 && saveTo !== undefined) await pipeline(response, createWriteStream(saveTo));
    else for await (const chunk of response) chunks.push(chunk as Buffer);
    return { status, headers: response.headers, body: Buffer.concat(chunks) };
  } finally {
    // An answer may come before everything was sent, a refusal for one.
    if (!outgoing.writableFinished) outgoing.destroy();
    file?.destroy();
  }
}
