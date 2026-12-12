import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { listingSchema, type Listing } from "../../shared/schema";
import {
  parseInventory,
  parseDetail,
  detailUrl,
  type PageContext,
  type SourceConfig,
} from "./adapters";
import { claimVersion, mergeSpecs } from "./vehicle-claims";

type Receipt = {
  listingId: string;
  payload: string;
  observedAt: string;
  evidenceRef: string;
};
type Target = { raw: string; row: Listing };
type Candidate = { target: Target; context: PageContext };
type Fields = Listing["fieldEvidence"];
function boundReceipt(
  row: Listing,
  event: Receipt,
  detail: boolean,
  now: number,
  source: SourceConfig,
): PageContext | null {
  const original = JSON.parse(event.payload);
  const stamp = Date.parse(event.observedAt);
  if (
    !Number.isFinite(stamp) ||
    stamp > now ||
    stamp > Date.parse(row.lastObservedAt) ||
    stamp < Date.parse(row.firstSeenAt) ||
    !Number.isFinite(Date.parse(row.lastObservedAt)) ||
    !Number.isFinite(Date.parse(row.firstSeenAt)) ||
    stamp !== Date.parse(original.lastObservedAt) ||
    (detail &&
      (original.lastDetailObservedAt !== row.lastDetailObservedAt ||
        stamp !== Date.parse(row.lastDetailObservedAt!))) ||
    !/^[a-f0-9]{64}$/.test(event.evidenceRef) ||
    event.evidenceRef !== original.evidenceRef ||
    event.listingId !== row.id ||
    original.id !== row.id ||
    original.sourceId !== row.sourceId ||
    original.sourceListingId !== row.sourceListingId ||
    original.url !== row.url ||
    row.id !== row.sourceId + ":" + row.sourceListingId ||
    !source.origins?.includes(new URL(row.url).origin) ||
    (row.sourceId === "classiccars" &&
      (!/^CC-\d+$/.test(row.sourceListingId) ||
        !row.url.startsWith(
          "https://classiccars.com/listings/view/" +
            row.sourceListingId.slice(3) +
            "/",
        )))
  )
    return null;
  return {
    observedAt: original.lastObservedAt,
    lastNetworkCheckedAt: original.lastObservedAt,
    url: detail ? detailUrl(row) : row.url,
    hash: event.evidenceRef,
    scope: row.scope,
  };
}
// Dealers use several distinct detail templates without a universal in-page ID.
// Require the original URL-keyed cache receipt in addition to the source record.
function matchesDetailCache(cache: string, context: PageContext) {
  const key = createHash("sha256").update(context.url).digest("hex");
  const file = join(cache, key + ".json");
  if (!existsSync(file)) return false;
  const metadata = JSON.parse(readFileSync(file, "utf8"));
  return (
    metadata.url === context.url &&
    metadata.observedAt === context.observedAt &&
    metadata.hash === context.hash
  );
}
function body(cache: string, hash: string) {
  const bytes = readFileSync(join(cache, hash + ".html"));
  if (createHash("sha256").update(bytes).digest("hex") !== hash)
    throw Error("Cache hash mismatch. No updates applied.");
  return bytes.toString("utf8");
}

function recover(row: Listing, observed: Listing, detail: boolean, at: string) {
  // Copy only allowlisted derived fields. Never substitute a replayed listing for
  // the canonical row or create a new source, price or status observation.
  const eligible: Fields = {};
  for (const [key, e] of Object.entries(observed.specs)) {
    if (
      e.note !== claimVersion + " · " + (detail ? "detail" : "catalog") ||
      e.observedAt !== at
    )
      continue;
    if (row.specs[key] && !row.specs[key].note?.startsWith(claimVersion))
      continue;
    eligible[key] = e;
  }
  row.specs = mergeSpecs(row.specs, eligible);
  const eligibleField = (key: string, value: Fields[string]["value"]) => {
    const e = observed.fieldEvidence[key],
      old = row.fieldEvidence[key];
    if (
      e?.observedAt !== at ||
      e.value !== value ||
      e.note !== claimVersion + " · " + (detail ? "detail" : "catalog")
    )
      return false;
    if (old?.basis === "document-supported" || old?.basis === "user-reviewed")
      return false;
    if (
      old?.value === value &&
      old.observedAt &&
      Date.parse(old.observedAt) > Date.parse(at)
    )
      return false;
    row.fieldEvidence[key] = e;
    if (
      row.sourceRecord &&
      !["user-reviewed", "document-supported"].includes(
        row.sourceRecord.fieldEvidence[key]?.basis,
      )
    )
      row.sourceRecord.fieldEvidence[key] = e;
    return true;
  };
  if (!detail) eligibleField("catalog", true);
  else {
    if (row.sourceAvailability === "active" || row.availability === "active")
      eligibleField("availability", row.sourceAvailability || row.availability);
    if (row.askingPrice != null) eligibleField("askingPrice", row.askingPrice);
    if (
      observed.seller.type === "dealer" &&
      row.seller.type === "unknown" &&
      row.seller.name === "Seller detail pending" &&
      eligibleField("dealer", observed.seller.name)
    )
      row.seller = {
        ...row.seller,
        type: "dealer",
        name: observed.seller.name,
      };
    if (
      observed.stockNumber &&
      /^(?=.{1,24}$)(?=.*\d)[a-zA-Z0-9 .\/-]+$/.test(observed.stockNumber) &&
      !/\d{7,}|(?:\d[ .-]?){10}/.test(observed.stockNumber) &&
      (!row.stockNumber || row.stockNumber === observed.stockNumber) &&
      eligibleField("stockNumber", observed.stockNumber)
    )
      row.stockNumber = observed.stockNumber;
    if (
      !row.locationDisclosure &&
      observed.locationDisclosure?.observedAt === at &&
      !row.userOverrides &&
      observed.vehicleLocation?.city === row.vehicleLocation?.city &&
      observed.vehicleLocation?.state === row.vehicleLocation?.state &&
      (observed.locationDisclosure.status === "reported-vehicle" ||
        row.flags.includes("Off-site vehicle location unknown"))
    )
      row.locationDisclosure = observed.locationDisclosure;
  }
}

