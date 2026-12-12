import { db } from "../db";
import {
  CollectionOperations,
  type DetailQueue,
  type DetailTask,
} from "./operations";
export const operations = new CollectionOperations({
  // Upgrade a source atomically on its first mutation. Reads, including
  // progress reports and snapshot exports, never initiate the upgrade.
  async detailQueue(sourceId, ids, edit) {
    const key = "collection:v1:details:" + sourceId,
      prefix = "collection:v2:task:" + encodeURIComponent(sourceId) + ":";
    return db.$transaction(async (tx) => {
      const row = await tx.setting.findUnique({ where: { key } });
      const current: DetailQueue & { indexed?: boolean } = row
        ? JSON.parse(row.value)
        : { sourceId, items: {} };
      if (current.sourceId !== sourceId) throw Error("Detail source mismatch.");
      if (!current.indexed) {
        if (!edit) return current;
        const marker = JSON.stringify({ sourceId, indexed: true, items: {} });
        if (row) {
          await tx.$executeRaw`INSERT INTO "Setting" ("key", "value")
            SELECT ${prefix} || key, value FROM json_each(${row.value}, '$.items')`;
          await tx.setting.update({ where: { key }, data: { value: marker } });
        } else await tx.setting.create({ data: { key, value: marker } });
      }
      // The upper bound replaces the trailing colon by its next code point.
      const range = { gte: prefix, lt: prefix.slice(0, -1) + ";" };
      const rows = await tx.setting.findMany({
        where: {
          key:
            ids && ids.length <= 400
              ? { in: ids.map((id) => prefix + id) }
              : range,
        },
        select: { key: true, value: true },
      });
      const before = new Map(
        rows.map((r) => [r.key.slice(prefix.length), r.value]),
      );
      const items: Record<string, DetailTask> = Object.create(null);
      for (const [id, raw] of before) items[id] = JSON.parse(raw);
      const q = { sourceId, items };
      if (!edit) return q;
      const result = edit(q);
      const changes: Record<string, DetailTask> = Object.create(null);
      for (const [id, task] of Object.entries(result.items)) {
        if (task.listingId !== id)
          throw Error("Detail task identity mismatch.");
        if (JSON.stringify(task) !== before.get(id)) changes[id] = task;
      }
      if (Object.keys(changes).length)
        await tx.$executeRaw`INSERT INTO "Setting" ("key", "value")
          SELECT ${prefix} || key, value FROM json_each(${JSON.stringify(changes)})
          WHERE true ON CONFLICT("key") DO UPDATE SET "value" = excluded.value`;
      return result;
    });
  },
  get: async (key) =>
    (await db.setting.findUnique({ where: { key } }))?.value || null,
  list: (prefix) =>
    db.setting.findMany({
      where: { key: { startsWith: prefix } },
      select: { key: true, value: true },
    }),
  cas: async (key, previous, value) => {
    if (previous === null) {
      try {
        await db.setting.create({ data: { key, value } });
        return true;
      } catch (error) {
        if (
          typeof error === "object" &&
          error &&
          "code" in error &&
          error.code === "P2002"
        )
          return false;
        throw error;
      }
    }
    return (
      (
        await db.setting.updateMany({
          where: { key, value: previous },
          data: { value },
        })
      ).count === 1
    );
  },
});
