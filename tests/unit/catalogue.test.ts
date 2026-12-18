import { describe, expect, it } from "vitest";
import {
  formats, getProduct, getVariant, productPriceSummary, products, readShopFilters,
  searchProducts, shopHref, shopResults,
} from "@/lib/catalogue";

const filters = (query: string) => readShopFilters(new URLSearchParams(query));
const browse = (query: string) => shopResults(filters(query));
const slugs = (query: string) => browse(query).results.map(({ product }) => product.slug);

describe("Tinybox catalogue", () => {
  it("keeps the two supplied price lists intact, including pack prices", () => {
    const prices = Object.fromEntries(products.map((product) => [
      product.slug, product.variants.map((variant) => variant.rupees),
    ]));
    expect(prices).toEqual({
      "photo-magazine": [249, 579, 119],
      polaroids: [5, 10, 13],
      "sticker-polaroids": [7],
      "photo-frames": [279, 339, 199, 249],
      "photo-calendars": [199, 149],
      "wall-posters": [39, 79, 399, 359],
      postcards: [15, 15, 15, 20],
      "custom-playing-cards": [249, 249, 249, 249],
      "photo-booth-strips": [89, 79, 89],
      "mini-hamper": [299],
    });
    expect(products.flatMap((p) => p.variants)).toHaveLength(29);
    expect(products.flatMap((p) => p.addOns)).toEqual([
      expect.objectContaining({ id: "easel", rupees: 50, addOn: true, variantIds: ["desk"] }),
    ]);
  });

  it("has stable product and option keys, a format and labelled images", () => {
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
    for (const product of products) {
      expect(product.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(formats.some(({ slug }) => slug === product.format)).toBe(true);
      expect(product.gallery[0]).toEqual(product.image);
      expect(product.image.alt.length).toBeGreaterThan(0);
      expect(typeof product.image.mockup).toBe("boolean");
      const ids = product.prices.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const variant of product.variants) {
        expect(getVariant(product, variant.id)).toBe(variant);
      }
    }
    expect(getProduct("polaroids")?.name).toBe("Instant prints");
    expect(getProduct("customised-gift-cards")).toBeUndefined();
  });

  it("distinguishes starting prices, fixed prices and extras", () => {
    const calendars = getProduct("photo-calendars")!;
    expect(getVariant(calendars, "easel")).toBeUndefined();
    expect(productPriceSummary(calendars.prices)).toBe("From ₹149");
    expect(productPriceSummary(calendars.addOns)).toBeUndefined();
    expect(productPriceSummary(getProduct("sticker-polaroids")!.prices)).toBe("From ₹7");
    expect(productPriceSummary(getProduct("custom-playing-cards")!.prices)).toBe("₹249");
    expect(productPriceSummary([])).toBeUndefined();
  });

  it("matches names, aliases, formats, occasions and variants case-insensitively", () => {
    expect(searchProducts("POSTER").map((p) => p.slug)).toContain("wall-posters");
    expect(searchProducts("anniversary").map((p) => p.slug)).toContain("photo-magazine");
    expect(searchProducts("Polaroid").map((p) => p.slug)).toContain("polaroids");
    expect(searchProducts("5x5 FRAME")).toEqual([getProduct("photo-frames")]);
    expect(searchProducts("Frames & posters")).toHaveLength(2);
    expect(searchProducts("   ")).toHaveLength(products.length);
    expect(searchProducts("zzzz-not-a-thing")).toHaveLength(0);
  });
});

describe("shop discovery", () => {
  it("combines search, format, product, occasion, size, pack and price inclusively", () => {
    const query = "q=combo&format=wall&category=wall-posters&occasion=birthday&size=a4&pack=12&min=399&max=399";
    const { results } = browse(query);
    expect(results).toHaveLength(1);
    expect(results[0].variants.map((item) => item.id)).toEqual(["a4-combo"]);
    expect(results[0].lowest).toBe(399);
  });

  it("never combines constraints from different options or standalone extras", () => {
    expect(slugs("q=poster&size=a4&pack=5")).toEqual([]);
    expect(slugs("category=wall-posters&pack=12&max=100")).toEqual([]);
    expect(slugs("category=photo-calendars&max=50")).toEqual([]);
    expect(slugs("category=photo-frames&size=a5")).toEqual([]);
    expect(slugs("q=pop-out&size=a4")).toEqual([]);
    expect(slugs("max=0")).toEqual([]);
    expect(slugs("min=100&max=90")).toEqual([]);
  });

  it("matches either selected value within one facet, and sorts by the matching price", () => {
    expect(slugs("pack=12&pack=25&sort=price-asc")).toEqual(["custom-playing-cards", "wall-posters"]);
    expect(slugs("pack=12&pack=25&sort=price-desc")).toEqual(["wall-posters", "custom-playing-cards"]);
    expect(slugs("format=wall&sort=name")).toEqual(["photo-frames", "wall-posters"]);
    expect(slugs("format=hampers&occasion=wedding&occasion=friendship")).toEqual(["mini-hamper"]);
  });

  it("round-trips shared links and bounds unknown or duplicate filters", () => {
    const parsed = filters("q=cards+%26+calendars&format=paper&pack=2&pack=2&pack=25&min=0&max=500&sort=price-desc&page=4");
    expect(parsed.pack).toEqual(["2", "25"]);
    expect(filters(shopHref(parsed).split("?")[1])).toEqual(parsed);
    expect(shopHref(filters("category=xyz&sort=bogus&format=bad&size=x&min=-1&max=NaN&page=-4"))).toBe("/shop");
    expect(filters("q=" + "x".repeat(500)).q).toHaveLength(80);
    expect(browse("page=999")).toMatchObject({ page: 1, pageCount: 1, total: 10 });
    expect(slugs("")).toHaveLength(10);
  });
});
