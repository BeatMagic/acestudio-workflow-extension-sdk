import { stat } from "node:fs/promises";
import { STATUS_CODES } from "node:http";
import { promisify } from "node:util";
import { gzip } from "node:zlib";
import { toBase64 } from "@timedomain/workflowext-signed-json";
import { send, type HttpResponse } from "./http";

/**
 * The client of the signing service (ADR 0089 §1, ADR 0098 §2). A pure
 * transport: it sends a request with one bearer credential and hands back what
 * the service answered, or its own `{ error, code }` so the caller can map the
 * code to a stable exit status. It resolves nothing about *which kind* of
 * credential the bearer is — the service does that.
 */

/** What was signed, as the service says it. */
export interface SignedResult {
  extensionId: string;
  developerId: string;
  version: string;
  signedAt: number;
  /** Filename the service suggests via content-disposition, if any. */
  filename: string | null;
}

export interface AdhocIdentity {
  developerId: string;
  secret: string;
}

/** A structured failure: the service's `code` when it answered, else transport. */
export interface ServiceError {
  status: number;
  code: string;
  message: string;
}

export type SubmitResult = { ok: true; value: SignedResult } | { ok: false; error: ServiceError };
export type MintResult = { ok: true; value: AdhocIdentity } | { ok: false; error: ServiceError };

/** What the service signs: it never needs the files themselves. */
export interface SignatureRequest {
  /** The exact bytes of manifest.json. */
  manifest: Uint8Array;
  /** Path to lowercase hex SHA-256, for every file of the unsigned bundle. */
  files: ReadonlyMap<string, string>;
  bundleSize: number;
}

export interface ReleaseRequest {
  extensionId: string;
  channel: string;
  bundleSha256: string;
  bundleSize: number;
  installIfMissing: boolean;
}

/** How long the service may be silent before a request counts as lost. */
export const IDLE_TIMEOUT = 2 * 60 * 1000;

export function endpoint(service: URL, path: string): URL {
  return new URL(path, service);
}

/**
 * Asks for the signature. 200 carries the bytes of `_signature/block.json`, 202
 * an upload ticket, and 404 says that the service only takes whole bundles.
 */
export async function requestSignature(
  service: URL,
  bearer: string,
  { manifest, files, bundleSize }: SignatureRequest,
): Promise<HttpResponse> {
  const body = JSON.stringify({ manifest: toBase64(manifest), files: Object.fromEntries(files), bundleSize });
  // Paths repeat a lot, so a list of 100,000 files shrinks to a half or less.
  return postJson(service, bearer, "signatures", await promisify(gzip)(body), { "content-encoding": "gzip" });
}

/** Asks the update registry to serve a signed bundle. 200 says that it does, 202 carries an upload ticket. */
export function requestRelease(service: URL, bearer: string, request: ReleaseRequest): Promise<HttpResponse> {
  return postJson(service, bearer, "releases", Buffer.from(JSON.stringify(request)));
}

function postJson(
  service: URL,
  bearer: string,
  path: string,
  body: Uint8Array,
  headers: Record<string, string> = {},
): Promise<HttpResponse> {
  return send({
    method: "POST",
    url: endpoint(service, path),
    headers: { authorization: `Bearer ${bearer}`, "content-type": "application/json", ...headers },
    body,
    idleTimeout: IDLE_TIMEOUT,
  });
}

/** The error a refused request was answered with. */
export function errorOf({ status, headers, body }: HttpResponse): ServiceError {
  return parseServiceError(status, body.toString("utf-8"), headers["cf-ray"]?.toString() ?? null);
}

