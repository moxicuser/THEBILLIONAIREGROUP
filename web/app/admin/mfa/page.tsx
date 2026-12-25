import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/admin/auth";
import { signOut } from "@/app/admin/actions";
import { AdminSetupNotice } from "@/components/admin/admin-setup";
import { MfaForm } from "./mfa-form";

export const instant = false;

export const metadata: Metadata = { title: "Two-factor check" };

type Props = {
  searchParams: Promise<{ next?: string }>;
};

export default async function AdminMfaPage({ searchParams }: Props) {
  const params = await searchParams;
  const next = params.next?.startsWith("/admin") ? params.next : "/admin";

  const ctx = await getAdminContext();
  // Without Supabase there is no session to verify; show the setup screen
  // instead of redirecting (keeps the demo deployment readable).
  if (!ctx.configured) return <AdminSetupNotice />;
  if (!ctx.user) redirect("/admin/login");

  // If the account has no verified factor, or is already at AAL2, skip.
  const { data: aal } = await ctx.supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (!aal || aal.nextLevel !== "aal2" || aal.currentLevel === "aal2") {
    redirect("/admin");
  }

  const { data: factors } = await ctx.supabase.auth.mfa.listFactors();
  // The `totp` bucket only contains verified factors.
  const verified = factors?.totp ?? [];

  if (verified.length === 0) redirect("/admin");

  return (
    <main className="admin-auth">
      <section className="admin-auth-brand">
        <Link className="admin-brand" href="/admin">
          <span className="admin-brand-mark">TBG</span>
          <span className="admin-brand-name">
            The Billionaire Group
            <small>Operations console</small>
          </span>
        </Link>
        <div className="admin-auth-copy">
          <p className="admin-eyebrow">Step 2 of 2</p>
          <h1>Confirm it&apos;s you.</h1>
          <p>
            This account is protected with an authenticator app. Enter the current
            six-digit code to finish signing in.
          </p>
        </div>
        <p className="admin-auth-foot">Internal systems · Kigali, Rwanda</p>
      </section>

      <section className="admin-auth-panel">
        <div className="admin-auth-card">
          <p className="admin-eyebrow">Two-factor</p>
          <h2>Authenticator code.</h2>
          <MfaForm
            next={next}
            factors={verified.map((factor) => ({
              id: factor.id,
              friendly_name: factor.friendly_name,
            }))}
          />
          <form action={signOut} className="admin-mfa-signout">
            <button className="admin-link admin-link--button" type="submit">
              Sign in with a different account
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
