import {
  routeEvidenceKnown,
  routeGap,
  travelResult,
  type TravelResult,
  tripDestination,
} from "./travel";
import {
  rankDuplicateCandidates,
  normalizeStock,
  canonicalSeller,
} from "./duplicates";
import {
  defaultSearch,
  type Listing,
  type Search,
  type Workspace,
} from "./schema";
import { parseOdometer } from "./odometer";
export const normalizeText = (s: string) =>
  s
    .toLowerCase()
    .replace(/camero/g, "camaro")
    .replace(/\s+/g, " ")
    .trim();
export function identify(title: string) {
  const text = normalizeText(title);
  const model = /\bmustang\b/.test(text)
    ? "Mustang"
    : /\bcamaro\b/.test(text)
      ? "Camaro"
      : /\bcorvette\b/.test(text)
        ? "Corvette"
        : null;
  const years = [
    ...text.matchAll(/\b(19\d{2}|20\d{2})(?:[½]|[ -]?1\/2|\.5)?/g),
  ];
  const advertisedYear = years[0]?.[0] ?? null;
  let year = years[0] ? Number(years[0][1]) : null;
  const halfYear =
    model === "Mustang" &&
    year === 1964 &&
    !!advertisedYear &&
    /½|1\/2|\.5/.test(advertisedYear);
  if (halfYear) year = 1965;
  const notes: string[] = [];
  if (!model || !year) notes.push("Model or model year is missing.");
  if (new Set(years.map((y) => y[1])).size > 1)
    notes.push("Conflicting advertised years; review the source.");
  if (
    (model === "Mustang" && year && year < 1965) ||
    (model === "Camaro" && year && year < 1967) ||
    (model === "Corvette" && year === 1983)
  )
    notes.push(
      "Advertised year requires identity review against manufacturer history.",
    );
  return {
    model: model as Listing["model"],
    year,
    advertisedYear,
    identityStatus: notes.length
      ? ("review" as const)
      : ("consistent" as const),
    identityNotes: notes,
  };
}
export function generation(l: Pick<Listing, "model" | "year">) {
  const y = l.year;
  if (
    !y ||
    (l.model === "Mustang" && y < 1965) ||
    (l.model === "Corvette" && y < 1953)
  )
    return null;
  if (l.model === "Mustang")
    return y <= 1973
      ? "First generation"
      : y <= 1978
        ? "Mustang II"
        : y <= 1993
          ? "Fox body"
          : null;
  if (l.model === "Camaro")
    return y < 1967
      ? null
      : y <= 1969
        ? "First generation"
        : y <= 1981
          ? "Second generation"
          : y <= 1992
            ? "Third generation"
            : null;
  if (l.model === "Corvette")
    return y <= 1962
      ? "C1"
      : y <= 1967
        ? "C2"
        : y <= 1982
          ? "C3"
          : y >= 1984 && y <= 1996
            ? "C4"
            : null;
  return null;
}
export function targetMatch(l: Listing, s: Search) {
  if (
    l.identityStatus === "review" ||
    !l.year ||
    !l.model ||
    (l.model === "Mustang" && l.year < 1965) ||
    (l.model === "Camaro" && l.year < 1967) ||
    (l.model === "Corvette" && (l.year < 1953 || l.year === 1983))
  )
    return false;
  const classic =
    s.models.includes(l.model) && l.year >= s.minYear && l.year <= s.maxYear;
  const special =
    s.specialty &&
    l.model === "Mustang" &&
    l.year >= 1960 &&
    l.year <= s.specialtyMaxYear &&
    !!l.specialty &&
    s.variants.includes(l.specialty) &&
    ["document-supported", "user-reviewed"].includes(l.specialtyEvidence) &&
    !["tribute", "clone", "replica"].includes(l.authenticity);
  return classic || special;
}
export const routeKnown = routeEvidenceKnown;
export function fieldValue(l: Listing, field: string): unknown {
  return field.startsWith("specs.")
    ? l.specs[field.slice(6)]?.value
    : field
        .split(".")
        .reduce<unknown>(
          (v, k) =>
            v && typeof v === "object"
              ? (v as Record<string, unknown>)[k]
              : undefined,
          l,
        );
}
type Field = [string, string];
type KeywordIndex = { fields: Field[]; text: string };

