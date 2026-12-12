import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import SourceCoverage from "../components/SourceCoverage";
import { defaultSearch, listingSchema, type Listing } from "../shared/schema";
import { prepareSearch } from "../shared/search";
import { sourceCoverage } from "../shared/source-coverage";
import { ROAD_PROFILE } from "../shared/travel-contract";

const at = "2026-12-01T12:00:00.000Z";
const now = Date.parse(at);
const defaults = defaultSearch();
const location = { city: "Aurora", state: "IL", precision: "city" };
function ad(id: string, sourceId: string, patch: Partial<Listing> = {}) {
  return listingSchema.parse({
    id,
    sourceId,
    sourceName: sourceId.toUpperCase(),
    sourceListingId: id,
    title: "1968 Chevrolet Camaro",
    model: "Camaro",
    year: 1968,
    url: "https://example.com/" + id,
    seller: { name: "Example", type: "dealer", location },
    vehicleLocation: location,
    saleType: "fixed",
    availability: "active",
    askingPrice: 25000,
    firstSeenAt: at,
    lastObservedAt: at,
    travel: {
      basis:
        patch.vehicleLocation === null ? "advertised-city" : "vehicle-city",
      place: { ...location, id: "city", lat: 42, lon: -88, kind: "place" },
      reason: "Fixture",
      estimates: [
        {
          originKey: defaults.originKey,
          destinationId: "city",
          originPoint: [-88.1, 41.86],
          destinationPoint: [-88, 42],
          minutes: 255,
          miles: 200,
          provider: "fixture",
          graphVersion: "fixture",
          graphObservedAt: at,
          computedAt: at,
          profile: ROAD_PROFILE,
          originSnapMeters: 5,
          destinationSnapMeters: 10,
        },
      ],
    },
    ...patch,
  });
}

describe("nearby source coverage", () => {
  it("counts a group once per qualifying source and preserves raw ad denominators", () => {
    const listings = [
      ad("1", "market", { groupId: "shared" }),
      ad("2", "market", {
        groupId: "shared",
        askingPrice: null,
        priceOnRequest: true,
      }),
      ad("3", "partner-feed", { groupId: "shared", availability: "pending" }),
      ad("4", "partner-feed", {
        groupId: "only",
        availability: "unknown",
        vehicleLocation: null,
      }),
      ad("5", "market", { groupId: "only", availability: "sold" }),
      ad("6", "partner-feed", { groupId: "only" }),
      ad("7", "partner-feed", { groupId: null, askingPrice: null }),
      ad("8", "other", { availability: "stale" }),
      ad("9", "other", { saleType: "auction" }),
      ad("10", "other", { travel: undefined }),
    ];
    const prepared = prepareSearch(listings);
    const changed = {
      ...defaults,
      sources: ["market"],
      query: "missing",
      maxPrice: 1,
      allowAdvertisedLocation: false,
      includeBorderline: false,
    };
    expect(prepared.count(changed, undefined, now)).toBe(0);
    const report = sourceCoverage(listings, changed, now, prepared);
    expect(report).toEqual({
      nearbyAds: 6,
      nearbyGroups: 3,
      exclusiveGroups: 2,
      sharedGroups: 1,
      sources: [
        {
          sourceId: "partner-feed",
          sourceName: "PARTNER-FEED",
          retainedAds: 4,
          staleAds: 0,
          nearbyAds: 4,
          nearbyGroups: 3,
          exclusiveGroups: 2,
          sharedGroups: 1,
          vehicleCityAds: 3,
          knownAskAds: 3,
        },
        {
          sourceId: "market",
          sourceName: "MARKET",
          retainedAds: 3,
          staleAds: 0,
          nearbyAds: 2,
          nearbyGroups: 1,
          exclusiveGroups: 0,
          sharedGroups: 1,
          vehicleCityAds: 2,
          knownAskAds: 1,
        },
        {
          sourceId: "other",
          sourceName: "OTHER",
          retainedAds: 3,
          staleAds: 1,
          nearbyAds: 0,
          nearbyGroups: 0,
          exclusiveGroups: 0,
          sharedGroups: 0,
          vehicleCityAds: 0,
          knownAskAds: 0,
        },
      ],
    });
    const actual = prepared.search(defaults, undefined, now);
    expect(report.nearbyAds).toBe(actual.rawCount);
    expect(report.nearbyGroups).toBe(actual.groupCount);
  });

  it("uses the selected origin, drive limit and clock, including when no trips qualify", () => {
    const listings = [ad("1", "partner-feed")];
    const prepared = prepareSearch(listings);
    const run = (filters = defaults, time = now) =>
      sourceCoverage(listings, filters, time, prepared);
    expect(run().nearbyAds).toBe(1);
    expect(run({ ...defaults, maxMinutes: 180 }).nearbyAds).toBe(0);
    expect(run({ ...defaults, originKey: "US:IL:chicago" }).nearbyAds).toBe(0);
    expect(run(defaults, now + 181 * 864e5).nearbyAds).toBe(0);
    expect(run().nearbyAds).toBe(1);
  });

  it("renders feeds and differentiates an empty snapshot from no nearby matches", () => {
    const render = (listings: Listing[]) =>
      renderToStaticMarkup(
        createElement(SourceCoverage, {
          filters: { ...defaults, maxMinutes: 90 },
          listings,
          now,
          prepared: prepareSearch(listings),
        }),
      );
    expect(render([])).toContain("No retained ads");
    const html = render([ad("1", "partner-feed")]);
    expect(html).toContain("90 min");
    expect(html).toContain("PARTNER-FEED");
    expect(html).toContain("0 nearby ads");
  });
});
