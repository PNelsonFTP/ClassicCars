import { FetchFailure, failureFromResponse } from "./ingest/failures";
import { lookup } from "node:dns/promises";
import { request } from "node:https";
import { isIP } from "node:net";
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import robotsParser from "robots-parser";
export const agent =
  "MuscleScout/1.1 (+https://github.com/PNelsonFTP/ClassicCars; deterministic inventory collector)";
export const accept =
  "text/html,application/xhtml+xml,application/json,text/plain;q=0.9,*/*;q=0.8";

// Match our declared product token. GPTBot/ChatGPT-User rules describe other
// clients; provider terms and source enablement are separate access decisions.
export function collectionRobotsPolicy(
  robotsUrl: string,
  body: string,
  url: string,
) {
  if (/<(?:html|!doctype)/i.test(body))
    throw new FetchFailure(
      "Robots endpoint returned HTML instead of a policy; review required.",
      "policy",
    );
  const parsed = robotsParser(robotsUrl, body);
  return {
    allowed: parsed.isAllowed(url, "MuscleScout") !== false,
    delayMs: (parsed.getCrawlDelay("MuscleScout") || 0) * 1000,
  };
}
export function publicAddress(ip: string) {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return !(
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && [0, 168].includes(b)) ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 198 && [18, 19, 51].includes(b)) ||
      (a === 203 && b === 0) ||
      a >= 224
    );
  }
  return (
    isIP(ip) === 6 && /^2[0-9a-f]{3}:/i.test(ip) && !/^2001:(db8|0:)/i.test(ip)
  );
}
export async function validateUrl(raw: string, allowedOrigins?: string[]) {
  const url = new URL(raw);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    (url.port && url.port !== "443")
  )
    throw new Error(
      "Only credential-free HTTPS URLs on port 443 are supported.",
    );
  if (allowedOrigins && !allowedOrigins.includes(url.origin))
    throw new Error("Source origin is not allowlisted.");
  const addresses = await lookup(url.hostname, { all: true });
  if (!addresses.length || addresses.some((a) => !publicAddress(a.address)))
    throw new Error("Private or reserved network destination blocked.");
  return { url, address: addresses[0] };
}
export type FetchPhase =
  "dns" | "connect" | "firstByte" | "body" | "request" | "budget";
