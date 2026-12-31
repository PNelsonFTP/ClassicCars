# Inventory collection runbook

Run collection on the local backend with an initialized database. A scan changes the local database and exports the public snapshot once the batch settles. GitHub Pages serves a separate static release. See [Operations](OPERATIONS.md) for setup, recovery and deployment.

## Choosing a scan

| Intent | Command |
|---|---|
| Back up the database and private environment before upgrading | `npm run backup` |
| Coordinate all enabled sources with fresh catalog requests | `npm run collect -- --full --pages=100 --details=50` |
| Force a direct ClassicCars comparison without detail checks | `npm run collect -- --full --paired --source=classiccars --pages=100 --details=0` |
| Refresh a single regional catalog | `npm run collect -- --source=classiccars --fresh --pages=30 --details=0` |
| Visit only configured nationwide catalogs | `npm run collect -- --nationwide --fresh --pages=100 --details=0` |
| Check due regional details without fetching catalog pages | `npm run collect -- --source=classiccars --pages=0 --details=10` |
| Check a permitted source during reviewed recovery | `npm run collect -- --source=nextgen --smoke` |
| Generate private scope reports without network requests | `npm run coverage:report -- data/reports/configured-scope` |

- The CLI defaults to regional collection. Omitted caps use local settings, initially five catalog pages and 50 details per source. Zero disables a lane. The page cap applies independently to each attempted catalog scope. A paired ClassicCars scan spends the detail cap once across both scopes.
- `--full` is a CLI option. It starts ClassicCars nationwide and uses the regional catalog configuration for other enabled sources. `--paired` requires `--full`. Run `--nationwide` and `--smoke` separately from `--full`. The worker can resume a full job using its persisted options. The ordinary API and scheduler still create single-scope jobs.
- `--fresh` refreshes completed catalog cycles and bypasses the response cache for requested pages and due details. Existing partial checkpoints resume. A full scan requests fresh catalog pages while keeping valid detail cache entries unless newer catalog facts require a check. A smoke test requests at most one fresh catalog page and one eligible detail per selected source. It never schedules a larger continuation.
- Source enablement, review pauses, cooldowns, robots rules and request budgets apply to all modes. A cap limits work. It cannot guarantee a complete catalog or a fully current inventory.

## Listing evidence and missing pages

ClassicCars sometimes leaves the original “For Sale” heading and asking price on a sold ad. After matching the listing ID and checking any canonical URL, the detail parser gives the site's explicit “This vehicle has been sold” alert priority over that heading. It records the detail observation date and keeps the advertised price as an asking price. Seller descriptions, similar listings, missing pages and absence from a catalog do not establish a sale. A later matching detail page can establish that a car is available again.

For ClassicCars ads titled by year and Ford Mach 1 trim, the collector can recover the missing Mustang model from the start of the same card's structured description. The SKU must match the listing URL and the prefix must explicitly name Mustang and Mach 1. The original title and any tribute, clone or replica qualifier remain intact. The search category alone supplies no identity evidence.

When an indexed detail task is blocked by HTTP 404 or 410 after the last sighting, search checks the ad ID, URL and attempt date. A matching missing page moves a previously active or unknown non-auction ad to **stale**. Use **More filters → Availability → stale** to inspect the ad and the link warning. This applies to static and connected search and alert matching. The source status, last observation and history remain unchanged. An updated URL or newer observation supersedes the warning. Timeouts and temporary server errors do not establish a missing page.

Network and host unreachable errors (`ENETUNREACH` and `EHOSTUNREACH`) follow the network cooldown schedule. A failed request preserves the last successful observation. Explicit policy and access denials still require review.

## Regional evidence

The first successful full ClassicCars comparison visits both catalogs. The coordinator compares all regional ad IDs and selected raw catalog fields against the national set. Extra national ads are expected. A new regional-only ad or a changed shared signature prevents reuse until a later clean comparison. Changing the configured regional home or radius changes the checkpoint key when it changes the query URLs.

A subsequent national scan can skip the regional endpoint only when the previous comparison agreed and the current evidence passes validation. Each of the three configured Mustang, Camaro and Corvette queries must have consistent source totals, page numbers, page size, distinct model-matching ads, complete fresh page observations and a terminal page. A model count below 80% of its paired baseline triggers a direct check. The coordinator permits at most three consecutive derived scans before it pairs again. `--paired` forces comparison sooner.

A partial scan, missing or changed page template, repeated ID, missing card or uncertain pagination falls back to direct regional collection where permitted. A source pause or cancellation can defer that work. A resumed pass may require a new comparison because evidence from an earlier process is insufficient for the current proof.

