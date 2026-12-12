# Architecture and developer reference

## December 12 search and publishing

The [search and inventory guide](SEARCH_AND_INVENTORY_2026-12-12.md) describes the prepared browser search, streaming backend selection, freshness and route invalidation. `shared/published.ts` reads a revalidated manifest and hash-checked gzip payload. Detail chunks, compatibility dictionary and full snapshot derive from the same redacted export. `scripts/verify-travel.ts` checks all three representations and verifies each detail against its full record. See [evidence replay](EVIDENCE_REPLAY.md) for the offline parser and [collection](COLLECTION.md) for queue storage and coordination.

## October 21 travel architecture

`shared/travel-contract.ts` defines validated place/road artifacts. `scripts/build-place-catalog.py` converts Census and GeoNames sources into lazy state catalogs. Native `scripts/prepare-road-graph.mjs` prepares the Midwest OSRM graph; `scripts/build-travel.ts` computes each distinct origin/place/profile once. The graph and heavy source files stay ignored under `data/routing/`; `public/data/travel.json` contains coarse place points and routed durations with explicit context/provenance.

`server/travel.ts` caches/validates that artifact for backend reads. Canonical listing storage strips derived `.travel`; `allListings`, bounded API search and browser `projectSnapshot` apply the same shared resolver and travel predicate at one evaluation clock. Exports embed the atlas in full/dictionary catalogs and provide the standalone copy. City identity never establishes physical-vehicle identity. `locationDisclosure` preserves structured detail evidence independently from missing coordinates and advertised seller city.

`TravelControls` exposes home/ZIP/time/buffer/status choices. The browser uses matching precomputed origins and explicitly declines unsupported contexts. `ListingMap` uses representative city points while retaining the actual Listing object for corrections. `verify:travel` checks public artifact consistency, route age/context and privacy before publication. The static site remains independent of routing tools, credentials and local API availability. See [full contracts and operations](TRAVEL_AND_RESULTS_IMPLEMENTATION.md).


Reviewed October 20, 2026 against the current implementation. MuscleScout is a single-user local application with a separately distributable static frontend. The original requirements are in [MuscleCarPrompt.md](../MuscleCarPrompt.md); the implementation map and remaining acceptance work are in [IMPROVEMENTS_STATUS.md](IMPROVEMENTS_STATUS.md) and [FUTURE_IMPROVEMENTS.md](../FUTURE_IMPROVEMENTS.md). The [project review](PROJECT_REVIEW_2026-10-20.md) adds a complete command index, installed dependency review and file-retention inventory.

## Data flow

```mermaid
flowchart LR
  Browser[Browser workspace] -->|Snapshot mode| Public[Redacted catalog and detail chunks]
  Browser -->|Connected mode / bearer token| API[Fastify API]
  API --> Store[Canonical store / shared search / reviews]
  API --> Jobs[Durable jobs and source health]
  Worker[Local worker] --> Jobs
  Jobs --> Collector[Resumable catalog and detail queues]
  Collector --> Fetch[Policy checks / persistent budgets / bounded HTTPS]
  Fetch --> Sources[Permitted sources]
  Fetch --> Cache[Private raw evidence cache]
  Collector --> Store
  Jobs -->|Explicit geography jobs| Geo[Geocode and route validation]
  Geo --> Providers[Configured geocoder / ORS]
  Geo --> Store
  Store --> DB[(SQLite / Prisma)]
  Store -->|Redacted export| Public
  Worker --> Alerts[Saved-search policy / opt-in delivery]
  Alerts --> DB
  Browser --> Tiles[OpenStreetMap tiles]
```

The published snapshot works without a backend or maps. Static hosting cannot execute the collector, database or private alerts. Updating the source JSON does not update an existing static build or deployment until it is rebuilt or intentionally refreshed.

## Module responsibilities

