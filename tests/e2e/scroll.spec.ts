import { expect, test } from "@playwright/test";

test("wheel smoothing pauses for the gift bag and follows reduced motion changes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/shop");
  const root = page.locator("html");
  await expect(root).toHaveClass(/\blenis\b/);
  await page.mouse.move(160, 420);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  await page.getByRole("button", { name: /Open gift bag/ }).click();
  await expect(root).toHaveClass(/lenis-stopped/);
  const locked = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 240);
  await page.keyboard.press("Escape");
  await expect(root).not.toHaveClass(/lenis-stopped/);
  expect(await page.evaluate(() => window.scrollY)).toBe(locked);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(root).not.toHaveClass(/\blenis\b/);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(root).toHaveClass(/\blenis\b/);
});
