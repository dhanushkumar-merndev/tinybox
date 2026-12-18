import { expect, test, type Locator } from "@playwright/test";

async function readDraft(link: Locator) {
  await expect(link).toHaveAttribute("href", /^https:\/\/wa\.me\/917353779197\?text=/);
  await expect(link).toHaveAttribute("target", "_blank");
  const href = await link.getAttribute("href");
  return new URL(href!).searchParams.get("text");
}

test("filtered packs survive reload and carry their variant, price and occasion into quick order", async ({ page }) => {
  await page.goto("/shop");
  const main = page.getByRole("main");
  const search = main.getByRole("searchbox", { name: "Search gifts" });
  await search.fill("combo");
  await expect(page).toHaveURL(/q=combo/);

  const filters = main.getByRole("button", { name: /^Filters/ });
  await filters.press("Enter");
  const sheet = page.getByRole("dialog", { name: "Filter gifts" });
  await sheet.getByRole("spinbutton", { name: /Minimum/ }).fill("399");
  const maximum = sheet.getByRole("spinbutton", { name: /Maximum/ });
  await maximum.fill("300");
  await expect(sheet.getByRole("alert")).toBeVisible();
  await expect(sheet.getByRole("button", { name: /^Show / })).toBeDisabled();
  await maximum.fill("399");
  await sheet.getByRole("checkbox", { name: "Birthday" }).check();
  await sheet.getByRole("checkbox", { name: "Pack of 12" }).check();
  await sheet.getByRole("button", { name: "Show 1 gift", exact: true }).click();
  await expect(sheet).toBeHidden();
  await expect(filters).toBeFocused();
  await expect(page).toHaveURL(/pack=12/);

  await page.reload();
  await expect(search).toHaveValue("combo");
  await expect(main.getByRole("article")).toHaveCount(1);
  await expect(main.getByRole("article")).toContainText("₹399");
  await main.getByRole("link", { name: /Wall posters/ }).click();

  const choices = main.getByRole("form", { name: /Choose your Wall posters/ });
  await expect(choices.getByRole("radio", { name: /A4 combo, 12 posters/ })).toBeChecked();
  await expect(choices.getByRole("combobox", { name: /Occasion/ })).toHaveText("Birthday");
  await choices.getByRole("button", { name: "Increase quantity" }).click();
  const draft = await readDraft(choices.getByRole("link", { name: /Order on WhatsApp/ }));
  expect(draft).toContain("2 × Wall posters (A4 combo, 12 posters) · Birthday — ₹798");
  expect(draft).toContain("Estimated subtotal ₹798");
  await page.goBack();
  await expect(main.getByRole("article")).toHaveCount(1);
  await main.getByRole("button", { name: "Clear all" }).click();
  await expect(main.getByRole("article")).toHaveCount(10);
});

