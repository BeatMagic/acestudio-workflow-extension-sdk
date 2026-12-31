import { open } from "node:fs/promises";
import { fromBase64, parseEnvelope } from "@timedomain/workflowext-signed-json";
import { checkCoverage, parseSignatureBlockPayload, SIGNATURE_BLOCK_PATH } from "@timedomain/workflowext-verifier";
import { deriveExtensionId, MANIFEST_PATH, MAX_MANIFEST_BYTES } from "../bundle/manifest";
import { withZip, type OnBytes } from "../bundle/zip-reader";
import { ZipWriter } from "../bundle/zip-writer";
import type { Ctx } from "../context";
import { classifyCredential } from "../credentials/classify";
import { formatBytes } from "../reporter";
import {
  malformedResponse,
  parseSignedResult,
  requestSignature,
  submitBundle,
  type ServiceError,
  type SignedResult,
} from "./client";
import { requestWithUpload, type UploadPort } from "./upload";
import { UploadTickets } from "./tickets";

/** The content to sign, wherever it comes from. */
export interface UnsignedBundle {
  /** How many bytes `write` reads. */
  size: number;
  write(writer: ZipWriter, onBytes: OnBytes): Promise<void>;
}

export type SignOutcome =
  | {
      ok: true;
      value: SignedResult;
      /** Says that the signature is no longer needed. Until then, signing the same bundle again gives the same one. */
      settled: () => Promise<void>;
    }
  | { ok: false; error: ServiceError };

const MIB = 1024 * 1024;
/** What a service without `POST /signatures` takes, which holds the whole bundle in memory. */
const WHOLE_BUNDLE_LIMITS = { adHocBytes: 16 * MIB, bytes: 32 * MIB, unpackedBytes: 96 * MIB, files: 10_000 };

/** Writes the bundle to `path`, which does not exist yet, and has it signed there. */
export async function signInto(ctx: Ctx, bearer: string, unsigned: UnsignedBundle, path: string): Promise<SignOutcome> {
  const file = await open(path, "wx");
  try {
    const writer = new ZipWriter(file);
    await unsigned.write(writer, ctx.reporter.track("packing", unsigned.size));

    const bundle = await withZip(path, async (zip) => {
      const manifestSize = zip.entries.find((entry) => entry.path === MANIFEST_PATH)?.uncompressedSize;
      if (manifestSize === undefined) {
        return refusal("manifest-missing", `the bundle carries no ${MANIFEST_PATH} at its root`);
      }
      if (manifestSize > MAX_MANIFEST_BYTES) {
        const most = formatBytes(MAX_MANIFEST_BYTES);
        return refusal("manifest-invalid", `${MANIFEST_PATH} has ${formatBytes(manifestSize)}, and may have at most ${most}`);
      }
      return {
        ok: true as const,
        size: zip.size,
        unpackedSize: zip.entries.reduce((sum, entry) => sum + entry.uncompressedSize, 0),
        manifest: (await zip.read(MANIFEST_PATH, MAX_MANIFEST_BYTES))!,
        // Taken from the archive and not from the source, so that the signed
        // list is right about the very bytes that are uploaded.
        ...(await zip.digest(ctx.reporter.track("hashing", zip.size))),
      };
    });
    if (!bundle.ok) return bundle;
    const { manifest, files, sha256, size } = bundle;

    const { url } = ctx.service;
    const key = ["sign", url.href, sha256];
    const port = uploadPort(ctx, bearer, size);
    const answer = await requestWithUpload(port, {
      path,
      size,
      key,
      request: () => requestSignature(url, bearer, { manifest, files, bundleSize: size }),
    });
    if (!answer.ok) {
      const { error } = answer;
      if (answer.unsupported) {
        return await signWhole(ctx, bearer, path, { ...bundle, files: files.size });
      }
      if (error.code === "file-list-too-large") {
        error.message = `the list of this bundle's ${files.size} files is too long to sign: ${error.message}`;
      }
      return { ok: false, error };
    }

    const { body } = answer.response;
    const signed = parseSignedResult(answer.response);
    if (!signed.ok) return signed;
    const difference = differenceFrom(body, { extensionId: deriveExtensionId(manifest), files });
    if (difference !== null) {
      const { status } = answer.response;
      return { ok: false, error: malformedResponse(status, `the service signed something else: ${difference}`) };
    }
    ctx.reporter.step(`✓ submitted     POST /signatures`);
    await writer.add(SIGNATURE_BLOCK_PATH, { size: body.length, read: () => [body] }, signed.value.signedAt);
    await writer.finish();
    return { ok: true, value: signed.value, settled: () => port.tickets.forget(key) };
  } finally {
    await file.close();
  }
}

