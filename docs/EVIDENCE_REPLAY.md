# Vehicle evidence and offline replay

Replay re-reads locally saved catalog and detail pages for existing ads. It can improve search coverage without contacting sellers or spending collection budgets. It cannot discover new cars, confirm current availability or recover evidence absent from the local cache.

## Run from the repository root

Use Node 22.18 or later, installed project dependencies, the existing SQLite database and its matching `data/cache/`. Both scopes default to read-only. Review the JSON totals before applying either scope.

```sh
npm run replay:evidence
npm run replay:evidence -- --dealers
```

Stop workers, collection and other database writers. Make a consistent backup and keep its matching environment file private. The backup excludes cached pages. Preserve those separately if needed.

```sh
npm run backup
npm run replay:evidence -- --apply
npm run replay:evidence -- --dealers --apply
npm run replay:evidence
npm run replay:evidence -- --dealers
```

Expect `changedAds` to return to zero on unchanged input. Each apply is a separate transaction. Active leases or changes to a targeted payload abort the transaction. For rollback, follow [Operations](OPERATIONS.md) using the pre-replay backup. Replay sends no alerts, writes no observation history and performs no export or deployment. Run `npm run export:snapshot` separately after reviewing results.

The command uses `DATABASE_URL` or `data/musclescout.db`. To inspect a separate copy, use `npm run replay:evidence -- --database=/path/to/copy.db`. This override applies only to replay. Cache and source configuration still come from the working directory.

## Coverage and integrity checks

| Scope | Eligible enabled source IDs |
| --- | --- |
| Default | `classiccars` |
| `--dealers` | `volo`, `grauto`, `admcars`, `nsclassics`, `midwest`, `jsmotors`, `jws` |

- Other sources and imported feeds are outside both scopes. Catalog-only adapters skip detail replay.
- Replay considers only the latest matching source observation per ad and parser family. The listing ID, source, source listing ID, URL, allowed origin, observation time and evidence reference must agree. Times must be within the listing's recorded lifetime and cannot be in the future. Detail times must match the last recorded detail observation.
- Each selected HTML body must match its SHA-256 digest. Catalog cards must match the ad ID and URL after parsing. ClassicCars also binds the numeric listing ID to its URL. Dealer details require a URL-keyed cache record with the same request URL, observation time and content hash. North Shore uses its detail endpoint for this check.
- `skippedReceipts` includes missing, mismatched and superseded receipts, including changed URLs and missing dealer cache metadata. `unmatchedCards` counts ads without a matching parsed catalog card. There is no fallback to older receipts. Missing selected HTML, hash mismatches or parsing failures abort before writing.
- `changedFields` counts changed entries in `specs` and `fieldEvidence`. It excludes other payload changes such as a newly populated location disclosure. Multiple fields can change on one ad.

## Interpreting the results

The live parsers and replay share [vehicle claim extraction](../server/ingest/vehicle-claims.ts). The extractor accepts a limited vocabulary for engine layout and cylinder count, transmission, gears, body, model-specific trim, condition, odometer readings and selected ClassicCars features. It considers up to 2,400 narrative characters and the catalog title when available. It skips recognized negative or ambiguous phrases. Seller text can still be wrong or refer to another configuration. A V8 claim alone establishes neither originality nor mechanical condition.

Inspect `specs[key]` and `fieldEvidence[key]` for the value, basis, source URL and original `observedAt`. New claims carry a `vehicle-claims-v1 · catalog` or `vehicle-claims-v1 · detail` note. Structured seller claims and parsed inferences remain distinguishable. Replay protects reviewed and document-supported evidence, retains user overrides and group assignments, and leaves price, availability and source observation dates intact. It can attach matching price and active-status evidence, fill a pending ClassicCars dealer from a matching dealer profile, add constrained stock evidence and supply a missing compatible location disclosure. Public exports suppress stock values equivalent to a known private vehicle identifier. Existing historical exports remain unchanged until regenerated.

A catalog sighting dates `fieldEvidence.catalog`. A sparse sighting does not renew an older seller status. For non-auction ads, `sellerStatusAt` checks availability evidence against the recorded source state. ClassicCars requires dated status evidence. Other sources without a status date can fall back to the last observation. A recently seen active ad with missing, conflicting or expired status evidence displays as unknown. Active or unknown ads with an expired general observation display as stale. The default threshold is 14 days. Auctions use a separate age and auction-window policy.
