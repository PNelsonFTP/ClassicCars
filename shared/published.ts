import { unpackCatalog } from "./catalog";
import { listingSchema, type Snapshot } from "./schema";
import { travelAtlasSchema } from "./travel-contract";

async function digest(bytes: ArrayBuffer) {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

function validate(raw: unknown) {
  const catalog = unpackCatalog<Snapshot>(raw);
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.listings))
    throw Error("Unsupported inventory export.");
  if (catalog.travelAtlas)
    catalog.travelAtlas = travelAtlasSchema.parse(catalog.travelAtlas);
  catalog.listings = catalog.listings.map((l) => listingSchema.parse(l));
  return catalog;
}

// The manifest is the only mutable dependency. Content-addressed files remain reusable
// across tabs. Older Pages deployments can still serve the v1 dictionary or snapshot.
export async function loadPublished(base: string) {
  const dir = base + "/data/";
  if (typeof DecompressionStream === "function" && globalThis.crypto?.subtle) {
    const version = await fetch(dir + "version.json", { cache: "no-cache" });
    if (version.ok) {
      const { sha256, decodedSha256, generatedAt } = await version.json();
      if (typeof sha256 !== "string" || !/^[a-f0-9]{64}$/.test(sha256))
        throw Error("Invalid catalog manifest.");
      const response = await fetch(dir + "catalog-" + sha256 + ".gz", {
        cache: "force-cache",
      });
      if (response.ok) {
        const bytes = await response.arrayBuffer();
        // Some static hosts add Content-Encoding and the browser removes
        // that layer for us. Verify the actual bytes in either representation.
        const received = await digest(bytes);
        if (received !== sha256 && received !== decodedSha256)
          throw Error("Catalog integrity check failed. Reload the inventory.");
        const decoded =
          received === sha256
            ? new Blob([bytes])
                .stream()
                .pipeThrough(new DecompressionStream("gzip"))
            : bytes;
        const catalog = validate(await new Response(decoded).json());
        if (catalog.generatedAt !== generatedAt)
          throw Error("Inconsistent catalog version.");
        return catalog;
      }
      if (response.status !== 404)
        throw Error("Published catalog could not be loaded.");
    } else if (version.status !== 404)
      throw Error("Published catalog version could not be loaded.");
  }
  let response = await fetch(dir + "catalog.json", { cache: "no-cache" });
  if (response.status === 404)
    response = await fetch(dir + "snapshot.json", { cache: "no-cache" });
  if (!response.ok) throw Error("Published snapshot could not be loaded.");
  return validate(await response.json());
}

export async function loadDetailPage(base: string, file: string) {
  const hash = /^details\/([a-f0-9]{24})\.json$/.exec(file)?.[1];
  if (!hash) throw Error("Invalid detail reference.");
  const r = await fetch(base + "/data/" + file, { cache: "force-cache" });
  if (r.status === 404) return null;
  if (!r.ok)
    throw Error("Could not load the full listing. Reopen this ad to retry.");
  const bytes = await r.arrayBuffer();
  if (globalThis.crypto?.subtle && !(await digest(bytes)).startsWith(hash))
    throw Error("Listing evidence did not match the catalog.");
  return listingSchema
    .array()
    .parse(JSON.parse(new TextDecoder().decode(bytes)));
}
