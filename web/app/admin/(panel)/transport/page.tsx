import type { Metadata } from "next";
import Link from "next/link";
import { getAdminContext } from "@/lib/admin/auth";
import {
  formatDate,
  formatRwfAdmin,
  formatShortDate,
  transportStatusLabel,
  transportStatusTone,
  whatsappNumber,
} from "@/lib/admin/format";
import { TransportStatusForm } from "./transport-form";

export const instant = false;

export const metadata: Metadata = { title: "Transport" };

type Props = {
  searchParams: Promise<{ status?: string }>;
};

const FILTERS = [
  { value: "", label: "All" },
  { value: "new", label: "New" },
  { value: "reviewing", label: "Reviewing" },
  { value: "quoted", label: "Quoted" },
  { value: "scheduled", label: "Scheduled" },
  { value: "in_transit", label: "In transit" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const ALLOWED = new Set([
  "new",
  "reviewing",
  "quoted",
  "scheduled",
  "in_transit",
  "delivered",
  "cancelled",
]);

type TransportRow = {
  id: string;
  customer_name: string;
  company: string | null;
  phone: string;
  email: string | null;
  container_type: string | null;
  pickup_location: string;
  destination: string;
  preferred_date: string | null;
  cargo_details: string | null;
  status: string;
  quoted_amount_rwf: number | null;
  notes: string | null;
  created_at: string;
};

export default async function AdminTransportPage({ searchParams }: Props) {
  const ctx = await getAdminContext();
  if (!ctx.configured || !ctx.staff) return null;

  const params = await searchParams;
  const status = params.status && ALLOWED.has(params.status) ? params.status : "";

  let query = ctx.supabase
    .from("transport_requests")
    .select(
      "id, customer_name, company, phone, email, container_type, pickup_location, destination, preferred_date, cargo_details, status, quoted_amount_rwf, notes, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (status) query = query.eq("status", status);

  const { data, count, error } = await query;
  const requests = (data ?? []) as TransportRow[];

  return (
    <>
      <header className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Operations</p>
          <h1>Transport</h1>
        </div>
        <p className="admin-page-meta">
          {count ?? 0} {count === 1 ? "request" : "requests"}
          {status ? " matching" : " total"} · latest 100
        </p>
      </header>

      {error ? (
        <p className="admin-alert admin-alert--warn">
          Could not load transport requests. Check that the migrations have been
          applied.
        </p>
      ) : null}

      <nav className="admin-chips" aria-label="Filter by status">
        {FILTERS.map((filter) => {
          const active = status === filter.value;
          const href = filter.value
            ? `/admin/transport?status=${filter.value}`
            : "/admin/transport";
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

      {requests.length > 0 ? (
        <div className="admin-inquiries">
          {requests.map((request) => {
            const wa = whatsappNumber(request.phone);
            return (
              <details className="admin-inquiry" key={request.id}>
                <summary className="admin-inquiry-summary">
                  <span
                    className={`admin-badge admin-badge--${transportStatusTone(request.status)}`}
                  >
                    {transportStatusLabel(request.status)}
                  </span>
                  <span className="admin-inquiry-main">
                    <span className="admin-cell-strong">
                      {request.customer_name}
                      {request.company ? ` · ${request.company}` : ""}
                    </span>
                    <span className="admin-inquiry-message">
                      {request.pickup_location} → {request.destination}
                    </span>
                  </span>
                  <span className="admin-inquiry-meta">
                    <span className="admin-cell-sub">
                      {request.container_type ?? "Container TBC"}
                    </span>
                    <span className="admin-cell-sub">
                      {formatDate(request.created_at)}
                    </span>
                  </span>
                </summary>

                <div className="admin-inquiry-body">
                  <div className="admin-inquiry-contact">
                    <dl className="admin-dl">
                      <div>
                        <dt>Phone</dt>
                        <dd>
                          <a href={`tel:${request.phone}`}>{request.phone}</a>
                        </dd>
                      </div>
                      {request.email ? (
                        <div>
                          <dt>Email</dt>
                          <dd>
                            <a href={`mailto:${request.email}`}>{request.email}</a>
                          </dd>
                        </div>
                      ) : null}
                      <div>
                        <dt>Route</dt>
                        <dd>
                          {request.pickup_location} → {request.destination}
                        </dd>
                      </div>
                      <div>
                        <dt>Container</dt>
                        <dd>{request.container_type ?? "—"}</dd>
                      </div>
                      <div>
                        <dt>Preferred date</dt>
                        <dd>{formatShortDate(request.preferred_date)}</dd>
                      </div>
                      <div>
                        <dt>Quote</dt>
                        <dd>
                          {request.quoted_amount_rwf === null
                            ? "Not quoted"
                            : formatRwfAdmin(request.quoted_amount_rwf)}
                        </dd>
                      </div>
                    </dl>

                    {request.cargo_details ? (
                      <div className="admin-note">
                        <p className="admin-note-label">Cargo details</p>
                        <p>{request.cargo_details}</p>
                      </div>
                    ) : null}

                    {wa ? (
                      <a
                        className="admin-btn admin-btn--ghost admin-btn--sm admin-btn--spaced"
                        href={`https://wa.me/${wa}?text=${encodeURIComponent(
                          `Hello ${request.customer_name}, this is The Billionaire Group about your transport request from ${request.pickup_location} to ${request.destination}.`,
                        )}`}
                        target="_blank"
                        rel="noopener"
                      >
                        WhatsApp reply
                      </a>
                    ) : null}
                  </div>

                  <TransportStatusForm
                    key={`${request.id}-${request.status}-${request.quoted_amount_rwf ?? ""}-${request.notes ?? ""}`}
                    requestId={request.id}
                    status={request.status}
                    quote={request.quoted_amount_rwf}
                    notes={request.notes}
                  />
                </div>
              </details>
            );
          })}
        </div>
      ) : (
        <div className="admin-panel admin-panel--flush">
          <div className="admin-empty">
            <p className="admin-empty-title">No transport requests found.</p>
            <p>
              {status
                ? "Try another filter."
                : "Quote requests from the logistics page will appear here."}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
