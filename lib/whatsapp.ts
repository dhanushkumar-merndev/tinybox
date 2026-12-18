import { site } from "./site";

export type WhatsAppContext = {
  productName?: string;
  productPath?: string;
  quantity?: number;
  occasion?: string;
  sizes?: string;
  sheetCount?: number;
  neededBy?: string; // YYYY-MM-DD
};

/**
 * Builds a user-initiated wa.me link. Only non-sensitive order context is
 * encoded (AGENTS.md §6): no names, phone numbers or free-text notes.
 * Opening the link never sends a message automatically.
 */
export function whatsappHref(ctx: WhatsAppContext = {}) {
  const lines: string[] = [];
  if (ctx.productName) {
    lines.push(`Hi ${site.name}! I'd like to order: ${ctx.productName}.`);
  } else {
    lines.push(`Hi ${site.name}! I'd like to know more about your personalized gifts.`);
  }
  if (ctx.quantity && Number.isInteger(ctx.quantity) && ctx.quantity > 0) {
    lines.push(`Quantity: ${Math.min(ctx.quantity, 9999)}`);
  }
  if (ctx.occasion) lines.push(`Occasion: ${ctx.occasion.slice(0, 60)}`);
  const sizes = ctx.sizes?.trim();
  if (sizes) lines.push(`Sizes required: ${sizes.slice(0, 60)}`);
  if (ctx.sheetCount && Number.isInteger(ctx.sheetCount) && ctx.sheetCount > 0 && ctx.sheetCount <= 9999) {
    lines.push(`Sheet count: ${ctx.sheetCount}`);
  }
  if (ctx.neededBy && /^\d{4}-\d{2}-\d{2}$/.test(ctx.neededBy)) {
    lines.push(`Needed by: ${formatDate(ctx.neededBy)}`);
  }
  if (ctx.productPath && site.hasPublicDomain) {
    lines.push(new URL(ctx.productPath, site.url).toString());
  }
  return chatLink(lines.join("\n"));
}

/** Keep an overlong order intact for copying rather than truncating a gift. */
export function orderLink(summary: string) {
  const href = chatLink(summary);
  const plainChat = `https://wa.me/${site.contact.whatsapp}`;
  return href.length > 1_900
    ? { href: plainChat, copy: summary }
    : { href, copy: undefined };
}

function chatLink(message: string) {
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`;
}

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Occasions offered in the enquiry panel — generic gifting moments. */
export const occasions = [
  "Birthday",
  "Anniversary",
  "Wedding",
  "Friendship",
  "Festival",
  "Just because",
  "Fully customize",
] as const;
