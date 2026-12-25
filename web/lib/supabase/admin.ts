import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdminEnv } from "@/lib/supabase/env";

/**
 * Server-only privileged client. Use for trusted server operations that cannot
 * be performed with the anon key (order creation, webhooks, admin jobs).
 * Never import this into client components.
 */
export function createAdminClient(): SupabaseClient | null {
  const env = getSupabaseAdminEnv();
  if (!env) return null;

  return createClient(env.url, env.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
