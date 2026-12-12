# Search and inventory update, December 12, 2026

## What changed for shoppers

The repository export at 12:59 p.m. Central contains **5,933 public ads in 5,898 groups**. The private collection retains 5,952 ads. Groups depend on available identity evidence and can still include unrecognized cross-listings. Counts below use the export time. The browser reevaluates freshness, so later results can differ.

### Four hours by road

| Starting city | Approximate ads / groups | Estimated at most four hours | Reported vehicle location and at most four hours |
|---|---:|---:|---:|
| Wheaton, IL | 508 / 503 | 335 / 334 | 173 / 173 |
| Chicago, IL | 531 / 526 | 501 / 496 | 278 / 274 |
| Naperville, IL | 508 / 503 | 351 / 350 | 180 / 180 |
| Milwaukee, WI | 335 / 334 | 311 / 310 | 159 / 159 |

The default includes near-limit cars when the planning range overlaps four hours. **Estimated drive up to the limit** uses the unrounded central estimate. Turn off advertised cities to exclude seller-only destinations, or select **Reported vehicle routes only**. Distances use city points and the October 20 Midwest road graph with ferries excluded. Estimates exclude live traffic. Confirm the vehicle city before traveling.

The new origin buttons select one of four published tables. Uncovered origins stay unresolved. Each table has 160 usable routes across 530 destinations. The remaining 370 origin/destination pairs per table lack a usable road segment. Those missing pairs do not correspond one-to-one to ads. Of 2,170 qualifying ads with unknown trips from Wheaton, 1,585 need road coverage, 502 explicitly indicate an off-site car, and 83 need city resolution. **Review cars** preserves the search constraints and can filter by reason. The map keeps the current viewport during filtering. Use **Fit results** to recenter.

### Search examples

| Filter or query | Nearby ads | Nationwide ads |
|---|---:|---:|
| Everyday criteria | 508 | 3,249 |
| V8 only | 192 | 718 |
| C3 | 110 | 734 |
| C2 Corvette | 63 | 382 |
| Fox body | 23 | 116 |
| SS | 23 | 95 |
| 69 Camaro | 36 | 252 |

- Keyword search uses model, year, generation, trim, engine, transmission, body, color, location, seller and other vehicle evidence. Short trim tokens avoid matching words like “transmission”. Variants include Z/28, four-speed and Foxbody. Match labels and **Best keyword match** help explain why a car appeared. Trim text cannot establish authenticity.
- Type or paste state codes such as `IL,WI`. Counts on other model tabs retain the remaining criteria. Price controls distinguish missing asks and explicit price-on-request ads. Numeric odometer comparisons use the indicated reading in the original units, omit zero placeholders and make no assumption about rollover or actual mileage. Advanced rules show available evidence counts.
- The shortlist starts with all favorited ads, including sold ads. Its filtered results, saved counts and alerts use the shared search rules. An ad group can show multiple dated source offers. Individual source links and prices remain separate.
- Recent advertising can remain visible when availability is uncertain. **Seller reports active** requires a dated assertion under the source policy. At export 126 nearby ads qualified as active. **Unverified auctions · review** shows 597 ads under the default year/model rules. No live or upcoming auctions were confirmed.
- A new road table leaves criteria and market history intact. The backend tracks previously excluded geographic candidates to suppress route-only introductions by default. Enable the saved-search option for route-only matches. A deliberate criteria edit, including a new origin, creates a quiet baseline. Previously tracked sources can still generate independent price or availability events.

## Inventory, provenance and limits

