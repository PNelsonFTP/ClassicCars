import { beforeEach, describe, expect, it, vi } from "vitest";
import { listingSchema, settingsSchema, type Listing } from "../shared/schema";
const memory = vi.hoisted(() => ({
  state: new Map<string, string>(),
  listings: new Map<string, unknown>(),
  pages: new Map<string, { ids: string[]; next: string[]; html?: string }>(),
  calls: [] as string[],
  cacheHours: [] as number[],
  fails: new Map<string, Error>(),
  runs: [] as Record<string, unknown>[],
  sources: [
    {
      id: "fixture",
      enabled: true,
      url: "https://example.com",
      origins: ["https://example.com"],
      inventory: ["https://example.com/mustang", "https://example.com/camaro"],
    },
  ],
}));
vi.mock("node:fs/promises", async (importOriginal) => ({
  ...(await importOriginal<typeof import("node:fs/promises")>()),
  readFile: async (path: string) => {
    if (path === "config/sources.json") return JSON.stringify(memory.sources);
    throw Error("Unexpected filesystem read in fixture.");
  },
}));
vi.mock("../server/db", () => ({
  db: {
    $executeRaw: async (_sql: TemplateStringsArray, at: string, id: string) => {
      const l = memory.listings.get(id) as Listing | undefined;
      if (!l) return 0;
      l.lastDetailAttemptAt = at;
      return 1;
    },
    ingestRun: {
      updateMany: async () => ({ count: 0 }),
      findFirst: async () => null,
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const run = { ...data, id: String(memory.runs.length) };
        memory.runs.push(run);
        return run;
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: Record<string, unknown>;
      }) => {
        Object.assign(memory.runs[Number(where.id)], data);
      },
    },
  },
}));
vi.mock("../server/ingest/state", async () => {
  const { CollectionOperations } = await import("../server/ingest/operations");
  return {
    operations: new CollectionOperations({
      get: async (k) => memory.state.get(k) || null,
      list: async (prefix) =>
        [...memory.state]
          .filter(([k]) => k.startsWith(prefix))
          .map(([key, value]) => ({ key, value })),
      cas: async (key, before, value) => {
        if ((memory.state.get(key) || null) !== before) return false;
        memory.state.set(key, value);
        return true;
      },
    }),
  };
});
vi.mock("../server/travel", () => ({
  enrichTravel: async (listings: Listing[]) => listings,
}));
vi.mock("../server/store", () => ({
  acquireLease: async () => ({
    renew: async () => {},
    release: async () => {},
  }),
  getSettings: async () => settingsSchema.parse({}),
  getWorkspace: async () => ({ workspace: { favorites: [] } }),
  allListings: async () => [...memory.listings.values()],
  upsertListing: async (l: Listing) => {
    memory.listings.set(l.id, structuredClone(l));
    return l;
  },
  exportSnapshot: async () => ({}),
}));
vi.mock("../server/service-budget", () => ({
  reserveServiceRequest: async () => {},
}));
vi.mock("../server/safe-fetch", () => ({
  cachedPage: async (url: string, options: { cacheHours: number }) => {
    memory.calls.push(url);
    memory.cacheHours.push(options.cacheHours);
    if (memory.fails.has(url)) throw memory.fails.get(url);
    return {
      html: memory.pages.get(url)?.html ?? url,
      url,
      observedAt: new Date().toISOString(),
      lastNetworkCheckedAt: new Date().toISOString(),
      hash: "fixture",
      cacheHit: false,
    };
  },
}));
vi.mock("../server/ingest/adapters", () => ({
  parseInventory: (
    _html: string,
    source: { id: string },
    context: { url: string },
  ) => {
    const p = memory.pages.get(context.url);
    if (!p) throw Error("Unknown fixture page");
    const model =
      source.id === "classiccars"
        ? new URL(context.url).pathname
            .split("/")
            .at(-1)!
            .replace(/^./, (m) => m.toUpperCase())
        : "Camaro";
    return {
      listings: p.ids.map((id) =>
        listingSchema.parse({
          id,
          sourceId: source.id,
          sourceName: "Fixture dealer",
          sourceListingId: id,
          title: "1969 " + model,
          model,
          year: 1969,
          url: "https://example.com/car/" + id,
          availability: "active",
          saleType: "fixed",
          seller: { name: "Fixture dealer", type: "dealer" },
          firstSeenAt: new Date().toISOString(),
          lastObservedAt: new Date().toISOString(),
        }),
      ),
      next: p.next,
      discovered: p.ids.length,
    };
  },
  detailUrl: (l: Listing) => l.url,
  parseDetail: (_html: string, l: Listing, page: { observedAt: string }) => ({
    ...l,
    parserVersion: "fixture-detail",
    lastDetailObservedAt: page.observedAt,
  }),
}));
import { collect } from "../server/ingest/collector";
import { operations } from "../server/ingest/state";
import { FetchFailure } from "../server/ingest/failures";
import { collectionCliCaps } from "../scripts/collection-cli-options";
beforeEach(() => {
  memory.state.clear();
  memory.listings.clear();
  memory.pages.clear();
  memory.calls.length = 0;
  memory.cacheHours.length = 0;
  memory.fails.clear();
  memory.runs.length = 0;
  memory.pages.set("https://example.com/mustang", {
    ids: ["m1", "m2", "m3"],
    next: ["https://example.com/mustang?page=2"],
  });
  memory.pages.set("https://example.com/camaro", {
    ids: ["c1", "c2"],
    next: [],
  });
  memory.pages.set("https://example.com/mustang?page=2", {
    ids: ["m4"],
    next: [],
  });
});
describe("collector integration with offline sources", () => {
  it("pairs first, skips a verified redundant catalog, and restores direct collection on uncertain pagination", async () => {
    const saved = memory.sources[0];
    const national = ["mustang", "camaro", "corvette"].map(
      (m) =>
        "https://example.com/listings/find/1960-1989/" +
        m +
        "?country=united-states&ps=60",
    );
    const regional = national.map((u) =>
      u.replace("&ps=60", "&distance=500&ps=60&zip=60187"),
    );
    const banner =
      "1 vehicle matched</span>. Page <span>1</span> of <span>1.</span> 60 results per page";
    try {
      memory.sources[0] = Object.assign(
        { ...saved, id: "classiccars", inventory: regional },
        { nationwideInventory: national },
      );
      for (const url of [...national, ...regional])
        memory.pages.set(url, {
          ids: [new URL(url).pathname.split("/").at(-1)!],
          next: [],
          html: banner,
        });
      async function scan(paired = false) {
        memory.calls.length = 0;
        await collect("nationwide", "classiccars", {
          pageCap: 10,
          detailCap: 0,
          full: true,
          paired,
        });
        const nationalRun = memory.runs
          .filter((r) => r.scope === "nationwide")
          .at(-1)!;
        return JSON.parse(nationalRun.stats as string).regionalCoverage;
      }
      expect(await scan()).toMatchObject({
        method: "paired",
        equivalent: true,
        regionalOnly: 0,
        changed: 0,
      });
      expect(memory.calls).toEqual([...national, ...regional]);
      expect(await scan()).toMatchObject({ method: "derived" });
      expect(memory.calls).toEqual(national);
      expect(await scan(true)).toMatchObject({
        method: "paired",
        equivalent: true,
      });
      expect(memory.calls).toEqual([...national, ...regional]);
      memory.pages.get(national[1])!.html = "Pagination template changed";
      expect(await scan()).toMatchObject({
        method: "fallback",
        equivalent: false,
      });
      expect(memory.calls).toEqual([...national, ...regional]);
    } finally {
      memory.sources[0] = saved;
    }
  });
  it("uses retained page and independent detail queues under repeated 1/1 caps", async () => {
    for (let i = 0; i < 7; i++) {
      await collect("regional", "fixture", { pageCap: 1, detailCap: 1 });
      expect((await operations.health("fixture")).lastFailure).toBeUndefined();
    }
    expect(memory.calls.filter((u) => !u.includes("/car/"))).toEqual([
      "https://example.com/mustang",
      "https://example.com/camaro",
      "https://example.com/mustang?page=2",
    ]);
    expect(memory.calls.filter((u) => u.includes("/car/"))).toHaveLength(6);
    expect(memory.listings.size).toBe(6);
    expect(
      (await operations.progress("fixture")).details[0].counts.pending,
    ).toBe(0);
    expect(
      (await operations.jobs()).some((j) => j.status === "completed"),
    ).toBe(true);
  });
  it("persists a source pause, retains existing stock and avoids later automatic calls", async () => {
    const denied = "https://example.com/mustang";
    memory.fails.set(denied, new FetchFailure("Forbidden", "access", 403));
    await collect("regional", "fixture", { pageCap: 1, detailCap: 1 });
    await collect("regional", "fixture", { pageCap: 1, detailCap: 1 });
    expect(memory.calls).toEqual([denied]);
    expect((await operations.health("fixture")).state).toBe("review");
    expect(
      (await operations.progress("fixture")).catalogs[0].counts.blocked,
    ).toBe(1);
  });
  it("durably cancels before the first network request and never marks a full cycle complete", async () => {
    const result = await collect("regional", "fixture", {
      shouldStop: () => true,
    });
    expect(result.status).toBe("interrupted");
    expect(memory.calls).toEqual([]);
    const job = (await operations.jobs())[0];
    expect(job.status).toBe("interrupted");
    expect(job.finishedAt).toBeUndefined();
  });
});

