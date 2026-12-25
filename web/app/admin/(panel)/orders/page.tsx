import type { Metadata } from "next";
import Link from "next/link";
import { getAdminContext } from "@/lib/admin/auth";
import {
  formatDate,
  formatRwfAdmin,
  orderStatusLabel,
  orderStatusTone,
  paymentStatusLabel,
} from "@/lib/admin/format";

export const instant = false;

export const metadata: Metadata = { title: "Orders" };

type Props = {
  searchParams: Promise<{ status?: string; q?: string }>;
};

const FILTERS = [
  { value: "", label: "All" },
  { value: "pending_payment", label: "Pending payment" },
  { value: "paid", label: "Paid" },
  { value: "processing", label: "Processing" },
  { value: "ready", label: "Ready" },
  { value: "fulfilled", label: "Fulfilled" },
  { value: "cancelled", label: "Cancelled" },
];

const ALLOWED_STATUS = new Set([
  "pending_payment",
  "paid",
  "processing",
  "ready",
  "fulfilled",
  "on_hold",
  "cancelled",
  "refunded",
  "partially_refunded",
]);

export default async function AdminOrdersPage({ searchParams }: Props) {
  const ctx = await getAdminContext();
  if (!ctx.configured || !ctx.staff) return null;

  const params = await searchParams;
  const status = params.status && ALLOWED_STATUS.has(params.status) ? params.status : "";
  const q = (params.q ?? "").trim().slice(0, 60);
  const safeQ = q.replace(/[,()%*]/g, "").trim();

  let query = ctx.supabase
    .from("orders")
    .select(
      "id, order_number, status, payment_status, contact_name, contact_phone, total_rwf, fulfilment, placed_at",
      { count: "exact" },
    )
    .order("placed_at", { ascending: false })
    .limit(50);

  if (status) query = query.eq("status", status);
  if (safeQ) {
    query = query.or(
      `order_number.ilike.%${safeQ}%,contact_name.ilike.%${safeQ}%,contact_phone.ilike.%${safeQ}%`,
    );
  }

  const { data: orders, count, error } = await query;

  return (
    <>
      <header className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Sales</p>
          <h1>Orders</h1>
        </div>
        <p className="admin-page-meta">
          {count ?? 0} {count === 1 ? "order" : "orders"}
          {status || safeQ ? " matching" : " total"} · latest 50
        </p>
      </header>

      {error ? (
        <p className="admin-alert admin-alert--warn">
          Could not load orders. Check that the migrations have been applied.
        </p>
      ) : null}

      <div className="admin-toolbar">
        <nav className="admin-chips" aria-label="Filter by status">
          {FILTERS.map((filter) => {
            const active = status === filter.value;
            const href = filter.value
              ? `/admin/orders?status=${filter.value}${safeQ ? `&q=${encodeURIComponent(safeQ)}` : ""}`
              : `/admin/orders${safeQ ? `?q=${encodeURIComponent(safeQ)}` : ""}`;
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

        <form className="admin-search" action="/admin/orders" method="get">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <label className="admin-sr-only" htmlFor="order-search">
            Search orders
          </label>
          <input
            id="order-search"
            name="q"
            type="search"
            defaultValue={safeQ}
            placeholder="Order number, name or phone"
          />
          <button className="admin-btn admin-btn--ghost admin-btn--sm" type="submit">
            Search
          </button>
        </form>
      </div>

      <section className="admin-panel admin-panel--flush">
        {orders && orders.length > 0 ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Status</th>
                  <th scope="col">Payment</th>
                  <th scope="col">Fulfilment</th>
                  <th scope="col" className="admin-th-right">
                    Total
                  </th>
                  <th scope="col">Placed</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link className="admin-order-link" href={`/admin/orders/${order.id}`}>
                        {order.order_number}
                      </Link>
                    </td>
                    <td>
                      <span className="admin-cell-strong">{order.contact_name}</span>
                      <span className="admin-cell-sub">{order.contact_phone}</span>
                    </td>
                    <td>
                      <span
                        className={`admin-badge admin-badge--${orderStatusTone(order.status)}`}
                      >
                        {orderStatusLabel(order.status)}
                      </span>
                    </td>
                    <td className="admin-cell-muted">
                      {paymentStatusLabel(order.payment_status)}
                    </td>
                    <td className="admin-cell-muted">{order.fulfilment}</td>
                    <td className="admin-cell-right admin-cell-strong">
                      {formatRwfAdmin(order.total_rwf)}
                    </td>
                    <td className="admin-cell-muted">{formatDate(order.placed_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">
            <p className="admin-empty-title">No orders found.</p>
            <p>
              {status || safeQ
                ? "Try clearing the filter or search."
                : "Orders placed through checkout will appear here."}
            </p>
          </div>
        )}
      </section>
    </>
  );
}