Inspect `regionalCoverage` in the nationwide source summary. It records the method, reason, counts and regional checkpoint ID, with comparison results or the derived count when available. A derived count applies travel eligibility from the configured home to the observed national ads. It is not a count of confirmed active vehicles. Direct regional checkpoints and observation dates remain unchanged. The offline scope report marks derived coverage separately and labels direct figures as historical. Neither endpoint proves complete market coverage.

## Detail scheduling and recovery

Catalog-only dealers such as NextGen and JWS create no detail tasks. Earlier tasks remain stored for possible future authorized use. The API omits them from active progress and rejects retries while the source is catalog-only. A completed catalog can still lack prices, availability or confirmed vehicle locations.

For other sources, a successful catalog page records the raw card signature separately from the merged listing. Price, location, identifier or status changes can reopen a completed check. A newer canonical detail observation can reconcile a lagging queue after interruption. Older responses cannot clear newer recorded changes. Blocked tasks and pending errors retain their review or retry state. A failed request records its attempt without creating a new listing observation.

The scheduler scores each due task once. Each group of four slots targets two shopping matches, one evidence repair and one oldest due task. Favorites, saved matches and newly tracked nearby ads rank higher. Repairs include aging evidence and conflicts. Priority lanes limit repeated cities to one tenth of the batch rounded up. The oldest and final fallback lanes can exceed that limit to keep the queue moving. Auction detail cache age is capped at one hour. The default for other ads is 24 hours.

Review the individual source status and job record. Partial jobs can indicate pending catalog pages, detail backlog, access restrictions or errors. A full job does not repeatedly schedule itself solely to drain the detail queue. Worker continuations can resume unfinished catalog pages or wait for cooldowns. A null `nextRunAt` means there is no automatic continuation. An omitted ad, failure or access block never proves a sale.

## Concurrency and measurements

One renewable lease covers the batch. Full scans can overlap up to two sources with disjoint origin lists. Listing writes and cross-source grouping changes are serialized. The coordinator waits for both lanes before releasing the lease. Each lane reads the selected source's inventory. Avoid launching parallel collector processes.

Each accepted origin reservation counts toward its daily UTC limit, including failed attempts. Defaults are 1,000 requests per day and 10 seconds between requests unless configured per source. Longer robots delays apply. A collector page permits up to three same-origin GET redirects, each subject to another reservation and policy check. A 45-second request deadline covers DNS, redirects and body transfer in addition to the 25-second socket idle timeout. The initial budget wait and separate robots fetch occur outside this request deadline. Cached pages require a matching URL, age and body hash.

| Run field | Interpretation |
|---|---|
| `timingMs` | Recorded milliseconds for DNS, connection, first byte, body, request, budget, parsing, serialized storage and elapsed work. `maxTimerDrift` measures delays to a one-second timer, including possible process suspension. |
| `detailYield` | Successful uncached checks reaching previously unchecked ads, adding vehicle locations, correcting off-site assumptions, adding spec fields or returning active status. Categories overlap. Compare with actual request and cache counts. |
| `remainingEnrichment` | Due plus blocked work in the relevant scope. Distinguish it from all retained tasks and the number of requests made in this run. |

Only observed phases appear. Connection time overlaps time to first byte. Request totals include component phases and the national elapsed timer can include a nested regional pass. Do not sum those values as independent wall time.

## Queue upgrade and verification

Keep a private pre-upgrade `.db` and `.env` backup pair. Stop old writers before starting the upgraded collector or worker. The first successful detail queue mutation for a source uses one SQLite transaction to convert its existing `collection:v1:details:<source>` JSON into a marker plus one indexed `collection:v2:task:<encoded-source>:<ad-id>` setting per task. Reads alone never convert a queue. A failed conversion rolls back. Subsequent individual checks update only changed task rows. Whole-source prioritization and reporting still read that source's queue.

No Prisma schema migration is needed for the setting format. An older collector cannot interpret the indexed marker. Restore the matching pre-upgrade backup before downgrading, following the recovery steps in [Operations](OPERATIONS.md). Preserve raw evidence separately if required. The database backup excludes the HTML cache.

Run the isolated collection checks without contacting dealers.

```sh
npm test -- tests/collector-durable.test.ts tests/collector-planning.test.ts tests/detail-priority.test.ts tests/detail-queue-storage.test.ts tests/collection-operations.test.ts tests/bootstrap-operations.test.ts tests/fetch-deadline.test.ts tests/scope-validation.test.ts tests/security.test.ts tests/source-access.test.ts
```

Fixtures cover pairing, fallback, disjoint origin scheduling, task recovery, legacy conversion, catalog-only sources and request deadlines. Actual elapsed savings, inventory differences and provider availability still require a permitted live comparison.
