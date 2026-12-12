import { beforeAll, afterAll, it, expect } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { FetchFailure } from "../server/ingest/failures";
import type { DetailQueue } from "../server/ingest/operations";

const folder = mkdtempSync(join(tmpdir(), "musclescout-indexed-queue-"));
process.env.DATABASE_URL = "file:" + join(folder, "isolated.db");
const source = "test_dealer",
  key = "collection:v1:details:" + source;
let db: typeof import("../server/db").db,
  ops: typeof import("../server/ingest/state").operations;
const at = "2026-12-11T10:00:00.000Z";
const legacy: DetailQueue = {
  sourceId: source,
  items: {
    blocked: {
      listingId: "blocked",
      url: "https://example.com/blocked",
      scopes: ["regional"],
      queryIds: ["q"],
      discoveredAt: at,
      status: "blocked",
      attempts: 5,
      nextAttemptAt: null,
      error: { kind: "missing", message: "gone" },
    },
  },
};
beforeAll(async () => {
  ({ db } = await import("../server/db"));
  ({ operations: ops } = await import("../server/ingest/state"));
  await db.$executeRaw`CREATE TABLE "Setting" ("key" TEXT PRIMARY KEY NOT NULL, "value" TEXT NOT NULL)`;
  await db.setting.create({ data: { key, value: JSON.stringify(legacy) } });
});
afterAll(async () => {
  await db.$disconnect();
  rmSync(folder, { recursive: true, force: true });
});
it("migrates a legacy queue only on a successful write and retains locks and history", async () => {
  expect(await ops.details(source)).toEqual(legacy);
  await ops.reopenSourceTasks(source, false);
  expect((await ops.progress(source, new Set([source]))).details).toEqual([]);
  expect(await ops.details(source)).toEqual(legacy);
  expect((await ops.progress(source)).details[0].counts.blocked).toBe(1);
  expect(await db.setting.count()).toBe(1);
  await expect(
    ops.retryDetail(source, "blocked", "Missing source ad"),
  ).rejects.toThrow(/transient/);
  expect(await db.setting.count()).toBe(1);
  const listing = {
    id: "ad:1",
    url: "https://example.com/1",
    catalogSignature: "price-1",
    catalogObservedAt: at,
  };
  await ops.discoverDetails(source, "regional", "q", [listing]);
  expect(await db.setting.count()).toBe(3);
  expect((await ops.details(source)).items.blocked).toEqual(
    legacy.items.blocked,
  );
  await ops.discoverDetails(source, "nationwide", "q2", [
    { ...listing, lastDetailObservedAt: at },
  ]);
  expect((await ops.details(source)).items[listing.id]).toMatchObject({
    status: "complete",
    completedAt: at,
    scopes: ["regional", "nationwide"],
  });
  const later = "2026-12-11T11:00:00.000Z";
  await ops.discoverDetails(source, "regional", "q", [
    { ...listing, catalogObservedAt: later, catalogSignature: "price-2" },
  ]);
  await ops.discoverDetails(source, "regional", "q", [
    { ...listing, lastDetailObservedAt: at },
  ]);
  await ops.completeDetail(source, listing.id, at);
  expect((await ops.details(source)).items[listing.id]).toMatchObject({
    status: "pending",
    catalogSignature: "price-2",
    catalogChanged: true,
  });
  await ops.completeDetail(source, listing.id, later);
  expect((await ops.details(source)).items[listing.id]).toMatchObject({
    status: "complete",
    catalogChanged: false,
    completedAt: later,
  });
  await ops.failDetail(
    source,
    listing.id,
    new FetchFailure("Timeout", "network"),
    await ops.health(source),
  );
  await ops.retryDetail(source, listing.id, "Recheck after cooldown");
  await ops.discoverDetails(source, "regional", "legacy-observation", [
    { ...listing, lastDetailObservedAt: later },
  ]);
  expect((await ops.details(source)).items[listing.id]).toMatchObject({
    status: "pending",
    attempts: 2,
  });
  const progress = await ops.progress(source);
  expect(progress.details[0].counts).toMatchObject({
    pending: 1,
    blocked: 1,
    total: 2,
  });
  expect(await ops.detailTasks(source, "both", 1000)).toHaveLength(1);
  await ops.reopenSourceTasks(source);
  expect((await ops.details(source)).items.blocked).toMatchObject({
    status: "pending",
    attempts: 5,
  });
});
it("isolates tasks with the same ID in overlapping source lanes", async () => {
  const sources = ["first", "first:second"];
  const row = {
    id: "same",
    url: "https://example.com/ad",
    catalogObservedAt: at,
  };
  await Promise.all(
    sources.map((id) => ops.discoverDetails(id, "regional", "q", [row])),
  );
  await Promise.all([
    ops.completeDetail(sources[0], row.id, at),
    ops.discoverDetails(sources[1], "nationwide", "q2", [row]),
  ]);
  expect((await ops.details(sources[0])).items.same).toMatchObject({
    status: "complete",
    scopes: ["regional"],
  });
  expect((await ops.details(sources[1])).items.same).toMatchObject({
    status: "pending",
    scopes: ["regional", "nationwide"],
  });
});
