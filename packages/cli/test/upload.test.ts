import { randomBytes } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { requestRelease } from "../src/submit/client";
import { UploadTickets } from "../src/submit/tickets";
import { requestWithUpload, type UploadOutcome, type UploadPort } from "../src/submit/upload";
import { FakeService, type Fault } from "./fake-service";
import { makeTestSigner, sha256 } from "./fixtures";

const PART = 100_000;
const PARTS = 10;
const PUT = "PUT /uploads/<id>/parts/";
const STATUS = "GET /uploads/<id>";
const COMPLETE = "POST /uploads/<id>/complete";

let dir: string;
let service: FakeService;
let bundle: Buffer;
let waits: number[];
let sent: number;
let starts: { total: number; arrived: number; arrivedBytes: number }[];

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "aceworkflow-upload-"));
  service = await FakeService.start(await makeTestSigner(), { partSize: PART });
  bundle = randomBytes(PART * PARTS - 1);
  await writeFile(join(dir, "bundle"), bundle);
  waits = [];
  sent = 0;
  starts = [];
});
afterEach(async () => {
  await service.stop();
  await rm(dir, { recursive: true, force: true });
});

/** Uploads the bundle as a release would: its result does not depend on the bundle being a real one. */
function upload(overrides: Partial<UploadPort> = {}): Promise<UploadOutcome> {
  const url = new URL(service.origin);
  const port: UploadPort = {
    service: url,
    bearer: "wxst_test",
    tickets: new UploadTickets(dir),
    sleep: (ms) => {
      waits.push(ms);
      return Promise.resolve();
    },
    onStart: (parts) => {
      starts.push(parts);
      sent = parts.arrivedBytes;
    },
    onSent: (bytes) => {
      sent += bytes;
    },
    ...overrides,
  };
  const bundleSha256 = sha256(bundle);
  return requestWithUpload(port, {
    path: join(dir, "bundle"),
    size: bundle.length,
    key: ["release", url.href, bundleSha256],
    request: () =>
      requestRelease(url, port.bearer, {
        extensionId: "team.demo",
        channel: "test",
        bundleSha256,
        bundleSize: bundle.length,
        installIfMissing: false,
      }),
  });
}

/** Fails the named requests as often as given, and then lets them through. */
function failing(faults: Record<string, [times: number, fault: Fault]>): void {
  service.fault = (request, timesBefore) => {
    const [times, fault] = faults[request] ?? [0, "lost"];
    return timesBefore < times ? fault : undefined;
  };
}

function putsOf(part: number): number {
  return service.count(`${PUT}${part}`);
}

describe("uploading in parts", () => {
  it("sends every part once, a few at a time, and counts the bytes", async () => {
    expect(await upload()).toMatchObject({ ok: true });
    expect(service.uploaded).toHaveLength(1);
    expect(service.uploaded[0]!.equals(bundle)).toBe(true);
    expect(service.requests.filter((request) => request.startsWith(PUT))).toHaveLength(PARTS);
    expect(service.mostPartsAtOnce).toBeGreaterThan(1);
    expect(service.mostPartsAtOnce).toBeLessThanOrEqual(4);
    expect(sent).toBe(bundle.length);
    expect(waits).toEqual([]);
  });

  it.each<[string, Fault]>([
    ["the connection drops", "lost"],
    ["the service has a problem", { status: 503 }],
    ["there were too many requests", { status: 429, code: "rate-limited" }],
  ])("tries again with growing waits when %s", async (_, fault) => {
    failing({ [`${PUT}3`]: [3, fault], [COMPLETE]: [2, fault] });
    expect(await upload()).toMatchObject({ ok: true });
    expect(service.uploaded[0]!.equals(bundle)).toBe(true);
    expect(putsOf(3)).toBe(4);
    expect(putsOf(4)).toBe(1);
    expect(sent).toBe(bundle.length);
    const [first, second, third] = waits as [number, number, number];
    for (const [wait, longest] of [[first, 1000], [second, 2000], [third, 4000]] as const) {
      expect(wait).toBeGreaterThanOrEqual(longest / 2);
      expect(wait).toBeLessThanOrEqual(longest);
    }
  });

  it("waits as long as the service asks", async () => {
    failing({ [`${PUT}1`]: [1, { status: 429, code: "rate-limited", headers: { "retry-after": "17" } }] });
    expect(await upload()).toMatchObject({ ok: true });
    expect(waits).toEqual([17_000]);
  });

  it("sends one part no more often than the service allows for", async () => {
    service.fault = (request) => (request === `${PUT}3` ? { status: 503 } : undefined);
    expect(await upload()).toMatchObject({ ok: false, error: { status: 503 } });
    expect(putsOf(3)).toBe(5);
  });

  it("sits out a network that is gone for a while without sending parts", async () => {
    let refusals = 0;
    service.fault = (request) => {
      if (request === `${PUT}3` && refusals === 0) return "lost";
      return request === STATUS && (refusals += 1) < 8 ? "lost" : undefined;
    };
    expect(await upload()).toMatchObject({ ok: true });
    expect(putsOf(3)).toBe(2);
    expect(service.count(STATUS)).toBe(8);
  });

  it("does not send a part again that arrived although its answer was lost", async () => {
    failing({ [`${PUT}5`]: [1, "unanswered"] });
    expect(await upload()).toMatchObject({ ok: true });
    expect(putsOf(5)).toBe(1);
    expect(sent).toBe(bundle.length);
  });

  it("repeats completing when the answer was lost, and gets the same result", async () => {
    failing({ [COMPLETE]: [1, "unanswered"] });
    expect(await upload()).toMatchObject({ ok: true, response: { status: 200 } });
    expect(service.count(COMPLETE)).toBe(2);
    expect(service.uploaded).toHaveLength(1);
  });

  it("sends what the service lost after all", async () => {
    service.fault = (request, timesBefore) => {
      if (request === COMPLETE && timesBefore === 0) [...service.uploads.values()][0]!.parts.delete(7);
      return undefined;
    };
    expect(await upload()).toMatchObject({ ok: true });
    expect(putsOf(7)).toBe(2);
    expect(service.uploaded[0]!.equals(bundle)).toBe(true);
  });

  it.each([
    { status: 400, code: "bad-part" },
    { status: 429, code: "quota-exceeded" },
  ])("stops at a refusal that waiting will not change: $code", async (fault) => {
    failing({ [`${PUT}2`]: [1, fault] });
    expect(await upload()).toMatchObject({ ok: false, error: { ...fault, message: `refused: ${fault.code}` } });
    expect(waits).toEqual([]);
    expect(service.count(COMPLETE)).toBe(0);
    expect(service.requests.filter((request) => request.startsWith(PUT)).length).toBeLessThan(PARTS);
  });

  it("does not try again what a firewall blocks", async () => {
    service.fault = (request) => (request === `${PUT}2` ? "blocked" : undefined);
    expect(await upload()).toMatchObject({
      ok: false,
      error: { code: "blocked", message: expect.stringContaining("cf-ray 8c1f-NRT") },
    });
    expect(putsOf(2)).toBe(1);
    expect(waits).toEqual([]);
  });

  it("refuses a ticket that does not fit the bundle", async () => {
    await service.stop();
    service = await FakeService.start(await makeTestSigner(), { partSize: -1 });
    expect(await upload()).toMatchObject({ ok: false, error: { code: "malformed-response" } });
  });
});

