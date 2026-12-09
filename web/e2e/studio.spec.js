// The Studio: the robot narrates the build, READY gets confetti, Pages opens As built, the sample pictures load.
import { expect, test } from "@playwright/test";
import { installApi, READY } from "./mock-api.js";

const previewCalls = (calls) => calls.filter((c) => c === `POST /api/projects/${READY.id}/preview`).length;

test("the robot says what the finished build did", async ({ page }) => {
  await installApi(page);
  await page.goto(`/#/p/${READY.id}`);
  const andar = page.locator(".andar-studio");
  await expect(andar).toContainText("Ready! I built your app in");
  await expect(andar).toContainText("checks passed");
});

test("a build turning READY while you watch gets confetti and a party", async ({ page }) => {
  let polls = 0;
  await installApi(page, { project: () => (++polls <= 2 ? { ...READY, state: "VERIFYING" } : READY) });
  await page.goto(`/#/p/${READY.id}`);
  await expect(page.locator(".confetti")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(".andar-studio--party")).toBeVisible();
});

test("hiding the robot is remembered after a reload", async ({ page }) => {
  await installApi(page);
  await page.goto(`/#/p/${READY.id}`);
  await page.getByRole("button", { name: /^Hide (Krish|Trish|Balitboy)$/ }).click();
  await expect(page.getByRole("button", { name: /Show (Krish|Trish|Balitboy)/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: /Show (Krish|Trish|Balitboy)/ })).toBeVisible();
  await expect(page.locator(".andar-studio")).toHaveCount(0);
});

test("the Pages tab opens As built; Live starts only when pressed", async ({ page }) => {
  const calls = await installApi(page);
  await page.goto(`/#/p/${READY.id}/pages`);
  await expect(page.getByRole("radio", { name: "As built" })).toHaveAttribute("aria-checked", "true");
  await expect(page.frameLocator("iframe").first().getByRole("heading", { name: "Staff list" })).toBeVisible();
  expect(previewCalls(calls)).toBe(0);

  await page.getByRole("radio", { name: "Live" }).click();
  await expect.poll(() => previewCalls(calls)).toBe(1);
  await expect(page.getByText("Live preview is off on this server")).toBeVisible();
});

test("the sample templates show their pictures and can be picked", async ({ page }) => {
  await installApi(page, { projects: () => [] });
  await page.goto("/#/new");
  const pictures = page.locator(".samples-list img");
  await expect(pictures).toHaveCount(2);
  await expect.poll(() => pictures.evaluateAll((imgs) => imgs.every((img) => img.complete && img.naturalWidth > 0))).toBe(true);

  await page.getByRole("button", { name: "Use the sample TechFest Registrations" }).click();
  await expect(page.getByText("Added below. Now press Build.")).toBeVisible();
});
