import { it, expect } from "vitest";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
import { projectFreshness } from "../shared/freshness";
import { searchSchema } from "../shared/schema";
import { quickSearch, prepareSearch } from "../shared/search";
import {
  BENCHMARK_NOW,
  scaleFixture,
  scaleQueries,
  scaleWorkspace,
} from "./helpers/scale-fixture";

it("keeps SQLite preselection and batched API pages equivalent to the browser across filters, price states and specialized scopes", async () => {
  const folder = mkdtempSync(join(tmpdir(), "musclescout-query-"));
  const path = join(folder, "isolated.db");
  const old = process.env.DATABASE_URL;
  process.env.DATABASE_URL = "file:" + path;
  const Database = createRequire(import.meta.url)("better-sqlite3");
  const sqlite = new Database(path);
  try {
    for (const name of readdirSync("prisma/migrations").sort()) {
      const file = join("prisma/migrations", name, "migration.sql");
      if (existsSync(file)) sqlite.exec(readFileSync(file, "utf8"));
    }
    const rows = scaleFixture(650);
    const workspace = scaleWorkspace(rows);
    sqlite
      .prepare("insert into Workspace (id,payload) values (?,?)")
      .run("personal", JSON.stringify(workspace));
    const insert = sqlite.prepare(
      "insert into Listing(id,sourceId,sourceListingId,model,year,askingPrice,availability,saleType,firstSeenAt,lastObservedAt,payload) values (?,?,?,?,?,?,?,?,?,?,?)",
    );
    sqlite.transaction(() => {
      for (const l of rows) {
        insert.run(
          l.id,
          l.sourceId,
          l.sourceListingId,
          l.model,
          l.year,
          l.askingPrice,
          l.availability,
          l.saleType,
          l.firstSeenAt,
          l.lastObservedAt,
          JSON.stringify(l),
        );
      }
    })();
    sqlite.close();
    const { db } = await import("../server/db");
    try {
      const { searchPage } = await import("../server/search-page");
      const now = BENCHMARK_NOW;
      const browser = prepareSearch(
        rows.map((l) => projectFreshness(l, 14, now, 6)),
      );
      const filters = [
        ...scaleQueries().map((q) => q.filters),
        quickSearch("shortlist"),
        quickSearch("auction-review"),
        searchSchema.parse({
          mode: "nationwide",
          specialty: true,
          models: ["Camaro"],
          maxPrice: 45000,
          unknownPrice: false,
          priceOnRequest: true,
        }),
        searchSchema.parse({
          mode: "nationwide",
          maxPrice: 40000,
          unknownPrice: true,
          priceOnRequest: false,
        }),
        searchSchema.parse({
          mode: "nationwide",
          saleTypes: [],
          availability: [],
          query: "V-8",
          sort: "relevance",
        }),
      ];
      for (const s of filters) {
        const expected = browser.search(s, workspace, now);
        const offset = Math.floor(expected.rows.length / 2);
        const result = await searchPage(s, offset, 18, now);
        expect(result.rawCount).toBe(expected.rawCount);
        expect(result.groupCount).toBe(expected.groupCount);
        expect(result.total).toBe(expected.rows.length);
        expect(result.rows.map((l) => l.id)).toEqual(
          expected.rows.slice(offset, offset + 18).map((l) => l.id),
        );
      }
    } finally {
      await db.$disconnect();
    }
  } finally {
    if (sqlite.open) sqlite.close();
    if (old === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = old;
    rmSync(folder, { recursive: true, force: true });
  }
});
