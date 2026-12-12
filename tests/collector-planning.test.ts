import { describe, expect, it } from "vitest";
import { listingSchema, type Listing } from "../shared/schema";
import {
  ClassicCatalog,
  coordinateSources,
  writeQueue,
} from "../server/ingest/collection-plan";
import { prioritizeDetails } from "../server/ingest/detail-priority";
import type {
  CatalogCheckpoint,
  DetailTask,
} from "../server/ingest/operations";

const at = "2026-12-11T00:00:00.000Z";
function ad(
  id: string,
  city: string = "Chicago",
  model: Listing["model"] = "Camaro",
): Listing {
  return listingSchema.parse({
    id,
    model,
    year: 1969,
    title: "1969 " + model,
    sourceId: "classiccars",
    sourceName: "Fixture",
    sourceListingId: id,
    url: "https://example.com/ad/" + id,
    seller: {
      name: "Fixture",
      location: { city, state: "IL", country: "US", precision: "city" },
    },
    availability: "active",
    saleType: "fixed",
    firstSeenAt: at,
    lastObservedAt: at,
  });
}
describe("bounded refresh coordinator", () => {
  it("holds two disjoint origin lanes and serializes cross-source listing changes", async () => {
    let running = 0,
      peak = 0,
      writers = 0;
    const occupied = new Set<string>(),
      seen: string[] = [],
      write = writeQueue();
    const sources = ["a", "a", "b", "c"].map((name, i) => ({
      id: String(i),
      name,
      url: "https://" + name + ".example",
      category: "Dealer",
      status: "partial",
      scope: "regional",
      note: "",
    }));
    await coordinateSources(sources, async (s) => {
      expect(occupied.has(s.url)).toBe(false);
      occupied.add(s.url);
      peak = Math.max(peak, ++running);
      await write(async () => {
        expect(++writers).toBe(1);
        await new Promise((r) => setTimeout(r, 2));
        writers--;
        seen.push(s.id);
      });
      running--;
      occupied.delete(s.url);
    });
    expect(peak).toBe(2);
    expect(seen.sort()).toEqual(["0", "1", "2", "3"]);
  });
  it("lets a sibling settle before an error can release the lease", async () => {
    const sources = ["a", "b", "c"].map((name) => ({
      id: name,
      name,
      url: "https://" + name + ".example",
      category: "Dealer",
      status: "partial",
      scope: "regional",
      note: "",
    }));
    const seen: string[] = [];
    await expect(
      coordinateSources(sources, async (s) => {
        if (s.id === "a") throw Error("db failure");
        await new Promise((r) => setTimeout(r, 5));
        seen.push(s.id);
      }),
    ).rejects.toThrow("db failure");
    expect(seen).toEqual(["b"]);
  });
  it("requires fresh terminal evidence, consistent totals, overlap and periodic pairing", () => {
    const proof = new ClassicCatalog();
    const configuredUrls = ["mustang", "camaro", "corvette"].map(
      (m) => "https://example.com/" + m + "?ps=60",
    );
    const cp: CatalogCheckpoint = {
      id: "national",
      sourceId: "classiccars",
      scope: "nationwide",
      configuredUrls,
      cycle: 2,
      startedAt: at,
      completedAt: at,
      tasks: configuredUrls.map((url, i) => ({
        url,
        status: "complete",
        queryId: String(i),
        attempts: 1,
        nextAttemptAt: null,
        observedAt: at,
        evidenceHash: "example",
        cacheHit: false,
        terminal: true,
      })),
    };
    const html =
      '1 vehicle matched</span>. Page <span class="red">1</span> of <span class="red">1.</span> 60 results per page.';
    for (const [i, model] of (
      ["Mustang", "Camaro", "Corvette"] as const
    ).entries())
      expect(
        proof.observe(configuredUrls[i], html, [
          ad(String(i), "Chicago", model),
        ]),
      ).toBe(true);
    const base = {
      counts: proof.counts,
      equivalent: true,
      checkedAt: at,
      derivedScans: 0,
    };
    expect(proof.plan(cp, null, false).method).toBe("paired");
    expect(proof.plan(cp, base, false).method).toBe("derived");
    expect(proof.plan(cp, base, true).method).toBe("paired");
    expect(proof.plan(cp, { ...base, equivalent: false }, false).method).toBe(
      "paired",
    );
    expect(proof.plan(cp, { ...base, derivedScans: 3 }, false).method).toBe(
      "paired",
    );
    expect(
      proof.plan(cp, { ...base, counts: { ...base.counts, camaro: 2 } }, false)
        .method,
    ).toBe("fallback");
    expect(proof.plan({ ...cp, completedAt: null }, base, false).method).toBe(
      "fallback",
    );
    cp.tasks[0].cacheHit = true;
    expect(proof.plan(cp, base, false).method).toBe("fallback");
    cp.tasks[0].cacheHit = false;
    const regional = new ClassicCatalog();
    regional.signatures.set("0", "changed");
    regional.signatures.set("unique", "region only");
    expect(proof.compare(regional)).toEqual({ changed: 1, regionalOnly: 1 });
    proof.observe(configuredUrls[0], html, [ad("0", "Chicago", "Mustang")]);
    expect(proof.plan(cp, base, false).method).toBe("fallback");
  });
  it("treats missing pages and partial card extraction as incomplete", () => {
    const proof = new ClassicCatalog();
    const html =
      "61 vehicles matched</span>. Page <span>1</span> of <span>2.</span> 60 results per page.";
    expect(
      proof.observe("https://example.com/camaro?ps=60", html, [ad("1")]),
    ).toBe(false);
    expect(proof.valid).toBe(false);
  });
  it("reserves evidence repair and oldest work while limiting repeated cities in the priority share", () => {
    const tasks = Array.from({ length: 12 }, (_, i): DetailTask => ({
      listingId: String(i),
      url: "https://example.com/ad/" + i,
      scopes: ["regional"],
      queryIds: ["q"],
      discoveredAt: at,
      status: "pending",
      attempts: 0,
      nextAttemptAt: null,
      catalogChanged: i === 10,
    }));
    const listings = new Map(
      tasks.map((t, i) => [
        t.listingId,
        ad(t.listingId, i < 8 ? "Chicago" : "Town" + i),
      ]),
    );
    const order = prioritizeDetails(
      tasks,
      listings,
      ["1", "2", "3", "8"],
      undefined,
      { limit: 8, now: Date.parse(at) },
    );
    expect(order.slice(0, 4).map((t) => t.listingId)).toEqual([
      "1",
      "8",
      "10",
      "0",
    ]);
    expect(new Set(order.map((t) => t.listingId)).size).toBe(8);
    expect(order[7].listingId).toBe(
      tasks.find((t) => !order.slice(0, 7).includes(t))!.listingId,
    );
    expect(
      prioritizeDetails(tasks, listings, [], undefined, { limit: 0 }),
    ).toEqual([]);
  });
});
