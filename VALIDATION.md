# Validation — 1.1.0

## December 31 inventory refresh

[Local verification](docs/validation/refresh-2026-12-31-comparison.md#local-verification) passed on the final export. [Live checks](docs/validation/github-pages-2026-12-31.json) verified 130 file hashes, the December 31 observation date and the four-hour search at widths of 1440, 390 and 375 pixels. No missing site assets, runtime errors or horizontal overflow were observed.

A normal browser, a browser without built-in decompression and two simulated missing-file cases passed. The compatibility test initially expected the default of 502 ads after reloading. The site retained the selected estimated drive filter correctly. The revised check confirmed 333 ads after reload in all four cases. The live UI also showed the JWS failure, the archived 404 warning, the Mach 1 tribute label and the corrected sold Mustang.

All six [GitHub jobs](docs/validation/github-ci-2026-12-31.json) passed on the release commit, covering Linux, Windows, macOS, the container and browser tests.

## December 28 inventory refresh

[Local checks](docs/validation/refresh-2026-12-28-comparison.md#local-verification) passed on the December 28 export. [Live verification](docs/validation/github-pages-2026-12-28.json) covered 129 file hashes, 1440, 390 and 375 pixel widths, travel preferences, four starting cities, ZIP lookup, listing details, source coverage and shortlist persistence.

A normal browser, a client without built-in decompression and two simulated missing-file scenarios all returned 520 nearby ads and 342 ads using the four-hour central estimate. The Mach 1 tribute and the archived Corvette warning appeared correctly across all four tests. The simulated errors were confined to test browser sessions.

See the [CI record](docs/validation/github-ci-2026-12-28.json) for GitHub job results and the independent Node 24 run on macOS. All three SBOM documents passed schema validation and the lockfile comparison found no differences.

## December 23 inventory refresh

The [release checks](docs/validation/refresh-2026-12-23-comparison.md#release-checks) passed on the final export. The [live verification record](docs/validation/github-pages-2026-12-23.json) covers all 128 file hashes, desktop and mobile screens at 1440, 390 and 375 pixels, travel preferences, four supported origins, ZIP lookup, detail pages, source coverage and shortlist persistence.

The standard catalog, a browser without built-in decompression, a simulated missing version manifest and a simulated missing manifest plus compatibility catalog all returned 512 nearby ads and 337 ads within the central four-hour estimate from Wheaton. The Mustang tribute and the missing-page warning appeared correctly across all four tests. The simulated errors were confined to test browser sessions.

See the [CI record](docs/validation/github-ci-2026-12-23.json) for GitHub job results and the independent Node 24 run on macOS. All three SBOM documents passed schema validation and the lockfile comparison found no differences.

## December 16 inventory refresh — verified live

The [release report](docs/validation/refresh-2026-12-16-comparison.md) covers all 97 catalog pages, the detail queue, the public data review, 367 unit and integration tests, 26 browser tests and both static builds. [Live verification](docs/validation/github-pages-2026-12-16.json) matched all 127 data files with the published commit and checked search, routes, details and local preferences.

Browser tests also simulated missing decompression support, a missing version manifest and a missing manifest plus missing compatibility catalog. Both fallback files matched their published hashes. Each simulation returned 502 nearby ads in 471 groups and 331 ads using the four-hour central estimate. Listing details opened in each case.

The [CI record](docs/validation/github-ci-2026-12-16.json) separates the five completed GitHub jobs from the independent macOS 27 arm64 check. GitHub's macOS 15 job was queued at the time of recording. The local run used a clean Git archive and the [checksum-verified standalone Node 24.20.0 runtime](docs/NODE24_VALIDATION.md). Type checking, 367 tests, travel verification, release smoke and SBOM validation passed. Dependency comparison found no additions, removals or changes.

## December 12 search revision

See the [search validation notes](docs/SEARCH_AND_INVENTORY_2026-12-12.md), [collection runbook](docs/COLLECTION.md) and [SBOM](SBOM.md). Verification covers the repository export, local connected backend, static root and project-path builds, synthetic 50,000-ad parity and both replay scopes. The only new live dealer source checked was NextGen.

## December 11 inventory refresh — verified live

The December 11 refresh retains **5,949 ads / 5,908 groups**, including **5,930 public ads / 5,895 public groups**. It added **83 ads**, recorded **90 numeric asking-price changes** (72 decreases, 18 increases), and refreshed details for **322 distinct ads**. No previously tracked ads changed to seller-reported sold.

Strict TypeScript, 305 unit tests / 29 files, 20 desktop/mobile browser tests, isolated release smoke, both static exports, browser export checks, SQLite integrity and the seven-report SBOM chain pass. [Public export verification](docs/validation/public-export-review-2026-12-11.json) confirms canonical redaction, dates, content-addressed detail chunks, matching built data and configured credential exclusion. [Travel verification](docs/validation/travel-refresh-2026-12-11.json) confirms 159 city routes and 1,664 estimated ads. Default approximate four-hour results contain 505 ads / 500 groups; excluding near-limit results gives 331 ads / 330 groups; strict reported-vehicle routes return 173 ads.

See the [refresh report](docs/validation/refresh-2026-12-11-comparison.md) and [static browser receipt](docs/validation/static-review-2026-12-11.json). Required backups and original evidence are retained. No ingest runs, collection leases or task-owned test/router listeners remain active at wind down. Published data commit [`e52b2d3`](https://github.com/PNelsonFTP/ClassicCars/commit/e52b2d3f10bdb8228fdfe0b68738c119efc18984) passed the [Pages deployment](https://github.com/PNelsonFTP/ClassicCars/actions/runs/48923357008) and [all six CI jobs](docs/validation/github-ci-2026-12-11.json). [Live verification](docs/validation/github-pages-2026-12-11.json) matched all 118 public JSON files and the catalog consumed by the browser. Search, listing details, real images, city/ZIP lookup, travel filters and 1440/390/375px layouts passed without runtime errors, missing site assets or horizontal overflow. The closing documentation commit does not change deployed application/data bytes.

## December 8 inventory refresh — verified live

The initial macOS CI attempt executed no steps because GitHub could not allocate a hosted runner; its annotations cite macOS runner capacity constraints. A targeted retry remains queued as of the linked CI receipt. All local macOS checks passed; the five completed remote jobs and the live site passed. This is a hosted-runner availability limitation, not a reported project test failure.

The December 8 refresh retains **5,866 ads / 5,829 groups**, including **5,847 public ads / 5,816 public groups**. It added **347 ads**, recorded **257 numeric asking-price changes** (248 decreases, 9 increases), and refreshed details for **339 distinct ads**. **2 previously tracked ads** are newly seller-reported sold.

Strict TypeScript, 305 unit tests / 29 files, 20 desktop/mobile browser tests, isolated release smoke, both static exports, browser export checks, SQLite integrity and the seven-report SBOM chain pass. [Public export verification](docs/validation/public-export-review-2026-12-08.json) confirms canonical redaction, dates, content-addressed detail chunks, matching built data and configured credential exclusion. [Travel verification](docs/validation/travel-refresh-2026-12-08.json) confirms 159 city routes and 1,665 estimated ads. Default approximate four-hour results contain 493 ads / 488 groups; excluding near-limit results gives 324 ads / 323 groups; strict reported-vehicle routes return 176 ads.

See the [refresh report](docs/validation/refresh-2026-12-08-comparison.md) and [static browser receipt](docs/validation/static-review-2026-12-08.json). Required backups and original evidence are retained. No ingest runs, collection leases or task-owned test/router listeners remain active at wind down. Published data commit [`20b6f08`](https://github.com/PNelsonFTP/ClassicCars/commit/20b6f08ac831278e282361ecd897d02dd4becc95) passed the [Pages deployment](https://github.com/PNelsonFTP/ClassicCars/actions/runs/48141993685) and [five completed CI jobs](docs/validation/github-ci-2026-12-08.json). The macOS 15 job remains queued as of 2026-12-08T21:15:50.907Z. [Live verification](docs/validation/github-pages-2026-12-08.json) matched all 117 public JSON files and the catalog consumed by the browser. Search, listing details, real images, city/ZIP lookup, travel filters and 1440/390/375px layouts passed without runtime errors, missing site assets or horizontal overflow. The closing documentation commit does not change deployed application/data bytes.

## November 30 inventory refresh — verified live

The Pages workflow received an artifact-readiness/retry repair after two clean runs failed to find successfully uploaded packages. The [incident receipt](docs/validation/pages-artifact-2026-11-30.json) records the failures, the duplicate-package retry and the targeted workflow checks. Application/data bytes are unchanged by this repair.

The November 30 refresh retains **5,519 ads / 5,482 groups**, including **5,500 public ads / 5,469 public groups**. It added **50 ads**, recorded **555 numeric asking-price changes** (244 decreases, 311 increases), and refreshed details for **329 distinct ads**. **1 previously tracked ad** is newly seller-reported sold.

Strict TypeScript, 305 unit tests / 29 files, 20 desktop/mobile browser tests, isolated release smoke, both static exports, browser export checks, SQLite integrity and the seven-report SBOM chain pass. [Public export verification](docs/validation/public-export-review-2026-11-30.json) confirms canonical redaction, dates, content-addressed detail chunks, matching built data and configured credential exclusion. [Travel verification](docs/validation/travel-refresh-2026-11-30.json) confirms 157 city routes and 1,645 estimated ads. Default approximate four-hour results contain 481 ads / 475 groups; excluding near-limit results gives 314 ads / 313 groups; strict reported-vehicle routes return 177 ads.

See the [refresh report](docs/validation/refresh-2026-11-30-comparison.md) and [static browser receipt](docs/validation/static-review-2026-11-30.json). Required backups and original evidence are retained. No ingest runs, collection leases or task-owned test/router listeners remain active at wind down. Published data commit [`5729707`](https://github.com/PNelsonFTP/ClassicCars/commit/5729707d348541d5fc4a032d25b8f47289c8ae85) passed the [Pages deployment](https://github.com/PNelsonFTP/ClassicCars/actions/runs/46514648384) and [all six CI jobs](docs/validation/github-ci-2026-11-30.json). [Live verification](docs/validation/github-pages-2026-11-30.json) matched all 113 public JSON files and the catalog consumed by the browser. Search, listing details, real images, city/ZIP lookup, travel filters and 1440/390/375px layouts passed without runtime errors, missing site assets or horizontal overflow. The closing documentation commit does not change deployed application/data bytes.

## November 26 inventory refresh — verified live

The November 26 refresh retains **5,469 ads / 5,432 groups**, including **5,450 public ads / 5,419 public groups**. It added **87 ads**, recorded **70 numeric asking-price changes** (67 decreases, 3 increases), and refreshed details for **329 distinct ads**. **4 previously tracked ads** are newly seller-reported sold.

Strict TypeScript, 305 unit tests / 29 files, 20 desktop/mobile browser tests, isolated release smoke, both static exports, browser export checks, SQLite integrity and the seven-report SBOM chain pass. [Public export verification](docs/validation/public-export-review-2026-11-26.json) confirms canonical redaction, dates, content-addressed detail chunks, matching built data and configured credential exclusion. [Travel verification](docs/validation/travel-refresh-2026-11-26.json) confirms 156 city routes and 1,671 estimated ads. Default approximate four-hour results contain 497 ads / 491 groups; excluding near-limit results gives 325 ads / 324 groups; strict reported-vehicle routes return 187 ads.

See the [refresh report](docs/validation/refresh-2026-11-26-comparison.md) and [static browser receipt](docs/validation/static-review-2026-11-26.json). Required backups and original evidence are retained. No ingest runs, collection leases or task-owned test/router listeners remain active at wind down. Published data commit [`a399208`](https://github.com/PNelsonFTP/ClassicCars/commit/a399208bbac7ca32a11ec95112b96fc1fd76ba43) passed the [Pages deployment](https://github.com/PNelsonFTP/ClassicCars/actions/runs/45843066732) and [all six CI jobs](docs/validation/github-ci-2026-11-26.json). [Live verification](docs/validation/github-pages-2026-11-26.json) matched all 113 public JSON files and the catalog consumed by the browser. Search, listing details, real images, city/ZIP lookup, travel filters and 1440/390/375px layouts passed without runtime errors, missing site assets or horizontal overflow. The closing documentation commit does not change deployed application/data bytes.

## November 23 inventory refresh — verified live

[Browser verification follow-up](docs/validation/browser-readiness-2026-11-23.md): corrected a transient-state assertion in the existing mobile smoke test; all 20 desktop/mobile checks pass locally.

The November 23 refresh retains **5,382 ads / 5,346 groups**, including **5,363 public ads / 5,333 public groups**. It added **171 ads**, recorded **161 numeric asking-price changes** (141 decreases, 20 increases), and refreshed details for **323 distinct ads**. **4 previously tracked ads** are newly seller-reported sold.

Strict TypeScript, 305 unit tests / 29 files, 20 desktop/mobile browser tests, isolated release smoke, both static exports, browser export checks, SQLite integrity and the seven-report SBOM chain pass. [Public export verification](docs/validation/public-export-review-2026-11-23.json) confirms canonical redaction, dates, content-addressed detail chunks, matching built data and configured credential exclusion. [Travel verification](docs/validation/travel-refresh-2026-11-23.json) confirms 155 city routes and 1,649 estimated ads. Default approximate four-hour results contain 487 ads / 481 groups; excluding near-limit results gives 320 ads / 319 groups; strict reported-vehicle routes return 180 ads.

See the [refresh report](docs/validation/refresh-2026-11-23-comparison.md) and [static browser receipt](docs/validation/static-review-2026-11-23.json). Required backups and original evidence are retained. No ingest runs, collection leases or task-owned test/router listeners remain active at wind down. Published data commit [`f99c923`](https://github.com/PNelsonFTP/ClassicCars/commit/f99c92361f553d7c87b6d4831596163a8c308265) passed the [Pages deployment](https://github.com/PNelsonFTP/ClassicCars/actions/runs/45189379325) and [five completed CI jobs](docs/validation/github-ci-2026-11-23.json). The macOS 15 job remains queued as of 2026-11-23T14:03:34.425609+00:00. [Live verification](docs/validation/github-pages-2026-11-23.json) matched all 112 public JSON files and the catalog consumed by the browser. Search, listing details, real images, city/ZIP lookup, travel filters and 1440/390/375px layouts passed without runtime errors, missing site assets or horizontal overflow. The closing documentation commit does not change deployed application/data bytes.

## November 14 inventory refresh — verified live

The November 14 refresh retains **5,211 ads / 5,175 groups**, including **5,192 public ads / 5,162 public groups**. It added **192 ads**, recorded **275 numeric asking-price changes** (139 decreases, 136 increases), and refreshed details for **313 distinct ads**. **2 previously tracked ads** are newly seller-reported sold.

Strict TypeScript, 305 unit tests / 29 files, 20 desktop/mobile browser tests, isolated release smoke, both static exports, browser export checks, SQLite integrity and the seven-report SBOM chain pass. [Public export verification](docs/validation/public-export-review-2026-11-14.json) confirms canonical redaction, dates, content-addressed detail chunks, matching built data and configured credential exclusion. [Travel verification](docs/validation/travel-refresh-2026-11-14.json) confirms 150 city routes and 1,602 estimated ads. Default approximate four-hour results contain 486 ads / 476 groups; excluding near-limit results gives 317 ads / 316 groups; strict reported-vehicle routes return 187 ads.

See the [refresh report](docs/validation/refresh-2026-11-14-comparison.md) and [static browser receipt](docs/validation/static-review-2026-11-14.json). Required backups and original evidence are retained. No ingest runs, collection leases or task-owned test/router listeners remain active at wind down. Published data commit [`963ffe8`](https://github.com/PNelsonFTP/ClassicCars/commit/963ffe89d0a7a528e88e02b1c40d56f5e1a25586) passed the [Pages deployment](https://github.com/PNelsonFTP/ClassicCars/actions/runs/43606208717) and [all six CI jobs](docs/validation/github-ci-2026-11-14.json). [Live verification](docs/validation/github-pages-2026-11-14.json) matched all 110 public JSON files and the catalog consumed by the browser. Search, listing details, real images, city/ZIP lookup, travel filters and 1440/390/375px layouts passed without runtime errors, missing site assets or horizontal overflow. The closing documentation commit does not change deployed application/data bytes.

## November 6 inventory refresh — verified live

The November 6 refresh retains **5,019 ads / 4,985 groups**, including **5,000 public ads / 4,972 public groups**. It added **58 ads**, recorded **50 numeric asking-price changes** (46 decreases, 4 increases), and refreshed details for **306 distinct ads**. **1 previously tracked ad** is newly seller-reported sold.

Strict TypeScript, 305 unit tests / 29 files, 20 desktop/mobile browser tests, isolated release smoke, both static exports, browser export checks, SQLite integrity and the seven-report SBOM chain pass. [Public export verification](docs/validation/public-export-review-2026-11-06.json) confirms canonical redaction, dates, content-addressed detail chunks, matching built data and configured credential exclusion. [Travel verification](docs/validation/travel-refresh-2026-11-06.json) confirms 149 city routes and 1,555 estimated ads. Default approximate four-hour results contain 496 ads / 486 groups; excluding near-limit results gives 328 ads / 326 groups; strict reported-vehicle routes return 194 ads.

See the [refresh report](docs/validation/refresh-2026-11-06-comparison.md) and [static browser receipt](docs/validation/static-review-2026-11-06.json). Required backups and original evidence are retained. No ingest runs, collection leases or task-owned test/router listeners remain active at wind down. Published data commit [`afc5944`](https://github.com/PNelsonFTP/ClassicCars/commit/afc594426cf9aa583b541e94a217f2e3448187e8) passed the [Pages deployment](https://github.com/PNelsonFTP/ClassicCars/actions/runs/42225606472) and [all six CI jobs](docs/validation/github-ci-2026-11-06.json). [Live verification](docs/validation/github-pages-2026-11-06.json) matched all 108 public JSON files and the catalog consumed by the browser. Search, listing details, real images, city/ZIP lookup, travel filters and 1440/390/375px layouts passed without runtime errors, missing site assets or horizontal overflow. The closing documentation commit does not change deployed application/data bytes.

## November 4 Volo link repair — verified live

The [repair receipt](docs/validation/volo-link-repair-2026-11-04.json) confirms HTTP 404 → HTTP 200 replacement matching stock/year/model and six identical source photographs. Exactly one canonical payload changed; all other listing payloads, historical observations, prices, source dates, groups, settings and private workspace were preserved. No inventory was added or removed. SQLite integrity passes.

Both hosting paths build and pass browser export checks; public snapshot/catalog/detail hashes and canonical redaction match. No obsolete chunks or configured credentials are present in either output. Road evidence and the 489-ad approximate four-hour result are unchanged. See [public export checks](docs/validation/public-export-review-volo-link-2026-11-04.json) and [static browser checks](docs/validation/static-review-volo-link-2026-11-04.json). Application code, dependencies and collection permissions are unchanged. Published correction commit [`bc72070`](https://github.com/PNelsonFTP/ClassicCars/commit/bc7207026008b008b7b3b2a7846600f4456a7eae) passed the [Pages deployment](https://github.com/PNelsonFTP/ClassicCars/actions/runs/41886531152) and the [five completed CI jobs](docs/validation/github-ci-volo-link-2026-11-04.json). The macOS 15 job has not completed and remains queued as of 2026-11-04T18:29:29.107052+00:00. [Live verification](docs/validation/github-pages-volo-link-2026-11-04.json) matched all 108 public JSON files, checked the repaired listing dialog and both Volo group links, and passed search, images, city/ZIP lookup, driving controls and desktop/mobile layouts. No runtime errors, missing site assets or horizontal overflow were found. The closing documentation commit does not change deployed application/data bytes.

## November 4 inventory refresh — verified live

The November 4 refresh retains **4,961 ads / 4,927 groups**, including **4,942 public ads / 4,914 public groups**. It added **100 ads**, recorded **60 numeric asking-price changes** (42 decreases, 18 increases), and refreshed details for **302 distinct ads**. No previously tracked ads changed to seller-reported sold.

Strict TypeScript, 305 unit tests / 29 files, 20 desktop/mobile browser tests, isolated release smoke, both static exports, browser export checks, SQLite integrity and the seven-report SBOM chain pass. [Public export verification](docs/validation/public-export-review-2026-11-04.json) confirms canonical redaction, dates, content-addressed detail chunks, matching built data and configured credential exclusion. [Travel verification](docs/validation/travel-refresh-2026-11-04.json) confirms 149 city routes and 1,548 estimated ads. Default approximate four-hour results contain 489 ads / 479 groups; excluding near-limit results gives 324 ads / 322 groups; strict reported-vehicle routes return 194 ads.

See the [refresh report](docs/validation/refresh-2026-11-04-comparison.md) and [static browser receipt](docs/validation/static-review-2026-11-04.json). Required backups and original evidence are retained. No ingest runs, collection leases or task-owned test/router listeners remain active at wind down. Published data commit [`7a1754f`](https://github.com/PNelsonFTP/ClassicCars/commit/7a1754fdf6dacae419c950d49520b5912bdd9103) passed the [Pages deployment](https://github.com/PNelsonFTP/ClassicCars/actions/runs/41839112539) and [all six CI jobs](docs/validation/github-ci-2026-11-04.json). [Live verification](docs/validation/github-pages-2026-11-04.json) matched all 108 public JSON files and the catalog consumed by the browser. Search, listing details, real images, city/ZIP lookup, travel filters and 1440/390/375px layouts passed without runtime errors, missing site assets or horizontal overflow. The closing documentation commit does not change deployed application/data bytes.

## October 30 inventory refresh — verified live

The October 30 refresh retains **4,861 ads / 4,831 groups**, including **4,842 public ads / 4,818 public groups**. It added **124 ads**, recorded **125 numeric asking-price changes** (91 decreases, 34 increases), and refreshed details for **301 distinct ads**. **2 previously tracked ads** are newly seller-reported sold.

Strict TypeScript, 305 unit tests / 29 files, 20 desktop/mobile browser tests, isolated release smoke, both static exports, browser export checks, SQLite integrity and the seven-report SBOM chain pass. [Public export verification](docs/validation/public-export-review-2026-10-30.json) confirms canonical redaction, dates, content-addressed detail chunks, matching built data and configured credential exclusion. [Travel verification](docs/validation/travel-refresh-2026-10-30.json) confirms 149 city routes and 1,527 estimated ads. Default approximate four-hour results contain 498 ads / 490 groups; excluding near-limit results gives 328 ads / 327 groups; strict reported-vehicle routes return 200 ads.

See the [refresh report](docs/validation/refresh-2026-10-30-comparison.md) and [static browser receipt](docs/validation/static-review-2026-10-30.json). Required backups and original evidence are retained. No ingest runs, collection leases or task-owned test/router listeners remain active at wind down. Published data commit [`cc73156`](https://github.com/PNelsonFTP/ClassicCars/commit/cc7315652bc1bdb92fa330dd5980ffcf0f7fd0fd) passed the [Pages deployment](https://github.com/PNelsonFTP/ClassicCars/actions/runs/41117389993) and [all six CI jobs](docs/validation/github-ci-2026-10-30.json). [Live verification](docs/validation/github-pages-2026-10-30.json) matched all 107 public JSON files and the catalog consumed by the browser. Search, listing details, real images, city/ZIP lookup, travel filters and 1440/390/375px layouts passed without runtime errors, missing site assets or horizontal overflow. The closing documentation commit does not change deployed application/data bytes.

## October 26 inventory refresh — verified live

The October 26 refresh retains **4,737 ads / 4,711 groups**, including **4,718 public ads / 4,698 public groups**. It added **159 ads**, recorded **186 numeric asking-price changes** (106 decreases, 80 increases), and refreshed details for **290 distinct ads**. **1 previously tracked ad** is newly seller-reported sold.

Strict TypeScript, 305 unit tests / 29 files, 20 desktop/mobile browser tests, isolated release smoke, both static exports, browser export checks, SQLite integrity and the seven-report SBOM chain pass. [Public export verification](docs/validation/public-export-review-2026-10-26.json) confirms canonical redaction and observation-date parity, all 48 detail chunks, matching built data and configured credential exclusion. [Travel verification](docs/validation/travel-refresh-2026-10-26.json) confirms 148 city routes and 1,493 estimated ads. Default four-hour results contain 498 ads / 493 groups; excluding near-limit results gives 335 ads / 334 groups; strict reported-vehicle routes return 199 ads.

See the [refresh report](docs/validation/refresh-2026-10-26-comparison.md) and [root/project browser receipt](docs/validation/static-review-2026-10-26.json). Private backups and original evidence are retained. No ingest runs, collection leases or task-owned test/router listeners remain active. Published data commit [`aa44d56`](https://github.com/PNelsonFTP/ClassicCars/commit/aa44d565f7d0a6c44f7dd6e50bebcdb1e5bc937a) passed the [Pages deployment](https://github.com/PNelsonFTP/ClassicCars/actions/runs/40343140819) and [all six CI jobs](docs/validation/github-ci-2026-10-26.json). [Live verification](docs/validation/github-pages-2026-10-26.json) matched all 106 public JSON files and the catalog consumed by the browser, with search, details, real images, city/ZIP lookup, travel filters and 1440/390/375px layouts passing without runtime errors, missing site assets or horizontal overflow. The closing documentation commit records these results without changing deployed application/data bytes.

## October 22 GitHub Pages release — verified live

Application/data commit [`5533b17`](https://github.com/PNelsonFTP/ClassicCars/commit/5533b178f41fba4745fb87207da2771191537d2e) passed the [Pages workflow](https://github.com/PNelsonFTP/ClassicCars/actions/runs/39799973841) and [all six CI jobs](docs/validation/github-ci-2026-10-22.json): Node 24 on Linux/macOS/Windows, Node 22.18 on Linux, hosted browser checks and the container release. The release passes 305 unit tests across 29 files, 20 desktop/mobile browser tests, both static export paths, release smoke, public travel/privacy/parity checks and SBOM validation.

[Live verification](docs/validation/github-pages-2026-10-22.json), completed at `2026-10-22T15:02:05.486Z`, matched all 104 published JSON files to local bytes and checked the catalog consumed by the browser. Default approximate four-hour results contain 488 ads / 483 groups; excluding near-limit cars returns 331 ads / 330 groups; strict reported-vehicle routes return 204 ads. ZIP lookup, a city without published routes, travel preference persistence, typo search, listing details, real images and all 26 source-method panels passed. Desktop 1440px and mobile 390/375px layouts have no horizontal overflow, runtime errors or missing site assets. Screenshots remain private under `data/reports/publication/github-pages-2026-10-22/`.

The public export was generated at `2026-10-22T01:43:35.904Z`; latest source observations remain `2026-10-19T13:07:59.143Z`. No inventory refresh was requested or claimed for this publication.

## October 21 location/results implementation — verified

The [implementation guide](docs/TRAVEL_AND_RESULTS_IMPLEMENTATION.md) and [machine-readable verification](docs/validation/travel-2026-10-21.json) record the completed release. It supplies **1,484 ads with real road estimates from 147 shared city routes**. Default about-four-hour shopping returns **488 ads / 483 groups**, including **157 near-limit ads**; 331 pass the within-range rule. Strict reported-location mode returns 204 ads. These are ads/groups, not verified unique cars.

Fresh verification passed **305 unit tests in 29 files**, strict TypeScript, **20 desktop/mobile browser tests**, root and `/ClassicCars` static exports, real road/detail display, ZIP lookup, travel preference persistence/isolation, remote image loading and zero runtime errors/missing local assets. The isolated release smoke passed repeated setup, password preservation, migrations, native SQLite, backup/restore and API startup/shutdown. Three SBOM schemas and all seven manifest hashes validate; 13 Actions and the Docker base remain digest pinned. The public-data scan and full/compact/detail parity pass.

The source sightings remain **October 19** (`2026-10-19T13:07:59.143Z` latest ad); the geographic export is `2026-10-22T01:43:35.904Z` UTC. The US Midwest graph is dated October 20. Six actual local road queries passed, including a 281-mile Milwaukee–Muskegon land detour around Lake Michigan with ferries excluded. They validate routing connectivity/options, not independent traffic accuracy. The planning band allows for the conservative stock car profile.

All **214 protected non-public files** are unchanged, including the private database/credentials, the retained recovery states and Low-confidence evidence. **17 backup pairs remain.** Browser/release checks ran in an isolated copy; new evidence is private under ignored `data/reports/travel-implementation-2026-10-21/`. Temporary routing was stopped after generation. No source permission was bypassed, inventory renewed, external message sent, or Git/publication action performed. The local preview serves the verified static output.


## October 20 cleanup verification

After approved High/Medium cleanup, **276 unit tests / 27 files and 18 desktop/mobile browser tests passed**. Both static exports, strict TypeScript, isolated release smoke, root/subpath browser checks, all 18 SQLite integrity checks and SBOM/release-reference validation passed. All 182 Low candidates and 262 protected files match pre-cleanup hashes. No inventory refresh or deployment was performed. See the [cleanup report](docs/CLEANUP_RESULTS_2026-10-20.md) and [machine-readable receipt](docs/validation/cleanup-2026-10-20.json).

## October 19 inventory refresh

Published data commit [`7e6cde5`](https://github.com/PNelsonFTP/ClassicCars/commit/7e6cde55af10db37c8dbecf2df7f78f1549baaa0) passed the [Pages workflow](https://github.com/PNelsonFTP/ClassicCars/actions/runs/39257896206), including 276 tests across 27 files. [Live verification](docs/validation/github-pages-2026-10-19.json) passed exact catalog/snapshot/detail hashes, including the catalog loaded by the browser, search, images, 26 source-method entries and 1440/390/375px layouts, with no runtime errors or missing local assets. No collection runs or leases remain active.

The October 19 refresh retains **4,578 ads / 4,552 groups**, including **4,559 public ads / 4,539 public groups**. It added **25 ads**, recorded **14 numeric asking-price changes** (11 decreases, 3 increases), and refreshed details for **281 distinct ads**. No previously tracked ads changed to seller-reported sold.

Existing GR Auto and J & S detail-page 404s remain documented with their original dates; prior observations are retained.

The [dated refresh report](docs/validation/refresh-2026-10-19-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## October 17 inventory refresh

Published data commit [`3e10d80`](https://github.com/PNelsonFTP/ClassicCars/commit/3e10d8050d52767c77de686954d13d3fdd47dc2e) passed the [Pages workflow](https://github.com/PNelsonFTP/ClassicCars/actions/runs/39032716881), including 276 tests across 27 files. [Live verification](docs/validation/github-pages-2026-10-17.json) passed exact catalog/snapshot/detail hashes, including the catalog loaded by the browser, search, images, 26 source-method entries and 1440/390/375px layouts, with no runtime errors or missing local assets. No collection runs or leases remain active.

The October 17 refresh retains **4,553 ads / 4,529 groups**, including **4,534 public ads / 4,516 public groups**. It added **135 ads**, recorded **87 numeric asking-price changes** (81 decreases, 6 increases), and refreshed details for **280 distinct ads**. 2 previously tracked ads changed to seller-reported sold.

One additional J & S detail page returned HTTP 404 today. Its prior observation is retained; earlier GR Auto and J & S 404s remain documented with their original dates.

The [dated refresh report](docs/validation/refresh-2026-10-17-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## October 13 inventory refresh

Published data commit [`4893693`](https://github.com/PNelsonFTP/ClassicCars/commit/4893693ce774a67a07aec9ed3892cad190d01b55) passed the [Pages workflow](https://github.com/PNelsonFTP/ClassicCars/actions/runs/38403130497), including 276 tests across 27 files. [Live verification](docs/validation/github-pages-2026-10-13.json) passed exact catalog/snapshot/detail hashes, search, images, 26 source-method entries and 1440/390/375px layouts, with no runtime errors or missing local assets. No collection runs or leases remain active.

The October 13 refresh retains **4,418 ads / 4,394 groups**, including **4,399 public ads / 4,381 public groups**. It added **91 ads**, recorded **66 numeric asking-price changes** (53 decreases, 13 increases), and refreshed details for **278 distinct ads**. One previously tracked ad changed to seller-reported sold.

One GR Auto detail URL returned HTTP 404; its prior observation is retained and the task is blocked.

The [dated refresh report](docs/validation/refresh-2026-10-13-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## October 9 inventory refresh

Published data commit [`d94c29d`](https://github.com/PNelsonFTP/ClassicCars/commit/d94c29d98e0bf6e728ece8fd37ff8ddd6b75460c) passed the [Pages workflow](https://github.com/PNelsonFTP/ClassicCars/actions/runs/37944497957), including 276 tests across 27 files. [Live verification](docs/validation/github-pages-2026-10-09.json) passed exact catalog/snapshot/detail hashes, search, images, 26 source-method entries and 1440/390/375px layouts, with no runtime errors or missing local assets. No collection runs or leases remain active.

The October 9 refresh retains **4,327 ads / 4,304 groups**, including **4,308 public ads / 4,291 public groups**. It added **150 ads**, recorded **81 numeric asking-price changes** (77 decreases, 4 increases), and refreshed details for **273 distinct ads**. One previously tracked ad changed to seller-reported sold.

The [dated refresh report](docs/validation/refresh-2026-10-09-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## October 5 inventory refresh

Published data commit [`7c1ea0f`](https://github.com/PNelsonFTP/ClassicCars/commit/7c1ea0f394de23fef157a35b7ec4adfcc38fb093) passed the [Pages workflow](https://github.com/PNelsonFTP/ClassicCars/actions/runs/37309718857), including 276 tests across 27 files. [Live verification](docs/validation/github-pages-2026-10-05.json) passed exact catalog/snapshot/detail hashes, search, images, 26 source-method entries and 1440/390/375px layouts, with no runtime errors or missing local assets. The verification waited for inventory to render before interacting after two initial loading timeouts. No collection runs or leases remain active.

The October 5 refresh retains **4,177 ads / 4,154 groups**, including **4,158 public ads / 4,141 public groups**. It added **9 ads**, recorded **7 numeric asking-price changes** (6 decreases, 1 increase), and refreshed details for **50 distinct ads**. No previously tracked ads changed to seller-reported sold.

The [dated refresh report](docs/validation/refresh-2026-10-05-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## October 4 inventory refresh

Published data commit [`efad035`](https://github.com/PNelsonFTP/ClassicCars/commit/efad035303825ab57d1f1dc24407a93a449bc6b8) passed the [Pages workflow](https://github.com/PNelsonFTP/ClassicCars/actions/runs/37205622804), including 276 tests across 27 files. [Live verification](docs/validation/github-pages-2026-10-04.json) passed exact catalog/snapshot/detail hashes, search, images, 26 source-method entries and 1440/390/375px layouts, with no runtime errors or missing local assets. No collection runs or leases remain active.

The October 4 refresh retains **4,168 ads / 4,145 groups**, including **4,149 public ads / 4,132 public groups**. It added **112 ads**, recorded **73 numeric asking-price changes** (68 decreases, 5 increases), and refreshed details for **265 distinct ads**. One previously tracked ad is newly seller-reported sold.

The [dated refresh report](docs/validation/refresh-2026-10-04-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## October 1 inventory refresh

Published data/code commit [`ac8bb69`](https://github.com/PNelsonFTP/ClassicCars/commit/ac8bb6949c728bcc5cd8aa73c9b56bd0e148c70b) passed the [Pages workflow](https://github.com/PNelsonFTP/ClassicCars/actions/runs/36855941334) with 276 tests in 27 files and [all six CI jobs](docs/validation/github-ci-2026-10-01.json). [Live verification](docs/validation/github-pages-2026-10-01.json) passed exact catalog/snapshot/detail hashes, search, images, 26 source-method entries and 1440/390/375px layouts, with no runtime errors or missing local assets. No collection runs or leases remain active.

The October 1 refresh retains **4,056 ads / 4,033 groups**, including **4,037 public ads / 4,020 public groups**. It added **55 ads**, recorded **42 numeric asking-price changes** (40 decreases, 2 increases), and refreshed details for **263 distinct ads**. 8 previously tracked ads are newly seller-reported sold.

The [dated refresh report](docs/validation/refresh-2026-10-01-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## September 29 inventory refresh

Published data commit [`80014f3`](https://github.com/PNelsonFTP/ClassicCars/commit/80014f325d8f3edc6abac81cdb07db40372e3246) passed the [Pages workflow](https://github.com/PNelsonFTP/ClassicCars/actions/runs/36646771561), including 269 tests across 27 files. [Live verification](docs/validation/github-pages-2026-09-29.json) passed exact catalog/snapshot/detail hashes, search, images, 26 source-method entries and 1440/390/375px layouts, with no runtime errors or missing local assets. No collection runs or leases remain active.

The September 29 refresh retains **4,001 ads / 3,978 groups**, including **3,982 public ads / 3,965 public groups**. It added **64 ads**, recorded **21 numeric asking-price changes** (18 decreases, 3 increases), and refreshed details for **260 distinct ads**. No previously tracked ads were newly seller-reported sold.

The [dated refresh report](docs/validation/refresh-2026-09-29-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## September 27 inventory refresh

All six jobs in the [CI run](https://github.com/PNelsonFTP/ClassicCars/actions/runs/36349302914) passed for the deployed commit: Node 24 on Linux/macOS/Windows, Node 22.18 on Linux, hosted browser checks and Docker. [CI receipt](docs/validation/github-ci-2026-09-27.json).

Published application/data commit [`b014782`](https://github.com/PNelsonFTP/ClassicCars/commit/b014782e82f1986fa473c1cfde171451b70a3171) passed the [Pages workflow](https://github.com/PNelsonFTP/ClassicCars/actions/runs/36349304979), including 269 tests across 27 files. [Live verification](docs/validation/github-pages-2026-09-27.json) passed exact catalog/snapshot/detail hashes, search, images, 26 source-method entries and 1440/390/375px layouts, with no runtime errors or missing local assets. Collection finished with no running ingest runs or leases.

The September 27 refresh retains **3,937 ads / 3,914 groups**, including **3,918 public ads / 3,901 public groups**. It added **112 ads**, recorded **61 numeric asking-price changes** (50 decreases, 11 increases), and refreshed details for **246 distinct ads**. 2 previously tracked ads are newly seller-reported sold.

The [dated refresh report](docs/validation/refresh-2026-09-27-comparison.md) records source coverage, validation and remaining limitations. Earlier dated sections below remain historical evidence.

## September 24 inventory refresh

Published data commit [`fc2de2f`](https://github.com/PNelsonFTP/ClassicCars/commit/fc2de2f05fe8496249778f2b418ebd4db17005cd) passed the [Pages workflow](https://github.com/PNelsonFTP/ClassicCars/actions/runs/36003058178), including 268 tests across 27 files. [Live verification](docs/validation/github-pages-2026-09-24.json) passed exact catalog/snapshot/detail hashes, search, real images, all 26 source-method panels and 1440/390/375px layouts. No runtime errors, missing local assets, active collection runs or leases remain.

The September 24 refresh retains **3,825 ads / 3,802 groups**, with **3,806 public ads / 3,789 public groups**. It added **541 ads**, recorded **229 numeric asking-price changes** (220 decreases, 9 increases), and refreshed details for **238 distinct ads**. 7 previously tracked ads are newly seller-reported sold.

See the [dated refresh report](docs/validation/refresh-2026-09-24-comparison.md) for catalog coverage, verification and remaining detail/source limitations. Older dated sections below are historical evidence.

Final [CI run](https://github.com/PNelsonFTP/ClassicCars/actions/runs/34721449243) passed all six jobs on application/data commit `a639985`: Node 24 on Ubuntu, macOS and Windows; Node 22.18 on Ubuntu; hosted browser checks; and Docker.

Final source-access site deployment: [`a639985`](https://github.com/PNelsonFTP/ClassicCars/commit/a6399850962290fbd3224d0bf2010e2a0d10a433), [successful Pages run](https://github.com/PNelsonFTP/ClassicCars/actions/runs/34721449077), and [live verification](docs/validation/source-access-pages-2026-09-12.json). Exact catalog/snapshot/detail hashes match the local public export; 1440/390/375-width checks and all 26 source methods passed. No collection runs or leases remain active.

## September 12 source-access changes

268 tests across 27 files passed, including actual user-agent robots rules, HTML policy rejection, JWS section/identity parsing, incomplete feed templates, and catalog-only smoke/retry behavior. Both root and `/ClassicCars` production builds passed. The [public export audit](docs/validation/source-access-public-export-2026-09-12.json) passed 3,542 checks across 182 files with 3,265 public ads and 33 exact detail chunks; no forbidden fields or configured secrets were found. Live access observations are in the [source report](docs/validation/source-access-2026-09-12.json). All 18 desktop/mobile E2E tests passed, including the new source method/evidence controls. Static export checks passed at both paths with real images and no runtime errors or missing local assets. Final publication is verified in the receipt above.

## September 12 inventory refresh

The [dated comparison](docs/validation/refresh-2026-09-12-comparison.md) records 94 fresh catalog pages, 79 added ads, 226 successful detail checks out of 228 attempts, 47 numeric ask changes and one newly seller-reported sold listing. Two J & S Motors detail URLs returned 404; all accessible catalog checkpoints completed. No application code, configuration, dependency or lockfile changed.

Root and `/ClassicCars` production builds and their TypeScript checks passed. The [public export receipt](docs/validation/public-export-review-2026-09-12.json) passed 3,534 checks across 182 static files: 3,257 public ads, 33 exact detail chunks, no missing/unexpected ads, obsolete chunks, invalid asks, private fields or configured secrets. Both built data copies match the exported snapshot. [Browser export checks](docs/validation/static-review-2026-09-12.json) passed at both paths, with real images, zero runtime errors/missing local assets and isolated workspaces. These data checks do not redate the September 10 platform/SBOM or September 8 advisory evidence.

The [September 12 Pages workflow](https://github.com/PNelsonFTP/ClassicCars/actions/runs/34694382537) passed installation, type checks, tests, build and deployment for `b4e0914`. The [live receipt](docs/validation/github-pages-2026-09-12.json) verifies HTTPS 200, exact catalog/snapshot/detail hashes, typo search, real images and 1440/390/375px layouts with no runtime errors or missing local assets.

## September 10 public GitHub Pages validation

The [public website](https://pnelsonftp.github.io/ClassicCars/) is deployed from `ea6be78`; its [Pages workflow](https://github.com/PNelsonFTP/ClassicCars/actions/runs/34547932246) succeeded. Live desktop/mobile browser checks and exact public-data hash comparisons passed. The [machine-readable receipt](docs/validation/github-pages-2026-09-10.json) records 3,178 public ads, lazy detail loading, typo search, real images and zero runtime errors/missing local assets at 1440, 390 and 375 pixels. This validates static hosting; it does not establish browser permission to reach a private backend from the public origin.

Publication added 11 SBOM regression tests, bringing the passing local suite to **259 tests across 26 files**, plus strict TypeScript and isolated release smoke. The exact remote matrix and publication history are recorded in [delivery status](docs/DELIVERY.md). Earlier dated checks below remain historical evidence.

The final [six-job CI run](https://github.com/PNelsonFTP/ClassicCars/actions/runs/34548198449) on `844e9cd` passed: Node 24 Ubuntu/Windows/macOS, Node 22.18.0 Ubuntu, desktop/mobile browser and Linux x64 container. Each native job passed 259 tests and the isolated release/SBOM checks; browser CI passed 16 tests and both export paths. [Target evidence](docs/validation/github-release-2026-09-10.json) retains results, counts and report hashes. Downloaded SBOM report hashes were also independently checked against their manifests.

## September 10 inventory refresh checks

The [refresh comparison](docs/validation/refresh-2026-09-10-comparison.md) covers original observations from `2026-09-10T20:09:42.325Z` through the final report at `2026-09-10T23:05:55.710Z`. September 8 release evidence below retains its original date and scope.

| Executed refresh check | Result |
|---|---|
| Parser, provenance, availability and recovery regressions | **248 tests passed across 25 files**; strict TypeScript passed. No dependency changes. |
| Inventory comparison | 3,197 ads / 3,175 groups; 58 additions; 1,045 distinct fresh detail observations. [Aggregate evidence](docs/validation/refresh-2026-09-10-comparison.json). |
| Root and GitHub Pages builds | `npm run build:exports` passed for `out/` and `/ClassicCars` in `out-subpath/`. |
| Browser export checks | Both paths loaded real images with zero runtime errors or missing local assets; separate workspaces remained isolated. [Receipt](docs/validation/static-review-2026-09-10.json). |
| Public data and privacy | 3,178 public ads / 3,162 groups; 32 exact detail chunks; 179 files scanned; 3,452 checks passed with no missing/unexpected ads, private fields, configured secrets, obsolete chunks or invalid asks. Both build copies match. [Receipt](docs/validation/public-export-review-2026-09-10.json). |
| Backup | Consistent private database/environment copies created before and after collection. |
| Runtime | Web 3100 and API 4410 restarted; worker off. No active collection remains. The later GitHub publication is recorded in [delivery status](docs/DELIVERY.md). |

The configured ClassicCars daily limit ended detail collection; 500 Classic/Autotrader restrictions remain. This validates the collected snapshot, not completeness of every market or individual ad. The full 16-test browser suite, other-platform release checks, Docker image and vulnerability audit were not rerun for this refresh; their September 8 evidence follows.

## September 8 release validation

Updated September 8, 2026 UTC. This records actual checks and separates them from external acceptance still requiring credentials, permission, a Windows target or a deployment destination. Final inventory dates are source observation dates, not software build times.

| Executed check | Result |
|---|---|
| Strict TypeScript | Passed after final code integration. Generated/test-result directories are excluded from application typechecking. |
| Portable unit/API/adapter/security suite | **222 tests passed across 20 files.** Disposable SQLite, synthetic fixtures and injected transports; no real delivery or routing calls. |
| Desktop/mobile browser suite | **16 tests passed**, including correction/reset, merge/undo, jobs/cancel, pagination/image fallback, connection reload and endpoint/token isolation. Disposable API port 4411. |
| Static exports | Both root and `/ClassicCars` builds passed; local browser verifier reported zero runtime errors/missing local assets, real image loading and independent path-specific workspaces. |
| Review of visuals | Desktop and mobile discovery/coverage/operations screenshots inspected; mobile operations tables changed to labeled records to keep job actions and IDs visible. |
| State-integrity audit | Eleven targeted regressions integrated, covering source baselines, geography, grouping replay, public evidence, permission expiry and stale detail chunks. |
| Save and consent audit | Serialized revision tests retain later edits through in-flight saves; backend draft URL cannot redirect the active credential. Queued deliveries honor current search/event/channel consent, including after budget waits. |
| Release smoke, current macOS host | Setup twice/password preservation, pending migrations, native SQLite, backup/restore and API startup/shutdown passed using a temporary database. |
| Clean macOS Node 24.20.0 | Official arm64 runtime checksum verified; fresh locked install and isolated release/SBOM schema checks passed. [Evidence](docs/NODE24_VALIDATION.md). |
| Linux arm64 Docker Node 24.20.0 | Pinned image built; isolated migration/native SQLite/restore/API check passed. [Target evidence](docs/RELEASE_VALIDATION.md). |
| Native WebMCP | Chromium 153 native feature flag: registration/invocation, invalid input, reload, abort cleanup and independent-filter preservation passed; no polyfill. [Evidence](docs/BROWSER_CONNECTIVITY_VALIDATION.md). |
| 50,000-ad benchmark | Sixteen full/compact/dictionary/API-core/ad-alert membership scenarios passed. Packed fixture JSON 61.23% smaller; indexed candidate comparisons 22,500. [Raw measurement](docs/validation/scale-50000.json). |
| SBOM | CycloneDX full/runtime and SPDX passed pinned full-schema and input/artifact hash validation offline; 471 lock entries and observed native/optional-WASM evidence retained. |
| Fresh dependency audit | Full npm registry audit around 17:09 UTC on September 8 returned zero vulnerabilities. This is separate from offline SBOM generation. |
| Final public-data/privacy scan | 144 static files checked; no configured backend secrets, private listing fields, sample ads, Autotrader records or zero asking prices. [Receipt](docs/validation/public-export-review.json). |
| Release configuration | Full immutable direct Action commits and Node base digest validated. GitHub workflows were written, not remotely executed. |
| Operational upgrade | All-source legacy detail queues/access health initialized from retained observations, preserving original dates; zero requests/jobs created by bootstrap. [Receipt](docs/validation/operations-bootstrap.json). |
| National query check | Three ClassicCars national catalog pages and three details succeeded with no cache hits; 180 ads observed and pending pages retained. [Receipt](docs/validation/national-smoke.json). |
| Full configured catalog refresh | Completed 93 fresh catalog pages, retaining 3,139 ads (3,120 public); accessible queues exhausted. Exact per-source results, timestamps and limits in the [scan report](docs/validation/inventory-full-scan.json). Detail enrichment remains separately queued. |
| Service readiness | Real local CLI checks reported missing ORS/webhook/SMTP configuration, zero provider operations and zero messages. Fifteen injected acceptance-tool tests passed. |

## Scope and limits

The national-scale benchmark uses serialized in-memory batches and the real search core; it does not measure real SQLite disk, HTTP or browser throughput. It retains multiple fixture representations and samples about 2 GB RSS. API sorting/grouping still retains all matches and rescans for each offset; dense duplicate buckets remain a worst-case cost. No real-market precision/recall is claimed from the small synthetic identity-label dataset.

A successful catalog scan establishes only its configured URLs and observed terminal pages. Disabled/restricted sources are not searched through alternate identities. Fresh snapshots retain original source dates and pending/blocked detail backlog. Most real vehicles, seller claims and crossposts remain unreviewed. No real ORS route was created, and coordinates alone cannot establish four-hour eligibility.

Windows double-click launcher/autostart execution, a real opted-in notification receipt, authorized auction/API import, real ORS route geometry/quota behavior and deployed HTTPS-to-local-network connectivity remain open acceptance. Root/subpath exports and native WebMCP tests do not prove public-origin access to a private backend. Docker is optional and does not replace the GitHub Pages deployment path.

The user reviewed the local preview and approved the final commit, push and wind down. [Delivery status](docs/DELIVERY.md) records publication and remote CI results separately from the local evidence above. The original baseline is `4835c0a`. See [handoff](HANDOFF.md) and [current improvement register](FUTURE_IMPROVEMENTS.md).

---

## Historical initial build and documentation validation

The following dated record is preserved for provenance. Its statements about features or targets then unverified are superseded by the current checks above and the implementation map.


Verified September 8, 2026 UTC / September 7 evening, America/Chicago. Tests ran on macOS, Node 26.7.0, npm 11, Chromium, and the project’s package lockfile. This report distinguishes executed checks from supplied integrations.

| Check actually run | Result |
|---|---|
| `npm run typecheck` | Passed after implementation and final regression fixes. |
| `npm test` | 52 tests passed across search, backend, security and sanitized source adapters. |
| `npm run test:e2e` | 10 tests passed, five each at desktop and mobile sizes, using a disposable API/database on 4411. |
| Root static build | `npm run build` passed; output retained in `out/`. |
| Repository-path static build | `NEXT_PUBLIC_BASE_PATH=/ClassicCars npm run build` passed; output retained in `out-subpath/`. |
| `npm run verify:exports` | Both exports served at the same temporary origin; search and actual images loaded, zero runtime errors and zero missing local assets. Root/subpath shortlists remained independent. |
| Public export inspection | Scanned 78 files across both exports for actual configured backend secret values and sample payload markers. No secrets or fictional records found. All 1,557 snapshot ads omit raw evidence, full identifier fields, private overrides and original seller prose. No zero-price placeholders remain. |
| Fresh database setup | Both Prisma migrations applied to a new disposable SQLite database; zero imported/sample ads, initialized settings/workspace. |
| Repeated setup | Exact comparisons confirmed existing password file, settings, inventory count and personal workspace were preserved. |
| Backup | Consistent `VACUUM INTO` database backup and private environment copy created; backup directory restricted to owner access. |
| Port conflict | Standard startup on occupied 3100 rejected with an actionable error and left existing applications running. |
| Concurrent independent applications | Existing boating web service on 3000, MuscleScout web on 3100 and MuscleScout API on 4410 all returned HTTP 200 simultaneously. No boating files or browser workspace were imported. |
| Shared-origin browser state | Real root/subpath MuscleScout builds used one browser context; a synthetic separate-app storage sentinel remained unchanged. Actual BoatScout shared-origin deployment was not modified or used as test state. |
| macOS launcher | Shell syntax checked; its setup/dev command paths were executed separately. |
| Dependency audit | Final runtime `npm audit --omit=dev --audit-level=moderate` reported zero vulnerabilities; earlier full audit also reported zero after dependency overrides. |
| Visual inspection | Desktop, narrow mobile, coverage and settled real-image views inspected. Responsive layouts, keyboard dialog access and horizontal overflow checked by browser tests. |

## Behavioral evidence

Search tests cover inclusive classic years and verified model boundaries, Camero normalization, half-year wording, unknown identity review, specialty OR logic with common AND filters, specialty-off defaults, later ordinary-car exclusion, seller-only specialty claims, multiple-state OR filtering, equipment/claim rules, unknown values, exactly 240 minutes, expired/future/off-site/ambiguous routes, and a Lake Michigan detour scenario. Historical and modern identifiers have conservative separate grouping rules; weak lookalikes are review candidates.

Backend tests use independent SQLite databases. They cover authentication and exact allowed origins, unsafe import rejection, shared API search, nationwide collection demand, renewable lease exclusion/recovery, first-seen/history preservation, quiet initial alert baselines, price/availability alert idempotency, bid opt-in and stable deadline alerts, revision conflicts, notes/favorites preservation, reversible reviewed groups, snapshot redaction, location invalidation, retained source-price evidence, durable user corrections, shared stale-inventory semantics, and progress across capped route jobs.

Source fixtures exercise stable card IDs and correct images, duplicated sparse cards, separate monthly/ask/average-price fields, explicit sold status versus hidden modal text, Midwest alternating table cells, ADM main-detail isolation, North Shore literal data links and exact-ID public detail HTML, ClassicCars exact detail identity and off-site claims, Autotrader active-result identities, and unavailable detail rejection. An additional 34 offline dealer-evidence assertions were run during parser development; those private raw-cache checks are research evidence, not part of the portable test suite.

Browser flows cover search, unknown-route review, specialty controls, source coverage, favorites, notes, comparison, saved-search previews, manual/imported entries, reload persistence, theme, keyboard access, map/list independence and connected/snapshot separation. Passwords were not persisted in browser storage. The real local API was restarted with final code; the local worker is running with external delivery disabled.

## Executed live work and limits

The initial collection produced 1,576 observed ads from nine sources. All 26 configured source candidates have documented access/scope findings. Production adapters were exercised with bounded live requests and cached reruns; seven passed live production inventory parsing checks during the initial session. Autotrader's later unavailable template and 500 Classic's 403 remain visible failures, preserving earlier observations. North Shore's initial empty shell was rejected during review; its permitted public detail endpoint was then fetched and parsed successfully. A Shopify zero-price placeholder was corrected in both the canonical record and ask history, retaining a parser-correction observation and private raw evidence.

Collection request/detail caps and outstanding enrichment remain visible. Most ads are catalog observations, not fully inspected vehicles. No source completeness statement means regional market completeness. Actual network dates and cached reads are separate in the run ledger. See `SOURCE_COVERAGE.md` and `LIVE_DATA.md` for counts, scope and gaps.

## Unverified integrations

- **Road routing:** ORS request construction, missing-key fallback and a fake-provider regression were tested; no credential was supplied, so live ORS responses, quotas and actual four-hour matches remain unverified. Zero drive-time values were invented.
- **External alerts:** in-app evaluation and persistence tested. No email/webhook destination was configured, no message sent, and delivery-network behavior remains unverified. Delivery attempts/failures are visible when connected.
- **Nationwide collection:** broader source configuration and durable queue requests tested; a full national collection was not run. Auction/forum integrations requiring access or permission remain uncollected.
- **Deployment:** local root and subpath exports tested. No GitHub repository/destination was supplied and no external publication occurred. HTTPS backend connectivity from a public Pages site remains unverified.
- **Other platforms:** Windows launcher, Node 24 execution and Docker Compose are supplied but not run on this host. macOS/Node 26 is the executed local path.
- **WebMCP:** feature-detected search registration is implemented. A browser exposing the proposed `document.modelContext` API was not available for a supported-context end-to-end test.

No seller claims, odometer readings, identifiers or specialty badges were independently authenticated. Inspection before purchase remains a user's research workflow, not a conclusion from this software.


## Documentation and SBOM follow-up — September 8, 2026 UTC

The follow-up request added the handoff, architecture/API reference, operations/restore procedures, implementation log, future-improvement register, SBOM guide and generated dependency artifacts. README now indexes them. Initial research reports have archive/current-state banners; auction and duplicate-count wording was clarified without rewriting source observations.

Checks actually run for this follow-up:

- `npm run sbom` completed using npm 11.19.0's offline installed-graph exporter: CycloneDX 1.5 full/runtime and SPDX 2.3, plus all 458 lockfile locations and declared licenses. Root/component dependency reference closure and direct-dependency presence were checked by the generator.
- The provenance manifest's five generated artifact hashes, package and lockfile hashes, and separately saved advisory-report hash were independently recomputed and matched.
- A fresh full `npm audit --json` query reported zero vulnerabilities. This is distinct from the prior runtime-only check and from offline SBOM generation.
- Fifteen Markdown documents were checked for local file links: 91 targets existed with zero broken file links at that check. The SBOM generator passed Node syntax and Prettier checks; generated documentation/artifacts contained no local user-home path or obvious credential/token patterns.
- Read-only duplicate analysis found 23,963 weak title/model/year pairs, including 1,156 across sources; no repeated strong key or automatic group. These metrics are not confirmed duplicates and are documented with the algorithm/UI limits.

The initial attempted npm lock-only SBOM export failed on four declared bundled dependencies of an optional WASM platform package. The delivered host-specific SBOMs and supplemental lock inventory state that coverage limit; no missing exact bundled versions were fabricated. Full external CycloneDX/SPDX schema-validator tooling and target-platform/container inventories remain future release checks.

This documentation pass did not rerun application browser/build suites, recollect inventory, change personal data, modify application behavior or send external alerts. The only new executable utility is the offline `sbom` documentation command; prior application validation results above retain their original date/scope. The open issues found by code review are recorded in [FUTURE_IMPROVEMENTS.md](FUTURE_IMPROVEMENTS.md), not described as fixed by documentation.
