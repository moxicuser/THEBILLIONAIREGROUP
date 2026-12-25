import Link from "next/link";

export function AdminSetupNotice() {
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
          <p className="admin-eyebrow">Setup required</p>
          <h1>The console is not connected yet.</h1>
          <p>
            The public site is running on demo content. Connect Supabase to enable staff
            sign-in, orders, inquiries and the audit trail.
          </p>
        </div>
        <p className="admin-auth-foot">Internal systems · Kigali, Rwanda</p>
      </section>

      <section className="admin-auth-panel">
        <div className="admin-auth-card">
          <p className="admin-eyebrow">Configuration</p>
          <h2>Three steps to go live.</h2>
          <ol className="admin-setup-steps">
            <li>
              <strong>Add environment variables</strong>
              <p>Create <code>web/.env.local</code> with:</p>
              <pre>{`NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...`}</pre>
              <p>The service-role key stays server-side; never expose it to the browser.</p>
            </li>
            <li>
              <strong>Apply migrations</strong>
              <p>
                Run <code>supabase db push</code> or execute the SQL in{" "}
                <code>web/supabase/migrations</code> in order.
              </p>
            </li>
            <li>
              <strong>Create a staff user and promote it</strong>
              <p>Add the user in Supabase Auth, then run:</p>
              <pre>{`update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');`}</pre>
            </li>
          </ol>
          <div className="admin-setup-actions">
            <Link className="admin-btn admin-btn--primary" href="/admin/login">
              Try sign-in
            </Link>
            <Link className="admin-link" href="/">
              ← Back to the website
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
