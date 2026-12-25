import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminContext } from "@/lib/admin/auth";
import {
  formatDate,
  formatRwfAdmin,
  orderStatusLabel,
  orderStatusTone,
  paymentStatusLabel,
  whatsappNumber,
} from "@/lib/admin/format";
import { OrderStatusForm } from "./status-form";

export const instant = false;

export const metadata: Metadata = { title: "Order" };

type Props = {
  params: Promise<{ id: string }>;
};

type OrderRow = {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string | null;
  fulfilment: "delivery" | "pickup";
  delivery_address: string | null;
  subtotal_rwf: number;
  delivery_fee_rwf: number;
  discount_rwf: number;
  total_rwf: number;
  currency: string;
  customer_note: string | null;
  internal_note: string | null;
  placed_at: string;
  delivery_zone: { name: string } | { name: string }[] | null;
};

type ItemRow = {
  id: string;
  name_snapshot: string;
  sku_snapshot: string | null;
  unit_price_rwf: number;
  quantity: number;
  line_total_rwf: number;
};

type PaymentRow = {
  id: string;
  provider: string;
  status: string;
  amount_rwf: number;
  method_detail: string | null;
  created_at: string;
};

type EventRow = {
  id: string;
  type: string;
  data: Record<string, unknown> | null;
  created_at: string;
  actor: { full_name: string | null } | { full_name: string | null }[] | null;
};

function actorName(actor: EventRow["actor"]): string {
  if (!actor) return "System";
  const row = Array.isArray(actor) ? actor[0] : actor;
  return row?.full_name ?? "Staff";
}

function eventText(event: EventRow): string {
  const data = event.data ?? {};
  if (event.type === "status_changed" && data.from && data.to) {
    return `Status ${String(data.from)} → ${String(data.to)}`;
  }
  if (event.type === "order_placed") return "Order placed on the website";
  return event.type.replace(/_/g, " ");
}

