import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const manifest = JSON.parse(readFileSync("public/data/version.json", "utf8"));
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(manifest.generatedAt));
});
test("typed state lists, model counts, V8 and budget survive trip review", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".car-card").first().waitFor();
  const toggle = page.locator(".filter-mobile");
  if (await toggle.isVisible()) await toggle.click();
  const scope = page.getByLabel("Search scope", { exact: true });
  await scope.selectOption("nationwide");
  await page
    .locator(".filter-rail summary")
    .filter({ hasText: /More filters/ })
    .click();
  const field = page.getByLabel("States separated by commas");
  await field.pressSequentially("IL,WI");
  await expect(field).toHaveValue("IL,WI");
  const count = page.locator(".results-heading > div:first-child > span");
  const typed = await count.innerText();
  expect(typed).toMatch(/^[1-9]\d+ ads/);
  await field.fill("");
  await field.fill("IL,WI");
  await expect(count).toHaveText(typed);
  await field.fill("");
  const v8 = page.getByLabel(/V8 only/);
  await v8.check();
  await expect(count).toHaveText(/^[1-9]\d+ ads/);
  await v8.uncheck();
  await page
    .locator(".model-tabs button")
    .filter({ hasText: "Camaros" })
    .click();
  await expect(
    page
      .locator(".model-tabs button")
      .filter({ hasText: "Mustangs" })
      .first()
      .locator("span"),
  ).toHaveText(/^[1-9]/);
  await page.getByLabel("Search cars", { exact: true }).fill("1969");
  const max = page.getByLabel("Maximum asking price");
  await max.fill("50000");
  await page.getByLabel("Include unstated prices").uncheck();
  await page.getByLabel("Include price on request").uncheck();
  const badge = await page.locator(".review-notice strong").innerText();
  const expected = Number(badge.split(" ")[0]);
  expect(expected).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Review cars", exact: true }).click();
  await expect(scope).toHaveValue("unknown-route");
  await expect(count).toContainText(expected + " ads ·");
  await expect(max).toHaveValue("50000");
  await expect(page.getByLabel("Search cars", { exact: true })).toHaveValue(
    "1969",
  );
  await expect(page.locator(".model-tabs .selected")).toContainText("Camaros");
});

test("published origins, central estimate cutoff and separate auction review", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".car-card .travel.known").first().waitFor();
  const heading = page.locator(".results-heading strong").first();
  const approximate = parseInt(await heading.innerText());
  await page.getByLabel("Travel basis").selectOption("estimated");
  expect(parseInt(await heading.innerText())).toBeLessThan(approximate);
  await page.getByText("Change starting city or ZIP", { exact: true }).click();
  for (const city of [
    "Chicago, IL",
    "Milwaukee, WI",
    "Naperville, IL",
    "Wheaton, IL",
  ]) {
    await page.getByRole("button", { name: city, exact: true }).click();
    await expect(
      page.getByRole("region", { name: "Home and approximate travel" }),
    ).toContainText("from " + city);
    await expect(page.locator(".car-card .travel.known").first()).toBeVisible();
  }
  const toggle = page.locator(".filter-mobile");
  if (await toggle.isVisible()) await toggle.click();
  await page
    .getByLabel("Search scope", { exact: true })
    .selectOption("auction-review");
  await expect(heading).toHaveText(/^[1-9]/);
});

test("a retired detail triggers one bounded manifest refresh, legacy catalog remains readable", async ({
  page,
}) => {
  let manifests = 0,
    details = 0;
  await page.route("**/data/version.json", (route) => {
    manifests++;
    return route.fulfill({ status: 404, body: "" });
  });
  await page.route("**/data/details/*.json", (route) => {
    details++;
    return route.fulfill({ status: 404, body: "" });
  });
  await page.goto("/");
  await page.locator(".car-title").first().click();
  await expect(
    page.getByText(/Details are temporarily unavailable/),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(details).toBe(1);
  // Development Strict Mode can run initial effects twice.
  expect(manifests).toBeGreaterThanOrEqual(2);
  expect(manifests).toBeLessThanOrEqual(3);
});
