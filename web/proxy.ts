import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

/**
 * Refreshes the Supabase auth session for admin routes, gates `/admin/*`
 * behind a signed-in user, and sends sessions that still owe a two-factor
 * challenge to `/admin/mfa`. Role checks happen in the admin panel layout (and
 * in every Server Action), because they need a database read.
 */
export async function proxy(request: NextRequest) {
  const env = getSupabaseEnv();
  if (!env) return NextResponse.next();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;
  const isLogin = pathname === "/admin/login";
  const isMfa = pathname === "/admin/mfa";

  if (!user && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    return withSessionCookies(NextResponse.redirect(url), response);
  }

  if (user && isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return withSessionCookies(NextResponse.redirect(url), response);
  }

  // Accounts with a verified authenticator owe an AAL2 challenge. Redirect
  // before rendering so the browser gets a real 307 instead of a streamed
  // client-side redirect. This decodes the session JWT locally; no network.
  if (user && !isLogin && !isMfa) {
    const { data: aal } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

    if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/mfa";
      url.search = "";
      url.searchParams.set("next", `${pathname}${search}`);
      return withSessionCookies(NextResponse.redirect(url), response);
    }
  }

  return response;
}

/** Keep refreshed auth cookies when issuing a redirect from the proxy. */
function withSessionCookies(redirect: NextResponse, source: NextResponse) {
  for (const cookie of source.cookies.getAll()) {
    redirect.cookies.set(cookie);
  }
  return redirect;
}

export const config = {
  matcher: ["/admin/:path*"],
};
