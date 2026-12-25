import type { Metadata } from "next";
import Link from "next/link";
import { getAdminContext } from "@/lib/admin/auth";
import {
  formatDate,
  inquiryStatusLabel,
  whatsappNumber,
} from "@/lib/admin/format";
import { InquiryStatusForm } from "./status-form";

export const instant = false;

export const metadata: Metadata = { title: "Inquiries" };

type Props = {
  searchParams: Promise<{ status?: string }>;
};

const FILTERS = [
  { value: "", label: "All" },
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "quoted", label: "Quoted" },
  { value: "closed", label: "Closed" },
];

const ALLOWED = new Set(["new", "contacted", "quoted", "closed"]);

type InquiryRow = {
  id: string;
  type: string;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  status: string;
  notes: string | null;
  created_at: string;
};

export default async function AdminInquiriesPage({ searchParams }: Props) {
  const ctx = await getAdminContext();
  if (!ctx.configured || !ctx.staff) return null;

  const params = await searchParams;
  const status = params.status && ALLOWED.has(params.status) ? params.status : "";

  let query = ctx.supabase
    .from("inquiries")
    .select(
      "id, type, name, phone, email, message, status, notes, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (status) query = query.eq("status", status);

  const { data, count, error } = await query;
  const inquiries = (data ?? []) as InquiryRow[];

  return (
    <>
      <header className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Operations</p>
          <h1>Inquiries</h1>
        </div>
        <p className="admin-page-meta">
          {count ?? 0} {count === 1 ? "inquiry" : "inquiries"}
          {status ? " matching" : " total"} · latest 100
        </p>
      </header>

      {error ? (
        <p className="admin-alert admin-alert--warn">
          Could not load inquiries. Check that the migrations have been applied.
        </p>
      ) : null}

      <nav className="admin-chips" aria-label="Filter by status">
        {FILTERS.map((filter) => {
          const active = status === filter.value;
          const href = filter.value
            ? `/admin/inquiries?status=${filter.value}`
            : "/admin/inquiries";
          return (
            <Link
              key={filter.label}
              className={`admin-chip${active ? " is-active" : ""}`}
              href={href}
              aria-current={active ? "page" : undefined}
            >
              {filter.label}
            </Link>
          );
        })}
      </nav>

      {inquiries.length > 0 ? (
        <div className="admin-inquiries">
          {inquiries.map((inquiry) => {
            const wa = whatsappNumber(inquiry.phone);
            return (
              <details className="admin-inquiry" key={inquiry.id}>
                <summary className="admin-inquiry-summary">
                  <span className={`admin-badge admin-badge--${inquiry.status === "new" ? "warn" : inquiry.status === "closed" ? "success" : "info"}`}>
                    {inquiryStatusLabel(inquiry.status)}
                  </span>
                  <span className="admin-inquiry-main">
                    <span className="admin-cell-strong">{inquiry.name}</span>
                    <span className="admin-inquiry-message">{inquiry.message}</span>
                  </span>
                  <span className="admin-inquiry-meta">
                    <span className="admin-cell-sub">{inquiry.type}</span>
                    <span className="admin-cell-sub">{formatDate(inquiry.created_at)}</span>
                  </span>
                </summary>

                <div className="admin-inquiry-body">
                  <div className="admin-inquiry-contact">
                    <dl className="admin-dl">
                      <div>
                        <dt>Phone</dt>
                        <dd>
                          <a href={`tel:${inquiry.phone}`}>{inquiry.phone}</a>
                        </dd>
                      </div>
                      {inquiry.email ? (
                        <div>
                          <dt>Email</dt>
                          <dd>
                            <a href={`mailto:${inquiry.email}`}>{inquiry.email}</a>
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                    <p className="admin-inquiry-full">{inquiry.message}</p>
                    {wa ? (
                      <a
                        className="admin-btn admin-btn--ghost admin-btn--sm"
                        href={`https://wa.me/${wa}?text=${encodeURIComponent(
                          `Hello ${inquiry.name}, this is The Billionaire Group replying to your inquiry.`,
                        )}`}
                        target="_blank"
                        rel="noopener"
                      >
                        WhatsApp reply
                      </a>
                    ) : null}
                  </div>

                  <InquiryStatusForm
                    key={`${inquiry.id}-${inquiry.status}-${inquiry.notes ?? ""}`}
                    inquiryId={inquiry.id}
                    status={inquiry.status}
                    notes={inquiry.notes}
                  />
                </div>
              </details>
            );
          })}
        </div>
      ) : (
        <div className="admin-panel admin-panel--flush">
          <div className="admin-empty">
            <p className="admin-empty-title">No inquiries found.</p>
            <p>
              {status
                ? "Try another filter."
                : "Messages from the contact form and product pages will appear here."}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
