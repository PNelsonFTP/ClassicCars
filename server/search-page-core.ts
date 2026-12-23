import {
  createPlaceIndex,
  createRouteIndex,
  resolveListingTravel,
} from "../shared/travel";
import type { TravelAtlas } from "../shared/travel-contract";
import {
  listingSchema,
  type Listing,
  type Search,
  type Workspace,
} from "../shared/schema";
import { searchAccumulator } from "../shared/search";
import { projectFreshness } from "../shared/freshness";
import type { SearchPage } from "../shared/api-client";
export type SearchPageInput = {
  attachMissingPages?: (listings: Listing[]) => Promise<void>;
  batches: AsyncIterable<readonly { payload: string }[]>;
  workspace: Workspace;
  staleDays: number;
  auctionMaxAgeHours: number;
  now?: number;
  travelAtlas?: TravelAtlas;
};
/** The API and national benchmark share this bounded database-read boundary and one operation clock. */
export async function searchPageFromBatches(
  filters: Search,
  offset: number,
  limit: number,
  input: SearchPageInput,
): Promise<SearchPage> {
  const placeIndex = input.travelAtlas
    ? createPlaceIndex(input.travelAtlas.places)
    : undefined;
  const routes = input.travelAtlas
    ? createRouteIndex(input.travelAtlas)
    : undefined;
  const now = input.now ?? Date.now();
  const start = Math.max(0, Math.floor(offset)),
    take = Math.max(1, Math.min(200, Math.floor(limit)));
  const matching = searchAccumulator(
    filters,
    input.workspace,
    now,
    start + take,
  );
  for await (const rows of input.batches) {
    const listings = rows.map((row) =>
      listingSchema.parse(JSON.parse(row.payload)),
    );
    await input.attachMissingPages?.(listings);
    for (const row of listings) {
      const listing = projectFreshness(
        row,
        input.staleDays,
        now,
        input.auctionMaxAgeHours,
      );
      if (input.travelAtlas)
        listing.travel = resolveListingTravel(
          listing,
          input.travelAtlas,
          placeIndex,
          routes,
        );
      else listing.travel = undefined;
      matching.add(listing);
    }
  }
  const result = matching.finish(),
    total = filters.grouped ? result.groupCount : result.rawCount,
    rows = result.rows.slice(start, start + take);
  return {
    ...result,
    rows,
    total,
    offset: start,
    nextOffset: start + rows.length < total ? start + rows.length : null,
  };
}