| Area | Main implementation |
|---|---|
| Browser workspace | `app/page.tsx`, `components/MuscleScout.tsx`, `WorkspaceTools.tsx`, `ListingMap.tsx`; static Next App Router output with client state. |
| Shared contracts and search | `shared/schema.ts`, `shared/search.ts`; versioned Zod contracts, time-dependent projection, eligibility, filtering, sorting and grouping shared by browser, API and alerts. |
| Catalog transport | `shared/catalog.ts`, `server/store.ts`; public full snapshot, compact searchable catalog, lossless dictionary transport and lazy exact-ad detail chunks. |
| API and storage | `server/index.ts`, `api.ts`, `store.ts`; authentication, optimistic workspace revisions, listing/observation merge, settings, export and renewable leases. |
| Collection operations | `server/ingest/operations.ts`, `state.ts`, `collector.ts`, `collection-plan.ts`, `detail-priority.ts`, `failures.ts` and `server/collection-api.ts` manage durable jobs, coordinated scans, checkpoints, detail scheduling, source health and access reviews. |
| Parsing and scope | `server/ingest/adapters.ts`, `marketplace-parsers.mjs`, `normalize.ts`, `scope-validation.ts`; source identity, evidence extraction, URL scope and terminal-page validation. |
| Network and geography | `server/safe-fetch.ts`, `service-budget.ts`, `geography.ts`, `shared/location-merge.ts`; bounded requests, cross-process budgets, validated locations and fresh route caches. |
| Duplicate reconciliation | `shared/duplicates.ts`, `server/grouping.ts`, `components/DuplicateReview.tsx`; candidate indexes, evidence/conflict ranking, auditable decisions and reversible reviewed merges. |
| Field review | `shared/reviews.ts`, `server/reviews.ts`, `components/EvidenceTimeline.tsx`; source baseline, durable overrides, field evidence, paginated observation timeline and safe reset. |
| Alerts and delivery | `shared/alert-policy.ts`, `server/alerts.ts`, `delivery-policy.ts`, `components/DeliveryAttempts.tsx`; group/ad policy, quiet baselines, leased frozen digests and reviewed retries. |
| Worker and operations UI | `server/worker.ts`, `components/OperationsPanel.tsx`; scheduled collection, explicit geography jobs, status/cancel/retry, source review and provider budgets. |
| Authorized feeds | `server/ingest/authorized-feed.ts`, `ebay-browse.ts`, `scripts/import-feed.ts`; permission-bearing import manifests and bounded licensed-provider adapter support. |
| Browser integration | `shared/webmcp.ts`, `scripts/diagnose-browser-context.mjs`; optional native browser context tools with validated partial-filter updates and diagnostics. |

The API uses a private environment password, scrypt comparison, and random eight-hour bearer tokens stored hashed in memory. API restart invalidates sessions. It binds loopback by default, checks exact allowed origins, rate-limits requests and caps bodies at 5 MB. It has one `personal` workspace, not multiple accounts. The frontend is not a Next API server.

## Persistence inventory

Prisma tables remain `Listing`, `Observation`, `IngestRun`, `Lease`, `Setting`, `Workspace`, `SavedSearch`, `Alert`, `DeliveryAttempt`, `GeoCache` and `GroupReview`. The two ordered migrations initialize the schema and add bid/deadline preferences. New operational records use namespaced JSON in `Setting`, so the improvements do not require replacing existing listing, workspace or history data.

