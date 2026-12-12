# Future improvements and acceptance status

## December 12, 2026 follow-up

[Implemented search, data and collector changes](docs/SEARCH_AND_INVENTORY_2026-12-12.md) include faster matching, evidence replay, location controls, saved-search fixes and structured coverage. Remaining work in priority order follows.

1. Measure mobile startup on the deployed Pages host, including repeat visits, bandwidth and cache headers. Revisit background indexing if the larger catalog stalls on slower devices.
2. Compare observed yield and elapsed times for the first coordinated full cycles and their paired checks. Review false positives in seller claims and missing evidence as new samples arrive.
3. Seek authorized Midwest dealer exports with stable stock IDs and confirmed vehicle cities. Compare net new nearby groups. Use the specialty plan only with a provider allowing those queries. The eBay integration still needs permissions, credentials and a whole-vehicle scope check.
4. Review unresolved cities, off-site locations and missing graph segments separately. Renew the dated routing graph before expiry. Keep potential duplicate ads separate until supported by strong evidence or reviewed decisions.
5. Prioritize authorized auction data with explicit start, end, timezone and outcome fields. Retain source pauses and blocked-task history until an authorized check succeeds.

## December 11 inventory refresh

The December 11 refresh retains **5,949 ads / 5,908 groups**, including **5,930 public ads / 5,895 public groups**. It added **83 ads**, recorded **90 numeric asking-price changes** (72 decreases, 18 increases), and refreshed details for **322 distinct ads**. No previously tracked ads changed to seller-reported sold.

The [refresh report](docs/validation/refresh-2026-12-11-comparison.md) records configured-source coverage, 5,569 due ClassicCars detail tasks and retained access/missing-page limits. Updated road tables provide 1,664 estimated ads from 159 city routes; default approximate four-hour shopping returns 505 ads / 500 groups, including 174 near-limit ads. The refresh fetched catalogs first, then used separate freshness-aware detail passes to reduce unnecessary repeat requests. The October 26 same-day task-selection efficiency follow-up remains a code-level review item. Cross-listing identity, source permissions, unsupported origins/destinations and exact vehicle-location uncertainty remain open. Application code, dependencies and collection settings are unchanged.

## December 8 inventory refresh

The December 8 refresh retains **5,866 ads / 5,829 groups**, including **5,847 public ads / 5,816 public groups**. It added **347 ads**, recorded **257 numeric asking-price changes** (248 decreases, 9 increases), and refreshed details for **339 distinct ads**. **2 previously tracked ads** are newly seller-reported sold.

The [refresh report](docs/validation/refresh-2026-12-08-comparison.md) records configured-source coverage, 5,492 due ClassicCars detail tasks and retained access/missing-page limits. Updated road tables provide 1,665 estimated ads from 159 city routes; default approximate four-hour shopping returns 493 ads / 488 groups, including 169 near-limit ads. The refresh fetched catalogs first, then used separate freshness-aware detail passes to reduce unnecessary repeat requests. The October 26 same-day task-selection efficiency follow-up remains a code-level review item. Cross-listing identity, source permissions, unsupported origins/destinations and exact vehicle-location uncertainty remain open. Application code, dependencies and collection settings are unchanged.

## November 30 inventory refresh

The November 30 refresh retains **5,519 ads / 5,482 groups**, including **5,500 public ads / 5,469 public groups**. It added **50 ads**, recorded **555 numeric asking-price changes** (244 decreases, 311 increases), and refreshed details for **329 distinct ads**. **1 previously tracked ad** is newly seller-reported sold.

The [refresh report](docs/validation/refresh-2026-11-30-comparison.md) records configured-source coverage, 5,155 due ClassicCars detail tasks and retained access/missing-page limits. Updated road tables provide 1,645 estimated ads from 157 city routes; default approximate four-hour shopping returns 481 ads / 475 groups, including 167 near-limit ads. The refresh fetched catalogs first, then used separate freshness-aware detail passes to reduce unnecessary repeat requests. The earlier same-day task-selection efficiency follow-up remains a code-level review item. Cross-listing identity, source permissions, unsupported origins/destinations and exact vehicle-location uncertainty remain open. Application code, dependencies and collection settings are unchanged.

## November 26 inventory refresh

The November 26 refresh retains **5,469 ads / 5,432 groups**, including **5,450 public ads / 5,419 public groups**. It added **87 ads**, recorded **70 numeric asking-price changes** (67 decreases, 3 increases), and refreshed details for **329 distinct ads**. **4 previously tracked ads** are newly seller-reported sold.

