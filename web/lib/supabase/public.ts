import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/supabase/env";

/**
 * Anonymous Supabase client for public, read-only data (published catalogue,
 * gallery, delivery zones). Uses the anon key so RLS applies. Returns null when
 * Supabase is not configured, which lets data loaders fall back to demo content.
 */
export function createPublicClient(): SupabaseClient | null {
  const env = getSupabaseEnv();
  if (!env) return null;

  return createClient(env.url, env.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