export default async function AdminOrderDetailPage({ params }: Props) {
  const ctx = await getAdminContext();
  if (!ctx.configured || !ctx.staff) return null;

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [orderRes, itemsRes, paymentsRes, eventsRes] = await Promise.all([
    ctx.supabase
      .from("orders")
      .select("*, delivery_zone:delivery_zones(name)")
      .eq("id", id)
      .maybeSingle<OrderRow>(),
    ctx.supabase
      .from("order_items")
      .select("id, name_snapshot, sku_snapshot, unit_price_rwf, quantity, line_total_rwf")
      .eq("order_id", id)
      .order("created_at", { ascending: true })
      .returns<ItemRow[]>(),
    ctx.supabase
      .from("payments")
      .select("id, provider, status, amount_rwf, method_detail, created_at")
      .eq("order_id", id)
      .order("created_at", { ascending: false })
      .returns<PaymentRow[]>(),
    ctx.supabase
      .from("order_events")
      .select("id, type, data, created_at, actor:profiles(full_name)")
      .eq("order_id", id)
      .order("created_at", { ascending: false })
      .limit(20)
      .returns<EventRow[]>(),
  ]);

  const order = orderRes.data;
  if (!order) notFound();

  const zone = Array.isArray(order.delivery_zone)
    ? order.delivery_zone[0]
    : order.delivery_zone;
  const wa = whatsappNumber(order.contact_phone);
  const items = itemsRes.data ?? [];
  const payments = paymentsRes.data ?? [];
  const events = eventsRes.data ?? [];

  return (
    <>
      <header className="admin-page-head">
        <div>
          <Link className="admin-back" href="/admin/orders">
            ← Orders
          </Link>
          <p className="admin-eyebrow">Order</p>
          <h1>{order.order_number}</h1>
        </div>
        <div className="admin-head-badges">
          <span className={`admin-badge admin-badge--${orderStatusTone(order.status)}`}>
            {orderStatusLabel(order.status)}
          </span>
          <span className="admin-badge admin-badge--neutral">
            {paymentStatusLabel(order.payment_status)}
          </span>
        </div>
      </header>

      <div className="admin-detail-grid">
        <div className="admin-detail-main">
          <section className="admin-panel" aria-labelledby="order-items">
            <div className="admin-panel-head">
              <div>
                <p className="admin-eyebrow">Items</p>
                <h2 id="order-items">What they ordered</h2>
              </div>
              <span className="admin-page-meta">{formatDate(order.placed_at)}</span>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Item</th>
                    <th scope="col" className="admin-th-right">
                      Unit
                    </th>
                    <th scope="col" className="admin-th-right">
                      Qty
                    </th>
                    <th scope="col" className="admin-th-right">
                      Line total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <span className="admin-cell-strong">{item.name_snapshot}</span>
                        <span className="admin-cell-sub">{item.sku_snapshot ?? "—"}</span>
                      </td>
                      <td className="admin-cell-right">
                        {formatRwfAdmin(item.unit_price_rwf)}
                      </td>
                      <td className="admin-cell-right">{item.quantity}</td>
                      <td className="admin-cell-right admin-cell-strong">
                        {formatRwfAdmin(item.line_total_rwf)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <dl className="admin-totals">
              <div>
                <dt>Subtotal</dt>
                <dd>{formatRwfAdmin(order.subtotal_rwf)}</dd>
              </div>
              <div>
                <dt>Delivery</dt>
                <dd>{formatRwfAdmin(order.delivery_fee_rwf)}</dd>
              </div>
              <div>
                <dt>Discount</dt>
                <dd>-{formatRwfAdmin(order.discount_rwf)}</dd>
              </div>
              <div className="admin-totals-grand">
                <dt>Total</dt>
                <dd>{formatRwfAdmin(order.total_rwf)}</dd>
              </div>
            </dl>
          </section>

          <section className="admin-panel" aria-labelledby="order-payments">
            <div className="admin-panel-head">
              <div>
                <p className="admin-eyebrow">Money</p>
                <h2 id="order-payments">Payments</h2>
              </div>
            </div>
            {payments.length > 0 ? (
              <ul className="admin-list">
                {payments.map((payment) => (
                  <li key={payment.id} className="admin-list-row">
                    <div>
                      <strong>{payment.provider.replace(/_/g, " ")}</strong>
                      <span className="admin-cell-sub">
                        {payment.method_detail ?? "No method detail"}
                      </span>
                    </div>
                    <div className="admin-list-meta">
                      <span className="admin-badge admin-badge--neutral">
                        {paymentStatusLabel(payment.status)}
                      </span>
                      <span>{formatRwfAdmin(payment.amount_rwf)}</span>
                      <span className="admin-cell-muted">{formatDate(payment.created_at)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="admin-empty">
                No payment row yet. The order was saved without a payment attempt.
              </p>
            )}
          </section>

          <section className="admin-panel" aria-labelledby="order-timeline">
            <div className="admin-panel-head">
              <div>
                <p className="admin-eyebrow">History</p>
                <h2 id="order-timeline">Timeline</h2>
              </div>
            </div>
            {events.length > 0 ? (
              <ol className="admin-timeline">
                {events.map((event) => (
                  <li key={event.id}>
                    <span className="admin-timeline-dot" aria-hidden="true" />
                    <div>
                      <p className="admin-timeline-text">{eventText(event)}</p>
                      <p className="admin-cell-sub">
                        {actorName(event.actor)} · {formatDate(event.created_at)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="admin-empty">No events recorded for this order yet.</p>
            )}
          </section>
        </div>

        <aside className="admin-detail-side">
          <section className="admin-panel" aria-labelledby="order-customer">
            <div className="admin-panel-head">
              <div>
                <p className="admin-eyebrow">Customer</p>
                <h2 id="order-customer">Contact</h2>
              </div>
            </div>
            <dl className="admin-dl">
              <div>
                <dt>Name</dt>
                <dd>{order.contact_name}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${order.contact_phone}`}>{order.contact_phone}</a>
                </dd>
              </div>
              {order.contact_email ? (
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${order.contact_email}`}>{order.contact_email}</a>
                  </dd>
                </div>
              ) : null}
            </dl>
            {wa ? (
              <a
                className="admin-btn admin-btn--primary admin-btn--block"
                href={`https://wa.me/${wa}?text=${encodeURIComponent(
                  `Hello ${order.contact_name}, this is The Billionaire Group about order ${order.order_number}.`,
                )}`}
                target="_blank"
                rel="noopener"
              >
                WhatsApp customer
              </a>
            ) : null}
          </section>

          <section className="admin-panel" aria-labelledby="order-fulfilment">
            <div className="admin-panel-head">
              <div>
                <p className="admin-eyebrow">Fulfilment</p>
                <h2 id="order-fulfilment">
                  {order.fulfilment === "delivery" ? "Delivery" : "Pickup"}
                </h2>
              </div>
            </div>
            {order.fulfilment === "delivery" ? (
              <dl className="admin-dl">
                <div>
                  <dt>Zone</dt>
                  <dd>{zone?.name ?? "—"}</dd>
                </div>
                <div>
                  <dt>Address</dt>
                  <dd>{order.delivery_address ?? "—"}</dd>
                </div>
              </dl>
            ) : (
              <p className="admin-empty">Customer will collect from Kigali.</p>
            )}
            {order.customer_note ? (
              <div className="admin-note">
                <p className="admin-note-label">Customer note</p>
                <p>{order.customer_note}</p>
              </div>
            ) : null}
          </section>

          <section className="admin-panel" aria-labelledby="order-manage">
            <div className="admin-panel-head">
              <div>
                <p className="admin-eyebrow">Manage</p>
                <h2 id="order-manage">Status & notes</h2>
              </div>
            </div>
            <OrderStatusForm
              key={`${order.id}-${order.status}-${order.internal_note ?? ""}`}
              orderId={order.id}
              status={order.status}
              internalNote={order.internal_note}
            />
          </section>
        </aside>
      </div>
    </>
  );
}
