# December 23, 2026 inventory refresh

The public export at 3:40 p.m. Central contains **6,785 ads in 6,661 groups**, up from 6,616 ads in 6,504 groups on December 16. The private inventory retains 6,804 ads in 6,674 groups. Export settings exclude 19 ads. No prior ad IDs disappeared or changed their first observation dates.

Collectors observed **3,352 distinct ads** during this refresh. They added 169 ad IDs and found 121 changes between known asking prices, including 112 decreases and nine increases. Eight existing ads gained an ask and eight lost one. American Dream Machines reported one additional sale. All 121 new numeric prices matched the corresponding listing in saved source evidence. No conflicting identifiers were found in the 126 private groups with multiple ads. Relistings and unidentified cross-listings remain possible.

## Coverage

| Source | New IDs | Observed | Successful detail checks | Price changes | Catalog pages in final scan |
|---|---:|---:|---:|---:|---:|
| ClassicCars | 162 | 3,038 | 161 | 111 | 77 |
| GR Auto Gallery | 2 | 118 | 118 | 10 | 5 |
| Volo | 3 | 87 | 87 | 0 | 2 |
| American Dream Machines | 2 | 54 | 54 | 0 | 4 |
| J & S Motors | 0 | 21 | 21 | 0 | 2 |
| North Shore Classics | 0 | 19 | 19 | 0 | 5 |
| JWS Classics | 0 | 8 | 0 | 0 | 1 |
| Midwest Muscle Cars | 0 | 4 | 4 | 0 | 1 |
| NextGen | 0 | 3 | 0 | 0 | 1 |
| **Total** | **169** | **3,352** | **464** | **121** | **98** |

Nine sources supplied fresh catalogs. All 98 final catalog pages passed evidence hash checks. Counting the initial ClassicCars pass, the collector fetched 175 catalog pages with zero failed pages. Observations include both passes and older ads checked individually. Ads without a new observation retain their original dates.

The first nationwide scan found 2,988 cards but skipped one titled “1969 Ford Mach 1 SCJ.” The same card's description explicitly identified it as a Mustang tribute. A targeted parser correction requires a matching SKU and explicit model prefix. It keeps the title and tribute designation. Replaying the original pages recovered the ad. A fresh paired run confirmed all 2,988 nationwide ads across 51 pages and all 1,420 regional ads across 26 pages. Every regional ID and compared catalog field matched.

There were 464 successful detail checks in 466 attempts. GR Auto Gallery timed out once and completed its remaining 11 eligible checks after cooldown. The J & S Motors 1979 Corvette Coupe L82 4 speed returned HTTP 404 and disappeared from the catalog. A similarly priced ad had different photos, transmission and mileage. The original record remains searchable as stale. No sale was inferred.

The initial ClassicCars run checked 150 details. A follow-up pass targeted the 11 remaining default Wheaton results with older observations. All 11 seller pages reported active listings. ClassicCars retained 6,308 tasks including future rechecks, older ads and one blocked task. JWS Classics and NextGen have catalog-only coverage. The existing pauses for 500 Classic (HTTP 403) and Autotrader (unsupported layout) remain in force. Other disabled sources remained disabled.

## Four-hour results at export

| Starting city | Approximate ads | Groups | Central estimate ≤4h | Reported vehicle location ≤4h |
|---|---:|---:|---:|---:|
| Wheaton | 512 | 473 | 337 | 261 |
| Chicago | 534 | 495 | 505 | 406 |
| Naperville | 512 | 473 | 353 | 277 |
| Milwaukee | 337 | 325 | 314 | 238 |

All 512 default Wheaton ads were observed on December 23, including 11 new IDs. Of these ads, 413 report a vehicle city and 348 have current affirmative seller status. Nationwide search with the usual filters returns 3,845 ads in 3,770 groups. Results change as evidence ages.

The temporary local router used the October 20 Midwest road graph after archive verification and checks of all 26 extracted files. Six sample drives passed. Each origin reused 160 routes and gained two destinations, Johnstown, Ohio and Bonner Springs, Kansas. The dataset now has 648 origin–destination estimates across four origins. Unresolved travel cases remain available for review.

[Aggregate evidence](refresh-2026-12-23.json) · [Public export review](public-export-review-2026-12-23.json) · [Collection runbook](../COLLECTION.md) · [Delivery status](../DELIVERY.md)

## Release checks

All 370 unit and integration tests and 26 desktop and mobile tests passed. Both production builds passed route, image, search and storage checks. The isolated release smoke test covered database setup, migrations, backup and restore, and backend startup and shutdown. The published projection matched the redacted database and 68 detail chunks. The privacy check inspected 318 static files. Type checks, travel validation, release configuration and the existing SBOM passed. No dependencies changed.

## Publication

[GitHub Pages](https://github.com/PNelsonFTP/ClassicCars/actions/runs/51444899734) published [7409622](https://github.com/PNelsonFTP/ClassicCars/commit/7409622e01fc32787513f3aa324b5b997dacce1d). [Live checks](github-pages-2026-12-23.json) matched all 128 data files and verified the first result's December 23 observation date at three viewport widths. The closing documentation commit leaves the application and data unchanged.
