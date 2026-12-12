import { defaultSearch, type Listing, type Search } from "./schema";
import type { prepareSearch } from "./search";

type SourceCounts = {
  sourceId: string;
  sourceName: string;
  retainedAds: number;
  staleAds: number;
  nearbyAds: number;
  nearbyGroups: number;
  exclusiveGroups: number;
  sharedGroups: number;
  vehicleCityAds: number;
  knownAskAds: number;
};

/** Use the same freshness-projected listings and prepared catalog as Discover.
 * Compare sources at a common baseline, even when Discover filters to one source.
 */
export function sourceCoverage(
  listings: Listing[],
  { originKey, maxMinutes }: Pick<Search, "originKey" | "maxMinutes">,
  now: number,
  prepared: ReturnType<typeof prepareSearch>,
) {
  const sources = new Map<string, SourceCounts>();
  for (const l of listings) {
    let counts = sources.get(l.sourceId);
    if (!counts) {
      counts = {
        sourceId: l.sourceId,
        sourceName: l.sourceName || l.sourceId,
        retainedAds: 0,
        staleAds: 0,
        nearbyAds: 0,
        nearbyGroups: 0,
        exclusiveGroups: 0,
        sharedGroups: 0,
        vehicleCityAds: 0,
        knownAskAds: 0,
      };
      sources.set(l.sourceId, counts);
    }
    counts.retainedAds++;
    if (l.availability === "stale") counts.staleAds++;
  }

  const { rows } = prepared.matchingAds(
    { ...defaultSearch(), originKey, maxMinutes },
    undefined,
    now,
  );
  const groups = new Map<string, Set<SourceCounts>>();
  for (const l of rows) {
    const counts = sources.get(l.sourceId)!;
    counts.nearbyAds++;
    if (l.vehicleLocation?.city.trim() && l.vehicleLocation.state.trim())
      counts.vehicleCityAds++;
    if (l.askingPrice != null) counts.knownAskAds++;
    const key = l.groupId || l.id;
    const members = groups.get(key);
    if (members) members.add(counts);
    else groups.set(key, new Set([counts]));
  }

  let sharedGroups = 0;
  for (const members of groups.values()) {
    if (members.size > 1) sharedGroups++;
    for (const counts of members) {
      counts.nearbyGroups++;
      if (members.size > 1) counts.sharedGroups++;
      else counts.exclusiveGroups++;
    }
  }
  return {
    nearbyAds: rows.length,
    nearbyGroups: groups.size,
    sharedGroups,
    exclusiveGroups: groups.size - sharedGroups,
    sources: Array.from(sources.values()).sort(
      (a, b) =>
        b.exclusiveGroups - a.exclusiveGroups ||
        b.nearbyGroups - a.nearbyGroups ||
        a.sourceName.localeCompare(b.sourceName),
    ),
  };
}
