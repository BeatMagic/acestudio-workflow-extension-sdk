import { randomUUID } from "node:crypto";
import { mkdtemp, open, readFile, rm, writeFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import type { TrustTier } from "@timedomain/workflowext-wire-schemas";
import { gunzipSync } from "node:zlib";
import { withZip } from "../src/bundle/zip-reader";
import { ZipWriter } from "../src/bundle/zip-writer";
import { FIXTURE_SIGNED_AT, sha256, signBlock, signedTrustRegistry, type Identity, type TestSigner } from "./fixtures";

/** What goes wrong with a request, instead of it being answered or on top of it. */
export type Fault =
  | { status: number; code?: string; headers?: Record<string, string> }
  /** A firewall in front of the service answers, with a page and without a code. */
  | "blocked"
  /** Something in front of the service does not know the path, and answers without a code. */
  | "unrouted"
  /** The connection drops before the service has done anything. */
  | "lost"
  /** The service does its work, and the connection drops before it answers. */
  | "unanswered";

export interface FakeServiceOptions {
  /** Knows nothing but `POST /submissions`. */
  legacy?: boolean;
  /** Bearers whose bundles are signed without an upload. */
  official?: string[];
  registry?: Record<string, TrustTier>;
  partSize?: number;
  /** Signs this instead of what it is asked to. */
  signsInstead?: { files?: Record<string, string>; identity?: Identity };
}

interface FakeUpload {
  uploadId: string;
  size: number;
  parts: Map<number, Buffer>;
  /** What completing it answers, once it has been. */
  answer: (() => Promise<Answer>) | null;
  complete: (bundle: Buffer) => Promise<Answer>;
}

interface Answer {
  status: number;
  headers?: Record<string, string>;
  body?: string | Uint8Array;
}

/**
 * The signing service as far as the CLI can tell, on a local port. It follows
 * `docs/submission-api.md` and `docs/releases.md` of the service's repository;
 * the end-to-end test is what shows that the real one does too.
 */
export class FakeService {
  /** Every request so far, as "METHOD /path", with upload ids replaced by `<id>`. */
  readonly requests: string[] = [];
  readonly mints: unknown[] = [];
  readonly signatureRequests: { manifest: string; files: Record<string, string>; bundleSize: number }[] = [];
  readonly releaseRequests: Record<string, unknown>[] = [];
  /** Whole bundles, in the order their uploads were completed. */
  readonly uploaded: Buffer[] = [];
  readonly uploads = new Map<string, FakeUpload>();
  /** How many parts were being received at once, at most. */
  mostPartsAtOnce = 0;
  /** Asked before each request, with the number of times the same one was made before. */
  fault: (request: string, timesBefore: number) => Fault | undefined = () => undefined;

  readonly #signer: TestSigner;
  readonly #options: FakeServiceOptions;
  readonly #server: Server;
  readonly #released = new Set<string>();
  readonly #seen = new Map<string, number>();
  #partsNow = 0;

  private constructor(signer: TestSigner, options: FakeServiceOptions) {
    this.#signer = signer;
    this.#options = options;
    this.#server = createServer((request, response) => {
      this.#handle(request, response).catch((error: unknown) => {
        response.writeHead(599).end(String(error));
      });
    });
  }

  static async start(signer: TestSigner, options: FakeServiceOptions = {}): Promise<FakeService> {
    const service = new FakeService(signer, options);
    await new Promise<void>((resolve) => service.#server.listen(0, "127.0.0.1", resolve));
    return service;
  }

  async stop(): Promise<void> {
    this.#server.closeAllConnections();
    await new Promise((resolve) => this.#server.close(resolve));
  }

  get origin(): string {
    return `http://127.0.0.1:${(this.#server.address() as AddressInfo).port}`;
  }

  /** How often a request was made, by the same name as in `requests`. */
  count(request: string): number {
    return this.requests.filter((made) => made === request).length;
  }

  async #handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const path = new URL(request.url!, this.origin).pathname;
    const [, route, id, action, part] = path.split("/");
    const exact = `${request.method} ${path}`;
    const name = route === "uploads" ? exact.replace(id!, "<id>") : exact;
    this.requests.push(name);
    const timesBefore = this.#seen.get(name) ?? 0;
    this.#seen.set(name, timesBefore + 1);

    const fault = this.fault(name, timesBefore);
    const isPart = action === "parts";
    if (isPart) this.mostPartsAtOnce = Math.max(this.mostPartsAtOnce, (this.#partsNow += 1));
    const chunks: Buffer[] = [];
    try {
      for await (const chunk of request) chunks.push(chunk as Buffer);
      // Time for the parts sent along with it to get here.
      if (isPart) await delay(5);
    } catch {
      return; // The client went away.
    } finally {
      if (isPart) this.#partsNow -= 1;
    }
    const sent = Buffer.concat(chunks);
    const body = request.headers["content-encoding"] === "gzip" ? gunzipSync(sent) : sent;

    if (fault === "lost") {
      request.socket.destroy();
      return;
    }
    let answer: Answer;
    // The firewall in front of the real service does this to every request.
    if (fault === "blocked" || !request.headers["user-agent"] || !request.headers.accept) {
      answer = { status: 403, headers: { "content-type": "text/html", "cf-ray": "8c1f-NRT" }, body: "<html>Sorry</html>" };
    } else if (fault === "unrouted") {
      answer = NO_ROUTE;
    } else if (typeof fault === "object") {
      answer = { ...refuse(fault.status, fault.code ?? "test-fault"), headers: fault.headers ?? {} };
    } else if (route === "uploads") {
      answer = await this.#answerUpload(request.method!, id!, action, Number(part), body);
    } else {
      answer = await this.#answer(name, request.headers.authorization?.replace(/^Bearer /, ""), body);
    }
    if (fault === "unanswered") {
      request.socket.destroy();
      return;
    }
    response.writeHead(answer.status, answer.headers);
    response.end(answer.body);
  }

  async #answer(name: string, bearer: string | undefined, body: Buffer): Promise<Answer> {
    const { legacy, official, registry, signsInstead } = this.#options;
    switch (name) {
      case "POST /ad-hoc/identities": {
        const mint = JSON.parse(body.toString()) as { developerId: string };
        this.mints.push(mint);
        return json(201, { developerId: mint.developerId, secret: "wxsa_minted" });
      }
      case "GET /trust/trust-registry.json":
        return registry === undefined
          ? refuse(404, "not-found")
          : { status: 200, body: await signedTrustRegistry(this.#signer, registry) };
      case "POST /submissions":
        return legacy === true ? this.#signWhole(body) : refuse(500, "unexpected-submission");
      case "POST /signatures": {
        if (legacy === true) break;
        const request = JSON.parse(body.toString()) as FakeService["signatureRequests"][number];
        this.signatureRequests.push(request);
        const manifest = Buffer.from(request.manifest, "base64");
        if (request.files["manifest.json"] !== sha256(manifest)) return refuse(400, "manifest-mismatch");
        const sign = async (): Promise<Answer> => {
          const identity = identityOf(manifest);
          return {
            status: 200,
            headers: signedHeaders(identity),
            body: await signBlock(
              this.#signer,
              signsInstead?.files ?? request.files,
              signsInstead?.identity ?? identity,
            ),
          };
        };
        return bearer !== undefined && official?.includes(bearer) === true
          ? sign()
          : this.#startUpload(request.bundleSize, sign);
      }
      case "POST /releases": {
        if (legacy === true) break;
        const request = JSON.parse(body.toString()) as Record<string, unknown>;
        this.releaseRequests.push(request);
        const { extensionId, bundleSha256, bundleSize } = request;
        const released = { extensionId, version: "1.2.0", sequence: 7, offered: true };
        if (this.#released.has(bundleSha256 as string)) return json(200, released);
        return this.#startUpload(bundleSize as number, async (bundle) => {
          if (sha256(bundle) !== bundleSha256) return refuse(400, "bundle-mismatch");
          this.#released.add(bundleSha256 as string);
          return json(200, released);
        });
      }
    }
    return NO_ROUTE;
  }

  #startUpload(size: number, complete: FakeUpload["complete"]): Answer {
    const uploadId = randomUUID();
    this.uploads.set(uploadId, { uploadId, size, parts: new Map(), answer: null, complete });
    return json(202, this.#ticket(this.uploads.get(uploadId)!));
  }

  #ticket({ uploadId, size }: FakeUpload): Record<string, unknown> {
    const partSize = this.#options.partSize ?? 1024;
    return { uploadId, partSize, partCount: Math.ceil(size / partSize), expiresAt: 4_000_000_000 };
  }

  async #answerUpload(
    method: string,
    id: string,
    action: string | undefined,
    part: number,
    body: Buffer,
  ): Promise<Answer> {
    const upload = this.uploads.get(id);
    if (upload === undefined) return refuse(404, "unknown-upload");
    const ticket = this.#ticket(upload);
    if (method === "GET") {
      const arrivedParts = [...upload.parts.keys()].sort((a, b) => a - b);
      return json(200, { ...ticket, arrivedParts, complete: upload.answer !== null });
    }
    if (action === "parts") {
      if (upload.answer !== null) return refuse(409, "upload-complete");
      const [partSize, partCount] = [ticket.partSize as number, ticket.partCount as number];
      const expected = part === partCount ? upload.size - partSize * (partCount - 1) : partSize;
      if (body.length !== expected) return refuse(400, "wrong-part-size");
      upload.parts.set(part, body);
      return { status: 204 };
    }
    if (upload.answer === null) {
      if (upload.parts.size !== ticket.partCount) return refuse(409, "parts-missing");
      const bundle = Buffer.concat([...upload.parts].sort(([a], [b]) => a - b).map(([, bytes]) => bytes));
      this.uploaded.push(bundle);
      upload.answer = () => upload.complete(bundle);
    }
    return upload.answer();
  }

  async #signWhole(unsigned: Buffer): Promise<Answer> {
    const dir = await mkdtemp(join(tmpdir(), "aceworkflow-service-"));
    try {
      const path = join(dir, "bundle.aceworkflow");
      await writeFile(path, unsigned);
      const signedPath = join(dir, "signed.aceworkflow");
      const file = await open(signedPath, "wx");
      const identity = await withZip(path, async (zip) => {
        const manifest = await zip.read("manifest.json", unsigned.length * 1000);
        const read = identityOf(Buffer.from(manifest!));
        const block = await signBlock(this.#signer, Object.fromEntries((await zip.digest()).files), read);
        const writer = new ZipWriter(file);
        await zip.copyTo(writer);
        await writer.add("_signature/block.json", { size: block.length, read: () => [block] }, FIXTURE_SIGNED_AT);
        await writer.finish();
        return read;
      }).finally(() => file.close());
      return { status: 200, headers: signedHeaders(identity), body: await readFile(signedPath) };
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }
}

const NO_ROUTE: Answer = { status: 404, headers: { "content-type": "text/plain" }, body: "404 Not Found" };

function identityOf(manifest: Buffer): Identity {
  const { id, version } = JSON.parse(manifest.toString()) as { id: string; version: string };
  return { extensionId: id, developerId: id.split(".")[0]!, version };
}

function signedHeaders({ extensionId, developerId, version }: Identity): Record<string, string> {
  return {
    "x-extension-id": extensionId,
    "x-developer-id": developerId,
    "x-version": version,
    "x-signed-at": String(FIXTURE_SIGNED_AT),
  };
}

function json(status: number, body: unknown): Answer {
  return { status, headers: { "content-type": "application/json" }, body: JSON.stringify(body) };
}

function refuse(status: number, code: string): Answer {
  return json(status, { error: `refused: ${code}`, code });
}