// Normalize searchable VALUES only. Keep generated explanations and field names
// out of the index (otherwise, e.g. "SS" matches every "transmission").
function tokens(input: string) {
  return normalizeText(input)
    .replace(/\bfox[ -]?body\b/g, "foxbody")
    .replace(/\bsting[ -]?ray\b/g, "stingray")
    .replace(/\bfast[ -]?back\b/g, "fastback")
    .replace(/\bz[ /-]?28\b/g, "z28")
    .replace(/\bv[ -]?([68])\b/g, "v$1")
    .replace(
      /\b(four|three|five|six|[3-6])[ -]?(?:spd|speed)\b/g,
      (_, n: string) =>
        (({ three: "3", four: "4", five: "5", six: "6" })[n] || n) + "speed",
    )
    .replace(/(\d)(?:ci|cid|hp|cu in)\b/g, "$1")
    .replace(/[^a-z0-9.]+/g, " ")
    .replace(/\.(?!\d)/g, " ")
    .trim();
}
const unknownText =
  /^(?:unknown|unspecified|n\/a|not stated|seller detail pending|private seller)(\b|$)/i;
function keywordIndex(l: Listing): KeywordIndex {
  const loc = tripDestination(l);
  const fields: Field[] = [];
  const add = (name: string, ...values: unknown[]) => {
    const text = values
      .filter((v) => v != null && v !== "" && !unknownText.test(String(v)))
      .join(" ");
    if (!text) return;
    const value = tokens(
      text.replace(
        /\b(?:non|no|not|without|never)[ -]+(?:(?:a|an|the|original|factory|real|true)[ -]+)*(?:ss(?:[ -]?\d{3})?|gt(?:[ -]?\d{3})?|rs|z[ /-]?28|v[ -]?8|manual|automatic|convertible)\b/gi,
        " ",
      ),
    ).replace(/\b(ss|rs|gt)[ -]?(\d{3})\b/g, "$1$2 $1 $2");
    if (value) fields.push([name, " " + value + " "]);
  };
  add("Model", l.make, l.model);
  add("Year", l.year, l.advertisedYear);
  add("Generation", generation(l) || l.generation);
  add("Trim", l.trim, l.specs.trim?.value);
  add("Title", l.title);
  add(
    "Engine",
    l.specs.engineInstalled?.value,
    l.specs.engineLayout?.value,
    l.specs.engine?.value,
    l.specs.displacementCI?.value,
  );
  add(
    "Transmission",
    l.specs.transmission?.value,
    l.specs.transmissionIdentity?.value,
    l.specs.gears?.value ? String(l.specs.gears.value) + "speed" : "",
  );
  add("Body", l.specs.bodyStyle?.value);
  add("Color", l.specs.exteriorColor?.value, l.specs.interiorColor?.value);
  add("Condition", l.specs.condition?.value, l.specs.restoration?.value);
  if (
    l.authenticity === "tribute" ||
    l.authenticity === "clone" ||
    l.authenticity === "replica"
  )
    add("Authenticity", l.authenticity);
  add("Location", loc?.city, loc?.state, loc && l.vehicleLocation?.postalCode);
  add("Seller", l.seller.name);
  add("Source", l.sourceName);
  for (const [key, name] of [
    ["ac", "air conditioning"],
    ["powerSteering", "power steering"],
    ["powerBrakes", "power brakes"],
    ["discBrakes", "disc brakes"],
    ["powerWindows", "power windows"],
    ["bucketSeats", "bucket seats"],
    ["tTops", "t tops"],
    ["seatBelts", "seat belts"],
  ] as const)
    if (l.specs[key]?.value === true) add("Equipment", name);
  // Standard generated descriptions repeat the title and spec labels.
  if (
    !/^(?:Seller advertises |Seller-advertised vehicle\.)/i.test(l.description)
  )
    add("Description", l.description);
  return { fields, text: fields.map(([, text]) => text).join(" ") };
}

