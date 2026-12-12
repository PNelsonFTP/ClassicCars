# Software bill of materials

The December 12, 2026 inventory covers **musclescout@1.1.0** on macOS arm64, Node 26.7.0 and npm 11.19.0. The project declares no distribution license (`NOASSERTION`). The [manifest](docs/sbom/manifest.json) identifies the inputs and reports by digest. Target reports from earlier releases retain their original scope and dates.

A fresh registry audit initially reported 19 affected dependency entries (two critical, nine high, eight moderate). The refreshed lockfile includes Next 16.5.1, Fastify 5.12.9, Zod 4.6.7, Nodemailer 10.6.6, Vitest 4.1.12 and updated transitive packages. Two new overrides select `effect@3.22.6` under Prisma and `css-what@8.1.0` under Cheerio. Revisit those overrides when upstream ranges include patched versions. Check the selector parser on all supported Node versions when changing them.

After a clean `npm ci`, the December 12 registry audit reported **zero known vulnerabilities**. This is a point-in-time package check. It does not assess system libraries, the local routing tools or runtime configuration. The comparison to the October host inventory found 20 added, zero removed and 82 changed lock locations. All three schemas, input hashes and seven report hashes passed validation.

## Delivered inventories

| Artifact | Scope and observed count |
|---|---|
| [Full CycloneDX 1.5](docs/sbom/musclescout.cdx.json) | macOS arm64 Node 26.7.0 installed graph: 370 dependency components plus the application. |
| [Runtime CycloneDX](docs/sbom/musclescout-runtime.cdx.json) | npm `--omit=dev` graph: 130 dependency components plus the application. |
| [SPDX 2.3](docs/sbom/musclescout.spdx.json) | 371 packages including the application and 645 relationships in the current host manifest. |
| [Complete lock inventory](docs/sbom/lockfile-inventory.json) | All 491 resolved installation locations, including optional platforms and 371 installed locations on the host. |
| [Declared licenses](docs/sbom/LICENSE_INVENTORY.md) | Direct requirements and every lock entry's declared license expression. |
| [Host artifact inventory](docs/sbom/target-artifacts.json) | 31 observed native/WASM files, owning package versions, byte sizes and SHA-256 hashes. |
| [Bundled archive inspection](docs/sbom/bundled-artifacts.json) | Seven directly inspected package manifests; all four formerly unresolved bundled package versions observed. |
| [Manifest](docs/sbom/manifest.json) | Current host manifest hashes seven dependency/license/target/bundled reports, package/lock inputs and the separate dated advisory report. |
| [npm audit](docs/sbom/npm-audit.json) | December 12, 2026 registry query, zero reported vulnerabilities. |

Counts differ because npm merges repeated package/version identities, the root is additional, and the lock contains optional packages for other targets. Runtime classification is not an inventory of code that survives browser bundling. Licenses are declared package metadata, not a file-by-file legal review.

The exact current lockfile SHA-256 is `80a963177db475e357b6d91e027662a95e7a45aacc749397a1040c7352f0231c`.

## October 21 manifest-chain repair

`npm run sbom:refresh` sequentially generates the dependency reports, adds the current target/native and retained integrity-verified bundled evidence, then validates schemas, references and every manifest hash. `sbom:validate` now rejects an existing target/bundled report omitted from the manifest. The earlier October 20 five-report chain gap is resolved; target-specific folders and independent schema copies remain intentional evidence. No new advisory query was made.

Native **OSRM 26.10.0 (BSD-2-Clause)** and **osmium-tool 1.19.1 (GPL-3.0)** are separately installed publication tools, outside the npm graph and static browser bundle. Road preprocessing uses OpenStreetMap/Geofabrik data under ODbL; Census place references and GeoNames postal references (CC BY 4.0) have separate provenance/attribution in `public/places/manifest.json` and the [travel implementation guide](docs/TRAVEL_AND_RESULTS_IMPLEMENTATION.md). The road graph manifest records OSRM/profile/input hashes. These tools/datasets are not falsely included in npm package counts, and no new npm dependency was added. Docker/application OS inventories retain their own build dates.

## Resolved optional-WASM metadata gap

The original npm lock-only exporter returned `ESBOMPROBLEMS` for bundled dependencies inside `@tailwindcss/oxide-wasm32-wasi@4.3.3`. The exact locked archive was subsequently obtained and its SHA-512 integrity checked against the lock; its SHA-256 is `d5b61fbe10d237f7565032a74b03b5be6c83b309037ee407e2b5b46f24738823`. It was inspected without installing or executing it.

