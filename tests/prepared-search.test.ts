import { describe, expect, it } from "vitest";
import {
  type Listing,
  type Search,
  defaultSearch,
  emptyWorkspace,
  listingSchema,
  searchSchema,
} from "../shared/schema";
import {
  prepareSearch,
  quickSearch,
  searchListings,
  matches,
  isV8,
} from "../shared/search";
import { parseOdometer } from "../shared/odometer";
import { searchPageFromBatches } from "../server/search-page-core";
import { catalogListing } from "../shared/catalog";
import { projectFreshness } from "../shared/freshness";
import {
  scaleFixture,
  scaleQueries,
  scaleWorkspace,
  BENCHMARK_NOW,
} from "./helpers/scale-fixture";

const now = BENCHMARK_NOW,
  at = new Date(now).toISOString();
const ad = (id: string, patch: Partial<Listing> = {}) =>
  listingSchema.parse({
    id,
    sourceId: "fixture",
    sourceListingId: id,
    sourceName: "Example Motors",
    title: "1969 Chevrolet Camaro",
    year: 1969,
    model: "Camaro",
    url: "https://example.com/" + id,
    saleType: "fixed",
    availability: "active",
    askingPrice: 25000,
    seller: {
      name: "Prairie Motors",
      type: "dealer",
      location: { city: "Aurora", state: "IL" },
    },
    firstSeenAt: at,
    lastObservedAt: at,
    ...patch,
  });
const claim = (value: string | number | boolean) => ({
  value,
  basis: "seller-claimed" as const,
});
const national = quickSearch("nationwide");
const query = (l: Listing, text: string) =>
  matches(l, { ...national, query: text }, undefined, now);