/**
 * How a signature block differs from what was to be signed, or null. It says
 * nothing about who signed it: that takes a trust anchor, and is self-verify's.
 */
function differenceFrom(
  block: Uint8Array,
  asked: { extensionId: string | null; files: ReadonlyMap<string, string> },
): string | null {
  const envelope = parseEnvelope(block);
  let payload = null;
  try {
    payload = envelope && parseSignatureBlockPayload(fromBase64(envelope.payload));
  } catch {
    // Not even base64.
  }
  if (payload === null) return "not a signature block";
  if (payload.extensionId !== asked.extensionId) return `extension ${payload.extensionId}`;
  const coverage = checkCoverage(asked.files, payload.files);
  return coverage.ok ? null : `${coverage.reason} ${coverage.detail}`;
}

/** Shows an upload to the user, and keeps what it takes to continue it. */
export function uploadPort(ctx: Ctx, bearer: string, size: number): UploadPort {
  let onBytes: OnBytes = () => undefined;
  return {
    service: ctx.service.url,
    bearer,
    tickets: new UploadTickets(ctx.appDataDir),
    sleep: ctx.sleep,
    onStart: ({ total, arrived, arrivedBytes }) => {
      ctx.reporter.step(
        arrived > 0
          ? `↑ uploading     ${formatBytes(size)}, continuing after ${arrived} of ${total} parts`
          : `↑ uploading     ${formatBytes(size)} in ${total} part${total === 1 ? "" : "s"}`,
      );
      onBytes = ctx.reporter.track("uploading", size);
      onBytes(arrivedBytes);
    },
    onSent: (bytes) => onBytes(bytes),
    onArrived: () => ctx.reporter.step(`✓ uploaded      waiting for the service`),
  };
}

async function signWhole(
  ctx: Ctx,
  bearer: string,
  path: string,
  bundle: { size: number; unpackedSize: number; files: number },
): Promise<SignOutcome> {
  const limits = WHOLE_BUNDLE_LIMITS;
  const explained =
    `this signing service still takes whole bundles only: at most ${formatBytes(limits.bytes)} ` +
    `(${formatBytes(limits.adHocBytes)} when signing ad-hoc), ${formatBytes(limits.unpackedBytes)} unpacked, ` +
    `and ${limits.files} files; this one has ${formatBytes(bundle.size)}, ` +
    `${formatBytes(bundle.unpackedSize)} unpacked, and ${bundle.files} files`;
  const maxBytes = classifyCredential(bearer) === "ad-hoc" ? limits.adHocBytes : limits.bytes;
  if (bundle.size > maxBytes || bundle.unpackedSize > limits.unpackedBytes || bundle.files > limits.files) {
    return refusal("bundle-too-large", explained);
  }
  const submitted = await submitBundle(ctx.service.url, bearer, path);
  if (!submitted.ok) {
    const { error } = submitted;
    if (error.code === "bundle-too-large") error.message = `${error.message}; ${explained}`;
    return submitted;
  }
  ctx.reporter.step(`✓ submitted     POST /submissions`);
  return { ok: true, value: submitted.value, settled: () => Promise.resolve() };
}

/** Something the service would turn down, said without asking it, by the code it would use. */
function refusal(code: string, message: string): Extract<SignOutcome, { ok: false }> {
  return { ok: false, error: { status: 0, code, message } };
}
