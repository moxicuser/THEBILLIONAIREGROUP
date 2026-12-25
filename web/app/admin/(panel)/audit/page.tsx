import type { Metadata } from "next";
import Link from "next/link";
import { getAdminContext } from "@/lib/admin/auth";
import { formatDate } from "@/lib/admin/format";

export const instant = false;

export const metadata: Metadata = { title: "Audit log" };

type Props = {
  searchParams: Promise<{ entity?: string }>;
};

const ENTITY_FILTERS = [
  { value: "", label: "All" },
  { value: "orders", label: "Orders" },
  { value: "inquiries", label: "Inquiries" },
  { value: "transport_requests", label: "Transport" },
];

const ALLOWED = new Set(
  ENTITY_FILTERS.map((filter) => filter.value).filter(Boolean),
);

type AuditRow = {
  id: number;
  action: string;
  entity: string;
  entity_id: string | null;
  before: unknown;
  after: unknown;
  created_at: string;
  actor: { full_name: string | null; role: string } | { full_name: string | null; role: string }[] | null;
};

function actorName(actor: AuditRow["actor"]): string {
  if (!actor) return "System";
  const row = Array.isArray(actor) ? actor[0] : actor;
  return row?.full_name ?? "Staff";
}

function pretty(value: unknown): string {
  if (value === null || value === undefined) return "—";
  try {
    const text = JSON.stringify(value, null, 2);
    return text.length > 600 ? `${text.slice(0, 600)}…` : text;
  } catch {
    return String(value);
  }
}

export default async function AdminAuditPage({ searchParams }: Props) {
  const ctx = await getAdminContext();
  if (!ctx.configured || !ctx.staff) return null;

  const params = await searchParams;
  const entity = params.entity && ALLOWED.has(params.entity) ? params.entity : "";

  let query = ctx.supabase
    .from("audit_log")
    .select(
      "id, action, entity, entity_id, before, after, created_at, actor:profiles(full_name, role)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (entity) query = query.eq("entity", entity);

  const { data, count, error } = await query;
  const rows = (data ?? []) as AuditRow[];

  return (
    <>
      <header className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Accountability</p>
          <h1>Audit log</h1>
        </div>
        <p className="admin-page-meta">
          {count ?? 0} {count === 1 ? "entry" : "entries"}
          {entity ? " matching" : " total"} · latest 100
        </p>
      </header>

      {error ? (
        <p className="admin-alert admin-alert--warn">
          Could not load the audit log. Check that migration{" "}
          <code>0004_admin.sql</code> has been applied.
        </p>
      ) : null}

      <nav className="admin-chips" aria-label="Filter by entity">
        {ENTITY_FILTERS.map((filter) => {
          const active = entity === filter.value;
          const href = filter.value
            ? `/admin/audit?entity=${filter.value}`
            : "/admin/audit";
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

      {rows.length > 0 ? (
        <section className="admin-panel admin-panel--flush">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">When</th>
                  <th scope="col">Actor</th>
                  <th scope="col">Action</th>
                  <th scope="col">Entity</th>
                  <th scope="col">Change</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="admin-cell-muted">{formatDate(row.created_at)}</td>
                    <td className="admin-cell-strong">{actorName(row.actor)}</td>
                    <td>
                      <code className="admin-code">{row.action}</code>
                    </td>
                    <td>
                      <span className="admin-cell-strong">{row.entity}</span>
                      <span className="admin-cell-sub">{row.entity_id ?? "—"}</span>
                    </td>
                    <td>
                      <details className="admin-audit-diff">
                        <summary>Before / after</summary>
                        <div className="admin-audit-json">
                          <p className="admin-note-label">Before</p>
                          <pre>{pretty(row.before)}</pre>
                          <p className="admin-note-label">After</p>
                          <pre>{pretty(row.after)}</pre>
                        </div>
                      </details>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div className="admin-panel admin-panel--flush">
          <div className="admin-empty">
            <p className="admin-empty-title">No entries yet.</p>
            <p>
              Status changes, quote updates and internal notes appear here with the
              staff member who made them.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