No full marketplace scan was performed for this software change. A policy-checked [NextGen dealer catalog](https://nextgenclassiccars.com/inventory/) added a 1964 Corvette, 1965 Mustang and 1967 Corvette. Advertised city is Addison, IL. Prices and status remain unknown. Photo attachment IDs identify catalog entries and can change if the seller replaces a photo. Check potential duplicates before merging. The collector does not visit the dealer's marketplace links. Access pauses, feed permissions and credential requirements remain in force.

| Cached scope | Matched catalog ads | Matched detail pages | Changed ads | Skipped receipts | Changes on repeat |
|---|---:|---:|---:|---:|---:|
| ClassicCars | 5,619 | 1,776 | 5,619 | 1 | 0 |
| Other supported dealers | 305 | 299 | 307 | 4 | 0 |

The [offline replay](EVIDENCE_REPLAY.md) populated 1,470 engine layouts and 1,462 ClassicCars dealer identities. Changed rows include provenance-only updates. Unverified receipts were skipped. The pre-replay backup comparison preserved existing listing IDs, source dates, detail dates, identifier values, asking prices, availability values, group IDs, overrides and workspace. The 130,218 earlier observation records retained their IDs, amounts, kinds and timestamps. Replay cannot refresh stock. A public redaction check now excludes stock values equivalent to a known private identifier. Earlier Git history remains unchanged.

Source coverage compares nearby groups and overlap under common criteria. At Wheaton 498 groups appeared on one qualifying source and five appeared on multiple sources. The report also separates known asks, reported vehicle cities and stale ads. See [source coverage](../SOURCE_COVERAGE.md) and [remaining work](../FUTURE_IMPROVEMENTS.md).

## Implementation and operations

- The browser prepares searchable fields once per catalog revision and warms them in idle batches. The evaluator applies cheap predicates first, reuses travel results across ranking and display, and computes geographic and model counts without separate sorts. Status changes invalidate the projected listing set. Clock ticks keep valid route caches until evidence boundaries or policy changes.
- The connected paged API applies conservative database filters, reads batches of 500 rows, projects evidence, counts all matches and bounds retained results by page end. Group ranking allows a later higher-ranked crosspost to replace a representative. The connected browser still uses the full local snapshot. Independent settings, alert and delivery requests can overlap.
- Static clients revalidate `data/version.json` and cache the named gzip asset. Digests cover compressed and decoded bytes. Legacy deployments can serve the dictionary or full JSON. Full detail files use hash-derived names. A retired chunk triggers a manifest refresh and lookup of the original ad. Keep all data files in the same static release.
- The [collector runbook](COLLECTION.md) covers `--full`, direct versus derived coverage, forced pairs, independent origin limits, deadlines, metrics and backup before queue migration. The first full comparison uses both catalogs. Later qualified national cycles can save redundant regional requests. Actual network savings require live measurements.

### Reproduce

```sh
npm ci
npm run publish:prepare
npm run benchmark:search
npm run benchmark:browser
npm run benchmark:scale -- --count=50000 --output=data/reports/scale.json
```

Install the Playwright Chromium browser before browser tests. Use the [routing guide](TRAVEL_AND_RESULTS_IMPLEMENTATION.md) if rebuilding local roads. Run `npm run travel:build -- --origin=Wheaton,IL` and repeat for Chicago,IL, Naperville,IL and Milwaukee,WI after a graph replacement. Run `npm run export:snapshot` before and after updating destinations. Reuse requires matching graph, profile and coordinates. `--force` refreshes the selected table. A publication check builds locally. Only the separate Pages workflow deploys.

## Verification

The final local run passed TypeScript, 367 unit/integration tests, release smoke including backup/restore, 26 Chromium desktop/mobile tests and static builds at both `/` and `/ClassicCars/`. Both exports loaded real photos, road estimates and city/ZIP lookup with zero missing local assets or runtime errors. Checks included 60 detail chunks, snapshot and catalog parity, privacy checks, and seven [SBOM](../SBOM.md) report hashes. The road sample checks included a land route around Lake Michigan. Five real API first pages agreed with the shared evaluator in order. All 16 synthetic scenarios passed on 50,000 ads.

The [measured search results](validation/search-2026-12-12.json) use 31 warm trials per query on the local Apple M5 Max with Node 26.7.0. Median time including counts was **0.48 ms nearby and 1.48 ms nationwide**. The earlier review recorded 13.23 and 40.22 ms respectively before separate counts. The datasets and result rules changed between measurements.

In local production Chromium, first cards appeared after 263 ms, or 1,391 ms with 4× CPU throttling. The earlier throttled result was about 1,310 ms. Throttled nationwide inputs measured 22–55 ms across 13 edits, down from 100–185 ms in the review. Nearby inputs measured 20–95 ms with one long task. This measures input through a second animation frame with local files and external images blocked. It excludes internet latency and live Pages performance. First-load performance on slower devices still warrants attention.