export function replayEvidence(
  db: DatabaseSync,
  cache: string,
  apply = false,
  now = Date.now(),
  scope: "classiccars" | "dealers" = "classiccars",
) {
  const report = {
    version: claimVersion,
    apply,
    scope,
    ads: 0,
    parsedCatalogs: 0,
    matchedCatalogAds: 0,
    matchedDetails: 0,
    skippedReceipts: 0,
    unmatchedCards: 0,
    changedAds: 0,
    changedFields: {} as Record<string, number>,
  };
  const catalogs = new Map<string, Candidate[]>(),
    details: Candidate[] = [],
    targets: Target[] = [];
  const latest = db.prepare(
    "SELECT listingId,payload,evidenceRef,observedAt FROM Observation WHERE listingId=? AND kind='source' AND json_extract(payload,'$.parserVersion') LIKE ? ORDER BY observedAt DESC LIMIT 1",
  );
  const ids =
    scope === "classiccars"
      ? ["classiccars"]
      : [
          "volo",
          "grauto",
          "admcars",
          "nsclassics",
          "midwest",
          "jsmotors",
          "jws",
        ];
  const configs: SourceConfig[] = JSON.parse(
    readFileSync("config/sources.json", "utf8"),
  );
  const sources = new Map(
    configs
      .filter((s) => s.enabled && ids.includes(s.id))
      .map((s) => [s.id, s]),
  );
  for (const entry of db
    .prepare("SELECT id,sourceId,payload FROM Listing ORDER BY id")
    .iterate()) {
    const source = sources.get(String(entry.sourceId));
    if (!source) continue;
    const raw = String(entry.payload);
    // Keep unknown future/private payload fields verbatim while validating canonical data.
    const row: Listing = JSON.parse(raw);
    listingSchema.parse(row);
    if (entry.id !== row.id || row.sourceId !== source.id || row.isSample)
      throw Error("Unexpected canonical identity.");
    const target = { raw, row };
    targets.push(target);
    report.ads++;
    for (const detail of row.lastDetailObservedAt &&
    source.detailMode !== "catalog-only"
      ? [false, true]
      : [false]) {
      const receipt = latest.get(
        row.id,
        row.sourceId + (detail ? "-detail-%" : "-v%"),
      ) as Receipt | undefined;
      const context =
        receipt && boundReceipt(row, receipt, detail, now, source);
      if (
        !context ||
        (detail && scope === "dealers" && !matchesDetailCache(cache, context))
      ) {
        report.skippedReceipts++;
        continue;
      }
      if (detail) details.push({ target, context });
      else {
        const key = [row.sourceId, context.hash, context.observedAt].join(":");
        const group = catalogs.get(key) || [];
        group.push({ target, context });
        catalogs.set(key, group);
      }
    }
  }
  for (const candidates of catalogs.values()) {
    const context = candidates[0].context;
    const source = sources.get(candidates[0].target.row.sourceId)!;
    const catalog = parseInventory(body(cache, context.hash), source, {
      ...context,
      url: source.inventory?.[0] || source.url,
    });
    const index = new Map(catalog.listings.map((l) => [l.id, l]));
    report.parsedCatalogs++;
    for (const {
      target: { row },
      context: receipt,
    } of candidates) {
      const ad = index.get(row.id);
      if (
        !ad ||
        ad.url !== row.url ||
        ad.sourceListingId !== row.sourceListingId ||
        receipt.observedAt !== context.observedAt
      ) {
        report.unmatchedCards++;
        continue;
      }
      recover(row, ad, false, receipt.observedAt);
      report.matchedCatalogAds++;
    }
  }
  for (const {
    target: { row },
    context,
  } of details) {
    // Parse only what this detail page supplied. A retained catalog claim cannot
    // acquire an earlier detail timestamp through a replay.
    const ad = parseDetail(
      body(cache, context.hash),
      { ...row, specs: {}, fieldEvidence: {}, locationDisclosure: undefined },
      context,
    );
    recover(row, ad, true, context.observedAt);
    report.matchedDetails++;
  }
  const updates = targets.flatMap(({ raw, row }) => {
    const payload = JSON.stringify(row);
    if (payload === raw) return [];
    listingSchema.parse(row);
    const old: Listing = JSON.parse(raw);
    for (const key of ["specs", "fieldEvidence"] as const)
      for (const [name, evidence] of Object.entries(row[key]))
        if (JSON.stringify(evidence) !== JSON.stringify(old[key][name])) {
          const id = key + "." + name;
          report.changedFields[id] = (report.changedFields[id] || 0) + 1;
        }
    return [{ id: row.id, payload, raw }];
  });
  report.changedAds = updates.length;
  if (apply && updates.length) {
    db.exec("BEGIN IMMEDIATE");
    try {
      if (
        db
          .prepare(
            "SELECT 1 FROM Lease WHERE julianday(expiresAt)>julianday('now') LIMIT 1",
          )
          .get()
      )
        throw Error("A worker is active. Retry after its lease ends.");
      const write = db.prepare(
        "UPDATE Listing SET payload=? WHERE id=? AND payload=?",
      );
      for (const { id, payload, raw } of updates)
        if (write.run(payload, id, raw).changes !== 1)
          throw Error(
            "Inventory changed during replay. All changes rolled back.",
          );
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
  return report;
}
