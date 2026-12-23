import { loadTravelAtlas } from "./travel";
import { db } from "./db";
import { attachMissingPages, getSettings, getWorkspace } from "./store";
import type { Search } from "../shared/schema";
import { searchPageFromBatches } from "./search-page-core";
export async function searchPage(
  filters: Search,
  offset = 0,
  limit = 48,
  now = Date.now(),
) {
  const [settings, { workspace }] = await Promise.all([
    getSettings(),
    getWorkspace(),
  ]);
  async function* batches() {
    const favoritesOnly = filters.favoritesOnly || filters.mode === "shortlist";
    if (favoritesOnly && workspace.favorites.length === 0) {
      yield [];
      return;
    }
    // Only push necessary conditions from canonical listing columns. Never
    // use projected availability, vehicleState or driveMinutes as a shortcut.
    const byYear = ![
      "identity-review",
      "specialty-review",
      "shortlist",
    ].includes(filters.mode);
    const auction =
      filters.mode === "auctions" || filters.mode === "auction-review";
    const prices = {
      ...(filters.minPrice != null ? { gte: filters.minPrice } : {}),
      ...(filters.maxPrice != null ? { lte: filters.maxPrice } : {}),
    };
    const allowMissing = filters.unknownPrice || filters.priceOnRequest;
    const where = {
      ...(filters.sources.length && filters.sources.length <= 300
        ? { sourceId: { in: filters.sources } }
        : {}),
      ...(favoritesOnly && workspace.favorites.length <= 500
        ? { id: { in: workspace.favorites } }
        : {}),
      ...(auction
        ? { saleType: "auction" }
        : filters.saleTypes.length && filters.saleTypes.length <= 20
          ? { saleType: { in: filters.saleTypes } }
          : {}),
      AND: [
        ...(byYear
          ? [
              {
                OR: [
                  {
                    model: { in: [...new Set(filters.models)] },
                    year: { gte: filters.minYear, lte: filters.maxYear },
                  },
                  ...(filters.specialty
                    ? [
                        {
                          model: "Mustang",
                          year: { gte: 1960, lte: filters.specialtyMaxYear },
                        },
                      ]
                    : []),
                ],
              },
            ]
          : []),
        ...(!allowMissing
          ? [{ askingPrice: { not: null, ...prices } }]
          : filters.minPrice != null || filters.maxPrice != null
            ? [{ OR: [{ askingPrice: null }, { askingPrice: prices }] }]
            : []),
      ],
    };
    let cursor: string | undefined;
    while (true) {
      const rows = await db.listing.findMany({
        where,
        orderBy: { id: "asc" },
        take: 500,
        select: { id: true, payload: true },
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      });
      yield rows;
      if (rows.length < 500) break;
      cursor = rows.at(-1)!.id;
    }
  }
  return searchPageFromBatches(filters, offset, limit, {
    batches: batches(),
    attachMissingPages,
    workspace,
    staleDays: settings.staleDays,
    auctionMaxAgeHours: settings.auctionMaxAgeHours,
    now,
    travelAtlas: await loadTravelAtlas(),
  });
}
