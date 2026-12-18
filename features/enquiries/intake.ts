import "server-only";
import { getProduct } from "@/lib/catalogue";
import { createSupabaseServiceClient } from "@/lib/supabase/service";
import type { Enquiry } from "./schema";

/** Bump when the privacy notice wording changes. */
export const PRIVACY_VERSION = "2026-12-18";

export type IntakeResult =
  | { ok: true; reference: string; duplicate: boolean }
  | { ok: false; error: "unavailable" | "unexpected" };

/**
 * Persists an enquiry. Idempotent on `idempotencyKey`: a retried submission
 * returns the original reference instead of creating a duplicate lead.
 */
export async function recordEnquiry(input: Enquiry, meta: { source?: string }): Promise<IntakeResult> {
  const db = createSupabaseServiceClient();
  if (!db) return { ok: false, error: "unavailable" };

  const product = input.productSlug ? getProduct(input.productSlug) : undefined;

  const { data, error } = await db
    .from("enquiries")
    .insert({
      name: input.name,
      phone: input.phone ?? null,
      email: input.email ?? null,
      // Catalogue is static until it moves to the database; keep a snapshot.
      product_id: null,
      variant_id: null,
      product_snapshot: product ? { slug: product.slug, name: product.name } : null,
      quantity: input.quantity ?? null,
      occasion: input.occasion ?? null,
      required_date: input.requiredDate ?? null,
      message: input.message,
      consent_at: new Date().toISOString(),
      privacy_version: PRIVACY_VERSION,
      source: (input.source ?? meta.source ?? "website").slice(0, 120),
      idempotency_key: input.idempotencyKey,
    })
    .select("public_reference")
    .single();

  if (!error && data) return { ok: true, reference: data.public_reference, duplicate: false };

  // Unique violation on idempotency_key → return the existing reference.
  if (error?.code === "23505") {
    const existing = await db
      .from("enquiries")
      .select("public_reference")
      .eq("idempotency_key", input.idempotencyKey)
      .maybeSingle();
    if (existing.data) return { ok: true, reference: existing.data.public_reference, duplicate: true };
  }

  // Log the code only — never the payload (PII).
  console.error("enquiry_insert_failed", { code: error?.code });
  return { ok: false, error: "unexpected" };
}