The [refresh report](docs/validation/refresh-2026-11-26-comparison.md) records configured-source coverage, 5,105 due ClassicCars detail tasks and retained access/missing-page limits. Updated road tables provide 1,671 estimated ads from 156 city routes; default approximate four-hour shopping returns 497 ads / 491 groups, including 172 near-limit ads. The refresh fetched catalogs first, then used separate freshness-aware detail passes to reduce unnecessary repeat requests. The earlier same-day task-selection efficiency follow-up remains a code-level review item. Cross-listing identity, source permissions, unsupported origins/destinations and exact vehicle-location uncertainty remain open. Application code, dependencies and collection settings are unchanged.

## November 23 inventory refresh

The November 23 refresh retains **5,382 ads / 5,346 groups**, including **5,363 public ads / 5,333 public groups**. It added **171 ads**, recorded **161 numeric asking-price changes** (141 decreases, 20 increases), and refreshed details for **323 distinct ads**. **4 previously tracked ads** are newly seller-reported sold.

The [refresh report](docs/validation/refresh-2026-11-23-comparison.md) records configured-source coverage, 5,024 due ClassicCars detail tasks and retained access/missing-page limits. Updated road tables provide 1,649 estimated ads from 155 city routes; default approximate four-hour shopping returns 487 ads / 481 groups, including 167 near-limit ads. The refresh fetched catalogs first, then used separate freshness-aware detail passes to reduce unnecessary repeat requests. The earlier same-day task-selection efficiency follow-up remains a code-level review item. This refresh reproduced GR Auto catalog-signature reconciliation reopening already-fresh tasks; its remaining pending entries have current detail evidence. Review queue reconciliation and oldest-task priority before automating larger continuation batches. Cross-listing identity, source permissions, unsupported origins/destinations and exact vehicle-location uncertainty remain open. Application code, dependencies and collection settings are unchanged.

## November 14 inventory refresh

The November 14 refresh retains **5,211 ads / 5,175 groups**, including **5,192 public ads / 5,162 public groups**. It added **192 ads**, recorded **275 numeric asking-price changes** (139 decreases, 136 increases), and refreshed details for **313 distinct ads**. **2 previously tracked ads** are newly seller-reported sold.

The [refresh report](docs/validation/refresh-2026-11-14-comparison.md) records configured-source coverage, 4,863 due ClassicCars detail tasks and retained access/missing-page limits. Updated road tables provide 1,602 estimated ads from 150 city routes; default approximate four-hour shopping returns 486 ads / 476 groups, including 169 near-limit ads. The refresh fetched catalogs first, then used separate freshness-aware detail passes to reduce unnecessary repeat requests. The earlier same-day task-selection efficiency follow-up remains a code-level review item. Cross-listing identity, source permissions, unsupported origins/destinations and exact vehicle-location uncertainty remain open. Application code, dependencies and collection settings are unchanged.

## November 6 inventory refresh

The November 6 refresh retains **5,019 ads / 4,985 groups**, including **5,000 public ads / 4,972 public groups**. It added **58 ads**, recorded **50 numeric asking-price changes** (46 decreases, 4 increases), and refreshed details for **306 distinct ads**. **1 previously tracked ad** is newly seller-reported sold.

The [refresh report](docs/validation/refresh-2026-11-06-comparison.md) records configured-source coverage, 4,678 due ClassicCars detail tasks and retained access/missing-page limits. Updated road tables provide 1,555 estimated ads from 149 city routes; default approximate four-hour shopping returns 496 ads / 486 groups, including 168 near-limit ads. The refresh fetched catalogs first, then used separate freshness-aware detail passes to reduce unnecessary repeat requests. The earlier same-day task-selection efficiency follow-up remains a code-level review item. Cross-listing identity, source permissions, unsupported origins/destinations and exact vehicle-location uncertainty remain open. Application code, dependencies and collection settings are unchanged.

## November 4 Volo listing link repair

