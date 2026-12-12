import { it, expect } from "vitest";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { DatabaseSync } from "node:sqlite";
import { listingSchema } from "../shared/schema";
import { projectFreshness, sellerStatusAt } from "../shared/freshness";
import { parseDetail, parseInventory } from "../server/ingest/adapters";
import {
  mergeSpecs,
  observation,
  vehicleClaims,
  verifiedDealer,
} from "../server/ingest/vehicle-claims";
import { replayEvidence } from "../server/ingest/replay-evidence";
import { mergeObservation } from "../server/store";
import { redactPublicListing } from "../server/public-redaction";

const catalogAt = "2026-10-21T00:00:00.000Z",
  at = "2026-10-22T00:00:00.000Z",
  later = "2026-12-04T00:00:00.000Z";
const url = "https://classiccars.com/listings/view/1234/1969-chevrolet-camaro";
const dealer = {
  id: "classiccars",
  name: "ClassicCars.com",
  url: "https://classiccars.com",
  category: "Marketplace",
  scope: "",
  status: "partial",
  note: "",
};
const context = (observedAt: string, hash = "fixture") => ({
  url,
  hash,
  observedAt,
  lastNetworkCheckedAt: observedAt,
  scope: "regional" as const,
});
const catalog = `<div class="search-result-item"><a href="${url}" aria-label="1969 Camaro for sale in Chicago, Illinois"><span class="h-sri-car-title">1969 Chevrolet Camaro</span></a><span class="mrg-b-sri-price">$25,000</span><script type="application/ld+json">${JSON.stringify({ sku: "CC-1234", description: "1969 Camaro SS coupe. V-8 engine. Automatic transmission. Daily driver. Email sample@example.com." })}</script></div>`;
const detail = `<link rel="canonical" href="${url}"><h1>For Sale: 1969 Chevrolet Camaro</h1><ul class="vehicle-details"><li><span>Listing ID:</span><span>CC-1234</span></li><li><span>Odometer:</span><span>42,567 km</span></li><li><span>Stock Number:</span><span>HR-213</span></li><li><span>Power Brakes:</span><span>No</span></li><li><span>Air Conditioning:</span><span>Yes</span></li><li><span>Price:</span><span>$25,000</span></li></ul><div class="p-description">Powered by a 350 V8. Four-speed manual transmission.</div><div><div class="b mrg-b-md">Fixture Motors</div><div><a href="/listings/dealer/123/fixture-motors">View Our Listings</a></div></div>`;
const car = () =>
  parseInventory(catalog, dealer, context(catalogAt)).listings[0];

it("keeps dealer stock private when it repeats a historical identifier, even in evidence", () => {
  const raw = car();
  raw.identifier = "9F02X000123";
  raw.stockNumber = "9f02x-000 123";
  raw.fieldEvidence.stockNumber = observation(
    raw.identifier,
    url,
    at,
    "detail",
  );
  raw.specs["dealer.stock"] = observation(raw.stockNumber, url, at, "detail");
  const safe = redactPublicListing(raw);
  expect(safe.identifier).toBeNull();
  expect(safe.stockNumber).toBeNull();
  expect(safe.fieldEvidence.stockNumber).toBeUndefined();
  expect(safe.specs["dealer.stock"]).toBeUndefined();
  expect(raw.stockNumber).toBe("9f02x-000 123");
  expect(
    redactPublicListing({ ...raw, stockNumber: "HR-121" }).stockNumber,
  ).toBe("HR-121");
});

it("binds claims to the source, retains raw readings, and does not leak the narrative", () => {
  const l = car();
  expect(l.specs.engineLayout).toMatchObject({
    value: "V8",
    basis: "parsed",
    observedAt: catalogAt,
    sourceUrl: url,
  });
  expect(l.specs.cylinders.value).toBe(8);
  expect(l.specs.trim.value).toBe("SS");
  expect(l.specs.condition.value).toBe("Driver");
  expect(l.specs.bodyStyle.value).toBe("Coupe");
  expect(l.specs.transmission.value).toBe("Automatic");
  expect(JSON.stringify(l)).not.toContain("sample@example.com");
  const enriched = parseDetail(detail, l, context(at));
  expect(enriched.specs.odometer.value).toBe("42,567 km");
  expect(enriched.specs.odometerReading.value).toBe(42567);
  expect(enriched.specs.odometerUnits.value).toBe("km");
  expect(enriched.specs.powerBrakes.value).toBe(false);
  expect(enriched.specs.ac.value).toBe(true);
  expect(enriched.seller.name).toBe("Fixture Motors");
  expect(enriched.specs.bodyStyle.observedAt).toBe(catalogAt);
  expect(enriched.specs.transmission.value).toBe("Manual");
  expect(enriched.fieldEvidence.catalog.observedAt).toBe(catalogAt);
  expect(sellerStatusAt(enriched)).toBe(at);
  expect(enriched.fieldEvidence.askingPrice.observedAt).toBe(at);
  expect(() =>
    parseInventory(catalog.replace("CC-1234", "CC-9988"), dealer, context(at)),
  ).toThrow(/layout/);
  const unbound = parseInventory(
    catalog.replace("CC-1234", ""),
    dealer,
    context(at),
  ).listings[0];
  expect(unbound.specs.engineLayout).toBeUndefined();
});

