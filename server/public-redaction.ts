import type { Listing } from "../shared/schema";
import { feedAllowsPublicImages } from "./ingest/authorized-feed";
const cleanText = (value: string) =>
  value
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[contact redacted]")
    .replace(
      /(?:\+?1[ -]?)?\(?\d{3}\)?[- .]\d{3}[- .]\d{4}/g,
      "[phone redacted]",
    );
const privateKey = (key: string) =>
  key.toLowerCase().startsWith("feed.") ||
  /(?:^|[._])(?:vin|identifier|cowltag|sellercontact|email|phone)(?:$|[._])/i.test(
    key,
  );
// Some sellers copy the complete chassis identifier into the stock field.
// Keep both for local matching while excluding equivalent public stock aliases.
function identifierAlias(identifier: Listing["identifier"], value: unknown) {
  if (!identifier || typeof value !== "string") return false;
  const canonical = (s: string) =>
    s
      .normalize("NFKC")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
  const id = canonical(identifier);
  return (
    id.length > 0 &&
    canonical(value.replace(/^stock(?:\s*number|\s*no)?\s*[:#-]?\s*/i, "")) ===
      id
  );
}
function publicEvidence(
  record: Listing["fieldEvidence"],
  identifier: Listing["identifier"],
) {
  return Object.fromEntries(
    Object.entries(record)
      .filter(
        ([key, e]) =>
          !privateKey(key) &&
          !(/stock/i.test(key) && identifierAlias(identifier, e.value)),
      )
      .map(([key, evidence]) => [
        key,
        {
          ...evidence,
          value:
            typeof evidence.value === "string"
              ? cleanText(evidence.value)
              : evidence.value,
          note:
            evidence.basis === "user-reviewed"
              ? undefined
              : evidence.note
                ? cleanText(evidence.note)
                : undefined,
        },
      ]),
  );
}
export function redactPublicListing(l: Listing): Listing {
  return {
    ...l,
    identifier: null,
    stockNumber: identifierAlias(l.identifier, l.stockNumber)
      ? null
      : l.stockNumber,
    photos: feedAllowsPublicImages(l) ? l.photos : [],
    locationDisclosure: l.userOverrides?.vehicleLocation
      ? {
          status: l.userOverrides.vehicleLocation.offsite
            ? "offsite"
            : "reviewed-vehicle",
          observedAt: l.userOverrides.reviewedAt,
          sourceUrl: l.url,
        }
      : l.locationDisclosure,
    userOverrides: undefined,
    sourceRecord: undefined,
    evidenceRef: undefined,
    originalSellerText: "",
    fieldEvidence: publicEvidence(l.fieldEvidence, l.identifier),
    specs: publicEvidence(l.specs, l.identifier),
    description: cleanText(l.description),
    identityNotes: l.identityNotes
      .filter((n) => !n.startsWith("User-reviewed correction:"))
      .map(cleanText),
    flags: l.flags.map(cleanText),
    statusEvidence: l.statusEvidence ? cleanText(l.statusEvidence) : null,
    seller: {
      ...l.seller,
      name:
        l.seller.type === "private"
          ? "Private seller"
          : cleanText(l.seller.name),
    },
  };
}