function compileKeyword(word: string) {
  // Only the generation and year fields can establish identity. A year in a
  // restoration story, stock code or previous engine must not qualify a car.
  if (/^c[1-4]$|^foxbody$/.test(word))
    return { needle: " " + word + " ", field: "Generation" };
  if (/^(?:camaro|mustang|corvette)$/.test(word))
    return { needle: " " + word + " ", field: "Model" };
  if (/^(?:19|20)\d\d$|^[6-8]\d$/.test(word))
    return {
      needle: " " + (word.length === 2 ? "19" + word : word) + " ",
      field: "Year",
    };
  const exact = /^(?:ss|rs|gt|v[68]|z28|[a-z]{2}\d{3}|\d{3,}|\dspeed)$/.test(
    word,
  );
  return { needle: exact ? " " + word + " " : " " + word, field: "" };
}

function compileText(s: Search) {
  const query = tokens(s.query).split(" ").filter(Boolean).map(compileKeyword);
  const excluded = s.excludeText
    .split(",")
    .map(tokens)
    .filter(Boolean)
    .map((x) =>
      x.includes(" ") ? { needle: x, field: "" } : compileKeyword(x),
    );
  const test = (
    index: KeywordIndex,
    term: ReturnType<typeof compileKeyword>,
  ) =>
    term.field
      ? index.fields.some(
          ([field, value]) =>
            field === term.field && value.includes(term.needle),
        )
      : index.text.includes(term.needle);
  const matches = (index: KeywordIndex) =>
    query.every((t) => test(index, t)) && !excluded.some((t) => test(index, t));
  const fields = (index: KeywordIndex) =>
    index.fields
      .filter(([field, value]) =>
        query.some(
          (t) => (!t.field || field === t.field) && value.includes(t.needle),
        ),
      )
      .map(([field]) => field);
  const score = (index: KeywordIndex) => {
    let score = 0;
    for (const { needle, field } of query) {
      for (const [name, value] of index.fields) {
        if ((!field || field === name) && value.includes(needle)) {
          score +=
            name === "Description"
              ? 1
              : name === "Title"
                ? 3
                : name === "Seller" || name === "Source"
                  ? 2
                  : 5;
          break;
        }
      }
    }
    return score;
  };
  return {
    active: !!(query.length || excluded.length),
    ranked: !!query.length,
    matches,
    fields,
    score,
  };
}

/** Cylinder count or displacement alone cannot establish a V layout. */
export function isV8(l: Listing) {
  const specs = l.specs;
  const layout = String(specs.engineLayout?.value ?? "").trim();
  const installed = String(
    specs.engineInstalled?.value ?? specs.engine?.value ?? "",
  );
  const cylinders = Number(specs.cylinders?.value);
  if (cylinders > 0 && cylinders !== 8) return false;
  if (layout && !unknownText.test(layout) && !/^v[ -]?8$/i.test(layout))
    return false;
  if (
    /\b(?:no|not|without|previous|original|formerly|removed|replaced|born|factory|part|swap kit|inline|straight|v[ -]?[46])\b/i.test(
      installed,
    )
  )
    return false;
  return /\bv[ -]?8\b/i.test(installed) || /^v[ -]?8$/i.test(layout);
}

