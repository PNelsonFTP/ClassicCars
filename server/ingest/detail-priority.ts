import { DEFAULT_ORIGIN } from "../../shared/travel-contract";
import type { Listing, Workspace } from "../../shared/schema";
import { defaultSearch, searchSchema } from "../../shared/schema";
import { matches } from "../../shared/search";
import { travelResult, tripDestination } from "../../shared/travel";
import type { DetailTask } from "./operations";

type PriorityOptions = {
  limit?: number;
  now?: number;
  staleDays?: number;
  workspace?: Workspace;
};

/** Two shopping choices, one evidence repair and one oldest due task.
 * Input order is the durable queue's oldest-first order. Each lane has a
 * cursor, with an unrestricted final fallback for single-city sources. */
export function prioritizeDetails(
  tasks: DetailTask[],
  listings: Map<string, Listing>,
  favorites: string[] = [],
  originKey = DEFAULT_ORIGIN,
  options: PriorityOptions = {},
) {
  const limit = Math.min(tasks.length, options.limit ?? tasks.length);
  if (!limit) return [];
  const favorite = new Set(favorites),
    now = options.now ?? Date.now(),
    s = { ...defaultSearch(), originKey },
    saved = (options.workspace?.searches ?? []).flatMap((row) => {
      const parsed = searchSchema.safeParse(row.filters);
      return parsed.success ? [parsed.data] : [];
    });
  const ranked = tasks
    .map((task) => {
      const l = listings.get(task.listingId);
      if (!l) return { task, city: "", score: -1, repair: false };
      const trip = travelResult(l, s, now);
      const local = trip.status === "within" || trip.status === "borderline";
      const location = tripDestination(l) || l.seller.location;
      const city = location?.city
        ? (location.city.trim() + "," + location.state).toLowerCase()
        : "";
      const wanted = saved.some((f) => matches(l, f, options.workspace, now));
      const aged =
        !!l.lastDetailObservedAt &&
        now - Date.parse(l.lastDetailObservedAt) >
          (options.staleDays ?? 14) * 864e5;
      const conflicting =
        l.fieldEvidence.availability &&
        l.fieldEvidence.availability.value !==
          (l.sourceAvailability || l.availability);
      const repair = !!(
        task.catalogChanged ||
        aged ||
        conflicting ||
        (l.lastDetailObservedAt &&
          (!l.vehicleLocation || l.askingPrice == null))
      );
      const current = !["removed", "sold", "stale", "auction-ended"].includes(
        l.availability,
      );
      const trackedDays = (now - Date.parse(l.firstSeenAt)) / 864e5;
      const score =
        (favorite.has(l.id) ? 500 : 0) +
        (wanted ? 150 : 0) +
        (current ? 60 : 0) +
        (local ? 100 : trip.minutes != null && trip.minutes <= 360 ? 15 : 0) +
        (local && !l.lastDetailObservedAt && current ? 140 : 0) +
        (local &&
        !l.lastDetailObservedAt &&
        current &&
        trackedDays >= 0 &&
        trackedDays <= 7
          ? 60
          : 0) +
        (task.catalogChanged ? 40 : 0) +
        (!l.vehicleLocation ? 3 : 0) +
        (l.askingPrice == null ? 2 : 0);
      return { task, city, score, repair };
    })
    .sort((a, b) => b.score - a.score);
  const maxPerCity = Math.max(1, Math.ceil(limit / 10)),
    byCity = new Map<string, number>(),
    seen = new Set<string>(),
    result: DetailTask[] = [];
  function lane(rows: typeof ranked, cap: boolean) {
    let cursor = 0;
    return () => {
      while (cursor < rows.length) {
        const { task, city } = rows[cursor++];
        if (seen.has(task.listingId)) continue;
        if (cap && city && (byCity.get(city) || 0) >= maxPerCity) continue;
        if (city) byCity.set(city, (byCity.get(city) || 0) + 1);
        return task;
      }
    };
  }
  const shopping = lane(ranked, true),
    repairs = lane(
      ranked.filter((r) => r.repair),
      true,
    ),
    fallback = lane(ranked, false);
  let oldestCursor = 0;
  function oldest() {
    while (oldestCursor < tasks.length) {
      const task = tasks[oldestCursor++];
      if (!seen.has(task.listingId)) return task;
    }
  }
  while (result.length < limit) {
    const slot = result.length % 4;
    const next =
      (slot === 3 ? oldest() : slot === 2 ? repairs() : undefined) ??
      shopping() ??
      fallback();
    if (!next) break;
    seen.add(next.listingId);
    result.push(next);
  }
  return result;
}

/** Sign the raw catalog fields, never the merged ad or a display projection. */
export function catalogDetailSignature(l: Listing) {
  return JSON.stringify([
    l.model,
    l.year,
    l.askingPrice,
    l.priceOnRequest,
    l.stockNumber,
    l.identifier,
    l.sourceAvailability || l.availability,
    l.vehicleLocation?.city,
    l.vehicleLocation?.state,
    l.vehicleLocation?.offsite,
    l.seller.location?.city,
    l.seller.location?.state,
  ]);
}