| Previously unresolved bundled dependency | Directly observed version |
|---|---|
| `@emnapi/core` | 1.11.1 |
| `@emnapi/wasi-threads` | 1.2.2 |
| `@napi-rs/wasm-runtime` | 1.1.4 |
| `@tybys/wasm-util` | 0.10.2 |

The historical exporter limitation remains documented, but these exact package versions are no longer guessed or unknown. Archive contents are separate evidence from packages installed on a particular host. Embedded Rust/native components are not inferred from the nearest npm package version. See [inspection details](docs/BUNDLED_WASM_REVIEW.md).

## Earlier platform and container evidence

A fresh official Node 24.20.0 macOS arm64 installation passed clean `npm ci`, repeated setup, migration/native SQLite, backup/restore, API startup/shutdown and schema validation; see [Node 24 evidence](docs/NODE24_VALIDATION.md). The pinned Linux arm64 Node 24 image also built and passed the isolated release smoke. Its installed dependency and native/dpkg inventories are captured in the [Linux target manifest](docs/sbom/targets/linux-arm64-node24/manifest.json) and [release evidence](docs/RELEASE_VALIDATION.md), rather than being substituted for the macOS host reports.

The September 10 GitHub matrix now captures and validates native/SBOM evidence for Node 24 on Ubuntu, Windows and macOS, Node 22.18.0 on Ubuntu, and the Linux container. The dated [publication evidence](docs/DELIVERY.md) records the target artifacts separately from the September 8 reports above. Other unexecuted architectures remain unverified. Container dpkg evidence inventories observed Debian packages; manually installed OS files, the host operating system, downloaded browsers, complete embedded native component graphs and GitHub runner images remain outside the main npm SBOM. Action commits and the multi-platform Node base digest are pinned; apt and hosted runner inputs are still time-dependent.

The [September 10 target receipt](docs/validation/github-release-2026-09-10.json) preserves exact inputs, counts and artifact hashes. Full dependency counts (excluding the application) are 367 for Node 24 Linux, 369 for Node 22 Linux, 368 for macOS, 366 for Windows and 367 for the Linux x64 container. Native/WASM file counts are 30, 31, 31, 30 and 30 respectively. The Ubuntu runner's 1,211 dpkg packages describe the hosted runner; the container's 91 packages describe the built image. GitHub artifact retention is 14 days; complete downloaded reports are retained in the private local release archive named in the delivery record. Windows package/lock byte hashes differ because of Git CRLF checkout, while the parsed lock dependency inventory is unchanged.

## Reproduction and review

```sh
npm ci
npm run sbom
npm run sbom:artifacts
npm run sbom:validate
npm run sbom:compare -- path/to/previous-lockfile-inventory.json
```

Generation and validation are offline. They read package metadata and installed artifacts, without application secrets or private inventory. The validator uses pinned local full CycloneDX/SPDX schemas with AJV, validates input/output hashes and graph references, and checks direct dependency presence. npm scp-style Git references are normalized to SSH URIs with their exact original values retained. A documented scheme normalization accommodates npm Git transport prefixes.

The September 10 publication added conservative npm 10 identity normalization. Repeated package/version IDs are coalesced only when all non-location metadata agrees. CycloneDX retains every install-path property and dependency edge; SPDX retains all locations in an annotation and all distinct relationships. Conflicting metadata, duplicate final IDs and unresolved references fail validation. Eleven regression tests and exact Node 22.18.0/npm 10.9.3 checks cover this behavior. Vendored schemas have a Git `-text` attribute to preserve their pinned bytes on Windows; hash validation is unchanged. These tooling fixes do not alter the lockfile or redate the September 8 advisory report.

`sbom:artifacts` records actual native/WASM file hashes and dpkg versions where available, then adds those report hashes to the manifest. `sbom:bundled -- --archive=/path/to/exact-locked-package.tgz` repeats the separate archive integrity/manifest check. Regenerate the main SBOM and artifacts afterward to record the new evidence hash. The [baseline-to-1.1.0 comparison](docs/validation/dependency-diff.json) adds 13 lock locations for schema validation and changes/removes no prior package locations.

Refresh advisory data separately:

```sh
npm audit --json > docs/sbom/npm-audit.json
npm run sbom
npm run sbom:artifacts
npm run sbom:validate
```

An offline regeneration is not a new advisory query. Inspect audit JSON on nonzero exit to distinguish vulnerabilities from a service failure. Existing `deepmerge-ts` and `mysql2` overrides remain until verified upstream fixes permit their removal. Zero reported advisories is a dated result, not a guarantee of defect-free software.

CI archives target inventories, full-schema results and dependency diffs. The diff is a review aid, not automatic license approval. Third-party listings/photos, maps and routing services have separate permissions; their availability is not granted by npm licenses. No private database, password, destination or user workspace is part of these inventories.