describe("continuing an interrupted upload", () => {
  /** Runs into a service that takes parts 1 to 6 and then stays away. */
  async function interrupt(): Promise<UploadOutcome> {
    service.fault = (request) => {
      const part = request.startsWith(PUT) ? Number(request.slice(PUT.length)) : 0;
      return part > 6 ? "lost" : undefined;
    };
    const outcome = await upload();
    // The service may still be busy with parts that were given up.
    await delay(50);
    service.fault = () => undefined;
    service.requests.length = 0;
    return outcome;
  }

  it("says how to go on, and then sends only the parts that are missing", async () => {
    expect(await interrupt()).toMatchObject({
      ok: false,
      error: { code: "network-error", message: expect.stringMatching(/run the same command again to continue the upload$/) },
    });
    expect(await upload()).toMatchObject({ ok: true });
    expect(service.count("POST /releases")).toBe(0);
    expect(service.requests.filter((request) => request.startsWith(PUT)).sort()).toEqual(
      ["10", "7", "8", "9"].map((part) => PUT + part),
    );
    expect(starts.at(-1)).toEqual({ total: PARTS, arrived: 6, arrivedBytes: 6 * PART });
    expect(sent).toBe(bundle.length);
    expect(service.uploaded[0]!.equals(bundle)).toBe(true);
  });

  it("gets the result of an upload that was completed without the client hearing of it", async () => {
    failing({ [COMPLETE]: [8, "unanswered"] });
    expect(await upload()).toMatchObject({ ok: false });
    service.requests.length = 0;
    expect(await upload()).toMatchObject({ ok: true });
    expect(service.requests).toEqual([STATUS, COMPLETE]);
  });

  it("starts over when the service no longer has the upload", async () => {
    await interrupt();
    service.uploads.clear();
    expect(await upload()).toMatchObject({ ok: true });
    expect(service.count("POST /releases")).toBe(1);
    expect(service.requests.filter((request) => request.startsWith(PUT))).toHaveLength(PARTS);
  });

  it("starts a new upload at once when the service takes no more bytes for this one", async () => {
    await interrupt();
    let refused = false;
    service.fault = (request) => {
      if (refused || request !== `${PUT}8`) return undefined;
      refused = true;
      return { status: 409, code: "upload-exhausted" };
    };
    expect(await upload()).toMatchObject({ ok: true });
    expect(service.count("POST /releases")).toBe(1);
    expect(service.uploaded[0]!.equals(bundle)).toBe(true);
    expect(sent).toBe(bundle.length);
  });

  it("does not start new uploads without end", async () => {
    service.fault = (request) => (request === `${PUT}1` ? { status: 409, code: "upload-exhausted" } : undefined);
    expect(await upload()).toMatchObject({ ok: false, error: { code: "upload-exhausted" } });
    expect(service.count("POST /releases")).toBe(2);
  });

  it("starts another upload for another bundle", async () => {
    await interrupt();
    bundle = randomBytes(bundle.length);
    await writeFile(join(dir, "bundle"), bundle);
    expect(await upload()).toMatchObject({ ok: true });
    expect(service.count("POST /releases")).toBe(1);
    expect(service.uploaded[0]!.equals(bundle)).toBe(true);
  });

  it("uploads all the same where nothing can be saved", async () => {
    expect(await upload({ tickets: new UploadTickets(join(dir, "bundle")) })).toMatchObject({ ok: true });
  });
});
