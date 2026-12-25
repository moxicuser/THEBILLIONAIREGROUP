import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "@/lib/supabase/env";

/**
 * Cookie-bound Supabase client for Server Components, Server Actions and Route
 * Handlers. Returns null when Supabase is not configured so callers can show a
 * setup notice instead of crashing.
 *
 * Always create a new client per request. The public/anonymous client in
 * `public.ts` is separate and does not read cookies.
 */
export async function createServerSupabase() {
  // Supabase's auth session loader reads Date.now() internally. With Cache
  // Components, calling io() first excludes this (and the admin auth tree)
  // from prerendering and runtime prefetching, where cookies() alone is not
  // enough to guard a synchronous time read.
  await io();

  // Read cookies first so admin routes are always request-time, even when
  // Supabase env vars are absent (build-time setup screens must not be cached).
  const cookieStore = await cookies();
  const env = getSupabaseEnv();
  if (!env) return null;

  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // The proxy refreshes the session, so this is safe to ignore.
        }
      },
    },
  });
}
