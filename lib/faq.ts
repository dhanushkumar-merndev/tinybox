import { policy, site } from "./site";

/** Every answer here is sourced from owner-confirmed information. */
export const faqs = [
  {
    q: "How do I place an order?",
    a: `Choose a gift and select Order on WhatsApp, or add several gifts to your bag and check out together. Review the draft and send it to ${site.contact.phoneDisplay}. We’ll confirm the price and timing in the chat.`,
  },
  {
    q: "How much does it cost?",
    a: policy.pricing,
  },
  {
    q: "How long does delivery take?",
    a: `${policy.turnaround.map((t) => `${t.region}: ${t.time}`).join(". ")}. ${policy.turnaroundNote}`,
  },
  {
    q: "What are the shipping charges?",
    a: policy.shipping.map(({ label, detail }) => `${label}: ${detail}`),
  },
  {
    q: "Do you deliver outside Bengaluru?",
    a: "Yes — we ship all over India.",
  },
  {
    q: "Can I cancel or return my order?",
    a: `${policy.cancellation} Because every piece is personalized, please check your details carefully before confirming.`,
  },
] as const;
