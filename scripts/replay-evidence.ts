import "dotenv/config";
import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import { replayEvidence } from "../server/ingest/replay-evidence";
const args = process.argv.slice(2);
if (
  args.some(
    (a) => a !== "--apply" && a !== "--dealers" && !/^--database=.+$/.test(a),
  )
)
  throw Error(
    "Usage: replay-evidence.ts [--database=path] [--dealers] [--apply]",
  );
const apply = args.includes("--apply");
const path =
  args.find((a) => a.startsWith("--database="))?.slice(11) ||
  process.env.DATABASE_URL?.replace(/^file:/, "") ||
  "data/musclescout.db";
if (!existsSync(path)) throw Error("Existing local SQLite database required.");
const db = new DatabaseSync(path, { readOnly: !apply });
try {
  console.log(
    JSON.stringify(
      replayEvidence(
        db,
        "data/cache",
        apply,
        Date.now(),
        args.includes("--dealers") ? "dealers" : "classiccars",
      ),
      null,
      2,
    ),
  );
} finally {
  db.close();
}
