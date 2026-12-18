import { formatINR, getProduct, getVariant, type Product, type ProductVariant } from "./catalogue";
import { site } from "./site";
import { occasions, orderLink } from "./whatsapp";

export const MAX_QUANTITY = 9999;
export const BAG_KEY = "tinybox.bag.v1";

/** Only these customer choices belong in the browser session. */
export type BagItem = {
  slug: string;
  variantId: string;
  quantity: number;
  addOnId?: string;
  occasion?: string;
};

export type BagLine = {
  key: string;
  item: BagItem;
  product: Product;
  variant: ProductVariant;
  addOn?: ProductVariant;
  rupees: number;
  from: boolean;
};

export function addOnsFor(product: Product, variantId: string) {
  return product.addOns.filter((addon) => !addon.variantIds || addon.variantIds.includes(variantId));
}

/** Resolve even restored selections against today's variants and prices. */
export function priceItem(input: unknown): BagLine | undefined {
  if (!input || typeof input !== "object") return;
  const { slug, variantId, quantity, addOnId, occasion } = input as Partial<BagItem>;
  if (!slug || !variantId || !quantity || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) return;
  const product = getProduct(slug);
  if (!product) return;
  const variant = getVariant(product, variantId);
  if (!variant) return;
  const addOn = addOnsFor(product, variantId).find((item) => item.id === addOnId);
  if (addOnId !== undefined && !addOn) return;
  if (occasion !== undefined && !occasions.some((choice) => choice === occasion)) return;

  return {
    key: JSON.stringify([slug, variantId, addOnId, occasion]),
    item: { slug, variantId, quantity, addOnId, occasion },
    product,
    variant,
    addOn,
    rupees: quantity * (variant.rupees + (addOn?.rupees ?? 0)),
    from: Boolean(variant.from || addOn?.from),
  };
}

/** Editing a line into an existing configuration combines their quantities. */
export function putLine(lines: BagLine[], line: BagLine, replacingKey?: string): BagLine[] | undefined {
  const same = lines.find((other) => other.key === line.key && other.key !== replacingKey);
  if (same) {
    const merged = priceItem({ ...line.item, quantity: same.item.quantity + line.item.quantity });
    if (!merged) return;
    return lines.filter((other) => other.key !== replacingKey).map((other) => other === same ? merged : other);
  }
  if (replacingKey) return lines.map((other) => other.key === replacingKey ? line : other);
  return [...lines, line];
}

export function restoreBag(saved: string | null) {
  let lines: BagLine[] = [];
  if (!saved) return lines;
  try {
    const items: unknown = JSON.parse(saved);
    if (Array.isArray(items)) {
      for (const item of items) {
        const line = priceItem(item);
        if (line) lines = putLine(lines, line) ?? lines;
      }
    }
  } catch {
    // Corrupt or obsolete session values must not prevent shopping.
  }
  return lines;
}

export function subtotal(lines: BagLine[]) {
  const rupees = lines.reduce((sum, line) => sum + line.rupees, 0);
  return `${lines.some((line) => line.from) ? "From " : ""}${formatINR(rupees)}`;
}

export function orderDraft(lines: BagLine[]) {
  const message = [`Hi ${site.name}! I'd like to order these gifts 🎁`, ""];
  for (const line of lines) {
    const { product, item, variant, addOn } = line;
    const name = variant.label === product.name ? product.name : `${product.name} (${variant.label})`;
    const extra = addOn ? ` + ${addOn.label}` : "";
    const occasion = item.occasion ? ` · ${item.occasion}` : "";
    message.push(`${item.quantity} × ${name}${extra}${occasion} — ${subtotal([line])}`);
    if (site.hasPublicDomain) message.push(new URL(`/shop/${product.slug}`, site.url).toString());
  }
  message.push("", `Estimated subtotal ${subtotal(lines)}`, "Please confirm the final price and delivery details.");
  return orderLink(message.join("\n"));
}
