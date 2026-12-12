import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import {
  defaultSearch,
  listingSchema,
  type Snapshot,
  type Search,
} from "../shared/schema";
import { projectSnapshot } from "../shared/freshness";
import { prepareSearch, searchListings } from "../shared/search";

const { sha256 } = JSON.parse(readFileSync("public/data/version.json", "utf8"));
const snapshot: Snapshot = JSON.parse(
  gunzipSync(readFileSync("public/data/catalog-" + sha256 + ".gz")).toString(),
);
snapshot.listings = snapshot.listings.map((l) => listingSchema.parse(l));
assert(snapshot.generatedAt);
const now = Date.parse(snapshot.generatedAt);
const { listings } = projectSnapshot(snapshot, now);
const start = performance.now();
const prepared = prepareSearch(listings);
prepared.warm(0, listings.length);
const warmMs = performance.now() - start;
const cases: Search[] = [];
for (const mode of ["everyday", "nationwide"] as const) {
  const base = { ...defaultSearch(), mode };
  const camaro: Search = { ...base, models: ["Camaro"] };
  cases.push(
    base,
    camaro,
    { ...camaro, query: "1969" },
    { ...base, v8Only: true },
    ...["C3", "C2 Corvette", "Fox body", "SS", "69 Camaro"].map((query) => ({
      ...base,
      query,
    })),
  );
}
const samples = cases.map((filters) => {
  const result = prepared.search(filters, undefined, now);
  const check = searchListings(listings, filters, undefined, now);
  assert.deepEqual(
    result.rows.map((l) => l.id),
    check.rows.map((l) => l.id),
  );
  assert.equal(result.rawCount, prepared.count(filters, undefined, now));
  return {
    scope: filters.mode,
    query: filters.v8Only
      ? "V8 only"
      : [filters.models.length === 1 ? filters.models[0] : "", filters.query]
          .join(" ")
          .trim() || "All",
    ads: result.rawCount,
    groups: result.groupCount,
    ms: [] as number[],
  };
});
for (let pass = 0; pass < 32; pass++)
  cases.forEach((filters, i) => {
    const t = performance.now();
    const hit = prepared.search(filters, undefined, now);
    const elapsed = performance.now() - t;
    assert.equal(hit.rawCount, samples[i].ads);
    if (pass) samples[i].ms.push(elapsed);
  });
console.log(
  JSON.stringify(
    {
      generatedAt: snapshot.generatedAt,
      ads: listings.length,
      warmMs,
      trials: 31,
      samples: samples.map(({ ms, ...row }) => {
        ms.sort((a, b) => a - b);
        return {
          ...row,
          medianMs: +ms[15].toFixed(2),
          p95Ms: +ms[29].toFixed(2),
        };
      }),
    },
    null,
    2,
  ),
);