describe("fresh catalog scan caps", () => {
  it("refreshes a completed catalog without smoke's one-page cap, preserving partial progress", async () => {
    await collect("regional", "fixture", { pageCap: 10, detailCap: 0 });
    memory.calls.length = 0;
    memory.cacheHours.length = 0;
    const result = await collect("regional", "fixture", {
      fresh: true,
      pageCap: 2,
      detailCap: 0,
    });
    expect(memory.calls).toEqual([
      "https://example.com/mustang",
      "https://example.com/camaro",
    ]);
    expect(memory.cacheHours).toEqual([0, 0]);
    expect((await operations.progress("fixture")).catalogs[0].cycle).toBe(2);
    const job = await operations.job(result.jobId!);
    expect(job).toMatchObject({
      fresh: true,
      smoke: false,
      pageCap: 2,
      detailCap: 0,
      status: "partial",
    });
    expect(job!.nextRunAt).not.toBeNull();
    // A later capped invocation advances the existing third page, not the two seeds again.
    memory.calls.length = 0;
    await collect("regional", "fixture", {
      fresh: true,
      pageCap: 2,
      detailCap: 0,
    });
    expect(memory.calls).toEqual(["https://example.com/mustang?page=2"]);
  });
  it("keeps enrichment partial but stops rescheduling when its detail lane is disabled", async () => {
    const result = await collect("regional", "fixture", {
      fresh: true,
      pageCap: 10,
      detailCap: 0,
    });
    expect(result.status).toBe("partial");
    expect(memory.calls).toHaveLength(3);
    expect(memory.calls.every((url) => !url.includes("/car/"))).toBe(true);
    expect(
      (await operations.progress("fixture")).details[0].counts.pending,
    ).toBe(6);
    expect(await operations.job(result.jobId!)).toMatchObject({
      status: "partial",
      nextRunAt: null,
    });
    const idle = await collect("regional", "fixture", {
      pageCap: 0,
      detailCap: 0,
    });
    expect(memory.calls).toHaveLength(3);
    expect(await operations.job(idle.jobId!)).toMatchObject({
      status: "partial",
      nextRunAt: null,
    });
  });
  it("distinguishes zero CLI caps from omitted defaults and rejects malformed caps", () => {
    expect(collectionCliCaps(["--fresh", "--pages=0", "--details=0"])).toEqual({
      fresh: true,
      smoke: false,
      pageCap: 0,
      detailCap: 0,
    });
    expect(collectionCliCaps([])).toEqual({
      fresh: false,
      smoke: false,
      pageCap: undefined,
      detailCap: undefined,
    });
    expect(collectionCliCaps(["--pages=50000"])).toMatchObject({
      pageCap: 50000,
    });
    for (const option of [
      "--pages=-1",
      "--details=",
      "--pages=no",
      "--details=1.5",
    ])
      expect(() => collectionCliCaps([option])).toThrow(
        /nonnegative safe integer/,
      );
  });
});

