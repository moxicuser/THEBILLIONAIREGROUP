import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";
import { hasSupabaseEnv } from "@/lib/supabase/env";

// Reads searchParams (the post-login target), so let the route block.
export const instant = false;

export const metadata: Metadata = {
  title: "Sign in",
};

type Props = {
  searchParams: Promise<{ next?: string }>;
};

export default async function AdminLoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const next = params.next?.startsWith("/admin") ? params.next : "/admin";
  const configured = hasSupabaseEnv();

  return (
    <main className="admin-auth">
      <section className="admin-auth-brand">
        <Link className="admin-brand" href="/">
          <span className="admin-brand-mark">TBG</span>
          <span className="admin-brand-name">
            The Billionaire Group
            <small>Operations console</small>
          </span>
        </Link>
        <div className="admin-auth-copy">
          <p className="admin-eyebrow">Staff access</p>
          <h1>Run the counter and the corridor.</h1>
          <p>
            Orders, inquiries, catalogue and transport requests in one place. Every change
            is attributed and written to the audit trail.
          </p>
        </div>
        <p className="admin-auth-foot">
          Internal systems · Kigali, Rwanda
        </p>
      </section>

      <section className="admin-auth-panel">
        <div className="admin-auth-card">
          <p className="admin-eyebrow">Sign in</p>
          <h2>Welcome back.</h2>

          {configured ? (
            <LoginForm next={next} />
          ) : (
            <div className="admin-setup">
              <p className="admin-alert admin-alert--warn">
                Supabase is not configured yet, so staff sign-in is unavailable.
              </p>
              <p>Add these to <code>web/.env.local</code>, then restart the server:</p>
              <pre>{`NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...`}</pre>
              <p>
                Apply the migrations in <code>web/supabase/migrations</code>, create your
                user in Supabase Auth, then promote it:
              </p>
              <pre>{`update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');`}</pre>
              <Link className="admin-link" href="/">
                ← Back to the website
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
