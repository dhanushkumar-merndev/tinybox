import { z } from "zod";
import { products } from "@/lib/catalogue";
import { occasions } from "@/lib/whatsapp";

/**
 * Shared client + server validation for website enquiries (AGENTS.md §1, §4).
 * Bounded lengths everywhere; at least one contact method; explicit consent.
 */
const productSlugs = products.map((p) => p.slug) as [string, ...string[]];

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Please keep this under ${max} characters.`)
    .optional()
    .transform((v) => (v ? v : undefined));

/** Permissive international phone: digits, spaces, +, -, (), 7–15 digits. */
const phone = z
  .string()
  .trim()
  .max(20)
  .refine((v) => /^\+?[\d\s\-()]+$/.test(v) && (v.match(/\d/g)?.length ?? 0) >= 7 && (v.match(/\d/g)?.length ?? 0) <= 15, {
    message: "Enter a valid phone number, including the country code if outside India.",
  });

export const enquirySchema = z
  .object({
    name: z.string().trim().min(1, "Please tell us your name.").max(120),
    phone: phone.optional().or(z.literal("").transform(() => undefined)),
    email: z
      .email("Enter a valid email address.")
      .max(254)
      .optional()
      .or(z.literal("").transform(() => undefined)),
    productSlug: z.enum(productSlugs).optional().or(z.literal("").transform(() => undefined)),
    quantity: z.coerce
      .number()
      .int("Quantity must be a whole number.")
      .min(1, "Quantity must be at least 1.")
      .max(9999)
      .optional()
      .or(z.literal("").transform(() => undefined)),
    occasion: z.enum(occasions).optional().or(z.literal("").transform(() => undefined)),
    requiredDate: z.iso.date("Choose a valid date.").optional().or(z.literal("").transform(() => undefined)),
    message: z.string().trim().max(4000, "Please keep your message under 4000 characters.").default(""),
    consent: z.literal(true, { error: "Please agree so we can contact you about your enquiry." }),
    idempotencyKey: z.uuid(),
    /** Honeypot — must stay empty. */
    website: z.string().max(0).optional(),
    source: optionalText(120),
  })
  .refine((d) => d.phone || d.email, {
    message: "Add a phone number or an email so we can reply.",
    path: ["phone"],
  });

export type EnquiryInput = z.input<typeof enquirySchema>;
export type Enquiry = z.output<typeof enquirySchema>;

/** Field → first error message, for form display. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