it("separates repaired-run errors from retained source failure history", async () => {
  const failure = "Detail layout unavailable in an earlier run";
  memory.fails.set(
    "https://example.com/car/m1",
    new FetchFailure(failure, "layout"),
  );
  await collect("regional", "fixture", { pageCap: 10, detailCap: 10 });
  expect(memory.runs.at(-1)).toMatchObject({ status: "blocked" });
  expect(memory.runs.at(-1)!.error).toContain(failure);
  const originalFailure = structuredClone(memory.runs.at(-1));

  memory.fails.clear();
  const calls = memory.calls.length;
  await collect("regional", "fixture", { pageCap: 10, detailCap: 10 });
  expect(memory.calls).toHaveLength(calls);
  expect(memory.runs.at(-1)).toMatchObject({ status: "blocked" });
  expect(memory.runs.at(-1)!.error).toBe(failure);
  expect(JSON.parse(memory.runs.at(-1)!.stats as string).failedPages).toEqual(
    [],
  );

  await operations.reviewSource(
    "fixture",
    "request-smoke",
    "Parser repair verified against the failed fixture.",
  );
  await operations.reopenSourceTasks("fixture");
  await collect("regional", "fixture", { smoke: true });
  expect(memory.runs.at(-1)).toMatchObject({ status: "partial", error: null });
  expect((await operations.health("fixture")).state).toBe("active");

  await collect("regional", "fixture", { pageCap: 10, detailCap: 10 });
  expect(memory.runs.at(-1)).toMatchObject({ status: "complete", error: null });
  expect(JSON.parse(memory.runs.at(-1)!.stats as string).failedPages).toEqual(
    [],
  );
  const health = await operations.health("fixture");
  expect(health.lastFailure?.message).toBe(failure);
  expect(
    health.history.some(
      (event) => event.kind === "layout" && event.reason === failure,
    ),
  ).toBe(true);
  expect(memory.runs[0]).toEqual(originalFailure);
});

