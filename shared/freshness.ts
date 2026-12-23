import { projectTravel } from "./travel";
import type { Listing, Snapshot } from "./schema";

export function observedAvailability(
  listing: Listing,
): Listing["availability"] {
  return listing.sourceAvailability || listing.availability;
}
/** The date of an affirmative seller status, independent of subsequent catalog sightings. */
export function sellerStatusAt(listing: Listing): string | null {
  const status = observedAvailability(listing);
  if (status === "unknown" || status === "stale") return null;
  const evidence = listing.fieldEvidence.availability;
  if (evidence && (evidence.value !== status || evidence.basis === "unknown"))
    return null;
  // A ClassicCars catalog never supplies an active-status assertion.
  const stamp =
    evidence?.observedAt ||
    (listing.sourceId === "classiccars" ? null : listing.lastObservedAt);
  return stamp &&
    Number.isFinite(Date.parse(stamp)) &&
    Date.parse(stamp) <= Date.parse(listing.lastObservedAt)
    ? stamp
    : null;
}
export function projectFreshness(
  listing: Listing,
  staleDays = 14,
  now = Date.now(),
  auctionMaxAgeHours = 6,
): Listing {
  const sourceAvailability = observedAvailability(listing);
  const elapsed = now - Date.parse(listing.lastObservedAt);
  const detail = listing.fieldEvidence.detailHttpStatus;
  const missing =
    detail?.basis === "parsed" &&
    (detail.value === 404 || detail.value === 410) &&
    detail.sourceUrl === listing.url &&
    !!detail.observedAt &&
    Date.parse(detail.observedAt) > Date.parse(listing.lastObservedAt) &&
    Date.parse(detail.observedAt) <= now;
  const stale =
    missing || (Number.isFinite(elapsed) && elapsed > staleDays * 864e5);
  let availability = sourceAvailability;
  if (
    listing.saleType === "auction" &&
    !["sold", "removed"].includes(sourceAvailability)
  ) {
    if (listing.auctionEnd && Date.parse(listing.auctionEnd) <= now)
      availability = "auction-ended";
    else if (
      Number.isFinite(elapsed) &&
      elapsed > auctionMaxAgeHours * 36e5 &&
      ["live-auction", "upcoming-auction", "active"].includes(
        sourceAvailability,
      )
    )
      availability = "stale";
    else if (
      sourceAvailability === "upcoming-auction" &&
      listing.auctionStart &&
      Date.parse(listing.auctionStart) <= now &&
      listing.auctionEnd &&
      Date.parse(listing.auctionEnd) > now
    )
      availability = "live-auction";
  } else if (stale && ["active", "unknown"].includes(sourceAvailability))
    availability = "stale";
  else if (sourceAvailability === "active") {
    const stamp = sellerStatusAt(listing);
    if (
      !stamp ||
      now - Date.parse(stamp) > staleDays * 864e5 ||
      (listing.fieldEvidence.availability && Date.parse(stamp) > now)
    )
      availability = "unknown";
  }
  return { ...listing, sourceAvailability, availability };
}
/** Keep the search index for a fixed input revision until a projected status changes. */
export function freshnessProjection(
  listings: Listing[],
  policy?: Snapshot["freshnessPolicy"],
) {
  let previous: Listing[] | undefined;
  return (now: number) => {
    let changed = !previous;
    const next = listings.map((listing, i) => {
      const current = projectFreshness(
        listing,
        policy?.staleDays,
        now,
        policy?.auctionMaxAgeHours,
      );
      const old = previous?.[i];
      if (old && current.availability === old.availability) return old;
      changed = true;
      return current;
    });
    if (changed || !previous) previous = next;
    return previous;
  };
}
export function projectSnapshot(
  snapshot: Snapshot,
  now = Date.now(),
): Snapshot {
  return {
    ...snapshot,
    listings: projectTravel(
      snapshot.listings.map((l) =>
        projectFreshness(
          l,
          snapshot.freshnessPolicy?.staleDays ?? 14,
          now,
          snapshot.freshnessPolicy?.auctionMaxAgeHours ?? 6,
        ),
      ),
      snapshot.travelAtlas,
    ),
  };
}
