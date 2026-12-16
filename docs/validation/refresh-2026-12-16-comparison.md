# December 16, 2026 inventory refresh

Collection ran from 7:48 to 8:28 a.m. Central. The public export at 8:28 a.m. contains **6,616 ads in 6,504 groups**. The December 12 export contained 5,933 ads in 5,898 groups. No previous ad IDs were removed. The private inventory retains 6,635 ads in 6,517 groups, including 19 excluded from the public site.

The collector observed **3,277 distinct ads**, added **683 ad IDs** and recorded **78 changes between known asking prices** (73 decreases and five increases). Seven existing ads gained an ask and three lost one. Volo reported two newly sold cars. A missing ad or page does not establish a sale.

Of the 683 additions, 601 use a Cadillac, Michigan seller address. They may include relistings. The seller address is outside the four-hour planning range from Wheaton. The automatic grouping check found no conflicting identifiers among 114 groups containing multiple ads in the private inventory. Undetected duplicates remain possible.

## Coverage

All 97 fetched catalog responses passed stored hash checks. Nine sources returned fresh data. The paired ClassicCars scan covered 51 nationwide pages with 2,934 ads and 25 regional pages with 1,425 ads. Both scopes reached the final page for all three models. All regional IDs and compared catalog fields agreed with nationwide results.

| Source | Retained | New | Observed | Fresh details | Price changes | Pages |
|---|---:|---:|---:|---:|---:|---:|
| ClassicCars | 6,300 | 681 | 2,969 | 150 | 76 | 76 |
| GR Auto Gallery | 117 | 1 | 116 | 116 | 2 | 5 |
| Volo | 85 | 0 | 84 | 84 | 0 | 2 |
| American Dream Machines | 52 | 0 | 52 | 52 | 0 | 4 |
| J & S Motors | 25 | 0 | 22 | 22 | 0 | 2 |
| North Shore Classics | 19 | 1 | 19 | 19 | 0 | 5 |
| JWS Classics | 8 | 0 | 8 | 0 | 0 | 1 |
| Midwest Muscle Cars | 4 | 0 | 4 | 4 | 0 | 1 |
| NextGen | 3 | 0 | 3 | 0 | 0 | 1 |
| 500 Classic | 3 | 0 | 0 | 0 | 0 | 0 |
| Autotrader | 19 | 0 | 0 | 0 | 0 | 0 |

There were 447 successful detail checks in 449 attempts. An initial ClassicCars timeout cleared after cooldown and a targeted retry. Another older Mustang detail returned HTTP 410 Gone. Its previous observation remains stale and outside default search. The collector checked up to 150 ads per source and retained 6,150 ClassicCars detail tasks including rechecks, older listings and one blocked task. Historical blocked detail tasks also remain for GR Auto (one), J & S (three) and Volo (one).

JWS and NextGen publish catalog evidence only. The existing 500 Classic access pause and Autotrader layout pause remained in effect. The collector did not query those sources or infer availability from past stock. Other disabled sources stayed disabled.

## Road estimates and search at export

| Starting city | Approximate four-hour ads | Groups | Central estimate ≤4h | Reported vehicle location ≤4h |
|---|---:|---:|---:|---:|
| Wheaton | 502 | 471 | 331 | 227 |
| Chicago | 524 | 493 | 495 | 354 |
| Naperville | 502 | 471 | 347 | 240 |
| Milwaukee | 331 | 323 | 308 | 208 |

The collector refreshed 495 of Wheaton’s 502 nearby ads, including ten new IDs. Of those 502 ads, 361 report a vehicle city and 236 have current affirmative seller status. Nationwide default criteria return 3,770 ads in 3,705 groups. Search results can change as evidence ages.

The four tables retain 640 matching road estimates with their original timestamps. The Midwest graph provided no additional routes for the two new destinations. Wheaton’s unresolved travel review contains 1,530 ads without a usable route, 489 off-site vehicles and 86 ads needing city resolution. No drive time is assigned from an explicitly off-site seller address.

[Aggregate refresh evidence](refresh-2026-12-16.json) · [Collection runbook](../COLLECTION.md) · [Delivery record](../DELIVERY.md)

## Local verification

All 367 unit and integration tests and 26 desktop and mobile browser tests passed. The release smoke test covered setup, backup and restore, migrations, SQLite and API startup and shutdown. The root and project-path static builds passed route, asset, image, search and storage checks. The [public export review](public-export-review-2026-12-16.json) matched the redacted database projection and 67 detail chunks. The existing SBOM passed validation. No application code, dependency or collector settings changed in this refresh.

## Publication

The [Pages deployment](https://github.com/PNelsonFTP/ClassicCars/actions/runs/49820543809) published [02d6601](https://github.com/PNelsonFTP/ClassicCars/commit/02d6601f824bb31e9f3daea76cf59b001bf018b6). [Live verification](github-pages-2026-12-16.json) matched all 127 data files against the commit. The compressed catalog and both compatibility formats returned the same nearby counts. Desktop and mobile checks passed with no missing site assets or browser errors.

Five [GitHub checks](github-ci-2026-12-16.json) passed while macOS 15 remained queued. An independent macOS 27 arm64 run from the same commit passed the Node 24 checks. The documentation commit records these results and leaves the deployment unchanged.
