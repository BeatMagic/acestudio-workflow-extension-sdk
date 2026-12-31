import { createHash } from "node:crypto";
import { mkdtemp, open, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  createCertificate,
  createSignedEnvelope,
  fromHex,
  importSigningKeyFromSeed,
  toBase64,
  utf8Encode,
  type SigningKey,
} from "@timedomain/workflowext-signed-json";
import {
  SIGNATURE_BLOCK_FORMAT,
  TRUST_REGISTRY_FORMAT,
  type SignatureBlockPayload,
  type TrustRegistryPayload,
  type TrustTier,
} from "@timedomain/workflowext-wire-schemas";
import type { TrustedRoot } from "@timedomain/workflowext-verifier";
import { ZipWriter } from "../src/bundle/zip-writer";

// Throwaway RFC 8032 test seeds — no shipped client ever trusts these.
const ROOT_SEED = "9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60";
const INTERMEDIATE_SEED = "4ccd089b28ff96da9db6c346ec114e0f5b8a319f35aba624da8cf6ed4fb8a6fb";
const CERT_VALID_FROM = 1752000000;
export const FIXTURE_SIGNED_AT = 1752710400;

export interface TestSigner {
  root: SigningKey;
  intermediate: SigningKey;
  intermediateCertificate: Awaited<ReturnType<typeof createCertificate>>;
}

export async function makeTestSigner(): Promise<TestSigner> {
  const root = await importSigningKeyFromSeed(fromHex(ROOT_SEED));
  const intermediate = await importSigningKeyFromSeed(fromHex(INTERMEDIATE_SEED));
  const intermediateCertificate = await createCertificate(root.privateKey, {
    keyId: "intermediate-1",
    publicKey: intermediate.publicKey,
    role: "intermediate",
    validFrom: CERT_VALID_FROM,
    signedBy: "root-1",
  });
  return { root, intermediate, intermediateCertificate };
}

export function rootsOf(signer: TestSigner): TrustedRoot[] {
  return [{ keyId: "root-1", publicKey: signer.root.publicKey }];
}

export interface ZipFile {
  path: string;
  bytes: Uint8Array;
}

export interface Identity {
  extensionId: string;
  developerId: string;
  version: string;
}

export function sha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

/** The bytes of `_signature/block.json` for these file hashes, made the way the service makes them. */
export async function signBlock(
  signer: TestSigner,
  files: Readonly<Record<string, string>>,
  identity: Identity,
): Promise<Uint8Array> {
  const payload: SignatureBlockPayload = {
    format: SIGNATURE_BLOCK_FORMAT,
    formatVersion: 1,
    ...identity,
    class: "registered",
    signedAt: FIXTURE_SIGNED_AT,
    files: Object.fromEntries(Object.entries(files).sort(([a], [b]) => (a < b ? -1 : 1))),
  };
  const envelope = await createSignedEnvelope(signer.intermediate.privateKey, utf8Encode(JSON.stringify(payload)), [
    signer.intermediateCertificate,
  ]);
  return utf8Encode(JSON.stringify(envelope));
}

/** The files of an unsigned bundle with the signature block added. */
export async function signFiles(
  signer: TestSigner,
  files: readonly ZipFile[],
  identity: Identity,
): Promise<ZipFile[]> {
  const hashes = Object.fromEntries(files.map(({ path, bytes }) => [path, sha256(bytes)]));
  return [...files, { path: "_signature/block.json", bytes: await signBlock(signer, hashes, identity) }];
}

/** Writes an archive of these files, in this order, and calls `use` with its path. */
export async function withZipOf<T>(
  files: readonly ZipFile[],
  modifiedAt: number,
  use: (path: string) => Promise<T>,
): Promise<T> {
  const dir = await mkdtemp(join(tmpdir(), "aceworkflow-zip-"));
  try {
    const path = join(dir, "bundle.aceworkflow");
    const file = await open(path, "wx");
    try {
      const writer = new ZipWriter(file);
      for (const { path: name, bytes } of files) {
        await writer.add(name, { size: bytes.length, read: () => [bytes] }, modifiedAt);
      }
      await writer.finish();
    } finally {
      await file.close();
    }
    return await use(path);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export function zipOf(files: readonly ZipFile[], modifiedAt = 0): Promise<Buffer> {
  return withZipOf(files, modifiedAt, (path) => readFile(path));
}

export function rootsFileContent(signer: TestSigner): string {
  return JSON.stringify([{ keyId: "root-1", publicKey: toBase64(signer.root.publicKey) }]);
}

/**
 * A trust registry signed the way the service signs one: the intermediate
 * signs the payload, and the certificate rides along so a client can resolve
 * the chain to the same embedded root it verifies bundles against.
 */
export async function signedTrustRegistry(
  signer: TestSigner,
  entries: Record<string, TrustTier>,
  sequence = 1,
): Promise<Uint8Array> {
  const payload: TrustRegistryPayload = {
    format: TRUST_REGISTRY_FORMAT,
    formatVersion: 1,
    sequence,
    issuedAt: FIXTURE_SIGNED_AT,
    signedBy: "intermediate-1",
    entries: Object.fromEntries(
      Object.entries(entries).map(([slug, tier]) => [slug, { displayName: `${slug} Ltd`, tier }]),
    ),
  };
  const envelope = await createSignedEnvelope(signer.intermediate.privateKey, utf8Encode(JSON.stringify(payload)), [
    signer.intermediateCertificate,
  ]);
  return utf8Encode(JSON.stringify(envelope));
}