it.each([
  "Originally a V8, now swapped.",
  "V8 or V6 available.",
  "Missing V8.",
  "A former V8 racer",
  "V8 package",
  "V8 badges",
  "V8 conversion",
  "VIN denotes V-8",
  "V8 and inline six",
  "no V8",
  "350 ci. 8 cylinders.",
])("does not upgrade '%s' into installed layout", (narrative) => {
  expect(
    vehicleClaims({ ...car(), specs: {} }, narrative, at, "detail")
      .engineLayout,
  ).toBeUndefined();
});
it("does not project unavailable trim, former equipment or a newer date into a detail", () => {
  const claims = vehicleClaims(
    { ...car(), specs: {}, title: "1969 Camaro SS V8" },
    "Camaro SS tribute. No automatic transmission. Originally a convertible.",
    at,
    "detail",
  );
  expect(claims).toEqual({});
  const retained = mergeSpecs(
    {
      transmission: observation(
        "Manual",
        url,
        catalogAt,
        "detail",
        "user-reviewed",
      ),
    },
    { transmission: observation("Automatic", url, at, "catalog", "parsed") },
  );
  expect(retained.transmission.value).toBe("Manual");
  const replaced = mergeSpecs(
    {
      engineLayout: observation("V8", url, catalogAt, "catalog", "parsed"),
      cylinders: observation(8, url, catalogAt, "catalog", "parsed"),
    },
    { engineInstalled: observation("V6", url, at, "detail") },
  );
  expect(replaced.engineLayout).toBeUndefined();
  expect(replaced.cylinders).toBeUndefined();
});

it("only accepts the exact business listing and rejects mismatched names and contacts", () => {
  expect(
    verifiedDealer(
      "Fixture Motors",
      "/listings/dealer/123/fixture-motors",
      url,
    ),
  ).toBe("Fixture Motors");
  for (const [name, href] of [
    ["Other Motors", "/listings/dealer/123/fixture-motors"],
    [
      "Fixture Motors",
      "https://example.com/listings/dealer/123/fixture-motors",
    ],
    ["Fixture 555-123-0001", "/listings/dealer/123/fixture-555-123-0001"],
    ["Fixture Motors", "/listings/dealer/1/fixture-motors?test=true"],
  ])
    expect(verifiedDealer(name, href, url)).toBeUndefined();
});

it("keeps seller status dated to the detail despite later catalog sightings", () => {
  const l = car();
  const enriched = parseDetail(detail, l, context(at));
  const incoming = parseInventory(catalog, dealer, context(later)).listings[0];
  incoming.fieldEvidence.availability = observation(
    "unknown",
    url,
    later,
    "catalog",
  );
  const merged = mergeObservation(enriched, incoming);
  expect(merged.seller.name).toBe("Fixture Motors");
  expect(merged.fieldEvidence.catalog.observedAt).toBe(later);
  expect(merged.fieldEvidence.availability.observedAt).toBe(at);
  expect(merged.sourceRecord?.fieldEvidence.availability.observedAt).toBe(at);
  expect(merged.sourceAvailability).toBe("active");
  expect(projectFreshness(merged, 14, Date.parse(later)).availability).toBe(
    "unknown",
  );
  expect(
    projectFreshness(merged, 14, Date.parse(later) + 15 * 864e5).availability,
  ).toBe("stale");
  const conflicting = { ...merged, fieldEvidence: incoming.fieldEvidence };
  expect(sellerStatusAt(conflicting)).toBeNull();
  expect(
    projectFreshness(conflicting, 90, Date.parse(later)).availability,
  ).toBe("unknown");
});

