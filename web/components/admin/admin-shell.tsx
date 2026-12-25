import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/admin-nav";

type Props = {
  name: string;
  email: string;
  role: string;
  children: ReactNode;
};

export function AdminShell({ name, email, role, children }: Props) {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand admin-brand--sidebar" href="/admin">
          <span className="admin-brand-mark">TBG</span>
          <span className="admin-brand-name">
            The Billionaire Group
            <small>Operations console</small>
          </span>
        </Link>

        <AdminNav />

        <div className="admin-user">
          <p className="admin-user-name">{name || email}</p>
          <p className="admin-user-role">
            <span className={`admin-role admin-role--${role}`}>{role}</span>
            <span className="admin-user-email">{email}</span>
          </p>
          <form action={signOut}>
            <button className="admin-btn admin-btn--ghost admin-btn--sm" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <Link className="admin-topbar-link" href="/">
            View website <span aria-hidden="true">↗</span>
          </Link>
          <span className="admin-topbar-note">Internal · not indexed</span>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
