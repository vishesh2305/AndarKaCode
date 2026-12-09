// The demo checklist (#/demo): go only when everything the demo needs is up; ticks are remembered.
import { expect, test } from "@playwright/test";
import { HEALTHY, installApi } from "./mock-api.js";

test("all green: the robot says go", async ({ page }) => {
  await installApi(page);
  await page.goto("/#/demo");
  await expect(page.locator(".demo-verdict")).toHaveText("All green. Go and wow them!");
  await expect(page.locator(".demo-item--bad")).toHaveCount(0);
});

test("the laptop asleep: two things to fix, each with its fix", async ({ page }) => {
  await installApi(page, { health: { ...HEALTHY, laptop: { uiWorker: { up: false, secondsAgo: 900, ollamaUp: false }, verifier: null } } });
  await page.goto("/#/demo");
  await expect(page.locator(".demo-verdict")).toContainText("2 things to fix first");
  await expect(page.getByText("Fix: On the Windows laptop: start Docker Desktop").first()).toBeVisible();
  await expect(page.locator(".demo-item--warn")).toContainText("GPU model (Ollama)");
});

test("the server not answering is red", async ({ page }) => {
  await installApi(page, { health: null });
  await page.goto("/#/demo");
  await expect(page.locator(".demo-item--bad").filter({ hasText: "Server is awake" })).toBeVisible();
});

test("on-stage ticks survive a reload, and Clear ticks empties them", async ({ page }) => {
  await installApi(page);
  await page.goto("/#/demo");
  const count = page.locator(".demo-count");
  await expect(count).toHaveText("0/7");
  await page.getByRole("checkbox", { name: "Both laptops on the internet" }).check();
  await expect(count).toHaveText("1/7");
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Both laptops on the internet" })).toBeChecked();
  await page.getByRole("button", { name: "Clear ticks" }).click();
  await expect(count).toHaveText("0/7");
});