it("completes the configured catalog without creating detail tasks or automatic resumes", async () => {
  Object.assign(memory.sources[0], { detailMode: "catalog-only" });
  try {
    const result = await collect("regional", "fixture", {
      pageCap: 10,
      detailCap: 50,
    });
    expect(memory.calls.every((url) => !url.includes("/car/"))).toBe(true);
    expect(memory.listings.size).toBe(6);
    expect((await operations.progress("fixture")).details).toEqual([]);
    expect(await operations.job(result.jobId!)).toMatchObject({
      status: "completed",
      nextRunAt: null,
    });
    expect(JSON.parse(memory.runs.at(-1)!.stats as string)).toMatchObject({
      detailCollectionDisabled: true,
      detailsSucceeded: 0,
      remainingEnrichment: 0,
      totalDetailBacklog: 0,
    });
  } finally {
    Reflect.deleteProperty(memory.sources[0], "detailMode");
  }
});

it("preserves earlier tasks unchanged and excluded from catalog-only backlog", async () => {
  await collect("regional", "fixture", { pageCap: 1, detailCap: 1 });
  const before = await operations.details("fixture");
  expect(Object.keys(before.items)).toHaveLength(3);
  Object.assign(memory.sources[0], { detailMode: "catalog-only" });
  try {
    const result = await collect("regional", "fixture", {
      pageCap: 10,
      detailCap: 5,
    });
    expect(result.status).toBe("finished");
    expect(await operations.details("fixture")).toEqual(before);
    expect(JSON.parse(memory.runs.at(-1)!.stats as string)).toMatchObject({
      totalDetailBacklog: 0,
      remainingEnrichment: 0,
      detailRequests: 0,
    });
  } finally {
    Reflect.deleteProperty(memory.sources[0], "detailMode");
  }
});

it("validates only the configured catalog lane on a catalog-only smoke review", async () => {
  Object.assign(memory.sources[0], { detailMode: "catalog-only" });
  try {
    await operations.reviewSource(
      "fixture",
      "request-smoke",
      "Catalog-only adapter is now configured; detail endpoint remains broken.",
    );
    const result = await collect("regional", "fixture", { smoke: true });
    expect((await operations.health("fixture")).state).toBe("active");
    expect(memory.calls).toEqual(["https://example.com/mustang"]);
    expect(
      JSON.parse(memory.runs.at(-1)!.stats as string).detailsSucceeded,
    ).toBe(0);
    expect(await operations.job(result.jobId!)).toMatchObject({
      status: "partial",
      nextRunAt: null,
    });
  } finally {
    Reflect.deleteProperty(memory.sources[0], "detailMode");
  }
});