| State | Key or table | Meaning |
|---|---|---|
| Job | `collection:v1:job:<uuid>` | Kind, scope/caps, status, heartbeat, attempts, cancellation, result and next eligible run. |
| Catalog progress | `collection:v1:catalog:<source>:<scope>:<configured-URL-hash>` | Separate query seeds, FIFO page tasks, attempts, terminal evidence, original observation time and cycle completion. |
| Detail queue | `collection:v1:details:<source>` | Legacy queue until the first successful mutation, then an indexed marker. Readers support both formats. |
| Detail progress | `collection:v2:task:<encoded-source>:<ad-id>` | One indexed row per ad with scopes, query IDs, raw catalog signature, attempts, failures and observation dates. |
| Regional comparison | `collection:v1:pair:<national-checkpoint>:<regional-checkpoint>` | Paired model counts, comparison date, equivalence result and number of subsequent derived scans. |
| Source health | `collection:v1:health:<source>` | Active/cooldown/review/smoke-required state, classified failure, next permitted time and bounded review history. |
| Schedule | `collection:v1:schedule` | Last attempt/completion and next due interval. Legacy `last-collection` remains compatible; old `collection-request` is migrated to a real job. |
| Provider budget | `service-budget:<service-or-origin>` | UTC-day reservations, next request slot and persisted cooldown/reason. |
| Geography fairness | `geo-attempt:<ad-id>`, `route-attempt:<ad-id>` | Last attempted time used to rotate eligible work across restarts. |
| Geography result | `GeoCache` | Versioned provider/address geocode keys and route keys derived from endpoints/options; observation age is validated on reads. |
| Duplicate review | `grouping-base-v1`, `seller-aliases-v1`, `duplicate-decisions-v1`; `GroupReview` | Stable automatic-group baseline, reviewed aliases/pair decisions, merge/undo audit events. |
| Delivery | `DeliveryAttempt`; `delivery-batch:<hash>`, `delivery-retry:<attempt-id>:<time>` | Per-alert attempts, frozen batch membership/stable deduplication identity and manual retry audit. |
| Feed import | `feed-receipt:<feed-id>:<content-hash>`, `feed-progress:<feed-id>:<scope>:<query-hash>` | Exact-page idempotency, manifest receipt and declared query cursor continuity. |

The operational adapter uses compare-and-swap writes for jobs and checkpoints. SQLite transactions protect detail queue updates and the one-time conversion of each legacy queue. Back up before upgrading. An older worker cannot read converted tasks. Leases separately protect the worker cycle, collection, geocoding, routing, alert evaluation and delivery.

`Observation` separates source payloads, asks, bids, availability and user review events. Raw evidence remains in ignored `data/cache` and `data/research`; database-only backup cannot recover those files. Sources/origins are tracked in `config/sources.json`; credentials/endpoints remain in `.env` and user settings in SQLite.

`operations:bootstrap` imports retained inventory and run evidence into missing operational queues and health offline. It preserves original listing scope and observation dates, uses `legacy-observation` query attribution and skips detail queues for catalog-only dealers. It creates no jobs, network requests, listing observations or catalog completions. Existing records win. The [earlier bootstrap report](validation/operations-bootstrap.json) describes a historical run.

Browser snapshot/sample workspaces remain independent of the database. Storage keys include application, base path and mode; connected/session keys also include backend. Connected updates require the latest workspace revision and return 409 on conflict. Tokens use tab sessionStorage; passwords are not stored. Stable source-ad IDs preserve notes/favorites when grouping changes.

## API inventory

All routes except health, login and OPTIONS require bearer authentication. A supplied unapproved Origin is rejected even on those public routes. Detailed Zod validation is in `server/api.ts` and `server/collection-api.ts`.

