/** Keep preview and local development links out of customer drafts. */
function publicOrigin(value?: string) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return;
    const host = url.hostname.replace(/\.$/, "");
    if (!host.includes(".") || host.endsWith(".localhost") || host.endsWith(".local")
      || /^\d+\.\d+\.\d+\.\d+$/.test(host)) return;
    return url.origin;
  } catch {
    return;
  }
}

const origin = publicOrigin(process.env.NEXT_PUBLIC_SITE_URL);
/**
 * Public business information — confirmed by the owner on 2026-11-28.
 * Sources: References/ business card, Instagram @tinybox.x, owner answers.
 * Do not add details that are not confirmed here.
 */
export const site = {
  name: "Tinybox",
  tagline: "Personalized memories, beautifully made.",
  secondaryLine: "Made for moments",
  established: 2025,
  monogram: "A&S", // shown on the About page only (owner instruction)
  description:
    "Tinybox makes personalized photo gifts in Bengaluru — photo magazines, instant prints, wall posters, frames and keepsakes, shipped across India.",
  /** No domain is owned yet. Set NEXT_PUBLIC_SITE_URL once one is registered. */
  url: origin ?? "http://localhost:3000",
  hasPublicDomain: Boolean(origin),
  location: "Bengaluru, India",
  contact: {
    email: "tinybox1726.x@gmail.com",
    phoneDisplay: "+91 73537 79197",
    phoneHref: "+917353779197",
    /** International format, digits only (wa.me). Confirmed as WhatsApp. */
    whatsapp: "917353779197",
  },
  instagram: { handle: "@tinybox.x", href: "https://www.instagram.com/tinybox.x/" },
  /** Owner-approved claims. */
  claims: {
    orders: "100+ orders completed",
    shipping: "Shipping all over India",
  },
} as const;

/** Owner-confirmed delivery & order policy (2026-11-28). */
export const policy = {
  turnaround: [
    { region: "Within Bengaluru", time: "2–3 days" },
    { region: "Outside Bengaluru", time: "4–5 days" },
  ],
  turnaroundNote: "Delivery times are counted from when your order is confirmed.",
  shipping: [
    { label: "Shipping", detail: "All over India" },
    { label: "Delivery Charges", detail: "₹45 in Bengaluru and ₹70 outside Bengaluru" },
    { label: "Free Delivery", detail: "On orders above ₹499" },
  ],
  cancellation: "Orders cannot be returned or cancelled once they are confirmed.",
  pricing: "See the product page for listed prices. We confirm the final quote on WhatsApp based on your options and quantity.",
} as const;

export const primaryNav = [
  { label: "Home", href: "/" },
  { label: "Shop gifts", href: "/shop" },
  { label: "Occasions", href: "/#occasions" },
  { label: "Reviews", href: "/reviews" },
  { label: "Our story", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const policyNav = [
  { label: "Delivery & orders", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
] as const;