function numericValue(field: string, value: unknown) {
  if (field === "specs.odometer" || field === "specs.odometerReading")
    return parseOdometer(value)?.value;
  if (typeof value === "number") return value;
  if (
    typeof value === "string" &&
    /^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(value.trim())
  )
    return Number(value.replaceAll(",", ""));
}
function compileRule(rule: Search["rules"][number]) {
  const { field, operator, value } = rule;
  const needle = String(value).toLowerCase();
  return (l: Listing) => {
    const v = fieldValue(l, field);
    const unknown =
      v == null ||
      (typeof v === "string" && (!v.trim() || unknownText.test(v.trim())));
    if (operator === "known") return !unknown;
    if (operator === "unknown") return unknown;
    if (unknown) return false;
    if (operator === "min" || operator === "max") {
      const n = numericValue(field, v);
      return (
        n !== undefined &&
        (operator === "min" ? n >= Number(value) : n <= Number(value))
      );
    }
    const equal =
      typeof value === "number"
        ? numericValue(field, v) === value
        : String(v).toLowerCase().includes(needle);
    return operator === "include" ? equal : !equal;
  };
}

type TravelLookup = (l: Listing) => TravelResult;
type TextLookup = (l: Listing) => KeywordIndex;

function makeTravel(s: Search, now: number): TravelLookup {
  const cache = new WeakMap<Listing, TravelResult>();
  return (l) => {
    let result = cache.get(l);
    if (!result) {
      result = travelResult(l, s, now);
      cache.set(l, result);
    }
    return result;
  };
}
function eligible(result: TravelResult, s: Search) {
  return (
    result.status === "within" ||
    (result.status === "borderline" && s.includeBorderline)
  );
}

function classicScope(mode: Search["mode"]) {
  return (
    mode === "everyday" ||
    mode === "regional" ||
    mode === "nationwide" ||
    mode === "unknown-route"
  );
}
function compileSearch(
  s: Search,
  w: Workspace | undefined,
  now: number,
  travel: TravelLookup,
  lookup: TextLookup,
  timestamp: (iso: string) => number = Date.parse,
) {
  const keywords = compileText(s);
  const rules = s.rules.map(compileRule);
  const favorites =
    s.favoritesOnly || s.mode === "shortlist" ? new Set(w?.favorites) : null;
  const everyModel = {
    ...s,
    models: ["Mustang", "Camaro", "Corvette"],
  } as Search;
  const specialOnly = { ...s, models: [] };
  const specialtyBranch = (l: Listing) =>
    s.specialty && s.mode !== "shortlist" && targetMatch(l, specialOnly);
  const selected = (l: Listing) =>
    l.model
      ? s.models.includes(l.model) || specialtyBranch(l)
      : s.models.length === 3;
  function common(l: Listing) {
    if (favorites && !favorites.has(l.id)) return false;
    if (s.sources.length && !s.sources.includes(l.sourceId)) return false;
    if (s.availability.length && !s.availability.includes(l.availability))
      return false;
    if (s.mode === "auctions" || s.mode === "auction-review") {
      if (l.saleType !== "auction") return false;
      if (
        s.mode === "auction-review"
          ? l.availability !== "unknown"
          : l.availability !== "live-auction" &&
            l.availability !== "upcoming-auction"
      )
        return false;
    } else if (s.saleTypes.length && !s.saleTypes.includes(l.saleType))
      return false;
    if (l.askingPrice == null) {
      if (
        !(l.priceOnRequest
          ? (s.priceOnRequest ?? s.unknownPrice)
          : s.unknownPrice)
      )
        return false;
    } else if (
      (s.minPrice != null && l.askingPrice < s.minPrice) ||
      (s.maxPrice != null && l.askingPrice > s.maxPrice)
    )
      return false;
    if (s.mode === "identity-review") {
      if (l.identityStatus !== "review") return false;
    } else if (s.mode === "specialty-review") {
      if (
        l.model !== "Mustang" ||
        !l.specialty ||
        !["seller-claimed", "unknown"].includes(l.specialtyEvidence) ||
        !l.year ||
        l.year < 1960 ||
        l.year > s.specialtyMaxYear
      )
        return false;
    } else if (s.mode === "shortlist") {
      // All favorited identities, including unknown year, are initially visible.
      if (l.year != null && (l.year < s.minYear || l.year > s.maxYear))
        return false;
    } else if (!targetMatch(l, everyModel)) return false;
    if (s.states.length && !s.states.includes(tripDestination(l)?.state ?? ""))
      return false;
    if (
      s.maxAgeDays != null &&
      now - timestamp(l.lastObservedAt) > s.maxAgeDays * 864e5
    )
      return false;
    if (s.v8Only && !isV8(l)) return false;
    if (rules.length && !rules.every((fn) => fn(l))) return false;
    return !keywords.active || keywords.matches(lookup(l));
  }
  const unresolved = (l: Listing) =>
    travel(l).minutes == null &&
    (!s.routeGap || s.routeGap === "all" || routeGap(l) === s.routeGap);
  function scope(l: Listing) {
    if (s.mode === "everyday" || s.mode === "regional")
      return eligible(travel(l), s);
    if (s.mode === "unknown-route") return unresolved(l);
    if (s.mode === "nationwide")
      return (l.vehicleLocation || l.seller.location)?.country === "US";
    return true;
  }
  const test = (l: Listing) => selected(l) && common(l) && scope(l);
  function key(l: Listing) {
    switch (s.sort) {
      case "price-asc":
        return l.askingPrice ?? Infinity;
      case "price-desc":
        return -(l.askingPrice ?? -Infinity);
      case "year":
        return -(l.year ?? 0);
      case "deadline":
        return l.auctionEnd ? timestamp(l.auctionEnd) : Infinity;
      case "newest":
        return -timestamp(l.firstSeenAt);
      case "relevance":
        if (keywords.ranked) return -keywords.score(lookup(l));
    }
    return travel(l).minutes ?? 1e6 + (l.straightLineMiles ?? 1e6);
  }
  const matchedFields = (l: Listing) =>
    keywords.ranked ? keywords.fields(lookup(l)) : [];
  return {
    common,
    selected,
    specialtyBranch,
    unresolved,
    scope,
    test,
    key,
    matchedFields,
  };
}