| Method and path | Purpose / contract |
|---|---|
| GET `/health` | Application/status/schema identity. |
| POST `/api/login`; POST `/api/logout` | Password login (8 attempts/minute), token expiry and session invalidation. |
| POST `/api/search` | Shared Search body; complete rows, raw ad count and group count. |
| POST `/api/search/page` | `{filters, offset, limit}`; paginated results and counts using the same predicate/projection. |
| GET `/api/snapshot` | Private inventory/coverage and recent runs; not a publication-safe export. |
| GET/PUT `/api/workspace` | Read or update `{workspace, revision}`; synchronize saved searches; 409 conflict protection. |
| GET/PUT `/api/settings` | Read or validate/save `{settings, dryRun}`; full settings parse; home changes invalidate routes. |
| POST `/api/import` | `{listings}` up to 5,000 canonical records; indexed rejections; no source requests. |
| GET `/api/listings/:id/history` | Ask/bid/availability observations in ascending time. |
| PATCH `/api/listings/:id/location` | Legacy location correction, now routed through reviewed evidence handling. |
| PATCH `/api/listings/:id/review` | Optional year, specialty evidence and/or actual vehicle location plus reason. |
| POST `/api/listings/:id/review/reset` | Reasoned reset to retained source baseline; 409 if a safe legacy baseline is absent. |
| GET `/api/listings/:id/provenance` | Current/source/override values and paginated source/review events (`offset`, `limit`). |
| GET `/api/groups/review` | Ranked candidate evidence, conflicts, decisions and merge audit; paginated, optionally includes dismissed pairs. |
| POST `/api/groups/merge` | 2–100 ad IDs and reason; identifier conflicts require explicit acknowledgement. |
| POST `/api/groups/unmerge` | `{reviewId}` or legacy `{groupId}`; replay remaining review edges instead of restoring obsolete assignments. |
| POST `/api/groups/decision` | Two IDs, dismissed/restored action and reason. |
| PUT `/api/groups/aliases` | Auditable seller-alias registry used for candidate review. |
| POST `/api/collect`; POST `/api/jobs` | Enqueue separate UUID jobs: collection/geocode/routes, regional/nationwide scope, optional source/caps/limit/smoke. |
| GET `/api/jobs`; GET `/api/jobs/:id` | Durable job history or one job. |
| POST `/api/jobs/:id/cancel`; POST `/api/jobs/:id/retry` | Cooperative cancellation or explicit retry retaining history/progress. |
| GET `/api/collection/progress` | Catalog checkpoints, source-wide queues and scope summaries; optional `sourceId`. |
| GET `/api/source-health` | Current access state and dated failure/review history. |
| POST `/api/source-health/:sourceId/review` | Pause or request bounded smoke with an 8–2,000-character reason. Cannot grant source permission or override Retry-After. |
| POST `/api/collection/details/retry` | Reopen an identified transient failure with reason/history and cooldowns; source must be enabled and permitted. |
| POST `/api/collection/expand` | Enable nationwide setting and enqueue a nationwide collection job. |
| GET `/api/service-budgets` | Persisted provider request reservations and cooldowns. |
| POST `/api/listings/:id/geocode/retry` | Reasoned invalidation of this query's cached geocode/route and attempt marker; eligible for the next explicit geocoder run. |
| GET `/api/alerts`; POST `/api/alerts/:id/read` | Latest 100 alerts and read state. |
| GET `/api/delivery-attempts`; POST `/api/delivery-attempts/:id/retry` | Latest 100 attempts and audited retry; uncertain outcomes require acknowledgement. |

Job statuses are queued, running, partial, interrupted, completed, failed and cancelled. A partial result with `nextRunAt: null` is waiting for explicit work/review, not secretly scheduled. Cancellation takes effect at bounded work boundaries. Both CLI and API collection caps permit zero, useful for separate catalog/detail passes. Source selection applies only to collection. Geocode/routes jobs use their explicit item limit and are never created by scheduled collection.

## Canonical search and public transport

A `Listing` is a source advertisement. `groupId` is a reversible relation, not a claim that a heuristic has authenticated one physical car. Price/history remain ad-specific. Specifications and field evidence carry basis/source/time; unavailable values remain unknown. An identifier or seller claim alone does not authenticate a vehicle.

The shared predicate combines the classic model/year branch with selected specialty Mustang eligibility, then applies common geography, price, state, availability and preferences. Unknown/review paths remain visible. Actual location and a fresh, non-future route are required for driving-time eligibility; seller coordinates, straight-line miles or off-site stock cannot substitute. One evaluation clock is propagated through matching, projection and sorting. Staleness/auction freshness are projected consistently for full and compact snapshots, API pages and alerts.

