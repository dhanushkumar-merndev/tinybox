import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

/**
 * Service-role client — bypasses RLS. AGENTS.md §4: isolated to the
 * enquiry intake module; never import from client code or admin UI.
 */
export function createSupabaseServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !key) return null;
  return createClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const isEnquiryIntakeConfigured = Boolean(supabaseUrl && process.env.SUPABASE_SERVICE_ROLE_KEY);
