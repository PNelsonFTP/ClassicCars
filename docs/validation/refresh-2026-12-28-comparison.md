# December 28, 2026 inventory refresh

The 12:01 p.m. Central public export has **6,837 ads in 6,706 groups**, up from 6,785 ads in 6,661 groups on December 23. The private inventory retained 6,856 ads in 6,719 groups, including 19 excluded from the public export. No previous ad IDs were removed. First observation dates and the private workspace were preserved.

Collectors observed **3,349 distinct ads** during the refresh and added **52 new ad IDs**. All 38 new numeric asking prices matched saved source evidence for the same ad. There were 34 decreases and four increases. Four other existing ads gained a price and seven lost one. American Dream Machines reported two additional sales. No conflicting identifiers were found in the 133 private groups with multiple ads. Relistings and unrecognized cross-listings remain possible.

## Coverage

| Source | New IDs | Observed | Successful detail checks | Price changes | Catalog pages |
|---|---:|---:|---:|---:|---:|
| ClassicCars | 48 | 3,039 | 174 | 37 | 76 |
| GR Auto Gallery | 2 | 120 | 120 | 1 | 5 |
| Volo | 1 | 88 | 88 | 0 | 2 |
| American Dream Machines | 0 | 54 | 54 | 0 | 4 |
| J & S Motors | 0 | 21 | 21 | 0 | 2 |
| North Shore Classics | 0 | 19 | 19 | 0 | 5 |
| Midwest Muscle Cars | 0 | 4 | 4 | 0 | 1 |
| NextGen | 1 | 4 | 0 | 0 | 1 |
| **Total** | **52** | **3,349** | **480** | **38** | **96** |

Eight sources supplied fresh inventory. All 96 successful catalog pages passed evidence hash checks. The paired ClassicCars scan reached the final page of each model query. All 1,416 regional ads across 25 pages matched the nationwide results of 2,987 ads across 51 pages. The observed count also includes older ads checked individually.

The collectors completed 480 detail checks in 481 attempts. A 1967 Corvette detail initially timed out. After cooldown, the collector resumed the regular ClassicCars queue, then retried the Corvette and checked 23 remaining nearby ads with older observations. All 24 checks succeeded. ClassicCars retained 6,336 tasks including future rechecks, older ads and one blocked task. NextGen supplies catalog evidence only.

JWS Classics was unreachable on three catalog attempts. The initial ENETUNREACH error triggered a layout review. Following review, two bounded retries recorded network failures and respected source cooldowns. Its eight retained ads keep their December 23 dates. The classifier now recognizes network and host unreachable errors while retaining priority for explicit access or policy restrictions. The existing 500 Classic HTTP 403 and Autotrader layout pauses remain in place. An unreachable page does not establish a sale or zero stock.

## Search results

| Starting city | Approximate four-hour ads | Groups | Central estimate ≤4h | Reported vehicle location ≤4h |
|---|---:|---:|---:|---:|
| Wheaton | 520 | 478 | 342 | 264 |
| Chicago | 543 | 501 | 513 | 416 |
| Naperville | 520 | 478 | 358 | 280 |
| Milwaukee | 342 | 330 | 319 | 241 |

All 520 default Wheaton results were observed December 28. Eight were new. Of these 520 ads, 423 report a vehicle city and 456 have affirmative seller status. The local router reused 648 routes with their original timestamps. Latrobe, Pennsylvania had no usable route in the October 20 Midwest graph. All 26 archived routing files passed hash checks and six sample drives passed.

Nationwide results fell from 3,845 ads to 3,223 in 3,141 groups under the default availability filters. Comparing the two dated exports by ID, 58 ads entered the results and 680 left. Of those that left, 678 were last seen December 11 and crossed the 14-day freshness limit. Two were reported sold. Older observations remain available through the availability filter.

[Aggregate evidence](refresh-2026-12-28.json) · [Public export review](public-export-review-2026-12-28.json) · [Collection runbook](../COLLECTION.md) · [Delivery record](../DELIVERY.md)

## Local verification

All 372 unit and integration tests and 26 desktop and mobile tests passed. Both static builds passed search, storage, routing and image checks. The export matched the redacted database and all 69 detail chunks. The privacy check covered 320 static files. Type checking, isolated backup and restore, backend startup, SBOM validation and release configuration checks passed. No dependencies changed.

## Publication

[GitHub Pages](https://github.com/PNelsonFTP/ClassicCars/actions/runs/52353913429) published [4781a2d](https://github.com/PNelsonFTP/ClassicCars/commit/4781a2dccae6294df3a8dfb3038152050eb57a72). [Live checks](github-pages-2026-12-28.json) matched all 129 data files and confirmed the first result's December 28 observation date at three viewport widths. The closing documentation commit leaves the deployed application and data unchanged.