Public export writes `snapshot.json`, dictionary-packed `catalog.json` and hashed detail chunks. `catalogListing` retains all top-level searchable fields because arbitrary field filters can address them; only specification metadata outside predicate-visible value/basis is deferred. The dictionary envelope is `musclescout-dictionary-v1`; explicit container tags prevent user objects/arrays from colliding with reference markers. Decoder checks cover bounds, duplicate keys and malformed references. The browser decodes before schema parsing and resolves a selected ad through its exact `detailFiles` entry. Full snapshot remains available for compatible consumers.

Connected page search reads projected database columns in 500-row ID batches, with safe indexed prefilters for sources and small favorites sets. It still retains all matching ads for correct sort/group selection, and each offset request rescans candidates. The 50,000-ad synthetic benchmark checks full/compact/decoded/page/alert predicate parity and measures time, bytes, memory and candidate comparisons; it is not proof of bounded browser memory or production database performance. See [scale-50000.json](validation/scale-50000.json). Future top-K/group-aware selection or revision-keyed result caching must preserve representative choice, order and counts.

## Collection, access and evidence

See the [collection runbook](COLLECTION.md) for commands, limits, migration and interpretation of telemetry. A CLI `--full` job holds one collection lease, runs at most two sources with disjoint origins, serializes listing and group writes, then exports once. Ordinary regional and nationwide scans remain available independently.

Catalog checkpoints are keyed by source, requested scope and configured URL set. Canonical URLs suppress duplicate work and scope guards reject pagination drift. Successful pages persist ads and eligible detail tasks before advancing their checkpoint. Catalog-only sources retain historical tasks without adding, retrying or counting them as active work. Other sources keep a shared detail queue across scopes. Priority uses shopping matches, evidence gaps, advertised city diversity and oldest due work.