function parseServiceError(status: number, body: string, cfRay: string | null): ServiceError {
  const plain = `HTTP ${status} ${STATUS_CODES[status] ?? ""}`.trimEnd();
  try {
    const { code, error } = JSON.parse(body) as { error?: unknown; code?: unknown };
    if (typeof code === "string") {
      return { status, code, message: typeof error === "string" ? error : plain };
    }
  } catch {
    // Non-JSON body — fall through to a generic HTTP error.
  }
  // The service gives every refusal a code, so this one is Cloudflare's firewall.
  if (status === 403) {
    const ray = cfRay === null ? "" : `, cf-ray ${cfRay}`;
    return { status, code: "blocked", message: `blocked before it reached the signing service (${plain}${ray})` };
  }
  return { status, code: "http-error", message: plain };
}

/** Whether the service does not know the endpoint at all. Its own 404s carry a code. */
export function isMissingRoute(error: ServiceError): boolean {
  return error.status === 404 && error.code === "http-error";
}

export function malformedResponse(status: number, message: string): ServiceError {
  return { status, code: "malformed-response", message };
}

export function networkError(error: unknown, service: URL): ServiceError {
  const detail = error instanceof Error ? error.message : String(error);
  return {
    status: 0,
    code: "network-error",
    message: `could not reach the signing service at ${service.origin}: ${detail}`,
  };
}

/** Reads what was signed off the headers of a 200. */
export function parseSignedResult({ status, headers }: HttpResponse): SubmitResult {
  const header = (name: string): string | null => headers[name]?.toString() ?? null;
  const extensionId = header("x-extension-id");
  const developerId = header("x-developer-id");
  const version = header("x-version");
  const signedAtRaw = header("x-signed-at");
  const signedAt = Number(signedAtRaw ?? "");
  // A 200 missing its metadata is a protocol regression, not a signed bundle.
  // Surfacing it beats emitting misleading names/JSON from empty placeholders.
  if (!extensionId || !developerId || !version || signedAtRaw === null || !Number.isFinite(signedAt)) {
    return { ok: false, error: malformedResponse(status, "signing response is missing required metadata headers") };
  }
  const filename = /filename="([^"]+)"/.exec(header("content-disposition") ?? "")?.[1] ?? null;
  return { ok: true, value: { extensionId, developerId, version, signedAt, filename } };
}

/**
 * Sends the whole unsigned bundle at `path` and replaces it with the signed one
 * the service answers with. For a service without `POST /signatures`.
 */
export async function submitBundle(service: URL, bearer: string, path: string): Promise<SubmitResult> {
  try {
    const response = await send({
      method: "POST",
      url: endpoint(service, "submissions"),
      headers: { authorization: `Bearer ${bearer}`, "content-type": "application/zip" },
      body: { path, start: 0, end: (await stat(path)).size },
      idleTimeout: IDLE_TIMEOUT,
      saveTo: path,
    });
    return response.status === 200 ? parseSignedResult(response) : { ok: false, error: errorOf(response) };
  } catch (error) {
    return { ok: false, error: networkError(error, service) };
  }
}

/**
 * Mints an ad-hoc identity under a developer-chosen slug (ADR 0098 §3). The
 * slug is the caller's to pick and the service's to refuse: it re-checks shape,
 * the reserved list, registered ownership, and the §4 anti-impersonation
 * perimeter, and answers with its own `code` on any of them.
 */
export async function mintAdhocIdentity(service: URL, developerId: string): Promise<MintResult> {
  let response: Response;
  try {
    response = await fetch(endpoint(service, "ad-hoc/identities"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ developerId }),
    });
  } catch (error) {
    return { ok: false, error: networkError(error, service) };
  }
  if (!response.ok) {
    const cfRay = response.headers.get("cf-ray");
    return { ok: false, error: parseServiceError(response.status, await response.text(), cfRay) };
  }
  const body = (await response.json()) as { developerId?: unknown; secret?: unknown };
  if (typeof body.developerId !== "string" || typeof body.secret !== "string") {
    return { ok: false, error: malformedResponse(response.status, "ad-hoc mint returned an unexpected body") };
  }
  return { ok: true, value: { developerId: body.developerId, secret: body.secret } };
}