const ids = (rows: Listing[]) => rows.map((l) => l.id);
const routed = (id: string, minutes: number) => {
  const l = ad(id);
  l.vehicleLocation = {
    city: "Aurora",
    state: "IL",
    country: "US",
    lon: -88,
    lat: 42,
    precision: "city",
    offsite: false,
  };
  l.route = {
    minutes,
    miles: 100,
    observedAt: at,
    provider: "fixture",
    origin: "Wheaton, IL",
    destination: "Aurora, IL",
    options: "no ferries",
    traffic: false,
    precision: "city",
    context: {
      originKey: national.originKey,
      destinationPoint: [-88, 42],
      originPoint: [-88.1, 41.86],
      profile: "car-no-ferries-us-v1",
    },
  };
  return l;
};
describe("field-based vehicle searches", () => {
  it("binds generation, year and model to the vehicle even when the narrative mentions other cars", () => {
    const v = ad("v", {
      model: "Corvette",
      title: "1969 Chevrolet Corvette",
      description: "Inspired by the 1967 Camaro. Uses a C2 mirror.",
    });
    expect(query(v, "C3 Corvette")).toBe(true);
    expect(query(v, "C2 Corvette")).toBe(false);
    expect(query(v, "1967")).toBe(false);
    expect(query(v, "Camaro")).toBe(false);
    const m = ad("m", { model: "Mustang", year: 1985, title: "1985 Mustang" });
    for (const text of ["fox body", "Foxbody", "Fox-body Mustang"])
      expect(query(m, text)).toBe(true);
    expect(query(ad("x"), "69 Camero")).toBe(true);
    expect(
      query(
        ad("x", { year: 1968, title: "1968 Camaro 69,900 miles" }),
        "69 Camaro",
      ),
    ).toBe(false);
  });
  it("matches badges as tokens and advertised variants, ignoring incidental substrings and seller boilerplate", () => {
    const absent = ad("a", {
      title: "1969 Camaro Boss",
      description:
        "Seller advertises 1969 Camaro. transmission: manual; bodyStyle: coupe. Condition and authenticity are unverified.",
    });
    for (const text of ["ss", "rs", "gt", "condition", "transmission"])
      expect(query(absent, text)).toBe(false);
    expect(query(ad("s", { title: "1969 Camaro SS396" }), "SS")).toBe(true);
    expect(query(ad("n", { description: "This is not an SS." }), "SS")).toBe(
      false,
    );
    expect(query(ad("n", { description: "Non-SS396." }), "SS")).toBe(false);
    expect(query(ad("z", { title: "Camaro Z/28" }), "z28")).toBe(true);
    expect(query(ad("z", { title: "Camaro Z28" }), "Z/28")).toBe(true);
    expect(query(ad("z", { title: "Camaro Z289" }), "Z28")).toBe(false);
    const exclusion = { ...national, excludeText: "SS,Z/28" };
    expect(matches(absent, exclusion)).toBe(true);
    expect(matches(ad("s", { trim: "SS396" }), exclusion)).toBe(false);
  });
  it("uses field values, layout aliases and seller claims with consistent match explanations", () => {
    const l = ad("a", {
      specs: {
        engineInstalled: claim("350ci V-8"),
        transmission: claim("4 speed manual"),
        exteriorColor: claim("Red"),
        bodyStyle: claim("fastback"),
        trim: claim("SS"),
        powerSteering: claim(true),
        powerBrakes: claim(false),
      },
    });
    expect(
      query(l, "V 8 red fast-back four-speed manual 350 ss Aurora Prairie"),
    ).toBe(true);
    expect(query(l, "power steering")).toBe(true);
    expect(query(l, "power brakes")).toBe(false);
    const x = ad("b", { description: "Red exterior" });
    const result = prepareSearch([x, l]).search({
      ...national,
      query: "red",
      sort: "relevance",
    });
    expect(ids(result.rows)).toEqual(["a", "b"]);
    expect(result.matchedFields(l)).toEqual(["Color"]);
    expect(result.matchedFields(x)).toEqual(["Description"]);
  });
  it("requires explicit installed V8 evidence and rejects contradictory statements", () => {
    for (const value of ["V8", "V-8", "350ci V 8"])
      expect(isV8(ad("v", { specs: { engineInstalled: claim(value) } }))).toBe(
        true,
      );
    expect(isV8(ad("v", { specs: { engineLayout: claim("V8") } }))).toBe(true);
    for (const value of [
      "289",
      "part #V8Z",
      "original V8 removed",
      "previous V8",
      "not a V8",
      "inline 8",
      "V6",
    ])
      expect(
        isV8(
          ad("n", {
            specs: {
              engineInstalled: claim(value),
              engineOriginal: claim("V8"),
              cylinders: claim(8),
            },
          }),
        ),
      ).toBe(false);
    expect(
      isV8(
        ad("n", { specs: { engineLayout: claim("V8"), cylinders: claim(6) } }),
      ),
    ).toBe(false);
  });
  it("parses positive odometer readings without changing raw evidence or assuming units", () => {
    expect(parseOdometer("41,906.4 MI")).toEqual({
      value: 41906.4,
      units: "mi",
    });
    expect(parseOdometer("49999 km")).toEqual({ value: 49999, units: "km" });
    expect(parseOdometer(425)).toEqual({ value: 425 });
    for (const raw of [
      "0",
      "0 MI",
      null,
      -1,
      Infinity,
      "12,34",
      "12K",
      "unknown",
      "51 since rebuild",
      "50,000 or 150,000",
    ])
      expect(parseOdometer(raw)).toBeNull();
    const l = ad("o", { specs: { odometer: claim("50,000") } });
    const max = (value: number): Search => ({
      ...national,
      rules: [{ field: "specs.odometer", operator: "max", value }],
    });
    expect(matches(l, max(50000))).toBe(true);
    expect(matches(l, max(49999))).toBe(false);
    expect(l.specs.odometer.value).toBe("50,000");
    expect(matches(ad("o", { specs: { odometer: claim("0") } }), max(1))).toBe(
      false,
    );
  });
  it("preserves legacy price preference and separates missing from explicit requests", () => {
    const call = ad("call", { askingPrice: null, priceOnRequest: true }),
      missing = ad("missing", { askingPrice: null });
    const legacy = searchSchema.parse({
      mode: "nationwide",
      unknownPrice: false,
    });
    const run = (s: Search) => ids(searchListings([call, missing], s).rows);
    expect(run(legacy)).toEqual([]);
    expect(run({ ...legacy, priceOnRequest: true })).toEqual(["call"]);
    expect(run({ ...national, priceOnRequest: false })).toEqual(["missing"]);
  });
});

