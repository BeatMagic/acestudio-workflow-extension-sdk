import { developerIdOf } from "../credentials/developer-id";
import { BUNDLE_EXTENSION } from "./constants";

export const MANIFEST_PATH = "manifest.json";

/** The most the service takes. Real manifests are a few KiB. */
export const MAX_MANIFEST_BYTES = 1024 * 1024;

/**
 * The extension slug of an id — the segment after the developer slug, the way
 * the service reads it (`extensionId.split(".")[1]`). Ids that don't fit the
 * `developer-slug.extension-slug` shape fall back to the whole id.
 */
export function extensionSlug(extensionId: string): string {
  const parts = extensionId.split(".");
  return parts.length >= 2 && parts[1]!.length > 0 ? parts[1]! : extensionId;
}

/** The id a bundle's manifest declares, or null when it declares none. A tolerant read. */
export function deriveExtensionId(manifest: Uint8Array | null): string | null {
  const { id } = readManifest(manifest);
  return typeof id === "string" ? id : null;
}

/**
 * The developer id a bundle's manifest declares — the first segment of its
 * `id`. The service requires this to equal the developer id its credential
 * resolves to, so reading it lets the CLI say *which* namespaces disagree
 * instead of relaying a bare 403. A tolerant read, like `deriveBundleName`:
 * an unreadable manifest yields null and the check is simply skipped.
 */
export function deriveDeveloperId(manifest: Uint8Array | null): string | null {
  const id = deriveExtensionId(manifest);
  return id === null ? null : developerIdOf(id);
}

/**
 * The output name the service also derives from the manifest:
 * `<extension-slug>-<version>.aceworkflow`. A tolerant read — the service is
 * the authority on manifest validity — so a malformed manifest just yields no
 * name and the caller falls back or requires `-o`.
 */
export function deriveBundleName(manifest: Uint8Array | null): string | null {
  const { id, version } = readManifest(manifest);
  if (typeof id !== "string" || typeof version !== "string") return null;
  const slug = extensionSlug(id);
  return slug.length === 0 ? null : bundleFilename(id, version);
}

export function bundleFilename(extensionId: string, version: string): string {
  return `${extensionSlug(extensionId)}-${version}${BUNDLE_EXTENSION}`;
}

function readManifest(manifest: Uint8Array | null): Record<string, unknown> {
  if (manifest === null) return {};
  try {
    const value: unknown = JSON.parse(new TextDecoder().decode(manifest));
    return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
