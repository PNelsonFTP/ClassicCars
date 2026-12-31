# December 31, 2026 inventory refresh

The 4:39 p.m. Central export contains **6,931 public ads in 6,799 groups**, up from 6,837 ads in 6,706 groups on December 28. The private database retained 6,950 ads in 6,812 groups. The export excludes 19 private records. First observation dates, all prior IDs and the private workspace were preserved.

**All 2,987 default nationwide results were observed December 31.** Of these, 506 have affirmative seller status, 2,480 have unknown availability and one is pending. A recent catalog sighting alone cannot confirm availability. The previous search returned 3,223 ads. Of those, 3,221 were observed again, including 304 marked sold. The two remaining links returned HTTP 410. The default search excludes those 306 ads and adds 70 new ads.

## Coverage

| Source | New IDs | Observed | Successful detail checks | Price changes | Catalog pages |
|---|---:|---:|---:|---:|---:|
| ClassicCars | 88 | 3,315 | 448 | 48 | 76 |
| GR Auto Gallery | 2 | 122 | 122 | 6 | 5 |
| Volo | 3 | 91 | 91 | 0 | 2 |
| American Dream Machines | 0 | 54 | 54 | 0 | 4 |
| J & S Motors | 0 | 21 | 21 | 0 | 2 |
| North Shore Classics | 0 | 19 | 19 | 1 | 5 |
| Midwest Muscle Cars | 0 | 4 | 4 | 0 | 1 |
| NextGen | 1 | 5 | 0 | 0 | 1 |
| **Total** | **94** | **3,631** | **759** | **55** | **96** |

The full paired scan completed all 96 catalog pages from eight sources. Each saved page passed its hash check. All 1,409 regional ClassicCars ads matched the 2,986 nationwide ads on the shared fields. Each Mustang, Camaro and Corvette query reached its final page. Follow-up checks covered ads missing from current catalogs, including 117 that had crossed the freshness limit. ClassicCars retains 6,150 detail tasks including older ads, future rechecks and three blocked tasks. NextGen provides catalog evidence only.

Of 762 detail requests, 759 succeeded. A Bradenton Corvette timed out and returned a sold notice on retry after cooldown. A Yucaipa Mustang and Madrid Corvette returned HTTP 410 and remain accessible under stale listings. The 55 numeric price changes matched saved source evidence. There were 51 decreases and four increases across the archive, including 45 decreases and four increases among default nationwide results. Six other ads gained a price and two lost one. No conflicting identifiers were found across 134 private groups with multiple ads. Cross-listings can still escape detection.

The JWS Classics catalog and homepage returned HTTP 404. All eight retained JWS ads keep their December 23 observations. The 500 Classic HTTP 403 and Autotrader layout review pauses remain in effect.

## Sold listing correction

ClassicCars retains the “For Sale” heading on sold detail pages. The updated parser checks the identity of the ad and gives its explicit sold alert priority. A later detail response can restore availability. Incidental sales language does not trigger a change.

The offline correction checked dated, URL-bound detail evidence and matching source receipts against saved HTML hashes. It corrected 424 records, preserved observation history and skipped an older sold notice superseded by a newer catalog. A live check confirmed the disputed Apollo Corvette was available again. Further live checks refreshed some of the older evidence. A final review of 2,266 detail records found 587 matching sold alerts and zero remaining corrections.

Across the archive, **324 ads had sold evidence observed during this refresh** (322 ClassicCars, one Volo and one American Dream Machines). Another **265** were corrected from older evidence. These counts reflect when evidence was observed, not transaction dates. The 304 sold ads that left the prior default search are part of the 324.

## Search results

| Starting city | Approximate four-hour ads | Groups | Central estimate ≤4h | Reported vehicle location ≤4h |
|---|---:|---:|---:|---:|
| Wheaton | 502 | 467 | 333 | 252 |
| Chicago | 525 | 490 | 496 | 396 |
| Naperville | 502 | 467 | 349 | 268 |
| Milwaukee | 334 | 323 | 310 | 229 |

The Wheaton results gained 17 new ads and lost 35 marked sold. All 502 were observed December 31. Of those, 420 have affirmative seller status, 402 report a vehicle city and 16 dropped in price. The local Midwest graph passed 26 file checks and six sample drives. The four tables reused 648 road estimates with their original timestamps.

[Aggregate evidence](refresh-2026-12-31.json) · [Collection runbook](../COLLECTION.md) · [Delivery record](../DELIVERY.md)

## Local verification

Type checking, all 374 unit and integration tests, 26 desktop and mobile tests, isolated release checks and both static builds passed. All three SBOM documents passed validation. The [export review](public-export-review-2026-12-31.json) verified database redaction, all 70 detail chunks and both static outputs. The privacy scan covered 322 files.

## Publication

[GitHub Pages](https://github.com/PNelsonFTP/ClassicCars/actions/runs/53050122035) published [d8c20af](https://github.com/PNelsonFTP/ClassicCars/commit/d8c20afb876c6dbae83faf3fbaff55272ab2830a). [Live checks](github-pages-2026-12-31.json) verified all 130 data files against the release and checked three desktop and mobile widths. The closing documentation commit leaves the deployed application and data unchanged.
