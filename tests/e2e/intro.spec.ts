import { test, expect } from "@playwright/test";

test("a first Home visit opens the model, fades into the shop, and allows replay and skip", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", error => errors.push(error));
  const asset = page.waitForResponse(response => response.url().endsWith("/models/gift-box.glb"));
  await page.goto("/");
  const intro = page.getByRole("dialog", { name: "A Tinybox gift opens" });
  await expect(intro).toBeVisible();
  expect((await asset).ok()).toBe(true);
  await expect(intro).toHaveAttribute("data-playing");
  await expect(intro).toBeHidden({timeout: 9000});
  await expect(page.getByRole("link", { name: "Shop gifts", exact: true }).last()).toBeVisible();
  await page.reload();
  await expect(intro).toBeHidden();
  await page.getByRole("button", { name: "Replay unboxing" }).click();
  await intro.getByRole("button", { name: "Skip intro" }).click();
  await expect(intro).toBeHidden();
  await expect(page.getByRole("button", { name: "Replay unboxing" })).toBeFocused();
  expect(errors).toEqual([]);
});

test("direct product, anchored Home and reduced motion avoid the 3D player", async ({page}) => {
  const models: string[] = [];
  page.on("request", request => { if (request.url().endsWith(".glb")) models.push(request.url()); });
  await page.goto("/shop/mini-hamper");
  await expect(page.getByRole("button", { name: "Add to bag" })).toBeVisible();
  await page.goto("/#occasions");
  await expect(page.locator("#occasions")).toBeInViewport();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", {name:"Replay unboxing"})).toHaveCount(0);
  await page.getByRole("link", { name: "View all gifts" }).click();
  await expect(page.getByRole("article")).toHaveCount(10);
  expect(models).toEqual([]);
});

test("the shop stays available if the model fails to load", async ({page}) => {
  await page.route("**/*.glb", route => route.abort());
  await page.goto("/");
  await expect(page.locator("dialog.unboxing")).toBeHidden({timeout: 5000});
  await page.locator(".hero-links").getByRole("link", {name: "Shop gifts"}).click();
  await expect(page).toHaveURL(/\/shop$/);
});

test("public pages reflow across phone, tablet and desktop widths", async ({ page }) => {
  test.setTimeout(65000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/","/shop","/shop/photo-calendars","/about","/reviews","/contact","/terms","/privacy"]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320,375,390,768,1024,1440,1920]) {
      await page.setViewportSize({ width, height: 812 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path+" "+width+"px").toBeLessThanOrEqual(0);
      if (path==="/") {
        const copy = await page.locator(".hero-text").boundingBox();
        expect(copy!.x).toBeGreaterThan(0);
        expect(copy!.x + copy!.width).toBeLessThan(width);
      }
    }
  }
});

test("phone reveal plays the compact 3D render and releases it after playback", async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  const assets: string[] = [];
  page.on("request", req => { if (req.url().endsWith(".glb")) assets.push(req.url()); });
  await page.goto("/");
  const intro = page.locator("dialog.unboxing");
  await expect(intro).toHaveAttribute("data-film");
  await expect(intro).toHaveAttribute("data-bloom");
  await expect(intro).toBeHidden();
  await expect(intro.locator("video")).not.toHaveAttribute("src");
  expect(assets).toEqual([]);
});

test("the closed box covers Home before any script runs, and only there", async ({page}) => {
  await page.route(url => url.pathname.endsWith(".js"), route => route.abort());
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const cover = page.locator("dialog.unboxing");
  await expect(cover).toBeVisible();
  await expect(cover).not.toHaveAttribute("open");
  // The page never shows first: the cover sits above the header.
  const top = await page.evaluate(() => document.elementFromPoint(innerWidth / 2, 20)?.closest("dialog") !== null);
  expect(top).toBe(true);
  // Fail-safe: without scripts it gives way on its own.
  await expect(cover).toBeHidden({ timeout: 9000 });
  await page.goto("/shop", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).not.toHaveAttribute("data-intro");
});
