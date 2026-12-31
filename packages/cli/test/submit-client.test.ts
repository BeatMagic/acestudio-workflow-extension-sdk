import { mkdtemp, readFile, rm, truncate, writeFile } from "node:fs/promises";
import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buffer } from "node:stream/consumers";
import { gunzipSync } from "node:zlib";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mintAdhocIdentity, requestSignature, submitBundle } from "../src/submit/client";

const SERVICE = new URL("https://workflowext-signing.timedomain.dev/");
const SIGNED = {
  "content-disposition": 'attachment; filename="demo-1.2.0.aceworkflow"',
  "x-extension-id": "team.demo",
  "x-developer-id": "team",
  "x-version": "1.2.0",
  "x-signed-at": "1752710400",
};

let dir: string;
let bundle: string;
let server: Server | null;
beforeEach(async () => {
  server = null;
  dir = await mkdtemp(join(tmpdir(), "aceworkflow-client-"));
  bundle = join(dir, "bundle.aceworkflow");
  await writeFile(bundle, "unsigned");
});
afterEach(async () => {
  server?.closeAllConnections();
  server?.close();
  await rm(dir, { recursive: true, force: true });
  vi.unstubAllGlobals();
});

function mockFetch(impl: (url: string, init: RequestInit | undefined) => Response | Promise<Response>): void {
  vi.stubGlobal("fetch", vi.fn((url: string | URL, init?: RequestInit) => Promise.resolve(impl(String(url), init))));
}

/** Starts a service that treats every request alike. */
async function serving(listener: RequestListener): Promise<URL> {
  server = createServer(listener);
  await new Promise<void>((resolve) => server!.listen(0, "127.0.0.1", resolve));
  return new URL(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`);
}

describe("requestSignature", () => {
  it("sends the list gzipped", async () => {
    let seen: unknown;
    const service = await serving(async (request, response) => {
      const { "content-encoding": encoding, "content-length": length } = request.headers;
      const body = await buffer(request);
      seen = { encoding, exact: Number(length) === body.length, body: JSON.parse(gunzipSync(body).toString()) as unknown };
      response.writeHead(202).end();
    });
    // A file may have any name, this one included.
    const files = new Map([["__proto__", "00"], ["manifest.json", "11"]]);
    await requestSignature(service, "wxst_x", { manifest: Buffer.from("{}"), files, bundleSize: 5 });
    expect(seen).toEqual({
      encoding: "gzip",
      exact: true,
      body: JSON.parse('{"manifest":"e30=","files":{"__proto__":"00","manifest.json":"11"},"bundleSize":5}') as unknown,
    });
  });
});

describe("submitBundle", () => {
  it("sends the bearer + body, and replaces the bundle with the signed one", async () => {
    let seen: unknown;
    const service = await serving(async (request, response) => {
      seen = [request.method, request.url, request.headers.authorization, (await buffer(request)).toString()];
      response.writeHead(200, SIGNED).end("signed");
    });
    expect(await submitBundle(service, "wxsa_deadbeef", bundle)).toEqual({
      ok: true,
      value: {
        extensionId: "team.demo",
        developerId: "team",
        version: "1.2.0",
        signedAt: 1752710400,
        filename: "demo-1.2.0.aceworkflow",
      },
    });
    expect(seen).toEqual(["POST", "/submissions", "Bearer wxsa_deadbeef", "unsigned"]);
    expect(await readFile(bundle, "utf-8")).toBe("signed");
  });

  it.each<[string, number, Record<string, string>, string, object]>([
    [
      "the service's own code",
      429,
      {},
      '{"error":"too many requests","code":"rate-limited"}',
      { code: "rate-limited", message: "too many requests" },
    ],
    ["a body without a code", 502, {}, "<html>502</html>", { code: "http-error", message: "HTTP 502 Bad Gateway" }],
    ["a 200 without what was signed", 200, {}, "signed", { code: "malformed-response" }],
    [
      "a page of the firewall",
      403,
      { "cf-ray": "8c1f-NRT" },
      "<html>Sorry, you have been blocked</html>",
      {
        code: "blocked",
        message: "blocked before it reached the signing service (HTTP 403 Forbidden, cf-ray 8c1f-NRT)",
      },
    ],
  ])("reports %s", async (_, status, headers, body, error) => {
    const service = await serving((request, response) => {
      request.resume().on("end", () => response.writeHead(status, headers).end(body));
    });
    expect(await submitBundle(service, "wxsa_x", bundle)).toMatchObject({ ok: false, error: { status, ...error } });
  });

  it("gets a refusal that comes before the whole bundle was sent", async () => {
    await truncate(bundle, 64 * 1024 * 1024);
    const service = await serving((_, response) => {
      response.writeHead(403, { connection: "close" }).end("<html>Sorry</html>");
    });
    expect(await submitBundle(service, "wxsa_x", bundle)).toMatchObject({
      ok: false,
      error: { code: "blocked", message: "blocked before it reached the signing service (HTTP 403 Forbidden)" },
    });
  });

  it("maps a transport failure to a network-error code", async () => {
    const service = await serving((request) => request.socket.destroy());
    expect(await submitBundle(service, "wxsa_x", bundle)).toMatchObject({
      ok: false,
      error: { status: 0, code: "network-error" },
    });
  });
});

describe("mintAdhocIdentity", () => {
  it("returns the minted identity on 201", async () => {
    mockFetch(async (url, init) => {
      expect(url).toBe("https://workflowext-signing.timedomain.dev/ad-hoc/identities");
      // The service requires the chosen slug in the body (ADR 0098 §3); a
      // bodiless POST is answered `bad-body`, so this assertion is the guard
      // against regressing to one.
      expect(JSON.parse(String(init?.body))).toEqual({ developerId: "acme" });
      return new Response(JSON.stringify({ developerId: "acme", secret: "wxsa_feedface" }), { status: 201 });
    });
    const result = await mintAdhocIdentity(SERVICE, "acme");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toEqual({ developerId: "acme", secret: "wxsa_feedface" });
  });

  it("flags a malformed mint body", async () => {
    mockFetch(() => new Response(JSON.stringify({ nope: true }), { status: 201 }));
    const result = await mintAdhocIdentity(SERVICE, "acme");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("malformed-response");
  });
});