test("a multi-item bag survives a reload, edits and an intercepted WhatsApp checkout", async ({ page, context }) => {
  // Catch the first request from the external tab before it can leave the browser.
  await context.route("https://wa.me/**", (route) => route.fulfill({ contentType: "text/plain", body: "Draft preview" }));
  await page.goto("/shop/photo-calendars?variant=a3");
  const choices = page.getByRole("form", { name: /Choose your 2027 photo calendar/ });
  await expect(choices.getByRole("radio", { name: /A3 poster calendar/ })).toBeChecked();
  await choices.getByRole("radio", { name: /desk calendar/ }).check();
  const quantity = choices.getByRole("textbox", { name: "Quantity" });
  const add = page.getByRole("button", { name: "Add to bag" });
  await quantity.fill("0");
  await expect(choices.getByRole("alert")).toBeVisible();
  await expect(add).toBeDisabled();
  await quantity.fill("2");
  await choices.getByRole("checkbox", { name: /Easel/ }).check();
  await expect(choices.getByRole("status")).toHaveText("₹498");
  await add.press("Enter");
  const bag = page.getByRole("dialog", { name: "Your gift bag" });
  await expect(bag).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(add).toBeFocused();

  await page.goto("/shop/mini-hamper");
  await expect(page.getByRole("button", { name: "Open gift bag, 2 items" })).toBeVisible();
  await add.click();
  await expect(bag.getByText("₹797", { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Open gift bag, 3 items" }).click();
  await bag.getByRole("button", { name: "Edit 2027 photo calendar" }).click();
  await bag.getByRole("radio", { name: /A3 poster calendar/ }).check();
  await expect(bag.getByRole("checkbox", { name: /Easel/ })).toHaveCount(0);
  await bag.getByRole("button", { name: "Save changes" }).click();
  await expect(bag.getByText("₹597", { exact: true })).toBeVisible();

  const checkout = bag.getByRole("link", { name: /Checkout on WhatsApp/ });
  const message = await readDraft(checkout);
  expect(message).toContain("2 × 2027 photo calendar (2027 A3 poster calendar) — ₹298");
  expect(message).toContain("1 × Mini hamper");
  expect(message).toContain("Estimated subtotal ₹597");
  expect(message).not.toContain("Easel");
  const tab = context.waitForEvent("page");
  await checkout.click();
  const preview = await tab;
  await expect(preview.getByText("Draft preview")).toBeVisible();
  await preview.close();

  await expect(bag.getByRole("listitem")).toHaveCount(2);
  await bag.getByRole("button", { name: "Remove Mini hamper" }).click();
  await expect(bag.getByRole("listitem")).toHaveCount(1);
  await bag.getByRole("button", { name: "Remove 2027 photo calendar" }).click();
  await expect(bag.getByRole("heading", { name: "Your bag is empty" })).toBeVisible();
  await expect(checkout).toHaveCount(0);
});

test("narrow-screen search recovery, keyboard zoom and starting prices", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/shop?q=nothing-matches-this");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "No gifts match your selection." })).toBeVisible();
  await main.getByRole("button", { name: "Show all gifts" }).click();
  const sort = main.getByRole("combobox", { name: "Sort gifts by" });
  await sort.click();
  await page.getByRole("option", { name: "Price, low to high" }).click();
  await expect(sort).toHaveText("Price, low to high");
  await expect(sort).toHaveAttribute("aria-expanded", "false");
  await expect(main.getByRole("article").first()).toContainText("Instant prints");
  await main.getByRole("link", { name: /Sticker prints/ }).click();
  const gallery = main.getByRole("group", { name: "Product gallery" });
  const image = gallery.getByRole("button", { name: /View larger image/ });
  await image.press("Enter");
  const viewer = page.getByRole("dialog", { name: "Larger product image" });
  await viewer.getByRole("button", { name: "Zoom in" }).press("Enter");
  await expect(viewer.getByRole("button", { name: "Zoom out" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(image).toBeFocused();

  const add = main.getByRole("button", { name: "Add to bag" });
  const bag = page.getByRole("dialog", { name: "Your gift bag" });
  await add.click();
  await bag.getByRole("button", { name: "Continue shopping" }).click();
  await add.click();
  await expect(bag.getByRole("listitem")).toHaveCount(1);
  const draft = await readDraft(bag.getByRole("link", { name: /Checkout on WhatsApp/ }));
  expect(draft).toContain("Estimated subtotal From ₹14");
  expect(await bag.evaluate((panel) => panel.scrollWidth <= panel.clientWidth)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(bag).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("gallery and menu stay usable through a tablet rotation", async ({page}) => {
  await page.setViewportSize({width: 768, height: 1024});
  await page.goto("/shop/photo-booth-strips");
  await page.getByRole("button", {name: "Open menu"}).click();
  await expect(page.getByRole("dialog", {name: "Menu"})).toBeVisible();
  await page.setViewportSize({width: 1024, height: 768});
  await expect(page.locator("dialog.mobile-menu")).not.toHaveAttribute("open");
  const gallery = page.getByRole("group", {name:"Product gallery"});
  await gallery.getByRole("button", {name:"View image 2 of 2"}).click();
  await expect(gallery.getByRole("img")).toHaveAttribute("alt", /three-image strips/);
  await gallery.getByRole("button", {name:/View larger image/}).click();
  const dialog = page.getByRole("dialog", {name:"Larger product image"});
  await page.keyboard.press("ArrowLeft");
  await expect(dialog).toContainText("1 / 2");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
