import type { Metadata } from "next";
import Link from "next/link";
import { getAdminContext } from "@/lib/admin/auth";
import {
  formatDate,
  formatRwfAdmin,
  orderStatusLabel,
  orderStatusTone,
} from "@/lib/admin/format";

export const metadata: Metadata = { title: "Overview" };

export const instant = false;

export default async function AdminDashboardPage() {
  const ctx = await getAdminContext();
  if (!ctx.configured || !ctx.staff) return null;

  const supabase = ctx.supabase;
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [pendingOrders, newInquiries, newTransport, todayOrders, recentOrders] =
    await Promise.all([
      supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending_payment"),
      supabase
        .from("inquiries")
        .select("*", { count: "exact", head: true })
        .eq("status", "new"),
      supabase
        .from("transport_requests")
        .select("*", { count: "exact", head: true })
        .eq("status", "new"),
      supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .gte("placed_at", startOfDay.toISOString()),
      supabase
        .from("orders")
        .select(
          "id, order_number, status, payment_status, contact_name, total_rwf, placed_at, fulfilment",
        )
        .order("placed_at", { ascending: false })
        .limit(6),
    ]);

  const dbMissing = Boolean(
    pendingOrders.error ||
      newInquiries.error ||
      newTransport.error ||
      todayOrders.error ||
      recentOrders.error,
  );

  const stats = [
    {
      label: "Awaiting payment",
      value: pendingOrders.count ?? 0,
      hint: "Manual orders to confirm",
      href: "/admin/orders?status=pending_payment",
    },
    {
      label: "New inquiries",
      value: newInquiries.count ?? 0,
      hint: "Contact + product questions",
      href: "/admin/inquiries",
    },
    {
      label: "Transport requests",
      value: newTransport.count ?? 0,
      hint: "New quote requests",
      href: "/admin/transport?status=new",
    },
    {
      label: "Orders today",
      value: todayOrders.count ?? 0,
      hint: "Since midnight",
      href: "/admin/orders",
    },
  ];

  return (
    <>
      <header className="admin-page-head">
        <div>
          <p className="admin-eyebrow">Workspace</p>
          <h1>Overview</h1>
        </div>
        <p className="admin-page-meta">Kigali · {formatDate(new Date().toISOString())}</p>
      </header>

      {dbMissing ? (
        <p className="admin-alert admin-alert--warn">
          Some tables could not be read. Apply the SQL migrations in{" "}
          <code>web/supabase/migrations</code> to finish setup.
        </p>
      ) : null}

      <section className="admin-stats" aria-label="Key numbers">
        {stats.map((stat) => {
          const body = (
            <>
              <p className="admin-stat-label">{stat.label}</p>
              <p className="admin-stat-value">{stat.value}</p>
              <p className="admin-stat-hint">{stat.hint}</p>
            </>
          );
          return stat.href ? (
            <Link className="admin-stat" href={stat.href} key={stat.label}>
              {body}
            </Link>
          ) : (
            <div className="admin-stat" key={stat.label}>
              {body}
            </div>
          );
        })}
      </section>

      <section className="admin-panel" aria-labelledby="recent-orders">
        <div className="admin-panel-head">
          <div>
            <p className="admin-eyebrow">Orders</p>
            <h2 id="recent-orders">Recent activity</h2>
          </div>
          <Link className="admin-link" href="/admin/orders">
            All orders →
          </Link>
        </div>

        {recentOrders.data && recentOrders.data.length > 0 ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Status</th>
                  <th scope="col">Fulfilment</th>
                  <th scope="col" className="admin-th-right">
                    Total
                  </th>
                  <th scope="col">Placed</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.data.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link className="admin-order-link" href={`/admin/orders/${order.id}`}>
                        {order.order_number}
                      </Link>
                    </td>
                    <td>{order.contact_name}</td>
                    <td>
                      <span
                        className={`admin-badge admin-badge--${orderStatusTone(order.status)}`}
                      >
                        {orderStatusLabel(order.status)}
                      </span>
                    </td>
                    <td className="admin-cell-muted">{order.fulfilment}</td>
                    <td className="admin-cell-right">{formatRwfAdmin(order.total_rwf)}</td>
                    <td className="admin-cell-muted">{formatDate(order.placed_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="admin-empty">
            No orders yet. Once a customer checks out, the order appears here for
            confirmation and payment follow-up.
          </p>
        )}
      </section>

      <section className="admin-panel" aria-labelledby="quick-actions">
        <div className="admin-panel-head">
          <div>
            <p className="admin-eyebrow">Shortcuts</p>
            <h2 id="quick-actions">Where to next</h2>
          </div>
        </div>
        <div className="admin-quick-grid">
          <Link className="admin-quick" href="/admin/orders?status=pending_payment">
            <strong>Confirm manual orders</strong>
            <span>Check totals, contact details, then mark paid or on hold.</span>
          </Link>
          <Link className="admin-quick" href="/admin/inquiries">
            <strong>Answer inquiries</strong>
            <span>Move each conversation from new to contacted, quoted or closed.</span>
          </Link>
          <Link className="admin-quick" href="/admin/products/new">
            <strong>Add a product</strong>
            <span>Create a catalogue item, set price/availability, then upload images.</span>
          </Link>
          <Link className="admin-quick" href="/admin/gallery">
            <strong>Curate the gallery</strong>
            <span>Upload field photos, set divisions and control sort order.</span>
          </Link>
          <Link className="admin-quick" href="/admin/settings">
            <strong>Update delivery zones</strong>
            <span>Set the fees and ETAs used by checkout.</span>
          </Link>
        </div>
      </section>
    </>
  );
}
