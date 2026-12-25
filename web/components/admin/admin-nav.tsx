"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/inquiries", label: "Inquiries" },
  { href: "/admin/transport", label: "Transport" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/settings", label: "Settings" },
];

const ACCOUNT_LINKS = [
  { href: "/admin/security", label: "Security" },
  { href: "/admin/audit", label: "Audit log" },
];

export function AdminNav() {
  const pathname = usePathname();

  const renderLink = (link: { href: string; label: string; exact?: boolean }) => {
    const active = link.exact
      ? pathname === link.href
      : pathname === link.href || pathname.startsWith(`${link.href}/`);
    return (
      <Link
        key={link.href}
        className={`admin-nav-link${active ? " is-active" : ""}`}
        href={link.href}
        aria-current={active ? "page" : undefined}
      >
        {link.label}
      </Link>
    );
  };

  return (
    <nav className="admin-nav" aria-label="Admin sections">
      <p className="admin-nav-label">Workspace</p>
      {LINKS.map(renderLink)}

      <p className="admin-nav-label admin-nav-label--spaced">Account</p>
      {ACCOUNT_LINKS.map(renderLink)}

    </nav>
  );
}