describe("one prepared search per published revision", () => {
  it("counts specialty expansion consistently on every alternative tab", () => {
    const cobra = ad("later", {
      model: "Mustang",
      year: 2003,
      specialty: "SVT/Cobra",
      specialtyEvidence: "document-supported",
    });
    const index = prepareSearch([ad("ordinary"), cobra]);
    const filters = { ...national, specialty: true };
    const result = index.search(filters);
    for (const model of ["Mustang", "Camaro", "Corvette"] as const)
      expect(result.models[model]).toBe(
        index.count({ ...filters, models: [model] }),
      );
    expect(result.models.all).toBe(2);
  });
  it("retains the best crosspost even when it arrives after the page boundary", async () => {
    const rows = Array.from({ length: 1100 }, (_, i) =>
      ad("offer" + i, { askingPrice: 5000 + i }),
    );
    rows[0].groupId = rows[900].groupId = "early";
    rows[400].groupId = rows[1099].groupId = "late";
    rows[900].askingPrice = 2000;
    rows[1099].askingPrice = 1000;
    const filters: Search = { ...national, sort: "price-asc" };
    const result = await searchPageFromBatches(filters, 0, 2, {
      batches: (async function* () {
        for (let i = 0; i < rows.length; i += 100)
          yield rows
            .slice(i, i + 100)
            .map((l) => ({ payload: JSON.stringify(l) }));
      })(),
      workspace: emptyWorkspace(),
      staleDays: 14,
      auctionMaxAgeHours: 6,
      now,
    });
    expect(result).toMatchObject({
      rawCount: 1100,
      total: 1098,
      groupCount: 1098,
      nextOffset: 2,
    });
    expect(ids(result.rows)).toEqual(["offer1099", "offer900"]);
  });
  it("uses exactly the destination criteria for counts and preserves budget, models and keywords on a scope change", () => {
    const rows = [
      routed("local", 180),
      routed("far", 390),
      ad("gap"),
      ad("expensive", { askingPrice: 65000 }),
      ad("unpriced", { askingPrice: null }),
      ad("other", { model: "Mustang", title: "1969 Mustang" }),
    ];
    const index = prepareSearch(rows);
    const filters: Search = {
      ...defaultSearch(),
      models: ["Camaro"],
      query: "1969",
      maxPrice: 50000,
      unknownPrice: false,
    };
    const result = index.search(filters, undefined, now);
    expect(result).toMatchObject({ rawCount: 1, unknown: 1, within: 1 });
    const review = quickSearch("unknown-route", filters);
    expect(review).toEqual({ ...filters, mode: "unknown-route" });
    expect(index.count(review, undefined, now)).toBe(result.unknown);
    expect(index.search(review, undefined, now).models).toEqual({
      all: 2,
      Mustang: 1,
      Corvette: 0,
      Camaro: 1,
    });
    const ads = index.matchingAds(filters, undefined, now);
    expect(ids(ads.rows)).toEqual(["local"]);
    expect(ids(ads.outside)).toEqual(["far", "gap"]);
    expect(
      index.matchingAds({ ...filters, mode: "nationwide" }, undefined, now)
        .outside,
    ).toHaveLength(0);
  });
  it("retains explicitly off-site cars only in the matching unresolved queue", () => {
    const l = ad("off", {
      locationDisclosure: {
        status: "offsite",
        observedAt: at,
        sourceUrl: "https://example.com/off",
      },
    });
    const index = prepareSearch([l, ad("other")]);
    const filters: Search = { ...defaultSearch(), routeGap: "offsite" };
    expect(index.search(filters, undefined, now).unknown).toBe(1);
    expect(
      ids(
        index.search(quickSearch("unknown-route", filters), undefined, now)
          .rows,
      ),
    ).toEqual(["off"]);
  });
  it("invalidates travel on policy, starting point and route expiry, retaining the prior result snapshot", () => {
    const l = routed("a", 245),
      index = prepareSearch([l]),
      f = defaultSearch();
    const a = index.search(f, undefined, now);
    expect(a.travel(l).status).toBe("borderline");
    expect(
      index.search({ ...f, query: "Camaro" }, undefined, now).travel(l),
    ).toBe(a.travel(l));
    expect(
      index.search({ ...f, travelMode: "estimated" }, undefined, now).rawCount,
    ).toBe(0);
    expect(
      index.search({ ...f, originKey: "other" }, undefined, now).unknown,
    ).toBe(1);
    expect(index.search(f, undefined, now + 30 * 864e5 + 1).unknown).toBe(1);
    expect(a.travel(l).status).toBe("borderline");
  });
  it("keeps sold, later and unresolved favorites visible with optional shared filters", () => {
    const rows = [
      ad("1", {
        availability: "sold",
        model: "Mustang",
        year: 2006,
        title: "2006 Ford Mustang",
      }),
      ad("2", { identityStatus: "review", model: null, year: null }),
      ad("3"),
    ];
    const w = { ...emptyWorkspace(), favorites: ["1", "2"] };
    const index = prepareSearch(rows),
      f = quickSearch("shortlist");
    expect(index.count(f, w)).toBe(2);
    expect(ids(index.search({ ...f, query: "Mustang" }, w).rows)).toEqual([
      "1",
    ]);
    expect(index.count({ ...f, availability: ["active"] }, w)).toBe(1);
    expect(index.count(f)).toBe(0);
  });
  it("keeps auction dates and phases separate from unknown claims", () => {
    const rows = [
      ad("a", { saleType: "auction", availability: "unknown" }),
      ad("b", { saleType: "auction", availability: "live-auction" }),
      ad("c", { saleType: "auction", availability: "auction-ended" }),
      ad("d"),
    ];
    const index = prepareSearch(rows);
    expect(ids(index.search(quickSearch("auction-review")).rows)).toEqual([
      "a",
    ]);
    expect(ids(index.search(quickSearch("auctions")).rows)).toEqual(["b"]);
    expect(ids(index.search(national).rows)).toEqual(["d"]);
  });
  it("agrees across grouped search, count-only, alert and compact catalog for every scale scenario", () => {
    const ads = scaleFixture(500).map((l) => projectFreshness(l, 14, now, 6));
    const w = scaleWorkspace(ads);
    const index = prepareSearch(ads.map(catalogListing));
    expect(index.warm(0, 10)).toBe(10);
    for (const { filters } of scaleQueries()) {
      const expected = searchListings(ads, filters, w, now),
        result = index.search(filters, w, now);
      expect(ids(result.rows)).toEqual(ids(expected.rows));
      expect([result.rawCount, result.groupCount]).toEqual([
        expected.rawCount,
        expected.groupCount,
      ]);
      expect(index.count(filters, w, now)).toBe(expected.rawCount);
      expect(index.matchingAds(filters, w, now).rows).toHaveLength(
        expected.rawCount,
      );
      expect(result.unknown).toBe(
        index.count(quickSearch("unknown-route", filters), w, now),
      );
      expect(result.within).toBe(
        index.count(quickSearch("everyday", filters), w, now),
      );
    }
  });
});