export function matches(
  l: Listing,
  s: Search,
  w?: Workspace,
  now = Date.now(),
) {
  return compileSearch(
    s,
    w,
    now,
    (row) => travelResult(row, s, now),
    keywordIndex,
  ).test(l);
}

// Each matching row gets exactly one sort key. API batches and browser searches
// use the same ordering and resolve duplicate groups after the sort.
function sortedRows(s: Search, key: (l: Listing) => number, keep = Infinity) {
  const sorted: { row: Listing; value: number }[] = [];
  const allGroups = Number.isFinite(keep) ? new Set<string>() : undefined;
  let rawCount = 0;
  function add(row: Listing) {
    rawCount++;
    allGroups?.add(row.groupId || row.id);
    sorted.push({ row, value: key(row) });
    // Only the highest-ranked ad per group can enter the page. Once behind
    // 'keep' distinct groups, a row can never move up as more ads arrive.
    if (sorted.length >= Math.max(500, keep * 2)) trim();
  }
  function trim() {
    sorted.sort(
      (a, b) => a.value - b.value || a.row.id.localeCompare(b.row.id),
    );
    const seen = new Set<string>();
    let length = 0;
    for (const entry of sorted) {
      const { row } = entry;
      const id = row.groupId || row.id;
      if (s.grouped && seen.has(id)) continue;
      seen.add(id);
      sorted[length++] = entry;
      if (length === keep) break;
    }
    sorted.length = length;
    return seen.size;
  }
  function finish() {
    const retainedGroups = trim();
    return {
      rows: sorted.map((e) => e.row),
      rawCount,
      groupCount: allGroups?.size ?? retainedGroups,
    };
  }
  return { add, finish };
}

/** Incremental API evaluation. Unmatched payloads can be released after each batch. */
export function searchAccumulator(
  s: Search,
  w?: Workspace,
  now = Date.now(),
  keep = Infinity,
) {
  const query = compileSearch(s, w, now, makeTravel(s, now), cachedText());
  const rows = sortedRows(s, query.key, keep);
  return {
    add(l: Listing) {
      if (query.test(l)) rows.add(l);
    },
    finish: rows.finish,
  };
}
export function searchListings(
  listings: Listing[],
  s: Search,
  w?: Workspace,
  now = Date.now(),
) {
  const query = searchAccumulator(s, w, now);
  for (const l of listings) query.add(l);
  return query.finish();
}