function fixture() {
  const tmp = mkdtempSync(join(tmpdir(), "scout-evidence-"));
  const db = new DatabaseSync(":memory:");
  db.exec(
    "CREATE TABLE Listing(id TEXT PRIMARY KEY, sourceId TEXT, payload TEXT); CREATE TABLE Observation(listingId TEXT, kind TEXT, payload TEXT, observedAt TEXT, evidenceRef TEXT); CREATE TABLE Lease(expiresAt TEXT)",
  );
  const store = (text: string) => {
    const hash = createHash("sha256").update(text).digest("hex");
    writeFileSync(join(tmp, hash + ".html"), text);
    return hash;
  };
  const hash = store(catalog),
    detailHash = store(detail);
  const raw = listingSchema.parse({
    ...car(),
    specs: {},
    fieldEvidence: {},
    evidenceRef: hash,
  });
  const ad = listingSchema.parse({
    ...raw,
    parserVersion: "classiccars-detail-v1",
    sourceAvailability: "active",
    availability: "active",
    lastObservedAt: at,
    lastDetailObservedAt: at,
    evidenceRef: detailHash,
    groupId: "manual:linked",
    specs: {
      condition: observation("Show", url, at, "detail", "user-reviewed"),
    },
  });
  db.prepare("INSERT INTO Listing VALUES(?,?,?)").run(
    ad.id,
    ad.sourceId,
    JSON.stringify(ad),
  );
  for (const row of [raw, ad])
    db.prepare("INSERT INTO Observation VALUES(?,?,?,?,?)").run(
      ad.id,
      "source",
      JSON.stringify(row),
      row.lastObservedAt,
      row.evidenceRef!,
    );
  const read = () =>
    JSON.parse(
      String(db.prepare("SELECT payload FROM Listing").get()!.payload),
    );
  return {
    db,
    tmp,
    hash,
    ad,
    store,
    read,
    dispose() {
      db.close();
      rmSync(tmp, { recursive: true, force: true });
    },
  };
}
it("requires a matching URL cache record for dealer details and isolates dealer replay", () => {
  const { db, tmp, ad, read, store, dispose } = fixture();
  try {
    const src = {
      ...dealer,
      id: "midwest",
      name: "Midwest Muscle Cars",
      url: "https://www.midwestmusclecars.com",
    };
    const page = readFileSync("tests/fixtures/midwest-card-3037.html", "utf8");
    const detailPage = readFileSync(
      "tests/fixtures/midwest-detail-3037.html",
      "utf8",
    );
    const raw = parseInventory(page, src, {
      ...context(catalogAt, store(page)),
      url: src.url + "/listings/sale/",
    }).listings[0];
    const row = parseDetail(detailPage, raw, {
      ...context(at, store(detailPage)),
      url: raw.url,
    });
    db.prepare("INSERT INTO Listing VALUES(?,?,?)").run(
      row.id,
      row.sourceId,
      JSON.stringify({ ...row, specs: {}, fieldEvidence: {} }),
    );
    for (const record of [raw, row])
      db.prepare("INSERT INTO Observation VALUES(?,?,?,?,?)").run(
        record.id,
        "source",
        JSON.stringify(record),
        record.lastObservedAt,
        record.evidenceRef!,
      );
    const replay = (apply = false) =>
      replayEvidence(db, tmp, apply, Date.now(), "dealers");
    expect(replay()).toMatchObject({
      matchedCatalogAds: 1,
      matchedDetails: 0,
      skippedReceipts: 1,
    });
    const key = createHash("sha256").update(row.url).digest("hex");
    const metadata = (stamp: string) =>
      writeFileSync(
        join(tmp, key + ".json"),
        JSON.stringify({
          url: row.url,
          observedAt: stamp,
          hash: row.evidenceRef,
        }),
      );
    metadata(later);
    expect(replay().matchedDetails).toBe(0);
    metadata(at);
    expect(replay(true)).toMatchObject({
      ads: 1,
      matchedDetails: 1,
      changedAds: 1,
      changedFields: { "specs.gears": 1 },
    });
    expect(replay().changedAds).toBe(0);
    expect(read()).toEqual(ad);
  } finally {
    dispose();
  }
});
it("replays verified pages once without changing source observations, price, dates, reviews or groups", () => {
  const { db, tmp, ad, read, dispose } = fixture();
  try {
    const original = db.prepare("SELECT * FROM Observation").all();
    expect(replayEvidence(db, tmp)).toMatchObject({
      changedAds: 1,
      matchedCatalogAds: 1,
      matchedDetails: 1,
    });
    expect(read()).toEqual(ad);
    expect(replayEvidence(db, tmp, true)).toMatchObject({ changedAds: 1 });
    expect(read()).toMatchObject({
      lastObservedAt: at,
      firstSeenAt: catalogAt,
      askingPrice: 25000,
      groupId: "manual:linked",
      specs: {
        engineLayout: { value: "V8" },
        condition: { value: "Show", basis: "user-reviewed" },
      },
      seller: { name: "Fixture Motors" },
    });
    expect(replayEvidence(db, tmp, true).changedAds).toBe(0);
    expect(db.prepare("SELECT * FROM Observation").all()).toEqual(original);
  } finally {
    dispose();
  }
});
it("rejects tampered evidence, dates in the future and concurrent worker leases", () => {
  const { db, tmp, hash, ad, read, dispose } = fixture();
  try {
    expect(
      replayEvidence(db, tmp, false, Date.parse(catalogAt) - 1),
    ).toMatchObject({ changedAds: 0, skippedReceipts: 2 });
    db.exec("INSERT INTO Lease VALUES ('2099-01-01T00:00:00Z')");
    expect(() => replayEvidence(db, tmp, true)).toThrow(/worker/);
    writeFileSync(join(tmp, hash + ".html"), "changed");
    expect(() => replayEvidence(db, tmp, true)).toThrow(/hash mismatch/);
    expect(read()).toEqual(ad);
  } finally {
    dispose();
  }
});
