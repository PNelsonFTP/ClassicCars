import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
if (
  !fs
    .readFileSync("public/data/catalog.json")
    .equals(fs.readFileSync("out-subpath/data/catalog.json"))
)
  throw Error("Build and export differ");
const browser = await chromium.launch({ headless: true });
try {
  const base = "https://review.invalid/ClassicCars/",
    doc = path.resolve("out-subpath");
  for (const rate of [1, 4]) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
      serviceWorkers: "block",
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/*", async (r) => {
      const url = r.request().url();
      if (!url.startsWith(base)) return r.abort();
      const file = path.resolve(
        doc,
        new URL(url).pathname.slice(13) || "index.html",
      );
      if (!file.startsWith(doc + path.sep) || !fs.existsSync(file))
        return r.abort();
      return r.fulfill({ path: file });
    });
    await page.clock.setFixedTime(
      new Date(
        JSON.parse(fs.readFileSync("public/data/version.json", "utf8"))
          .generatedAt,
      ),
    );
    await page.addInitScript(() => {
      window.longTasks = [];
      new PerformanceObserver((l) =>
        window.longTasks.push(
          ...l.getEntries().map((e) => Math.round(e.duration)),
        ),
      ).observe({ type: "longtask", buffered: true });
      window.inputTimes = [];
      document.addEventListener(
        "input",
        (e) => {
          if (e.target.ariaLabel === "Search cars") {
            const t = performance.now();
            requestAnimationFrame(() =>
              requestAnimationFrame(() =>
                window.inputTimes.push(Math.round(performance.now() - t)),
              ),
            );
          }
        },
        true,
      );
    });
    await page.goto(base, { waitUntil: "domcontentloaded" });
    const res = page.locator(".results-heading");
    await page
      .locator(".car-card .travel.known")
      .first()
      .waitFor({ timeout: 10000 });
    console.log(
      "rate",
      rate,
      "first cards",
      await page.evaluate(() => [
        Math.round(performance.now()),
        window.longTasks,
      ]),
      (await res.innerText()).split("\n").slice(0, 2),
    );
    const input = page.getByLabel("Search cars", { exact: true }),
      scope = page.getByLabel("Search scope", { exact: true });
    const settle = () =>
      page.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => setTimeout(r, 1)),
            ),
          ),
      );
    for (const mode of ["everyday", "nationwide"]) {
      if (mode !== "everyday") await scope.selectOption(mode);
      await settle();
      await page.evaluate(() => {
        window.longTasks = [];
        window.inputTimes = [];
      });
      for (const q of [
        "c",
        "ca",
        "cam",
        "cama",
        "camar",
        "camaro",
        "",
        "1",
        "19",
        "196",
        "1969",
        "1969 camaro",
        "",
      ]) {
        await input.fill(q);
        await settle();
      }
      console.log(
        mode,
        await page.evaluate(() => ({
          inputMs: window.inputTimes,
          p95Ms: [...window.inputTimes].sort((a, b) => a - b)[
            Math.ceil(0.95 * window.inputTimes.length) - 1
          ],
          tasksMs: window.longTasks,
        })),
      );
    }
    if (errors.length) throw Error(errors.join("\n"));
    await page.close();
  }
} finally {
  await browser.close();
}