function cachedText(): TextLookup {
  const cache = new WeakMap<Listing, KeywordIndex>();
  return (l) => {
    let fields = cache.get(l);
    if (!fields) {
      fields = keywordIndex(l);
      cache.set(l, fields);
    }
    return fields;
  };
}

/** One immutable catalog revision. Recreate when listings, overrides or atlas change.
 * Text is lazy. A route cache survives ticks only in the same evidence validity window.
 */
export function prepareSearch(listings: Listing[]) {
  const lookup = cachedText();
  const times = new Map<string, number>();
  function timestamp(iso: string) {
    const hit = times.get(iso);
    if (hit !== undefined) return hit;
    const parsed = Date.parse(iso);
    times.set(iso, parsed);
    return parsed;
  }
  function warm(start = 0, count = 500) {
    const end = Math.min(start + count, listings.length);
    for (let i = start; i < end; i++) lookup(listings[i]);
    return end;
  }
  let lastKey = "",
    currentTravel: TravelLookup;
  let evaluatedAt = NaN,
    nextChange = Infinity;
  // Only inspect boundary times on the first clock change. Most interactions
  // have the same clock and never pay for this scan.
  function boundary(s: Search, at: number) {
    let next = Infinity;
    function include(iso: string, days: number) {
      const start = timestamp(iso);
      if (start > at) next = Math.min(next, start);
      else if (start + days * 864e5 >= at)
        next = Math.min(next, Math.floor(start + days * 864e5) + 1);
    }
    for (const listing of listings) {
      if (listing.route) include(listing.route.observedAt, s.routeMaxAgeDays);
      for (const e of listing.travel?.estimates ?? []) {
        if (e.originKey !== s.originKey) continue;
        include(e.computedAt, s.travelMaxAgeDays);
        include(e.graphObservedAt, s.travelMaxAgeDays);
      }
    }
    return next;
  }
  function travelFor(s: Search, now: number) {
    const key = JSON.stringify([
      s.originKey,
      s.travelMode,
      s.maxMinutes,
      s.allowAdvertisedLocation,
      s.planningBuffer,
      s.travelMaxAgeDays,
      s.routeMaxAgeDays,
    ]);
    if (key === lastKey && now > evaluatedAt && Number.isNaN(nextChange))
      nextChange = boundary(s, evaluatedAt);
    if (key !== lastKey || now < evaluatedAt || now >= nextChange) {
      currentTravel = makeTravel({ ...s }, now);
      lastKey = key;
      evaluatedAt = now;
      nextChange = NaN;
    }
    return currentTravel;
  }
  function count(s: Search, w?: Workspace, now = Date.now()) {
    const { test } = compileSearch(
      s,
      w,
      now,
      travelFor(s, now),
      lookup,
      timestamp,
    );
    let raw = 0;
    for (const l of listings) if (test(l)) raw++;
    return raw;
  }
  /** Alert evaluation needs ungrouped matches plus otherwise eligible
   * ads on the other side of a geographic boundary. No sorting required. */
  function matchingAds(s: Search, w?: Workspace, now = Date.now()) {
    const query = compileSearch(
      s,
      w,
      now,
      travelFor(s, now),
      lookup,
      timestamp,
    );
    const rows: Listing[] = [],
      outside: Listing[] = [];
    const geographic =
      s.mode === "everyday" ||
      s.mode === "regional" ||
      s.mode === "unknown-route";
    for (const l of listings) {
      if (!query.selected(l) || !query.common(l)) continue;
      if (query.scope(l)) rows.push(l);
      else if (geographic) outside.push(l);
    }
    return { rows, outside };
  }
  function search(s: Search, w?: Workspace, now = Date.now()) {
    const travel = travelFor(s, now);
    const query = compileSearch(s, w, now, travel, lookup, timestamp);
    const rows = sortedRows(s, query.key);
    const models = { Mustang: 0, Camaro: 0, Corvette: 0, all: 0 };
    const geographic = classicScope(s.mode);
    let within = 0,
      unknown = 0;
    for (const l of listings) {
      if (!query.common(l)) continue;
      const selected = query.selected(l);
      if (geographic && selected) {
        if (query.unresolved(l)) unknown++;
        if (eligible(travel(l), s)) within++;
      }
      if (!query.scope(l)) continue;
      models.all++;
      if (l.model) models[l.model]++;
      // The opt-in specialty branch is OR'd with every model tab. Its
      // Mustangs are already included once in their own tab and in "all".
      if (query.specialtyBranch(l)) {
        models.Camaro++;
        models.Corvette++;
      }
      if (selected) rows.add(l);
    }
    // Review and shortlist presets intentionally have their own visibility
    // policies. Their drill-down counts use the exact destination filters.
    if (!geographic) {
      unknown = count(quickSearch("unknown-route", s), w, now);
      within = count(quickSearch("everyday", s), w, now);
    }
    return {
      ...rows.finish(),
      models,
      unknown,
      within,
      travel,
      matchedFields: query.matchedFields,
    };
  }
  return { search, count, matchingAds, warm };
}