Volo relisted the 1968 Camaro under ad ID `19445`; the former `19394` URL returns HTTP 404. The replacement returned HTTP 200 and matches stock `V22466`, year/model and six exact source photographs. The historical record now links to the [working Volo page](https://www.volocars.com/auto-sales/vehicles/19445/1968-chevrolet-camaro-heidts-r-d-car). Both records were already grouped together; no new ad, merge or removal was needed.

The correction preserves original source IDs, observation dates, price history, existing groups and the private workspace. A separate link-correction audit records the verified destination. The obsolete source ID's missing task remains historical evidence; the replacement already has its own collection task. Public counts remain **4,942 ads / 4,914 groups**, and the approximate four-hour search remains **489 ads / 479 groups**. See the [repair receipt](docs/validation/volo-link-repair-2026-11-04.json), [public export check](docs/validation/public-export-review-volo-link-2026-11-04.json) and [static browser checks](docs/validation/static-review-volo-link-2026-11-04.json). Published correction commit [`bc72070`](https://github.com/PNelsonFTP/ClassicCars/commit/bc7207026008b008b7b3b2a7846600f4456a7eae) passed the [Pages deployment](https://github.com/PNelsonFTP/ClassicCars/actions/runs/41886531152) and the [five completed CI jobs](docs/validation/github-ci-volo-link-2026-11-04.json). The macOS 15 job has not completed and remains queued as of 2026-11-04T18:29:29.107052+00:00. [Live verification](docs/validation/github-pages-volo-link-2026-11-04.json) matched all 108 public JSON files, checked the repaired listing dialog and both Volo group links, and passed search, images, city/ZIP lookup, driving controls and desktop/mobile layouts. No runtime errors, missing site assets or horizontal overflow were found. The closing documentation commit does not change deployed application/data bytes.

## November 4 inventory refresh

The November 4 refresh retains **4,961 ads / 4,927 groups**, including **4,942 public ads / 4,914 public groups**. It added **100 ads**, recorded **60 numeric asking-price changes** (42 decreases, 18 increases), and refreshed details for **302 distinct ads**. No previously tracked ads changed to seller-reported sold.

The [refresh report](docs/validation/refresh-2026-11-04-comparison.md) records configured-source coverage, 4,624 due ClassicCars detail tasks and retained access/missing-page limits. The Volo 404 was subsequently resolved as a relisting at a new source ID; see the link-repair follow-up above. No sale was inferred. Updated road tables provide 1,548 estimated ads from 149 city routes; default approximate four-hour shopping returns 489 ads / 479 groups, including 165 near-limit ads. The refresh fetched catalogs first, then used separate freshness-aware detail passes to reduce unnecessary repeat requests. The earlier same-day task-selection efficiency follow-up remains a code-level review item. Cross-listing identity, source permissions, unsupported origins/destinations and exact vehicle-location uncertainty remain open. Application code, dependencies and collection settings are unchanged.

## October 30 inventory refresh

The October 30 refresh retains **4,861 ads / 4,831 groups**, including **4,842 public ads / 4,818 public groups**. It added **124 ads**, recorded **125 numeric asking-price changes** (91 decreases, 34 increases), and refreshed details for **301 distinct ads**. **2 previously tracked ads** are newly seller-reported sold.

The [refresh report](docs/validation/refresh-2026-10-30-comparison.md) records configured-source coverage, 4,526 due ClassicCars detail tasks and retained access/missing-page limits. Updated road tables provide 1,527 estimated ads from 149 city routes; default approximate four-hour shopping returns 498 ads / 490 groups, including 170 near-limit ads. The refresh fetched catalogs first, then used separate freshness-aware detail passes to reduce unnecessary repeat requests. The earlier same-day task-selection efficiency follow-up remains a code-level review item. Cross-listing identity, source permissions, unsupported origins/destinations and exact vehicle-location uncertainty remain open. Application code, dependencies and collection settings are unchanged.

## October 26 refresh and operational follow-up

The October 26 refresh retains **4,737 ads / 4,711 groups**, including **4,718 public ads / 4,698 public groups**. It added **159 ads**, recorded **186 numeric asking-price changes** (106 decreases, 80 increases), and refreshed details for **290 distinct ads**. **1 previously tracked ad** is newly seller-reported sold.

The [refresh report](docs/validation/refresh-2026-10-26-comparison.md) records fresh configured catalogs, completed eligible dealer detail queues, 4,459 due ClassicCars detail tasks, retained missing-page tasks, catalog-only JWS and the existing 500 Classic/Autotrader review pauses. Cross-listing identity and restricted-source permission remain unresolved; absence never proves a sale. The Wheaton atlas now provides 1,493 estimated ads from 148 city routes.

Efficiency follow-up: a continuation selected some GR Auto detail pages already fetched earlier the same day. The refresh resumed using the valid same-day cache, preserving original observation dates and still fetching older pages. Review catalog-signature/queue reconciliation before forcing future continuation requests, and verify that genuine changed source facts still reopen detail work. Application code and collection settings were not changed by this refresh.

## October 21 location/results work delivered

The approved [location/results review](docs/LOCATION_AND_RESULTS_REVIEW_2026-10-21.md) is implemented in the [operating guide](docs/TRAVEL_AND_RESULTS_IMPLEMENTATION.md): offline city/ZIP resolution, real regional road tables for Pages, origin/destination/profile binding, approximate planning bands, strict/borderline controls, dynamic travel counts and geographic regional discovery. Location basis stays distinct; off-site/ambiguous cars remain unresolved. Maps distinguish advertised and reported cities and retain original listings.

Collector work now uses consecutive failures, audited targeted transient retries, changed-catalog facts and relevance priorities with oldest-task fairness. Stock normalization is shared with duplicate review, travel/search changes quietly reset alert baselines, prices distinguish absence from explicit requests, and verified publication checks guard public travel/data. The SBOM manifest chain is regenerated and enforced. Backup/evidence retention has a report-only command; it does not remove retained recovery states or Low-confidence cleanup files.

Remaining data/operational limits are explicit: the initial road graph covers the US Midwest; unsupported destinations stay unknown. Additional origins need genuinely generated tables. Traffic and exact car addresses are not inferred. Road-reachability shading remains conditional on a validated polygon source; point estimates are never stretched into an isochrone. Cross-listing identity still needs documentary/detail review, and restricted-source credentials/permissions still need to be supplied. The [verification record](docs/validation/travel-2026-10-21.json) records 1,484 estimated ads and 488 nearby ads / 483 groups, with 305 unit and 20 browser tests plus both static exports passing. Earlier dated entries below are retained history.


## October 21 pre-implementation baseline (historical)

The user now prioritizes general driving times and useful “about four hours” results over minute-level precision. The [location and results review](docs/LOCATION_AND_RESULTS_REVIEW_2026-10-21.md) records the gaps measured before implementation. The approved changes are now delivered above.

Of 4,559 public ads, 876 have a vehicle city, only 16 have coordinates, and none has a stored road estimate. At the review clock, the old strict four-hour filter therefore returned zero. A read-only match against official Census places/subdivisions found candidate advertised-city locations for 4,371 ads (95.9%); these are lexical candidates, not verified vehicle positions or calculated drive times. The review proposed canonical city/ZIP resolution, explicit vehicle-versus-advertised location confidence, shared road-based city estimates, rounded travel bands and visible near-limit matches. Publish coarse-origin travel data with the static catalog so GitHub Pages remains useful without a running backend or exposed provider key.

Bind every estimate to its origin and routing options: the old shared predicate accepted a synthetic imported route from an unrelated origin. Keep explicitly off-site cars unresolved rather than assigning dealer-office eligibility. Separate collection scope from geographic discovery, improve nearby detail prioritization and source/availability explanations, and derive missing-location reasons from current structured state. The review includes provider alternatives, static-origin limits, other product improvements and acceptance checks; it does not authorize a new scheduled job or claim that routing access is configured.

## October 20 project review follow-up

The [full project review](docs/PROJECT_REVIEW_2026-10-20.md) and [per-path cleanup candidates](docs/CLEANUP_CANDIDATES_2026-10-20.csv) document the original retention decisions. The [approved cleanup](docs/CLEANUP_RESULTS_2026-10-20.md) subsequently removed only High/Medium candidates while retaining required recovery counterparts and all Low files. Define backup/evidence retention before automating cleanup: 14 redundant database/environment pairs were retired in favor of their required identical counterparts, while most cached HTML remains referenced by current or historical observations. Three unconsumed ADM test captures and 32 unresolved cache bodies require maintainer/evidence review rather than automatic removal.

At the October 20 review, the host SBOM manifest validated five dependency/license reports but did not link the retained native/bundled artifact report hashes. All 31 recorded host native/WASM hashes still match local files in an independent comparison. The October 21 implementation regenerates and enforces the complete chain and fixes lifetime-attempt detail blocking. This earlier review did not refresh advisory data. Unresolved cross-listings, detail backlog, blocked sources and credential-dependent service acceptance remain open. Inventory dates below remain historical; no October 20 inventory refresh was performed.

## October 19 inventory refresh

The October 19 refresh retains **4,578 ads / 4,552 groups**, including **4,559 public ads / 4,539 public groups**. It added **25 ads**, recorded **14 numeric asking-price changes** (11 decreases, 3 increases), and refreshed details for **281 distinct ads**. No previously tracked ads changed to seller-reported sold.

Existing GR Auto and J & S detail-page 404s remain documented with their original dates; prior observations are retained.

The [dated refresh report](docs/validation/refresh-2026-10-19-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## October 17 inventory refresh

The October 17 refresh retains **4,553 ads / 4,529 groups**, including **4,534 public ads / 4,516 public groups**. It added **135 ads**, recorded **87 numeric asking-price changes** (81 decreases, 6 increases), and refreshed details for **280 distinct ads**. 2 previously tracked ads changed to seller-reported sold.

One additional J & S detail page returned HTTP 404 today. Its prior observation is retained; earlier GR Auto and J & S 404s remain documented with their original dates.

The [dated refresh report](docs/validation/refresh-2026-10-17-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## October 13 inventory refresh

The October 13 refresh retains **4,418 ads / 4,394 groups**, including **4,399 public ads / 4,381 public groups**. It added **91 ads**, recorded **66 numeric asking-price changes** (53 decreases, 13 increases), and refreshed details for **278 distinct ads**. One previously tracked ad changed to seller-reported sold.

One GR Auto detail URL returned HTTP 404; its prior observation is retained and the task is blocked.

The [dated refresh report](docs/validation/refresh-2026-10-13-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## October 9 inventory refresh

The October 9 refresh retains **4,327 ads / 4,304 groups**, including **4,308 public ads / 4,291 public groups**. It added **150 ads**, recorded **81 numeric asking-price changes** (77 decreases, 4 increases), and refreshed details for **273 distinct ads**. One previously tracked ad changed to seller-reported sold.

The [dated refresh report](docs/validation/refresh-2026-10-09-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## October 5 inventory refresh

The October 5 refresh retains **4,177 ads / 4,154 groups**, including **4,158 public ads / 4,141 public groups**. It added **9 ads**, recorded **7 numeric asking-price changes** (6 decreases, 1 increase), and refreshed details for **50 distinct ads**. No previously tracked ads changed to seller-reported sold.

The [dated refresh report](docs/validation/refresh-2026-10-05-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## October 4 inventory refresh

The October 4 refresh retains **4,168 ads / 4,145 groups**, including **4,149 public ads / 4,132 public groups**. It added **112 ads**, recorded **73 numeric asking-price changes** (68 decreases, 5 increases), and refreshed details for **265 distinct ads**. One previously tracked ad is newly seller-reported sold.

The [dated refresh report](docs/validation/refresh-2026-10-04-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## October 1 inventory refresh

The October 1 refresh retains **4,056 ads / 4,033 groups**, including **4,037 public ads / 4,020 public groups**. It added **55 ads**, recorded **42 numeric asking-price changes** (40 decreases, 2 increases), and refreshed details for **263 distinct ads**. 8 previously tracked ads are newly seller-reported sold.

The [dated refresh report](docs/validation/refresh-2026-10-01-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## September 29 inventory refresh

The September 29 refresh retains **4,001 ads / 3,978 groups**, including **3,982 public ads / 3,965 public groups**. It added **64 ads**, recorded **21 numeric asking-price changes** (18 decreases, 3 increases), and refreshed details for **260 distinct ads**. No previously tracked ads were newly seller-reported sold.

The [dated refresh report](docs/validation/refresh-2026-09-29-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## September 27 inventory refresh

The September 27 refresh retains **3,937 ads / 3,914 groups**, including **3,918 public ads / 3,901 public groups**. It added **112 ads**, recorded **61 numeric asking-price changes** (50 decreases, 11 increases), and refreshed details for **246 distinct ads**. 2 previously tracked ads are newly seller-reported sold.

The [dated refresh report](docs/validation/refresh-2026-09-27-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## September 24 inventory refresh

The September 24 refresh retains **3,825 ads / 3,802 groups**, with **3,806 public ads / 3,789 public groups**. It added **541 ads**, recorded **229 numeric asking-price changes** (220 decreases, 9 increases), and refreshed details for **238 distinct ads**. 7 previously tracked ads are newly seller-reported sold.

See the [dated refresh report](docs/validation/refresh-2026-09-24-comparison.md) for catalog coverage, verification and remaining detail/source limitations. Older dated sections below are historical evidence.

New follow-up: detail retry blocking uses a task's lifetime attempt count, including earlier successful checks. A temporary DNS failure therefore blocked one previously healthy J & S detail task. After cooldown and successful source recovery, this refresh reopened only that network-failed task and verified it successfully; the two historical 404 tasks stayed blocked. Track consecutive failures separately from lifetime attempts, and provide targeted transient-failure recovery. This data refresh does not change that collector behavior. ClassicCars still has 3,555 due detail tasks after its bounded 50-ad batch; cross-listing uncertainty and existing source-access restrictions remain open.

## September 12 source-access improvement

The [access audit and operating guide](docs/SOURCE_ACCESS.md) replaces blanket “AI blocked” labels with dated methods, evidence and next steps for all 26 sources. Fixed robots user-agent matching and JWS content negotiation, added catalog-only collection, deterministic HTTP/Chromium diagnostics, and incomplete private feed templates for every configured source. The new JWS scan found 44 advertised vehicles and eight matching classics, **all explicitly sold**; it added no active stock or known asking prices. Current totals are **3,284 retained ads / 3,262 groups**, **3,265 public ads / 3,249 public groups**. This access audit does not redate the earlier inventory refresh.

403 responses remain for Duffy’s, 500 Classic and Classics on Autotrader in HTTP/Chromium tests. Autotrader still serves an unavailable template. Forum, auction and other provider restrictions, missing eBay access, unresolved cross-listings, the ClassicCars detail backlog and J & S 404s remain documented. No new dependencies or credentials were added. [Machine-readable access evidence](docs/validation/source-access-2026-09-12.json).

Updated September 12, 2026 (America/Chicago) for **MuscleScout 1.1.0**. The software changes for all 19 original items are implemented. Several real-world acceptance checks remain open because they require credentials, source permission, manual launcher/autostart checks or target-environment validation. [Delivery status](docs/DELIVERY.md) records the approved final publication and remote checks. The original requirements remain available in the [archived backlog](docs/FUTURE_IMPROVEMENTS_BASELINE.md); the [implementation map](docs/IMPROVEMENTS_STATUS.md) links every item to code, tests and remaining limits.

## September 12 data follow-up

The **September 12, 2026 refresh** retains **3,276 ads / 3,254 groups**, including **3,257 public ads**. It added **79 ads**, observed **47 numeric asking-price changes** (37 decreases, 10 increases), and refreshed details for **226 distinct ads**. All accessible configured catalogs completed: 25 regional and 49 national ClassicCars pages plus 20 dealer pages, with no catalog failures or cache hits. Five dealer detail queues are fully fresh; J & S Motors has 22 refreshed details and two older URLs returning 404. ClassicCars completed its configured 50-detail batch; 3,026 details remain due, rather than blocked by the daily budget. Autotrader and 500 Classic remain paused without new requests. See the [dated comparison](docs/validation/refresh-2026-09-12-comparison.md) for original observation dates and exact limits. Ads and groups are not verified unique physical vehicles; strict four-hour matches still require actual road routes.

The two missing J & S Motors detail pages retain their prior ads and blocked detail tasks; HTTP 404 is not treated as proof of a sale. Cross-listing review remains open. Older detail observations remain dated, and this bounded refresh does not claim a full detail-page or market census.

## September 10 data follow-up

The [dated refresh](docs/validation/refresh-2026-09-10-comparison.md) added 58 ads and newly observed details for 1,045 distinct ads. All six active dealer detail queues are fresh and complete. ClassicCars has 870 newly observed details; its remaining work is paused at the configured 1,000-request daily limit. 500 Classic and Autotrader remain paused, and restricted or disabled sources remain uncollected. The final ClassicCars queue has 2,132 due tasks and one deferred retry; three auctions observed earlier in this run are already due again under their one-hour detail policy. Grouping, seller claims, external credentials and the remaining operational acceptance still require the work described below.

## Implemented improvements

| Original ID | Delivered behavior | Remaining acceptance or operational work |
|---|---|---|
| P1-01 | Indexed evidence ranking, conflicts, reviewed dealer aliases, conservative stock normalization, paginated/manual duplicate review, dismiss/undo and merge-history replay | Enrich and review actual crossposts; synthetic accuracy is not a market accuracy estimate. |
| P1-02 | Vehicle/ad alert policies, optional source-added alerts, quiet baselines and source-specific price histories | Confirm real groups through evidence; grouping cannot authenticate a car. |
| P1-03 | Durable source/query/scope pagination and independent source-wide detail queues; restart resumes bounded work | Run the outstanding permitted collection; current remaining detail work is measured in the dated refresh report. |
| P1-04 | Typed failures, persisted budgets, Retry-After/cooldowns, review pauses and fresh smoke recovery | Existing blocks and restrictions remain; later recovery requires dated permitted live validation and preserves failure history. |
| P1-05 | Caller-controlled route freshness, input signatures, shared quotas and reviewed-location invalidation | Authorized ORS key and bounded real Lake Michigan detour/provider checks. |
| P1-06 | Fair geocoder attempts, ambiguity review, explicit cache retry, validated address evidence and shared leases | Review unresolved real locations; validate any replacement provider in its target environment. |
| P2-01 | Browser/API availability aging from original observations, with auction phase and freshness rules | Old snapshots remain dated; periodically regenerate approved public data. |
| P2-02 | Source/user provenance timeline, reason/date, reset to retained source baseline and generation recomputation | Legacy corrections without a retained raw baseline need a fresh source observation before reset. |
| P2-03 | Durable job IDs, cancel/retry/recovery, partial scheduling and optional OS startup installer | Templates generated only; OS startup was not installed. |
| P2-04 | Frozen digests, stable delivery IDs, bounded SMTP timeouts, failure/uncertain/dead-letter UI and audited retry | An opted-in real destination and send/receipt verification. |
| P2-05 | Permission-aware specialty imports, documentary references, separate discovery plan and dated 2027 Ford ceiling | Obtain permitted supported specialty observations; seller claims remain unverified. |
| P2-06 | Authorized feed ingestion, bounded eBay Browse adapter, auction money/time/phase semantics | Approved live auction access, production category evidence and actual collection. |
| P2-07 | Scope-preserving pagination, terminal-page provenance and per-scope coverage reports | The configured ClassicCars catalog graph was traversed; wider national coverage and independent remote-filter acceptance remain unverified. |
| P2-08 | Exact-ad image fallback/retry and attribution; feed image permission/expiry enforcement | Remote images may still disappear; licensed image storage requires permission. |
| P2-09 | Compact dictionary catalog, lazy per-ad details, bounded rendered pages, indexed duplicate candidates, typed API and split UI modules | Remaining all-match retention/rescans and dense candidate buckets are detailed below. |
| P2-10 | Clean Node 24 macOS and Linux Docker builds; isolated setup/migration/SQLite/restore/startup checks; CI platform matrix | Native GitHub CI passes Node 24 on Linux/Windows/macOS and Node 22.18.0 on Linux. Windows double-click launcher and Docker Compose deployment remain separate checks. |
| P2-11 | Native Chromium WebMCP registration/lifecycle checks, root/subpath exports and live GitHub Pages publication | Browser access from the public HTTPS site to a private backend remains a separate acceptance check. |
| P2-12 | Initial local commit, release workflow, immutable direct Action/base-image pins, dependency updates and SBOM diffs | See [delivery status](docs/DELIVERY.md) for remote CI/publication; runner/apt inputs remain mutable. |
| P2-13 | Full offline SBOM schema/hash validation, host/container native+OS inventories and exact optional-WASM manifest inspection | Windows target SBOM/native artifacts are captured in CI; deeper embedded native/Rust component inventories remain open. |

## The cross-listing problem remains open in the real inventory

**The September 12 inventory has 3,276 ads and 3,254 groups; these are not verified unique physical vehicles.** The initial collection had 1,576 ads before the final catalog refresh. No human review has reconciled the whole collection. Most ads still lack complete seller/stock/identifier evidence. Initial read-only analysis found 23,963 same-title/model/year lookalike pairs, including 1,156 across sources; those historical counts were produced by the old weak algorithm and are not current ranked suggestions or confirmed duplicates.

The new candidate index requires corroboration and presents conflicting identifiers rather than automatically merging them. Reviewed aliases and conservative stock normalization retain raw evidence. Every original source URL, asking-price history, favorite and note survives grouping. Overlapping merge/undo sequences have regression coverage. A small labeled synthetic set measured candidate precision 0.75 and recall 1.0; it is a regression fixture, not evidence of production matching accuracy. No photo-similarity identification was introduced without appropriate image rights.

The next useful data work is permitted detail enrichment followed by evidence-based review. Group counts must remain labeled as groups, and source-ad asks must not become a fabricated single vehicle price trend.

## Blocked, restricted and incomplete sources

An HTTP block, a policy restriction, missing API credentials and an unvalidated parser are different problems. Keep those causes distinct in the UI/run history. Robots permission alone does not override restrictive terms; an accessible search snippet is not a live inventory observation. No cookies, proxy rotation, login automation or challenge bypass was used.

| Source / last observed obstacle | Current handling | Appropriate next step |
|---|---|---|
| **500 Classic Auto Sales:** later inventory and representative detail return HTTP 403; pagination includes a challenge-associated POST | Three initial card observations retained; current refresh blocked; details not fetched through a bypass | Authorized dealer feed/export or a permitted ordinary access path; persisted access-review pause; an authorized ordinary smoke check is required before recovery |
| **Autotrader:** initial Mustang catalog/detail worked; later HTTP 200 page is an unavailable template with missing expected state; storage/redistribution restrictions also apply | Nineteen records preserved locally; public snapshot excludes them; historical failed-page evidence now seeds an explicit access-review state | Authorized access/feed or a later policy-compliant public recheck; validate other models and nationwide pagination separately |
| **Classics on Autotrader:** direct access returned 403 | Disabled; kept separate from main Autotrader | Approved feed/access or later permitted ordinary recheck |
| **Hemmings:** 403 and relevant path/AI-agent restrictions; no approved feed license | Disabled; named robots feed exception is not assumed to grant access | Obtain authorized feed/license |
| **Craigslist Chicago and surrounding boards:** collection restricted by terms absent permission | No automated inventory collection; region names do not imply coverage | Licensed access or user's own permissible records; keep surrounding boards explicitly uncollected |
| **eBay Motors:** approved API credentials needed; whole-vehicle coverage untested | No HTML scraping or invented auction stock | User-supplied approved API access; verify whole vehicles, buying options and pagination |
| **Cars.com:** needed filtered search/detail access restricted; direct robots fetch also returned 403 | Disabled | Approved feed/permission |
| **CarGurus:** public all-year catalog accessible, but classic/location filters, current details and pagination unvalidated; retention restrictions need review | Disabled/incomplete; not falsely blocked by an unrelated legacy URL rule | Resolve permitted use, then validate the actual current target workflow |
| **Bring a Trailer:** terms restrict scraping/aggregation | No auction collection despite public homepage access | Licensed feed/permission or permissible user-owned observations |
| **Cars & Bids:** direct homepage returned 403 | Disabled, no challenge workaround | Authorized access/feed or a later permitted recheck |
| **Mecum:** automated collection requires prior permission | Disabled | Written permission/feed arrangement |
| **Barrett-Jackson:** general crawler paths disallowed | Disabled | Authorized feed or permission |
| **CorvetteForum:** AI-agent restrictions; vehicle-vs-parts and sale-state parsing unvalidated | Disabled | Approved feed; if permitted, establish classification and pagination fixtures |
| **Vintage Mustang Forums / Team Camaro:** explicit AI-agent restrictions | Disabled | Approved feed or user's own permissible records |
| **Facebook Marketplace:** intentionally manual-only; no authenticated collection attempted | Manual entry/import available | Map a user-supplied permitted export if one is provided; retain manual-only scope |
| **JWS Classics:** catalog responds, advertised detail page returns HTTP 500 | Incomplete; no invented price/details or zero-stock claim | Wait for site repair or obtain dealer-provided inventory export |
| **Duffy's Classic Cars:** inventory returns HTTP 403 | Disabled; snippets are not imported | Approved dealer feed/export or permitted access recheck |
| **indyauto.com:** observed landing page was not usable dealer inventory | Unsuitable research candidate | Verify a genuine replacement source before adding it |

The following table preserves the **September 8 backlog before the September 10 refresh**. Current source totals and due/blocked queues are in the [September 10 comparison](docs/validation/refresh-2026-09-10-comparison.md); all six active dealer queues were freshly completed.

| Accessible source | Retained ads | Previously completed detail records | Pending detail enrichment |
|---|---:|---:|---:|
| Midwest Muscle Cars | 3 | 3 | 0 |
| ClassicCars.com | 2,944 | 34 | 2,910 |
| Volo | 50 | 1 | 49 |
| GR Auto Gallery | 46 | 1 | 45 |
| American Dream Machines | 38 | 5 | 33 |
| North Shore Classics | 12 | 1 | 11 |
| J & S Motors | 24 | 2 | 22 |

The September 8 final scan fetched 93 fresh pages: 45 across the regional/broad dealer scopes and 48 further national ClassicCars pages. The national checkpoint retains 51 observed pages including the earlier three-page check. All discovered accessible catalog tasks were exhausted; this is not proof of all US inventory or independent acceptance of every remote filter. No detail request was made during this catalog-only pass. The [scan report](docs/validation/inventory-full-scan.json) and [scope report](docs/CONFIGURED_SCOPE_VALIDATION.md) retain original timestamps and remaining queues.

Detailed request dates, access-policy links and source counts are in [SOURCE_COVERAGE.md](SOURCE_COVERAGE.md), [dealer research](docs/DEALER_RESEARCH.md) and [marketplace research](docs/MARKETPLACE_RESEARCH.md). Those research reports are historical evidence; the latest run drives current application health. No blocked source is a verified zero-inventory source.

## Remaining engineering and operational work

The 50,000-ad [benchmark](docs/validation/scale-50000.json) passed 16 full/compact/decoded/API-core search and alert-membership parity scenarios. Packed JSON was 61.23% smaller than full synthetic JSON. Indexed matching compared 22,500 candidate pairs rather than the 1,249,975,000 all-pairs upper bound. The harness retained multiple representations and sampled about 2 GB resident memory; it did not measure SQLite disk, HTTP throughput or a browser rendering 50,000 records.

API database reads use 500-row batches and source/favorite indexes, but sorting/grouping still retains all matches and rescans on subsequent page requests. Dense identity/stock/title candidate buckets can still become quadratic. Further optimization should use a tested group-aware top-K/result cache keyed by data revision, filters, workspace and evaluation clock; preserve representative selection, exact counts and shared alert semantics. These bounds remain explicit rather than hidden behind pagination.

The public GitHub native matrix now passes Node 24 on Linux, Windows and macOS and Node 22.18.0 on Linux; the container build/release job passes too. Live Pages and the executed platform evidence are linked in [delivery status](docs/DELIVERY.md). Windows double-click launcher/autostart and Docker Compose deployment remain separate manual/environment checks; the executed matrix does not prove every architecture. The Docker static UI contains build-time JSON and needs an explicit refresh/rebuild or connected mode. OS autostart remains optional and was not installed.

Routing, live feed import and external delivery readiness tools report missing inputs without making calls or sending messages. Store credentials only in the private `.env`. Use a permitted export/API agreement for restricted sources; an operational review cannot grant collection rights. No source block was bypassed and no external message was sent. The user approved delivery after local review; actual publication is tracked in [delivery status](docs/DELIVERY.md).

See [HANDOFF.md](HANDOFF.md), [VALIDATION.md](VALIDATION.md), [Operations](docs/OPERATIONS.md) and [SBOM.md](SBOM.md) for exact commands, evidence and restart instructions.
