import type { Listing } from "../../shared/schema";
import { parseOdometer } from "../../shared/odometer";

type Specs = Listing["specs"];
export type ClaimSource = "catalog" | "detail";
export const claimVersion = "vehicle-claims-v1";

export function observation(
  value: Specs[string]["value"],
  url: string,
  observedAt: string,
  source: ClaimSource,
  basis: Specs[string]["basis"] = "seller-claimed",
): Specs[string] {
  return {
    value,
    basis,
    observedAt,
    sourceUrl: url,
    note: `${claimVersion} · ${source}`,
  };
}

const protectedEvidence = (e?: Specs[string]) =>
  e?.basis === "document-supported" || e?.basis === "user-reviewed";

export function mergeSpecs(previous: Specs, incoming: Specs): Specs {
  const merged = { ...previous };
  for (const [name, evidence] of Object.entries(incoming)) {
    const old = previous[name];
    if (protectedEvidence(old) && !protectedEvidence(evidence)) continue;
    if (
      old?.observedAt &&
      evidence.observedAt &&
      Date.parse(old.observedAt) > Date.parse(evidence.observedAt)
    )
      continue;
    if (old && evidence.basis === "parsed" && old.basis === "seller-claimed")
      continue;
    if (old?.note?.endsWith("· detail") && evidence.note?.endsWith("· catalog"))
      continue;
    merged[name] = evidence;
  }
  // A later installed-engine field or odometer reading can invalidate an inference.
  for (const [source, keys] of [
    ["engineInstalled", ["engineLayout", "cylinders"]],
    ["odometer", ["odometerReading", "odometerUnits"]],
    ["transmission", ["gears"]],
  ] as const) {
    if (!incoming[source] || merged[source]?.value === previous[source]?.value)
      continue;
    for (const key of keys) {
      if (merged[key]?.basis === "parsed" && !incoming[key]) delete merged[key];
    }
  }
  return merged;
}

// Only predefined vocabulary can leave the seller narrative. Never use a bare
// displacement, a former motor or the factory configuration to infer an engine.
const negative =
  /\b(?:no|not|never|without|non|former(?:ly)?|previous(?:ly)?|originally|factory[- ]equipped|used to|once had|removed|replaced|converted|available|optional|options?|needs?|missing|parts?|replica|tribute|clone|style|look[- ]?alike|similar|other cars?|uninstalled|wheels?|badges?|emblems?|decals?)\b/i;
function unambiguous(
  phrases: string[],
  dictionary: [RegExp, string][],
): string | undefined {
  const matched = new Set<string>();
  for (const phrase of phrases) {
    if (negative.test(phrase)) continue;
    for (const [pattern, value] of dictionary)
      if (pattern.test(phrase)) matched.add(value);
  }
  return matched.size === 1 ? [...matched][0] : undefined;
}

const layouts: [RegExp, string][] = [
  [/\bv[ -]?8\b/i, "V8"],
  [/\bv[ -]?6\b/i, "V6"],
  [/\b(?:inline[ -]?(?:6|six)|straight[ -]?(?:6|six)|i[ -]?6)\b/i, "I6"],
  [/\b(?:inline[ -]?(?:4|four)|i[ -]?4)\b/i, "I4"],
];
const bodies: [RegExp, string][] = [
  [/\bconvertible\b/i, "Convertible"],
  [/\bfast[ -]?back\b/i, "Fastback"],
  [/\broadster\b/i, "Roadster"],
  [/\bhatchback\b/i, "Hatchback"],
  [/\bcoupe\b/i, "Coupe"],
];
const trims: Partial<
  Record<NonNullable<Listing["model"]>, [RegExp, string][]>
> = {
  Camaro: [
    [/\b(?:ss(?:350|396)?|super sport)\b/i, "SS"],
    [/\b(?:rs|rally sport)\b/i, "RS"],
    [/\bz[ /-]?28\b/i, "Z/28"],
    [/\biroc[ -]?z\b/i, "IROC-Z"],
  ],
  Mustang: [
    [/\bgt\b/i, "GT"],
    [/\bmach[ -]?1\b/i, "Mach 1"],
    [/\bboss (?:302|351|429)\b/i, "Boss"],
    [/\bgt[ -]?350\b/i, "GT350"],
    [/\bgt[ -]?500\b/i, "GT500"],
  ],
  Corvette: [
    [/\bsting[ -]?ray\b/i, "Stingray"],
    [/\bZR[ -]?1\b/i, "ZR-1"],
  ],
};
const conditions: [RegExp, string][] = [
  [/\b(?:daily driver|driver[ -]quality|weekend driver)\b/i, "Driver"],
  [/\b(?:show[ -]quality|show car)\b/i, "Show"],
  [/\bproject (?:car|vehicle|mustang|camaro|corvette)\b/i, "Project"],
];

