import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadPublished, loadDetailPage } from "../shared/published";
const generatedAt = "2026-12-12T05:00:00Z";
const plain = JSON.stringify({ schemaVersion: 1, generatedAt, listings: [] });
const gzip = gzipSync(plain);
const digest = (b: string | Buffer) =>
  createHash("sha256").update(b).digest("hex");
const version = {
  sha256: digest(gzip),
  decodedSha256: digest(plain),
  generatedAt,
};
function mockAsset(asset: string | ArrayBuffer, stamp = generatedAt) {
  const stub = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ ...version, generatedAt: stamp }))
    .mockResolvedValueOnce(new Response(asset));
  vi.stubGlobal("fetch", stub);
  return stub;
}
afterEach(() => vi.unstubAllGlobals());
describe("published inventory integrity", () => {
  it("revalidates the manifest and caches compressed bytes by hash", async () => {
    const fetch = mockAsset(Uint8Array.from(gzip).buffer);
    expect(await loadPublished("/ClassicCars")).toEqual(JSON.parse(plain));
    expect(fetch.mock.calls).toEqual([
      ["/ClassicCars/data/version.json", { cache: "no-cache" }],
      [
        "/ClassicCars/data/catalog-" + version.sha256 + ".gz",
        { cache: "force-cache" },
      ],
    ]);
  });
  it("accepts decoded gzip only when the second hash matches", async () => {
    mockAsset(plain);
    expect(await loadPublished("")).toEqual(JSON.parse(plain));
    mockAsset(plain + " ");
    await expect(loadPublished("")).rejects.toThrow(/integrity/);
    mockAsset(plain, "2026-12-11T05:00:00Z");
    await expect(loadPublished("")).rejects.toThrow(/version/);
  });
  it("rejects unexpected detail paths and mismatched bytes", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(new Response("[]"));
    vi.stubGlobal("fetch", fetch);
    await expect(loadDetailPage("", "../external")).rejects.toThrow(
      /reference/,
    );
    expect(fetch).not.toHaveBeenCalled();
    await expect(
      loadDetailPage("", "details/" + version.sha256.slice(0, 24) + ".json"),
    ).rejects.toThrow(/did not match/);
  });
  it("falls back to a compatible snapshot when the manifest and dictionary are missing", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response(null, { status: 404 }))
        .mockResolvedValueOnce(new Response(null, { status: 404 }))
        .mockResolvedValueOnce(new Response(plain)),
    );
    expect(await loadPublished("")).toEqual(JSON.parse(plain));
  });
});
