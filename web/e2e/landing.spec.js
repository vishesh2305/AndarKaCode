// The landing page: the playful name, the powers cards' drawn icons, and the robot without a voice.
import { expect, test } from "@playwright/test";
import { installApi } from "./mock-api.js";

test.beforeEach(async ({ page }) => {
  // A spy: nothing may speak out loud any more.
  await page.addInitScript(() => {
    window.__spoken = 0;
    if (window.speechSynthesis) window.speechSynthesis.speak = () => window.__spoken++;
  });
  await installApi(page);
  await page.goto("/#/landing");
});

test("the name reads AndarKaCode, in one colour, and its letters drop in", async ({ page }) => {
  const brand = page.locator(".lp-brand");
  await expect(brand).toHaveAccessibleName(/AndarKaCode/);
  await expect(brand.locator(".wm")).toHaveClass(/wm--assemble/);
  await expect(brand.locator(".wm-l")).toHaveCount(11);
  const looks = await brand.locator(".wm-g").evaluateAll((els) => els.map((el) => `${getComputedStyle(el).color} ${getComputedStyle(el).textShadow}`));
  expect(new Set(looks).size).toBe(1); // one colour, the same for every letter
  expect(looks[0]).toContain("none"); // no coloured shadow
});

test("a letter under the cursor jumps and its neighbours lean away", async ({ page }) => {
  const letters = page.locator(".lp-brand .wm-l");
  await letters.nth(3).hover();
  await expect(letters.nth(3).locator(".wm-g")).toHaveClass(/wm-poke/);
  await expect(letters.nth(2).locator(".wm-g")).toHaveClass(/wm-lean-l/);
  await expect(letters.nth(4).locator(".wm-g")).toHaveClass(/wm-lean-r/);
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("the name stands still", async ({ page }) => {
    await expect(page.locator(".lp-brand .wm")).toHaveClass(/wm--still/);
  });
});

test("the powers cards have drawn icons, no emoji, and flip to explain", async ({ page }) => {
  const cards = page.locator(".lp-powers .lp-card");
  await expect(cards).toHaveCount(6);
  await expect(page.locator(".lp-powers .lp-card__icon svg")).toHaveCount(6);
  expect(await page.locator(".lp-powers").innerText()).not.toMatch(/\p{Extended_Pictographic}/u);

  const key = cards.filter({ hasText: "Your own AI key" });
  await key.scrollIntoViewIfNeeded();
  await key.click();
  await expect(key).toHaveAttribute("aria-pressed", "true");
  await expect(key).toContainText("stored encrypted");
});

test("The robot has no voice: no Voice button, nothing spoken", async ({ page }) => {
  await page.getByRole("button", { name: /Next stop/ }).first().click();
  await expect(page.getByRole("button", { name: /voice/i })).toHaveCount(0);
  expect(await page.evaluate(() => window.__spoken)).toBe(0);
});

test("the robot is Krish, Trish or Balitboy, and a click gives it a new name everywhere", async ({ page }) => {
  const NAME = /Krish|Trish|Balitboy/;
  const robot = page.getByRole("button", { name: /the robot: click me/ }).first();
  const nameOf = async () => (await robot.getAttribute("aria-label")).match(NAME)?.[0];
  const first = await nameOf();
  expect(first).toMatch(NAME);
  await expect(page.locator(".lp-hero .bot-sr")).toContainText(`Hi! I'm ${first}, the robot inside AndarKaCode`);
  await expect(page.getByRole("heading", { name: `Ask ${first}` })).toBeAttached();

  await robot.click();
  await expect.poll(nameOf).not.toBe(first);
  const second = await nameOf();
  expect(second).toMatch(NAME);
  await expect(page.getByRole("heading", { name: `Ask ${second}` })).toBeAttached();
  expect(await page.locator("body").innerText()).not.toMatch(/\bAndar\b(?!KaCode)/);
});

test("the landing page has no Hindi name", async ({ page }) => {
  expect(await page.locator("body").innerText()).not.toMatch(/[ऀ-ॿ]/);
});
