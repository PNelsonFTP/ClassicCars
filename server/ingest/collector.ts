import {
  ClassicCatalog,
  coordinateSources,
  writeQueue,
  type PairedBaseline,
  type RegionalCoverage,
} from "./collection-plan";
import { travelEligible } from "../../shared/travel";
import { defaultSearch } from "../../shared/schema";
import { enrichTravel } from "../travel";
import { placeKey } from "../../shared/travel-contract";
import { prioritizeDetails, catalogDetailSignature } from "./detail-priority";
import {
  configuredCatalogUrls,
  paginationScopeIssue,
  inspectScopeConfiguration,
} from "./scope-validation";
import { readFile } from "node:fs/promises";
import { db } from "../db";
import {
  acquireLease,
  getSettings,
  getWorkspace,
  allListings,
  upsertListing,
  exportSnapshot,
} from "../store";
import { cachedPage, type FetchPhase } from "../safe-fetch";
import { reserveServiceRequest } from "../service-budget";
import {
  parseInventory,
  parseDetail,
  detailUrl,
  type SourceConfig,
} from "./adapters";
import { operations } from "./state";
import { classifyFailure, FetchFailure } from "./failures";
import type { CatalogCheckpoint, CollectionJob, Scope } from "./operations";
import type { Listing } from "../../shared/schema";
export type CollectionCaps = {
  pageCap?: number;
  detailCap?: number;
  shouldStop?: () => boolean;
  jobId?: string;
  smoke?: boolean;
  fresh?: boolean;
  full?: boolean;
  paired?: boolean;
};
export async function collect(
  scope: Scope = "regional",
  only?: string,
  caps: CollectionCaps = {},
) {
  if (caps.full && caps.smoke)
    throw Error("Smoke validation must run independently.");
  if (caps.full) scope = "nationwide";
  let job: CollectionJob | null = caps.jobId
    ? await operations.job(caps.jobId)
    : await operations.enqueue({
        scope,
        sourceId: only,
        pageCap: caps.pageCap,
        detailCap: caps.detailCap,
        smoke: caps.smoke,
        fresh: caps.full || caps.fresh,
        full: caps.full,
        paired: caps.paired,
      });
  if (!job) throw new Error("Unknown collection job.");
  if (job.status !== "running") job = await operations.claim(job.id);
  if (!job)
    return {
      status: "not-ready",
      reason: "Job is cancelled, already running, or not yet due.",
    };
  const jobId = job.id,
    attempts = job.attempts,
    full = !!job.full,
    forcePair = !!job.paired;
  if (full) scope = "nationwide";
  const save = writeQueue();
  const lease = await acquireLease("musclescout-collection");
  if (!lease) {
    await operations.finish(
      jobId,
      { status: "busy" },
      "interrupted",
      new Date(Date.now() + 30000).toISOString(),
    );
    return {
      status: "busy",
      jobId,
      reason:
        "Another collection holds a renewable database lease; this job remains queued.",
    };
  }
  const collectionLease = lease;
  let leaseLost = false;
  const timer = setInterval(
    () =>
      Promise.all([lease.renew(), operations.heartbeat(jobId)]).catch(() => {
        leaseLost = true;
      }),
    30000,
  );
  const stopping = async () => {
    if (leaseLost)
      throw new Error("Collection lease lost; persisted work remains pending.");
    return Boolean(
      caps.shouldStop?.() ||
      (await operations.job(jobId))?.cancellationRequested,
    );
  };
  const summaries: Record<string, unknown>[] = [];
  let interrupted = false;
  try {
    await db.ingestRun.updateMany({
      where: { status: "running" },
      data: {
        status: "interrupted",
        finishedAt: new Date(),
        error: "Prior process interrupted; collection lease recovered.",
      },
    });
    const settings = await getSettings();
    const pageCap = caps.smoke ? 1 : (caps.pageCap ?? settings.maxPages);
    const detailCap = caps.smoke ? 1 : (caps.detailCap ?? settings.maxDetails);
    const sources: SourceConfig[] = JSON.parse(
      await readFile("config/sources.json", "utf8"),
    );
    const selected = sources.filter(
      (s) =>
        s.enabled &&
        (!only || only === s.id) &&
        (settings.enabledSources.length === 0 ||
          settings.enabledSources.includes(s.id)),
    );
    if (!selected.length)
      throw new Error(
        "No enabled source matches the requested collection scope.",
      );
    async function runSource(
      source: SourceConfig,
      scope: Scope,
      paired = false,
    ): Promise<
      { proof: ClassicCatalog; checkpoint: CatalogCheckpoint } | undefined
    > {
      const detailLimit = paired ? 0 : detailCap;
      const classicScan = full && source.id === "classiccars" && pageCap > 0;
      const proof = classicScan ? new ClassicCatalog() : undefined;
      const timingMs: Partial<
        Record<
          FetchPhase | "parse" | "storage" | "elapsed" | "maxTimerDrift",
          number
        >
      > = {};
      const begin = performance.now();
      const timing = (phase: FetchPhase | "parse" | "storage", ms: number) => {
        timingMs[phase] = Math.round((timingMs[phase] || 0) + ms);
      };
      async function persist<T>(fn: () => Promise<T>) {
        const started = performance.now();
        try {
          return await save(fn);
        } finally {
          timing("storage", performance.now() - started);
        }
      }
      const scopedListings = async () =>
        new Map(
          (await allListings(Date.now(), source.id))
            .filter((l) => l.sourceId === source.id)
            .map((l) => [l.id, l]),
        );
      if (await stopping()) {
        interrupted = true;
        return;
      }
      await collectionLease.renew();
      // Existing denied observations establish a review pause on upgrade, not another automatic probe.
      if (!(await operations.read("health:" + source.id))) {
        const prior = await db.ingestRun.findFirst({
          where: { sourceId: source.id },
          orderBy: { startedAt: "desc" },
        });
        const text = prior?.error || "";
        if (
          prior &&
          /403|401|challenge|policy|robots|unavailable template|page unavailable/i.test(
            text,
          )
        )
          await operations.failure(source.id, classifyLegacy(text), source.url);
      }
      const urls = configuredCatalogUrls(source, scope, settings);
      let checkpoint = await operations.checkpoint(
        source.id,
        scope,
        urls,
        caps.smoke || ((full || caps.fresh) && pageCap > 0 && attempts <= 1)
          ? 0
          : pageCap === 0
            ? Infinity
            : settings.cacheHours * 36e5,
      );
      const catalogOnly = source.detailMode === "catalog-only";
      // Historical queues remain untouched while the source does not permit
      // detail collection. Re-enabling it later resumes ordinary bootstrap.
      let existing = catalogOnly
        ? new Map<string, Listing>()
        : await scopedListings();
      // Only source observations carry a catalog signature. A hydrated ad
      // may have richer fields from detail, review or a different scope.
      const bootstrap = [...existing.values()].filter((l) => l.scope === scope);
      if (bootstrap.length)
        await persist(() =>
          operations.discoverDetails(
            source.id,
            scope,
            "legacy-observation",
            bootstrap,
          ),
        );
      const run = await db.ingestRun.create({
        data: { sourceId: source.id, scope, status: "running" },
      });
      const ids = new Set<string>();
      const stats = {
        timingMs,
        regionalCoverage: undefined as RegionalCoverage | undefined,
        detailYield: {
          firstChecks: 0,
          newVehicleCities: 0,
          offsiteCorrections: 0,
          newSpecAds: 0,
          active: 0,
        },
        jobId,
        checkpointId: checkpoint.id,
        catalogCycle: checkpoint.cycle,
        pagesDiscovered: checkpoint.tasks.length,
        configuredUrls: urls,
        discoveryMiles: settings.discoveryMiles,
        pagesFetched: 0,
        detailRequests: 0,
        detailsSucceeded: 0,
        freshDetailsSkipped: 0,
        failedInventoryPages: 0,
        failedDetails: 0,
        detailCollectionDisabled:
          paired || source.detailMode === "catalog-only",
        cacheHits: 0,
        discoveredCandidates: 0,
        uniqueAds: 0,
        duplicateIds: 0,
        skippedCandidates: 0,
        remainingEnrichment: 0,
        catalogBacklog: 0,
        blockedCatalogBacklog: 0,
        totalCatalogPages: checkpoint.tasks.length,
        totalDetailBacklog: 0,
        blockedDetailBacklog: 0,
        currentScopeDetailBacklog: 0,
        currentScopeBlockedDetails: 0,
        failedPages: [] as string[],
        pageCap,
        detailCap: detailLimit,
        note: "",
        accessHealth: await operations.health(source.id),
      };
      let paused = !(await operations.allowed(source.id, caps.smoke));
      let liveCatalog = false,
        liveDetail = false;
      const pageOptions = (
        hours: number,
        lane: "catalog" | "detail",
        changed = false,
      ) => ({
        timing,
        origins: source.origins || [new URL(source.url).origin],
        cacheHours:
          caps.smoke || changed || (full ? lane === "catalog" : caps.fresh)
            ? 0
            : hours,
        delayMs: source.delayMs || 10000,
        beforeRequest: async (url: string, delayMs: number) => {
          if (await stopping())
            throw new FetchFailure(
              "Collection cancellation or shutdown requested.",
              "cancelled",
            );
          await reserveServiceRequest(new URL(url).origin, {
            minIntervalMs: delayMs,
            dailyLimit:
              (source as SourceConfig & { dailyRequestLimit?: number })
                .dailyRequestLimit || 1000,
          });
          if (await stopping())
            throw new FetchFailure(
              "Collection cancellation requested.",
              "cancelled",
            );
        },
      });
      let lastTick = performance.now();
      const monitor = setInterval(() => {
        const tick = performance.now();
        timingMs.maxTimerDrift = Math.max(
          timingMs.maxTimerDrift || 0,
          Math.round(tick - lastTick - 1000),
        );
        lastTick = tick;
      }, 1000);
      try {
        // The FIFO survives the process and is shared across all configured query starts.
        while (!paused && stats.pagesFetched < pageCap) {
          if (await stopping()) {
            interrupted = true;
            break;
          }
          const task = (await operations.catalogTasks(checkpoint.id))[0];
          if (!task) break;
          try {
            const page = await cachedPage(
              task.url,
              pageOptions(settings.cacheHours, "catalog"),
            );
            stats.pagesFetched++;
            if (page.cacheHit) stats.cacheHits++;
            const parsing = performance.now();
            const parsed = parseInventory(page.html, source, {
              ...page,
              scope,
            });
            const terminal =
              source.id === "classiccars"
                ? (proof ?? new ClassicCatalog()).observe(
                    task.url,
                    page.html,
                    parsed.listings,
                  )
                : parsed.next.length === 0;
            timing("parse", performance.now() - parsing);
            for (const next of parsed.next) {
              const issue = paginationScopeIssue(source, scope, task.url, next);
              if (issue) throw new FetchFailure(issue, "layout");
            }
            stats.discoveredCandidates += parsed.discovered;
            const observations = catalogOnly
              ? []
              : parsed.listings.map((l) => ({
                  id: l.id,
                  catalogSignature: catalogDetailSignature(l),
                  catalogObservedAt: page.observedAt,
                }));
            await persist(async () => {
              for (const listing of parsed.listings) {
                if (ids.has(listing.id)) stats.duplicateIds++;
                ids.add(listing.id);
                const saved = await upsertListing(listing);
                existing.set(saved.id, saved);
              }
              // Save ads and their independent detail queue before acknowledging this page.
              if (!catalogOnly)
                await operations.discoverDetails(
                  source.id,
                  scope,
                  task.queryId,
                  observations.map((o) => ({ ...existing.get(o.id)!, ...o })),
                );
              checkpoint = await operations.completePage(
                checkpoint.id,
                task,
                parsed.next,
                {
                  observedAt: page.observedAt,
                  evidenceHash: page.hash,
                  cacheHit: page.cacheHit,
                  parserVersion: `${source.id}-v1`,
                  terminal,
                },
              );
            });
            liveCatalog ||= !page.cacheHit;
            await operations.success(source.id, !page.cacheHit);
          } catch (error) {
            if (classifyFailure(error).kind === "cancelled") {
              interrupted = true;
              break;
            }
            stats.failedInventoryPages++;
            stats.failedPages.push(`${task.url}: ${(error as Error).message}`);
            const health = await operations.failure(source.id, error, task.url);
            await operations.failPage(checkpoint.id, task, error, health);
            paused = true;
          }
        }
        const originKey = placeKey(settings.home);
        const shopping = { ...defaultSearch(), originKey };
        if (proof && !paired && !interrupted) {
          const regionalURLs = configuredCatalogUrls(
            source,
            "regional",
            settings,
          );
          const regionalCheckpointId = operations.checkpointId(
            source.id,
            "regional",
            regionalURLs,
          );
          const pairKey = "pair:" + checkpoint.id + ":" + regionalCheckpointId;
          const prior = await operations.read<PairedBaseline>(pairKey);
          if (
            inspectScopeConfiguration(source, "nationwide", settings).issues
              .length
          )
            proof.valid = false;
          const decision = proof.plan(checkpoint, prior, forcePair);
          decision.regionalCheckpointId = regionalCheckpointId;
          stats.regionalCoverage = decision;
          if (paused || !(await operations.allowed(source.id))) {
            decision.method = "deferred";
            decision.reason =
              "Regional comparison deferred while source health is paused.";
          } else if (decision.method === "derived" && prior) {
            // Preserve nationwide provenance. Regional eligibility comes from
            // the configured home, travel policy and actual road estimates.
            const regional = await enrichTravel(
              [...ids].map((id) => existing.get(id)!),
            );
            const clock = Date.now();
            decision.candidates = regional.filter((l) =>
              travelEligible(l, shopping, clock),
            ).length;
            await operations.mutate(
              pairKey,
              () => prior,
              (p) => ({ ...p, derivedScans: p.derivedScans + 1 }),
            );
          } else {
            const local = await runSource(source, "regional", true);
            if (local) {
              Object.assign(decision, proof.compare(local.proof));
              decision.pairedAt = new Date().toISOString();
              decision.equivalent =
                proof.verified(checkpoint) &&
                local.proof.verified(local.checkpoint) &&
                !decision.regionalOnly &&
                !decision.changed;
              const baseline: PairedBaseline = {
                equivalent: decision.equivalent,
                checkedAt: decision.pairedAt,
                counts: proof.counts,
                derivedScans: 0,
              };
              await operations.mutate(
                pairKey,
                () => baseline,
                () => baseline,
              );
            } else {
              decision.method = "deferred";
              decision.reason =
                "Regional comparison interrupted. A new paired check is required.";
              if (prior)
                await operations.mutate(
                  pairKey,
                  () => prior,
                  (p) => ({ ...p, equivalent: false }),
                );
            }
            paused = !(await operations.allowed(source.id));
            existing = await scopedListings();
          }
        }
        const maxAge = (id: string) =>
          caps.smoke
            ? 0
            : (existing.get(id)?.saleType === "auction"
                ? Math.min(settings.cacheHours, 1)
                : settings.cacheHours) * 36e5;
        const detailScope =
          full && source.id === "classiccars" && !paired ? "both" : scope;
        const prioritized: import("./operations").DetailTask[] = [];
        if (
          !paused &&
          !interrupted &&
          source.detailMode !== "catalog-only" &&
          detailLimit > 0
        ) {
          const candidates = await operations.detailTasks(
            source.id,
            detailScope,
            maxAge,
          );
          if (candidates.length) {
            const priorityListings = new Map(
              (
                await enrichTravel(
                  candidates.flatMap((t) => existing.get(t.listingId) || []),
                )
              ).map((l) => [l.id, l]),
            );
            const { workspace } = await getWorkspace();
            prioritized.push(
              ...prioritizeDetails(
                candidates,
                priorityListings,
                workspace.favorites,
                originKey,
                {
                  workspace,
                  limit: detailLimit,
                  staleDays: settings.staleDays,
                },
              ),
            );
          }
        }
        for (const task of prioritized) {
          if (
            paused ||
            interrupted ||
            source.detailMode === "catalog-only" ||
            stats.detailRequests >= detailLimit
          )
            break;
          if (await stopping()) {
            interrupted = true;
            break;
          }
          const listing = existing.get(task.listingId);
          if (!listing) {
            await operations.failDetail(
              source.id,
              task.listingId,
              new FetchFailure(
                "Source ad no longer exists locally; review queue entry.",
                "missing",
              ),
              await operations.health(source.id),
            );
            continue;
          }
          if (source.id === "500classic") {
            await operations.failDetail(
              source.id,
              listing.id,
              new FetchFailure(
                "Detail access remains paused after the observed HTTP 403; an authorized ordinary access path is required.",
                "access",
                403,
              ),
              { ...(await operations.health(source.id)), state: "review" },
            );
            continue;
          }
          try {
            stats.detailRequests++;
            listing.lastDetailAttemptAt = new Date().toISOString();
            // A network attempt is not a new observation. In particular,
            // don't feed projected freshness or an old group back to merge.
            const changed = await persist(
              () =>
                db.$executeRaw`UPDATE "Listing"
                SET payload=json_set(payload, '$.lastDetailAttemptAt', ${listing.lastDetailAttemptAt})
                WHERE id=${listing.id}`,
            );
            if (changed !== 1)
              throw Error("Missing listing for scheduled detail check.");
            const page = await cachedPage(
              detailUrl(listing),
              pageOptions(
                maxAge(listing.id) / 36e5,
                "detail",
                !!task.catalogChangedAt,
              ),
            );
            if (page.cacheHit) stats.cacheHits++;
            const parsing = performance.now();
            const enriched = parseDetail(page.html, listing, {
              ...page,
              scope,
            });
            timing("parse", performance.now() - parsing);
            await persist(async () => {
              await upsertListing(enriched);
              await operations.completeDetail(
                source.id,
                listing.id,
                page.observedAt,
              );
            });
            stats.detailsSucceeded++;
            if (!page.cacheHit) {
              if (!listing.lastDetailObservedAt)
                stats.detailYield.firstChecks++;
              if (!listing.vehicleLocation && enriched.vehicleLocation)
                stats.detailYield.newVehicleCities++;
              if (
                listing.locationDisclosure?.status !== "offsite" &&
                enriched.locationDisclosure?.status === "offsite"
              )
                stats.detailYield.offsiteCorrections++;
              if (Object.keys(enriched.specs).some((k) => !listing.specs[k]))
                stats.detailYield.newSpecAds++;
              if (enriched.availability === "active")
                stats.detailYield.active++;
            }
            liveDetail ||= !page.cacheHit;
            await operations.success(source.id, !page.cacheHit);
          } catch (error) {
            if (classifyFailure(error).kind === "cancelled") {
              interrupted = true;
              break;
            }
            stats.failedDetails++;
            stats.failedPages.push(
              `${listing.url}: ${(error as Error).message}`,
            );
            const health = await operations.failure(
              source.id,
              error,
              listing.url,
            );
            await operations.failDetail(source.id, listing.id, error, health);
            if (health.state !== "active") paused = true;
          }
        }
        if (
          caps.smoke &&
          liveCatalog &&
          (liveDetail || source.detailMode === "catalog-only") &&
          !stats.failedPages.length
        )
          await operations.success(source.id, true, true);
        checkpoint = (await operations.read<CatalogCheckpoint>(
          "catalog:" + checkpoint.id,
        ))!;
        const details = catalogOnly
          ? []
          : Object.values((await operations.details(source.id)).items);
        const due = operations.dueTasks(details, detailScope, maxAge);
        const inScope = (t: (typeof details)[number]) =>
          detailScope === "both" || t.scopes.includes(detailScope);
        stats.uniqueAds = ids.size;
        stats.skippedCandidates = Math.max(
          0,
          stats.discoveredCandidates - ids.size,
        );
        stats.pagesDiscovered = stats.totalCatalogPages =
          checkpoint.tasks.length;
        stats.catalogBacklog = checkpoint.tasks.filter(
          (t) => t.status === "pending",
        ).length;
        stats.blockedCatalogBacklog = checkpoint.tasks.filter(
          (t) => t.status === "blocked",
        ).length;
        stats.blockedDetailBacklog = details.filter(
          (t) => t.status === "blocked",
        ).length;
        stats.totalDetailBacklog = details.filter(
          (t) =>
            t.status !== "complete" ||
            !t.completedAt ||
            Date.now() - Date.parse(t.completedAt) >= maxAge(t.listingId),
        ).length;
        stats.currentScopeBlockedDetails = details.filter(
          (t) => inScope(t) && t.status === "blocked",
        ).length;
        stats.currentScopeDetailBacklog = details.filter(
          (t) => inScope(t) && t.status !== "complete",
        ).length;
        stats.remainingEnrichment =
          due.length +
          details.filter((t) => inScope(t) && t.status === "blocked").length;
        stats.freshDetailsSkipped =
          details.filter((t) => inScope(t) && t.status === "complete").length -
          due.filter((t) => t.status === "complete").length;
        stats.accessHealth = await operations.health(source.id);
        const status = interrupted
          ? "interrupted"
          : paused ||
              stats.accessHealth.state === "review" ||
              stats.accessHealth.state === "smoke-required"
            ? "blocked"
            : stats.catalogBacklog ||
                stats.blockedCatalogBacklog ||
                stats.remainingEnrichment ||
                stats.failedPages.length ||
                source.id === "500classic" ||
                (source.id === "autotrader" && scope === "nationwide")
              ? "partial"
              : "complete";
        stats.note = interrupted
          ? "Stopped at a request boundary; checkpoints and pending detail work are retained."
          : status === "blocked"
            ? "Source access is paused or cooling down; see classified health and next permitted check."
            : stats.catalogBacklog
              ? "Catalog cap reached; the next run resumes queued pages."
              : source.detailMode === "catalog-only"
                ? source.id === "jws"
                  ? "Catalog collected. Detail collection is disabled for this source's broken detail endpoint. Unpublished prices and vehicle facts remain unknown."
                  : "Catalog collected. This source is configured for catalog evidence only."
                : stats.remainingEnrichment
                  ? "Catalog checkpoint retained; independent detail enrichment remains."
                  : "Configured scope exhausted; this does not establish full nationwide coverage.";
        if (stats.regionalCoverage)
          stats.note += " " + stats.regionalCoverage.reason;
        timingMs.elapsed = Math.round(performance.now() - begin);
        await db.ingestRun.update({
          where: { id: run.id },
          data: {
            status,
            finishedAt: new Date(),
            stats: JSON.stringify(stats),
            error:
              stats.failedPages[0] ||
              (status === "blocked"
                ? stats.accessHealth.lastFailure?.message
                : null) ||
              null,
          },
        });
        summaries.push({ source: source.id, scope, status, ...stats });
        return proof ? { proof, checkpoint } : undefined;
      } catch (error) {
        await db.ingestRun.update({
          where: { id: run.id },
          data: {
            status: "failed",
            finishedAt: new Date(),
            error: (error as Error).message,
            stats: JSON.stringify(stats),
          },
        });
        summaries.push({
          source: source.id,
          scope,
          status: "failed",
          error: (error as Error).message,
        });
      } finally {
        clearInterval(monitor);
      }
    }
    if (full)
      await coordinateSources(selected, async (source) => {
        if (!interrupted)
          await runSource(
            source,
            source.id === "classiccars" ? "nationwide" : "regional",
          );
      });
    else
      for (const source of selected) {
        if (interrupted) break;
        await runSource(source, scope);
      }
    await exportSnapshot();
    const pending = summaries.some((s) => s.status !== "complete");
    const resumable = summaries.some(
      (s) =>
        s.status === "partial" &&
        ((pageCap > 0 && (s.catalogBacklog as number) > 0) ||
          (!full &&
            detailCap > 0 &&
            !s.detailCollectionDisabled &&
            (s.remainingEnrichment as number) >
              (s.currentScopeBlockedDetails as number))),
    );
    const nextChecks = summaries.flatMap((s) => {
      const h = s.accessHealth as
        { state?: string; nextPermittedAt?: string | null } | undefined;
      return h?.state === "cooldown" && h.nextPermittedAt
        ? [Date.parse(h.nextPermittedAt)]
        : [];
    });
    const nextRunAt = caps.smoke
      ? null
      : interrupted
        ? new Date(Date.now() + 10000).toISOString()
        : resumable
          ? new Date(Date.now() + 60000).toISOString()
          : nextChecks.length
            ? new Date(Math.min(...nextChecks)).toISOString()
            : null;
    const result = {
      status: interrupted ? "interrupted" : pending ? "partial" : "finished",
      jobId,
      scope,
      full,
      sources: summaries,
    };
    await operations.finish(
      jobId,
      result,
      interrupted ? "interrupted" : pending ? "partial" : "completed",
      nextRunAt,
    );
    return result;
  } catch (error) {
    await operations.failJob(jobId, error);
    throw error;
  } finally {
    clearInterval(timer);
    await lease.release();
  }
}
function classifyLegacy(message: string) {
  const f = classifyFailure(new Error(message));
  return new FetchFailure(message, f.kind, f.httpStatus, f.retryAfterAt);
}