type FetchOptions = {
  origins?: string[];
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  maxBytes?: number;
  redirects?: number;
  deadlineMs?: number;
  timing?: (phase: FetchPhase, ms: number) => void;
  beforeRedirect?: (url: string) => Promise<void>;
};
type ResponseBody = {
  body: string;
  status: number;
  headers: Record<string, unknown>;
};
export async function safeRequest(
  raw: string,
  options: FetchOptions = {},
): Promise<ResponseBody> {
  const started = performance.now(),
    controller = new AbortController();
  // A socket idle timeout alone does not bound DNS, a sequence of redirects
  // or a body which only occasionally sends another byte.
  const timeout = new FetchFailure(
    "Source request timed out (overall deadline).",
    "network",
  );
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(timeout);
      controller.abort(timeout);
    }, options.deadlineMs ?? 45000);
  });
  async function follow(): Promise<ResponseBody> {
    let target = raw;
    for (let redirects = options.redirects ?? 0; ; redirects++) {
      const dnsStart = performance.now();
      const { url, address } = await validateUrl(
        target,
        options.origins,
      ).finally(() => {
        options.timing?.("dns", performance.now() - dnsStart);
      });
      controller.signal.throwIfAborted();
      const sent = performance.now();
      const result = await new Promise<ResponseBody>((resolve, reject) => {
        const req = request(
          url,
          {
            method: options.method || "GET",
            signal: controller.signal,
            headers: {
              "User-Agent": agent,
              Accept: accept,
              ...options.headers,
            },
            lookup: ((
              _hostname: unknown,
              opts: { all?: boolean },
              callback: (...args: unknown[]) => void,
            ) =>
              opts.all
                ? callback(null, [
                    { address: address.address, family: address.family },
                  ])
                : callback(null, address.address, address.family)) as never,
          },
          (res) => {
            const first = performance.now();
            options.timing?.("firstByte", first - sent);
            res.once("aborted", () =>
              reject(new FetchFailure("Source response aborted.", "network")),
            );
            res.on("error", reject);
            let total = 0;
            const chunks: Buffer[] = [];
            res.on("data", (chunk: Buffer) => {
              total += chunk.length;
              if (total > (options.maxBytes || 6e6)) {
                const err = new Error(
                  "Response exceeds configured size limit.",
                );
                reject(err);
                req.destroy(err);
                return;
              }
              chunks.push(chunk);
            });
            res.on("end", () => {
              options.timing?.("body", performance.now() - first);
              if (!res.complete)
                return reject(
                  new FetchFailure("Incomplete source response.", "network"),
                );
              resolve({
                body: Buffer.concat(chunks).toString("utf8"),
                status: res.statusCode || 0,
                headers: res.headers,
              });
            });
          },
        );
        req.once("socket", (socket) => {
          if (socket.connecting)
            socket.once("secureConnect", () =>
              options.timing?.("connect", performance.now() - sent),
            );
        });
        req.setTimeout(25000, () =>
          req.destroy(new FetchFailure("Source request timed out.", "network")),
        );
        req.on("error", reject);
        if (options.body) req.write(options.body);
        req.end();
      });
      if (result.status < 300 || result.status >= 400) return result;
      const location = result.headers.location;
      const destination =
        typeof location === "string" && URL.canParse(location, url)
          ? new URL(location, url)
          : null;
      if (
        !destination ||
        destination.origin !== url.origin ||
        destination.username ||
        destination.password ||
        redirects >= 3 ||
        (options.method && options.method !== "GET")
      )
        throw new Error("Unexpected-origin or unsupported redirect blocked.");
      target = destination.href;
      controller.signal.throwIfAborted();
      await options.beforeRedirect?.(target);
      controller.signal.throwIfAborted();
    }
  }
  try {
    return await Promise.race([follow(), deadline]);
  } finally {
    clearTimeout(timer);
    options.timing?.("request", performance.now() - started);
  }
}
type Cached = {
  url: string;
  observedAt: string;
  lastNetworkCheckedAt: string;
  hash: string;
};
const times = new Map<string, number>();
export async function throttled(
  raw: string,
  delayMs: number,
  options: Parameters<typeof safeRequest>[1] = {},
) {
  await waitForOrigin(raw, delayMs);
  return safeRequest(raw, options);
}
async function waitForOrigin(raw: string, delayMs: number) {
  const origin = new URL(raw).origin;
  const wait = Math.max(0, (times.get(origin) || 0) + delayMs - Date.now());
  if (wait) await new Promise((r) => setTimeout(r, wait));
  times.set(origin, Date.now());
}
export async function cachedPage(
  url: string,
  {
    origins,
    cacheHours = 24,
    delayMs = 10000,
    robots = true,
    beforeRequest,
    timing,
  }: {
    origins: string[];
    cacheHours?: number;
    delayMs?: number;
    robots?: boolean;
    timing?: FetchOptions["timing"];
    beforeRequest?: (url: string, delayMs: number) => Promise<void>;
  },
): Promise<Cached & { html: string; cacheHit: boolean }> {
  const key = createHash("sha256").update(url).digest("hex"),
    folder = "data/cache";
  await mkdir(folder, { recursive: true });
  try {
    const cache = JSON.parse(
      await readFile(`${folder}/${key}.json`, "utf8"),
    ) as Cached;
    const age = Date.now() - Date.parse(cache.observedAt);
    if (
      cache.url === url &&
      age >= 0 &&
      age < cacheHours * 36e5 &&
      /^[0-9a-f]{64}$/.test(cache.hash)
    ) {
      const html = await readFile(`${folder}/${cache.hash}.html`, "utf8");
      if (createHash("sha256").update(html).digest("hex") === cache.hash)
        return { ...cache, html, cacheHit: true };
    }
  } catch {}
  let policyText: string | undefined;
  if (robots) {
    const origin = new URL(url).origin;
    const rules = await cachedPage(`${origin}/robots.txt`, {
      origins,
      cacheHours: 24,
      delayMs,
      robots: false,
      beforeRequest,
      timing,
    });
    policyText = rules.html;
    const policy = collectionRobotsPolicy(
      `${origin}/robots.txt`,
      rules.html,
      url,
    );
    if (!policy.allowed)
      throw new FetchFailure(
        "Robots policy disallows this path for MuscleScout.",
        "policy",
      );
    delayMs = Math.max(delayMs, policy.delayMs);
  }
  const reserve = async (target: string) => {
    if (
      target !== url &&
      policyText !== undefined &&
      !collectionRobotsPolicy(
        new URL("/robots.txt", url).href,
        policyText,
        target,
      ).allowed
    )
      throw new FetchFailure(
        "Robots policy disallows redirected path.",
        "policy",
      );
    const started = performance.now();
    try {
      if (beforeRequest) await beforeRequest(target, delayMs);
      else await waitForOrigin(target, delayMs);
    } finally {
      timing?.("budget", performance.now() - started);
    }
  };
  await reserve(url);
  const response = await safeRequest(url, {
    origins,
    timing,
    beforeRedirect: reserve,
  });
  if (response.status !== 200)
    throw failureFromResponse(response.status, response.headers);
  if (
    /<title[^>]*>\s*(just a moment|access denied|attention required|verify you are human|autotrader[^<]*page unavailable)|id=["\']challenge-form["\']|cf-chl-container/i.test(
      response.body,
    ) &&
    robots
  )
    throw new FetchFailure(
      "Access challenge; stopped without bypass.",
      "access",
      response.status,
    );
  const observedAt = new Date().toISOString();
  const hash = createHash("sha256").update(response.body).digest("hex");
  const metadata = { url, observedAt, lastNetworkCheckedAt: observedAt, hash };
  await writeFile(`${folder}/${hash}.html`, response.body, { mode: 0o600 });
  await writeFile(`${folder}/${key}.json`, JSON.stringify(metadata), {
    mode: 0o600,
  });
  return { ...metadata, html: response.body, cacheHit: false };
}
