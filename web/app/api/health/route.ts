import { hasSupabaseAdminEnv } from "@/lib/supabase/env";

/**
 * Lightweight uptime/dependency check for external monitoring.
 * Returns 200 when the app and Supabase REST are reachable, 503 if the DB fails.
 */
export async function GET() {
  let db: "ok" | "error" | "unconfigured" = "unconfigured";

  if (hasSupabaseAdminEnv()) {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const url = new URL("/rest/v1/settings", process.env.NEXT_PUBLIC_SUPABASE_URL);
    url.searchParams.set("select", "key");
    url.searchParams.set("limit", "1");
    try {
      const res = await fetch(url, {
        headers: { apikey: key!, Authorization: `Bearer ${key}` },
        cache: "no-store",
      });
      db = res.ok ? "ok" : "error";
    } catch {
      db = "error";
    }
  }

  return Response.json(
    { status: db === "error" ? "degraded" : "ok", db },
    {
      status: db === "error" ? 503 : 200,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