export function quickSearch(mode: Search["mode"], previous?: Search): Search {
  const defaults = defaultSearch();
  const s = { ...(previous || defaults), mode };
  if (previous && !classicScope(previous.mode) && classicScope(mode)) {
    s.availability = defaults.availability;
    s.saleTypes = defaults.saleTypes;
    if (s.sort === "deadline") s.sort = defaults.sort;
    if (previous.mode === "shortlist") {
      if (s.minYear === 1885) s.minYear = defaults.minYear;
      if (s.maxYear === 2100) s.maxYear = defaults.maxYear;
    }
  }
  if (mode === "shortlist") {
    return {
      ...defaults,
      mode,
      minYear: 1885,
      maxYear: 2100,
      saleTypes: [],
      availability: [],
      grouped: false,
      favoritesOnly: true,
      originKey: s.originKey,
      originLabel: s.originLabel,
      maxMinutes: s.maxMinutes,
      travelMode: s.travelMode,
      travelMaxAgeDays: s.travelMaxAgeDays,
      routeMaxAgeDays: s.routeMaxAgeDays,
      includeBorderline: s.includeBorderline,
      allowAdvertisedLocation: s.allowAdvertisedLocation,
      planningBuffer: s.planningBuffer,
    };
  }
  if (mode === "identity-review" || mode === "specialty-review") {
    s.availability = [];
    s.saleTypes = [];
    s.models = defaults.models;
  }
  if (mode === "regional") s.maxMinutes = Math.max(360, s.maxMinutes);
  if (mode === "auctions" || mode === "auction-review") {
    s.availability =
      mode === "auctions" ? ["upcoming-auction", "live-auction"] : ["unknown"];
    s.saleTypes = ["auction"];
    s.sort = "deadline";
  }
  return s;
}
export function strongGroupKey(l: Listing) {
  const vin = l.identifier?.toUpperCase();
  const modern =
    !!vin &&
    !!l.year &&
    l.year >= 1981 &&
    /^[A-HJ-NPR-Z0-9]{17}$/.test(vin) &&
    !/^0{3}|X{2}|0{6}/.test(vin);
  const historic =
    !!vin &&
    !!l.year &&
    l.model === "Mustang" &&
    l.year >= 1965 &&
    l.year <= 1969 &&
    /^[5-9][FRT][0-9]{2}[A-Z][0-9]{6}$/.test(vin) &&
    Number(vin[0]) === l.year % 10;
  if (vin && (modern || historic)) return `${l.model}:${l.year}:${vin}`;
  if (
    normalizeStock(l.stockNumber) &&
    l.seller.name &&
    ["dealer", "consignment"].includes(l.seller.type) &&
    !["unknown", "private seller", "seller detail pending"].includes(
      normalizeText(l.seller.name),
    ) &&
    l.year &&
    l.model
  )
    return `${canonicalSeller(l.seller.name)}:${normalizeStock(l.stockNumber)}:${l.year}:${l.model}`;
  return null;
}
/** Compatibility helper; paginated review consumers should call rankDuplicateCandidates directly. */
export function potentialDuplicates(listings: Listing[]) {
  const page = rankDuplicateCandidates(listings, { limit: 100 });
  const pairs = page.rows.map((c) => c.ids);
  for (let offset = 100; offset < page.total; offset += 100)
    pairs.push(
      ...rankDuplicateCandidates(listings, { offset, limit: 100 }).rows.map(
        (c) => c.ids,
      ),
    );
  return pairs;
}
export function storageKey(basePath: string, mode: string, backend = "") {
  return `musclescout:v1:${basePath.replace(/\/$/, "") || "/"}:${mode}${mode === "connected" || mode === "session" ? ":" + backend : ""}`;
}
export function money(value: number | null) {
  return value == null
    ? "Price not stated"
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(value);
}
export const specFields: Record<string, string> = {
  engineInstalled: "Installed engine",
  engineLayout: "Installed engine layout",
  trim: "Seller trim claim",
  engineOriginal: "Original engine",
  displacementCI: "Displacement · cu in",
  displacementL: "Displacement · liters",
  cylinders: "Cylinders",
  fuelDelivery: "Fuel delivery",
  fuelType: "Fuel type",
  forcedInduction: "Forced induction",
  engineSwap: "Engine swap disclosed",
  engineRebuild: "Engine rebuild disclosed",
  horsepower: "Reported horsepower",
  horsepowerBasis: "HP measurement basis",
  torque: "Reported torque",
  torqueBasis: "Torque measurement basis",
  transmission: "Transmission",
  gears: "Gears",
  transmissionIdentity: "Transmission identity",
  transmissionOriginal: "Original transmission",
  differential: "Differential",
  axleRatio: "Axle ratio",
  limitedSlip: "Limited slip",
  odometer: "Odometer reading · reported units",
  odometerReading: "Parsed odometer reading",
  odometerUnits: "Odometer units",
  mileageStatus: "Mileage status",
  odometerDigits: "Odometer display digits",
  restorationMiles: "Miles since restoration",
  rebuildMiles: "Miles since rebuild",
  running: "Running claim",
  roadworthy: "Roadworthiness claim",
  condition: "Condition claim",
  restoration: "Restoration type",
  paintCondition: "Paint condition",
  bodyCondition: "Body condition",
  interiorCondition: "Interior condition",
  rust: "Rust disclosure",
  structuralRepair: "Structural repairs",
  titleStatus: "Title status claim",
  titleInHand: "Title in hand",
  accident: "Accident disclosure",
  flood: "Flood disclosure",
  fire: "Fire disclosure",
  ownership: "Ownership history",
  documentation: "Documentation",
  restorationDate: "Restoration date",
  restorationScope: "Restoration scope",
  receipts: "Receipts",
  inspection: "Inspection report",
  serviceHistory: "Service history",
  originality: "Originality claim",
  numbersMatching: "Numbers matching claim",
  matchingEngine: "Engine matching evidence",
  matchingTransmission: "Transmission matching evidence",
  cowlTag: "Cowl tag evidence",
  bodyStyle: "Body style",
  exteriorColor: "Exterior color",
  interiorColor: "Interior color",
  factoryColor: "Factory color claim",
  topCondition: "Convertible top",
  tTops: "T-tops",
  ac: "Air conditioning",
  powerSteering: "Power steering",
  powerWindows: "Power windows",
  bucketSeats: "Bucket seats",
  engineCondition: "Engine condition",
  powerBrakes: "Power brakes",
  discBrakes: "Disc brakes",
  suspension: "Suspension changes",
  exhaust: "Exhaust",
  wheels: "Wheels",
  seatBelts: "Seat belts",
};