export function vehicleClaims(
  listing: Pick<Listing, "model" | "title" | "url" | "specs">,
  narrative: string,
  observedAt: string,
  source: ClaimSource,
): Specs {
  const result: Specs = {};
  const add = (name: string, value?: string | number) => {
    if (value != null)
      result[name] = observation(
        value,
        listing.url,
        observedAt,
        source,
        "parsed",
      );
  };
  const text = narrative.slice(0, 2400).replace(/\s+/g, " ");
  // A detail parser may have been given the previous catalog title. Its
  // publication date belongs to the catalog, even when parsing the same ad.
  const parts = [
    source === "catalog" ? listing.title : "",
    ...text.split(/(?:[.!?;\n](?!\d))+/),
  ]
    .map((x) => x.trim())
    .filter(Boolean);
  const engine = listing.specs.engineInstalled;
  if (!engine || engine.observedAt === observedAt) {
    const candidates = engine
      ? [String(engine.value)]
      : parts.filter(
          (p) =>
            !/\b(?:original|stock|factory|swap|rebuild|spare|correct|history|carburetor|vin|package|equivalent|part number|conversion|formerly|standard|clone|tribute)\b/i.test(
              p,
            ) &&
            !/\b(?:v[ -]?\d|i[ -]?\d)\s*(?:option|package|conversion|model|specs|compatible)\b/i.test(
              p,
            ),
        );
    const layout = unambiguous(candidates, layouts);
    if (layout) {
      add("engineLayout", layout);
      add("cylinders", Number(layout.slice(1)));
    }
  }
  const trans = listing.specs.transmission;
  if (!trans || trans.basis === "parsed") {
    add(
      "transmission",
      unambiguous(parts, [
        [
          /\bautomatic(?:\s+(?:trans(?:mission)?|gearbox))?\b(?!\s+(?:top|windows|headlights|choke|brakes|locks|climate|air|door))/i,
          "Automatic",
        ],
        [
          /\bmanual\s+(?:trans(?:mission)?|gearbox)\b|\b(?:[3-6]|three|four|five|six)[ -]speed manual\b/i,
          "Manual",
        ],
      ]),
    );
  }
  if (trans?.observedAt === observedAt) {
    const gears = String(trans.value).match(/\b([3-9])[ -]?speed\b/i);
    if (gears) add("gears", Number(gears[1]));
  }
  if (!listing.specs.bodyStyle || listing.specs.bodyStyle.basis === "parsed")
    add("bodyStyle", unambiguous(parts, bodies));
  if (!listing.specs.condition || listing.specs.condition.basis === "parsed")
    add("condition", unambiguous(parts, conditions));
  if (
    listing.model &&
    !/\b(?:replica|tribute|clone|badg(?:ed|es?)|emblems?|recreation|look[- ]?alike)\b/i.test(
      parts.join(" "),
    )
  ) {
    const model = listing.model.toLowerCase();
    add(
      "trim",
      unambiguous(
        parts.filter((x) => x.toLowerCase().includes(model)),
        trims[listing.model] || [],
      ),
    );
  }
  const odometer = listing.specs.odometer;
  if (odometer?.observedAt === observedAt) {
    const reading = parseOdometer(odometer.value);
    if (reading) {
      add("odometerReading", reading.value);
      add("odometerUnits", reading.units);
    }
  }
  return result;
}

const labels: Record<string, string> = {
  "Air Conditioning": "ac",
  "Power Steering": "powerSteering",
  "Power Brakes": "powerBrakes",
  "Power Windows": "powerWindows",
  "Disc Brakes": "discBrakes",
  "Seat Belts": "seatBelts",
  "T-Tops": "tTops",
  "Bucket Seats": "bucketSeats",
};
export function classicFeatures(
  values: Record<string, string>,
  url: string,
  at: string,
) {
  const entries: Specs = {};
  for (const [label, key] of Object.entries(labels)) {
    const value = values[label];
    if (/^(yes|no)$/i.test(value))
      entries[key] = observation(/^yes$/i.test(value), url, at, "detail");
  }
  if (/^yes$/i.test(values.Convertible))
    entries.bodyStyle = observation("Convertible", url, at, "detail");
  for (const [label, key, re] of [
    [
      "Title Status",
      "titleStatus",
      /^(?:clean|clear|salvage|rebuilt|bonded|missing|lien|clear title)$/i,
    ],
    [
      "Restoration History",
      "restoration",
      /^(?:fully restored|partially restored|unrestored|restored|original|none)$/i,
    ],
    [
      "Exterior Condition",
      "bodyCondition",
      /^(?:excellent|very good|good|fair|poor|mint|restored)$/i,
    ],
    [
      "Engine Condition",
      "engineCondition",
      /^(?:running|not running|rebuilt|excellent|good|poor)$/i,
    ],
  ] as const) {
    if (values[label] && re.test(values[label]))
      entries[key] = observation(values[label], url, at, "detail");
  }
  return entries;
}

// Require the exact dealer profile link and the name printed in the same seller block.
// This excludes directory navigation, free-text referrals and individual sellers.
export function verifiedDealer(name: string, href: string, url: string) {
  try {
    const link = new URL(href, url);
    const slug = link.pathname.match(
      /^\/listings\/dealer\/\d+\/([a-z0-9-]+)\/?$/,
    )?.[1];
    if (
      link.origin !== "https://classiccars.com" ||
      !slug ||
      link.username ||
      link.password ||
      link.search ||
      link.hash
    )
      return;
    if (
      !/^[a-zA-Z0-9 '&,.()/-]{3,90}$/.test(name) ||
      name.replace(/\D/g, "").length >= 7 ||
      /\b(?:https?|contact|call|private|www)\b/i.test(name)
    )
      return;
    if (slug.replace(/-/g, "") !== name.toLowerCase().replace(/[^a-z0-9]/g, ""))
      return;
    return name;
  } catch {
    return;
  }
}
