import {
  checkCoverage,
  SIGNATURE_BLOCK_PATH,
  verifySignatureBlock,
  type BundleVerdict,
  type TrustedRoot,
} from "@timedomain/workflowext-verifier";
import { ZipError } from "../bundle/zip-format";
import { withZip, type OnBytes } from "../bundle/zip-reader";

export type VerifyResult =
  | { ok: true; verdict: Extract<BundleVerdict, { ok: true }>; bundleSha256: string }
  | { ok: false; verdict: Extract<BundleVerdict, { ok: false }> }
  | { ok: false; malformed: string };

/**
 * Far above any block the service signs. The block is the one file of a bundle
 * that has to fit into memory, so a forged one must not be able to fill it.
 */
const MAX_SIGNATURE_BLOCK_BYTES = 256 * 1024 * 1024;

/**
 * Runs the reference verifier over a signed bundle — the same verdict a real
 * client reaches (ADR 0089 §4-5). The signature is checked before the files are
 * read, and those are hashed in pieces, so the bundle's size does not matter.
 */
export async function verifyBundle(path: string, roots: TrustedRoot[], onBytes?: OnBytes): Promise<VerifyResult> {
  try {
    return await withZip(path, async (zip): Promise<VerifyResult> => {
      const block = await zip.read(SIGNATURE_BLOCK_PATH, MAX_SIGNATURE_BLOCK_BYTES);
      if (block === null) return { ok: false, verdict: { ok: false, reason: "missing-signature-block" } };
      const verdict = await verifySignatureBlock(block, roots);
      if (!verdict.ok) return { ok: false, verdict };
      const { sha256, files } = await zip.digest(onBytes);
      const coverage = checkCoverage(files, verdict.payload.files);
      return coverage.ok
        ? { ok: true, verdict, bundleSha256: sha256 }
        : { ok: false, verdict: { ok: false, reason: coverage.reason, detail: coverage.detail } };
    });
  } catch (error) {
    if (error instanceof ZipError) return { ok: false, malformed: error.message };
    throw error;
  }
}