Full ClassicCars scans visit nationwide queries first. A fully validated pass can derive the nearby subset after a successful paired comparison. Missing evidence, unexpected count drops and periodic rechecks restore direct regional visits when permitted. A derived pass retains nationwide provenance and leaves direct regional checkpoints unchanged. Pairing, anomaly handling and report fields are documented in [Regional evidence](COLLECTION.md#regional-evidence).

Terminal-page evidence includes original observation time, parser version and cache identity. Reports distinguish configured scope, observed inventory, incomplete traversal, stale evidence and complete traversal of a declared query. Neither queue exhaustion nor removing a travel filter establishes nationwide market completeness. `coverage:report` is offline and cannot refresh live validation dates.

Failures distinguish access, policy, layout, rate limits, server/network errors, missing pages, budgets and cancellation. Access/policy failures pause for review; transient failures receive bounded retries/cooldowns. Detail tasks retain lifetime attempts for history and use a separate consecutive-failure counter for blocking; successes reset it. Audited per-detail transient retries preserve original errors and cooldowns. Access/policy/layout/missing failures do not use that transient path. Source review requires a reason and a successful bounded live smoke before normal access resumes. Reviews retain server Retry-After. Cache hits preserve their network observation time and do not consume new network request reservations. Raw source failures never establish a sale/removal.

`safe-fetch.ts` allows configured credential-free HTTPS origins and public DNS destinations, pins DNS resolution, bounds same-origin GET redirects and rejects aborted or incomplete responses. Each request has a 25-second idle limit and a default 45-second overall deadline covering DNS and redirects. Redirects on collector pages recheck the destination against robots rules and reserve another slot. Persistent origin and provider budgets reserve slots atomically across CLI, API and worker processes. Accepted reservations count even if a later request fails or is cancelled. Daily limits reset at midnight UTC while cooldowns survive that reset.

## Geography, groups, reviews and delivery

Geocoder results must agree with requested US city/state/country and acceptable feature evidence. Ambiguous/unsupported results enter review rather than acquiring trusted coordinates. Cache reads enforce provider identity and configured age; future cache times are rejected. Last-attempt records rotate eligible work fairly; ambiguous entries require explicit correction/retry. A provider lease prevents concurrent geography batches, and shared budgets enforce request spacing and daily limits across processes. Defaults include a conservative 15-second public geocoder interval and 100 geocoder requests/day.

ORS uses driving-car, no live traffic, and ferry/border avoidance. Route keys include exact endpoints/options; reads enforce routeMaxAgeDays. Changing home or actual vehicle location invalidates route evidence. An unchanged source address preserves its validated geocode/route across later sparse observations. Missing ORS credentials returns unavailable without fabricating travel estimates. Real provider behavior still needs an authorized route test.

Duplicate candidate indexes combine valid identifiers, normalized seller/stock context, aliases, model/year, distinctive title evidence and corroborating attributes. Strong identifier conflicts prevent automatic joining. Manual review can acknowledge a documented conflict; dismissed pairs and reversed reviews cannot be silently recreated by ingestion. Active review edges replay over the automatic-group baseline, supporting overlapping/nested merge undo. There is no permanent 15-pair review ceiling; that is a page size. Candidate indexing reduces typical comparisons, but a dense individual bucket can still generate quadratic work. Matching photos are not treated as authenticated identity evidence.

User corrections preserve source baseline and explicit override separately; year/specialty/location review carries reason/date and observation history. Reset requires a real retained source baseline and recalculates derived eligibility; changing/restoring location invalidates travel evidence. Public export removes these private review details.

Saved searches support vehicle-group or source-ad alert policy and optional crosspost notifications. Quiet first baselines and stable membership avoid manufactured new-car alerts after regrouping; price/bid/availability history stays ad-level. A renewable delivery lease freezes digest membership and deduplication IDs. SMTP has bounded connection/socket and overall deadlines. Transient failures retry up to six times, permanent failures stop, and interrupted/timed-out sends become uncertain. Manual retry retains the same batch key and requires acknowledgement when the receiver may already have accepted it. Exactly-once delivery cannot be guaranteed without receiver cooperation. Environment destination, enabled backend setting and search-channel opt-in are all required; no real external delivery was performed for fixture validation.

## Security, repository and extension boundaries

Public export redacts configured sources, restricted/expired feed content, full identifiers, raw references, original seller prose, contact patterns and private workspace/override data. Source-hosted photos can independently fail; the photo component tries only the selected ad's own gallery and then a neutral fallback. Remote prose and map content are rendered as text. Imports reject fictional sample rows in real mode and do not trigger arbitrary URL fetching.

Private `.env`, SQLite, raw evidence, backups, build outputs and test artifacts remain ignored. Directories/files receive owner-only access where supported. Source-hosted image URLs or redacted content still require an appropriate redistribution basis. Authorized feed manifests declare provider permission, expiry, query/scope and pagination; byte-identical receipts are idempotent. The eBay adapter requires actual approved credentials and reviewed vehicle-category scope; scaffolding does not confer access.

`app/` and `components/` hold UI; `shared/` holds portable contracts/policy; `server/` holds backend logic; `prisma/` holds schema/migrations; `config/` holds source/reference definitions; `scripts/` holds setup/operations/build/release tools; `tests/` holds sanitized fixtures and isolated tests; `public/data/` holds distributable exports; `docs/` holds dated evidence. `.github/` contains pinned CI/manual publication workflows. Generated local-service definitions are opt-in and do not install themselves.

Read the installed Next guides under `node_modules/next/dist/docs/` before changing framework code. Add a source only after permitted access and identity/scope semantics are established; save sanitized fixtures before a bounded dated live check. Extend shared fields/predicates with full/compact/API/alert parity tests. Keep the [operations guide](OPERATIONS.md), [SBOM](../SBOM.md), [validation ledger](../VALIDATION.md) and improvement tracker aligned with actual evidence, not only configured capabilities.
