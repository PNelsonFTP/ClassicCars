import type { Listing } from "../../shared/schema";
import type { SourceConfig } from "./adapters";
import type { CatalogCheckpoint } from "./operations";
import { catalogDetailSignature } from "./detail-priority";

/** Only independent origins can overlap. Wait for every lane to settle before
 * the coordinator exports, hands back the lease, or propagates an error. */
export async function coordinateSources(
  sources: SourceConfig[],
  run: (source: SourceConfig) => Promise<void>,
) {
  const waiting = sources.map((source) => ({
    source,
    origins: new Set(
      [source.url, ...(source.origins || [])].map((url) => new URL(url).origin),
    ),
  }));
  const busy = new Set<string>();
  let failed = false;
  async function lane() {
    while (!failed) {
      const next = waiting.findIndex(({ origins }) =>
        [...origins].every((o) => !busy.has(o)),
      );
      if (next < 0) return;
      const [{ source, origins }] = waiting.splice(next, 1);
      origins.forEach((o) => busy.add(o));
      try {
        await run(source);
      } catch (error) {
        failed = true;
        throw error;
      } finally {
        origins.forEach((o) => busy.delete(o));
      }
    }
  }
  const results = await Promise.allSettled([lane(), lane()]);
  for (const r of results) if (r.status === "rejected") throw r.reason;
}

/** A listing update may also touch an automatic cross-source group. */
export function writeQueue() {
  let tail: Promise<void> = Promise.resolve();
  return <T>(save: () => Promise<T>): Promise<T> => {
    const result = tail.then(save);
    tail = result.then(
      () => {},
      () => {},
    );
    return result;
  };
}

export type PairedBaseline = {
  counts: Record<string, number>;
  checkedAt: string;
  derivedScans: number;
  equivalent: boolean;
};
const models = ["mustang", "camaro", "corvette"];
export type RegionalCoverage = {
  regionalCheckpointId?: string;
  method: "derived" | "paired" | "fallback" | "deferred";
  reason: string;
  nationalCounts: Record<string, number>;
  regionalOnly?: number;
  changed?: number;
  equivalent?: boolean;
  candidates?: number;
  pairedAt?: string;
};

/** A "previous" link on the last page makes next.length an unreliable test.
 * Require the source's own visible count, a complete page sequence, all
 * expected distinct ad IDs and all three configured model queries. */
export class ClassicCatalog {
  private readonly totals = new Map<
    string,
    { total: number; pages: number; seen: Set<number> }
  >();
  readonly signatures = new Map<string, string>();
  valid = true;
  counts: Record<string, number> = {};
  observe(url: string, html: string, listings: Listing[]) {
    const u = new URL(url),
      model = u.pathname.split("/").at(-1) || "";
    const match = html.match(
      /([\d,]+)\s+vehicles? matched<\/span>\.\s*Page\s*<span[^>]*>(\d+)<\/span>\s+of\s+<span[^>]*>(\d+)\.<\/span>\s*(\d+) results per page/i,
    );
    if (!match || !models.includes(model)) {
      this.valid = false;
      return false;
    }
    const total = Number(match[1].replace(/,/g, "")),
      page = Number(match[2]),
      pages = Number(match[3]),
      size = Number(match[4]);
    const row = this.totals.get(model) ?? {
      total,
      pages,
      seen: new Set<number>(),
    };
    if (
      row.total !== total ||
      row.pages !== pages ||
      row.seen.has(page) ||
      !Number.isSafeInteger(total) ||
      total < 1 ||
      page < 1 ||
      page > pages ||
      page !== Number(u.searchParams.get("p") || 1) ||
      size !== Number(u.searchParams.get("ps")) ||
      Math.ceil(total / size) !== pages ||
      listings.length !== Math.min(size, total - (page - 1) * size)
    )
      this.valid = false;
    row.seen.add(page);
    this.totals.set(model, row);
    for (const l of listings) {
      if (this.signatures.has(l.id) || l.model?.toLowerCase() !== model)
        this.valid = false;
      this.signatures.set(l.id, catalogDetailSignature(l));
    }
    this.counts[model] = total;
    return page === pages;
  }
  verified(cp: CatalogCheckpoint) {
    return (
      this.valid &&
      !!cp.completedAt &&
      cp.configuredUrls.length === models.length &&
      cp.tasks.every(
        (t) =>
          t.status === "complete" &&
          t.evidenceHash &&
          t.observedAt &&
          !t.cacheHit,
      ) &&
      models.every((model) => {
        const row = this.totals.get(model);
        return (
          row &&
          row.pages === row.seen.size &&
          cp.tasks.some(
            (t) => t.terminal && new URL(t.url).pathname.endsWith("/" + model),
          )
        );
      })
    );
  }
  plan(
    cp: CatalogCheckpoint,
    previous: PairedBaseline | null,
    forced: boolean,
  ): RegionalCoverage {
    const base = { nationalCounts: this.counts, pairedAt: previous?.checkedAt };
    if (!this.verified(cp))
      return {
        ...base,
        method: "fallback",
        reason:
          "Fresh national query totals or terminal pages could not be verified.",
      };
    if (!previous?.equivalent || forced || previous.derivedScans >= 3)
      return {
        ...base,
        method: "paired",
        reason: "Check the regional catalog against nationwide results.",
      };
    if (
      models.some(
        (m) =>
          !(previous.counts[m] > 0) ||
          this.counts[m] < 0.8 * previous.counts[m],
      )
    )
      return {
        ...base,
        method: "fallback",
        reason:
          "A national model count fell by more than 20% from the paired baseline.",
      };
    return {
      ...base,
      method: "derived",
      reason:
        "Regional candidates derived from complete national catalog queries. Regional endpoint skipped.",
    };
  }
  compare(regional: ClassicCatalog) {
    let regionalOnly = 0,
      changed = 0;
    for (const [id, sig] of regional.signatures)
      if (!this.signatures.has(id)) regionalOnly++;
      else if (this.signatures.get(id) !== sig) changed++;
    return { regionalOnly, changed };
  }
}
