import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/admin/actions";
import { AdminSetupNotice } from "@/components/admin/admin-setup";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminContext, getAssuranceStatus } from "@/lib/admin/auth";

// Auth reads cookies and the profile row on every request.
export const instant = false;

export default async function AdminPanelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const ctx = await getAdminContext();

  if (!ctx.configured) return <AdminSetupNotice />;
  if (!ctx.user) redirect("/admin/login");

  if (!ctx.staff) {
    return (
      <main className="admin-denied">
        <div className="admin-denied-card">
          <p className="admin-eyebrow">Access denied</p>
          <h1>This account is not staff.</h1>
          <p>
            You are signed in as <strong>{ctx.user.email}</strong>, but this account does
            not have an active staff role. Ask a TBG administrator to grant access.
          </p>
          <div className="admin-setup-actions">
            <form action={signOut}>
              <button className="admin-btn admin-btn--primary" type="submit">
                Sign out
              </button>
            </form>
            <Link className="admin-link" href="/">
              Back to the website
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Staff with a verified authenticator must clear the AAL2 challenge first.
  const assurance = await getAssuranceStatus(ctx.supabase);
  if (assurance.needsChallenge) redirect("/admin/mfa");

  return (
    <AdminShell
      name={ctx.profile?.full_name ?? ""}
      email={ctx.user.email ?? ""}
      role={ctx.profile?.role ?? "staff"}
    >
      {children}
    </AdminShell>
  );
}
