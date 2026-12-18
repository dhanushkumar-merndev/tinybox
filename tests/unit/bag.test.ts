import { describe, expect, it } from "vitest";
import { MAX_QUANTITY, orderDraft, priceItem, putLine, restoreBag, subtotal } from "@/lib/bag";
import { products } from "@/lib/catalogue";
import { site } from "@/lib/site";

const print = { slug: "polaroids", variantId: "standard", quantity: 2 };
const calendar = { slug: "photo-calendars", variantId: "desk", quantity: 2, addOnId: "easel" };
const magazine = { slug: "photo-magazine", variantId: "a5", quantity: 1 };
const hamper = { slug: "mini-hamper", variantId: "hamper", quantity: 1 };

describe("gift bag", () => {
  it("prices all listed variants by item or whole pack", () => {
    const variants = products.flatMap((p) => p.variants.map((v) => [p.slug, v.id, v.rupees] as const));
    expect(variants).toHaveLength(29);
    for (const [slug, variantId, price] of variants) {
      expect(priceItem({ slug, variantId, quantity: 3 })?.rupees).toBe(3 * price);
    }
    expect(priceItem({ slug: "wall-posters", variantId: "a4-combo", quantity: 2 })?.rupees).toBe(798);
  });

  it("prices the easel per desk calendar only", () => {
    expect(priceItem(calendar)?.rupees).toBe(498);
    expect(priceItem({ ...calendar, variantId: "a3" })).toBeUndefined();
    expect(priceItem({ ...calendar, variantId: "easel" })).toBeUndefined();
    expect(priceItem({ ...hamper, addOnId: "easel" })).toBeUndefined();
  });

  it("drops obsolete selections, invalid quantities and unrecognised occasions", () => {
    const invalid = [0, -2, 1.2, 10000, null, "1", "1e3"].map((quantity) => ({ ...print, quantity }));
    expect(restoreBag(JSON.stringify([
      null, false, {}, ...invalid, { ...print, slug: "gone" }, { ...print, variantId: "desk" },
      { ...print, occasion: "personal text" }, print,
    ]))).toEqual([priceItem(print)]);
    for (const saved of ["{", "null", "1", null, "{}", ""]) expect(restoreBag(saved)).toEqual([]);
  });

  it("rebuilds prices and keeps only public choices when restoring a session", () => {
    const saved = { ...print, rupees: 0, product: { name: "Fake" }, phone: "1234567890", notes: "private" };
    const restored = restoreBag(JSON.stringify([saved]));
    expect(restored[0].item).toEqual(print);
    expect(subtotal(restored)).toBe("₹20");
    const draft = new URL(orderDraft(restored).href).searchParams.get("text");
    expect(draft).not.toMatch(/Fake|1234567890|private/);
  });

  it("merges only identical variants, extras and occasions, including edits", () => {
    const line = priceItem(print)!;
    const different = priceItem({ ...print, occasion: "Wedding" })!;
    const other = priceItem({ ...print, variantId: "large" })!;
    const current = putLine([line, different], line)!;
    expect(current.map((item) => item.item.quantity)).toEqual([4, 2]);
    const changed = putLine(current, other, line.key)!;
    expect(changed).toEqual([other, different]);
    const combined = putLine(changed, different, other.key)!;
    expect(combined).toHaveLength(1);
    expect(combined[0].item.quantity).toBe(4);
    expect(putLine([priceItem(calendar)!], priceItem({ ...calendar, addOnId: undefined })!)).toHaveLength(2);
  });

  it("preserves the previous bag on an invalid merged quantity", () => {
    const full = priceItem({ ...print, quantity: MAX_QUANTITY })!;
    const first = [full];
    expect(putLine(first, priceItem(print)!)).toBeUndefined();
    expect(first[0].item.quantity).toBe(MAX_QUANTITY);
  });

  it("keeps starting prices indicative throughout the order", () => {
    const rows = restoreBag(JSON.stringify([hamper, { slug: "sticker-polaroids", variantId: "sticker", quantity: 5 }]));
    expect(subtotal(rows)).toBe("From ₹334");
    const text = new URL(orderDraft(rows).href).searchParams.get("text");
    expect(text).toContain("From ₹35");
    expect(text).toContain("Estimated subtotal From ₹334");
  });

  it("hands off the chosen configuration and subtotal, omitting unpublished links", () => {
    const rows = restoreBag(JSON.stringify([magazine, { ...print, occasion: "Birthday" }, hamper]));
    const draft = new URL(orderDraft(rows).href);
    expect(draft.origin + draft.pathname).toBe("https://wa.me/917353779197");
    const text = draft.searchParams.get("text");
    expect(text).toContain("2 × Instant prints (Standard print) · Birthday — ₹20");
    expect(text).toContain("A5 magazine, 8 pages");
    expect(text).toContain("Estimated subtotal ₹568");
    if (!site.hasPublicDomain) expect(text).not.toContain("/shop/");
    const withExtra = new URL(orderDraft([priceItem(calendar)!]).href);
    expect(withExtra.searchParams.get("text")).toContain("2027 desk calendar) + Easel");
  });

  it("keeps a long draft intact for copy and paste", () => {
    const all = products.flatMap((p) => p.variants.map((v) => ({ slug: p.slug, variantId: v.id, quantity: 1 })));
    const rows = restoreBag(JSON.stringify(all));
    const draft = orderDraft(rows);
    expect(draft.href).toBe("https://wa.me/917353779197");
    for (const row of rows) expect(draft.copy).toContain(row.variant.label);
    expect(draft.copy).toContain(`Estimated subtotal ${subtotal(rows)}`);
  });
});
