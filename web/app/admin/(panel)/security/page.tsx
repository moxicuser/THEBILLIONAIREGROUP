import type { Metadata } from "next";
import { getAdminContext } from "@/lib/admin/auth";
import { formatShortDate } from "@/lib/admin/format";
import { removeFactor } from "./actions";
import { EnrollmentFlow } from "./enrollment-flow";

export const instant = false;

export const metadata: Metadata = { title: "Security" };

export default async function AdminSecurityPage() {
  const ctx = await getAdminContext();
  if (!ctx.configured || !ctx.staff) return null;

  const { data: factors } = await ctx.supabase.auth.mfa.listFactors();
  const { data: aal } = await ctx.supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  // The `totp` bucket only contains verified factors.
  const verified = factors?.totp ?? [];
  const enabled = verified.length > 0;

  return (
    <>
      <header className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Account</p>
          <h1>Security</h1>
        </div>
        <p className="admin-page-meta">
          {enabled ? "Two-factor enabled" : "Two-factor not set up"}
          {aal?.currentLevel ? ` · session ${aal.currentLevel.toUpperCase()}` : ""}
        </p>
      </header>

      <section className="admin-panel" aria-labelledby="mfa-title">
        <div className="admin-panel-head">
          <div>
            <p className="admin-eyebrow">Two-factor authentication</p>
            <h2 id="mfa-title">Authenticator app</h2>
          </div>
          <span className={`admin-badge admin-badge--${enabled ? "success" : "warn"}`}>
            {enabled ? "Enabled" : "Required"}
          </span>
        </div>

        <p className="admin-security-copy">
          Staff accounts should use a time-based one-time password (TOTP) from an
          authenticator app. Once enabled, every new session must confirm a current
          six-digit code before the console opens.
        </p>

        {enabled ? (
          <ul className="admin-list">
            {verified.map((factor) => (
              <li key={factor.id} className="admin-list-row">
                <div>
                  <strong>{factor.friendly_name ?? "Authenticator app"}</strong>
                  <span className="admin-cell-sub">
                    Added {formatShortDate(factor.created_at)}
                  </span>
                </div>
                <form action={removeFactor}>
                  <input type="hidden" name="factorId" value={factor.id} />
                  <button className="admin-btn admin-btn--ghost admin-btn--sm" type="submit">
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <EnrollmentFlow />
        )}

        {enabled ? (
          <p className="admin-form-note">
            Removing the only factor turns off the code prompt at sign-in. Trade
            security for convenience only with a deliberate decision.
          </p>
        ) : null}
      </section>

      <section className="admin-panel" aria-labelledby="session-title">
        <div className="admin-panel-head">
          <div>
            <p className="admin-eyebrow">Session</p>
            <h2 id="session-title">Current access</h2>
          </div>
        </div>
        <dl className="admin-dl">
          <div>
            <dt>Account</dt>
            <dd>{ctx.user.email}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{ctx.profile?.role}</dd>
          </div>
          <div>
            <dt>Assurance</dt>
            <dd>
              {aal?.currentLevel?.toUpperCase() ?? "—"} →{" "}
              {aal?.nextLevel?.toUpperCase() ?? "—"}
            </dd>
          </div>
        </dl>
        <p className="admin-form-note">
          Every order and inquiry update is written to the audit log with your user id.
        </p>
      </section>
    </>
  );
}
