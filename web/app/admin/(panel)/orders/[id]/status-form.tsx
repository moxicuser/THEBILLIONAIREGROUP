"use client";

import { useActionState } from "react";
import { updateOrder, type OrderActionState } from "../actions";
import { ORDER_STATUS_OPTIONS, orderStatusLabel } from "@/lib/admin/format";

const initialState: OrderActionState = { ok: false, message: null };

type Props = {
  orderId: string;
  status: string;
  internalNote: string | null;
};

export function OrderStatusForm({ orderId, status, internalNote }: Props) {
  const [state, action, pending] = useActionState(updateOrder, initialState);

  return (
    <form className="admin-form" action={action}>
      <input type="hidden" name="orderId" value={orderId} />

      <div className="admin-field">
        <label htmlFor="order-status">Order status</label>
        <select id="order-status" name="status" defaultValue={status}>
          {ORDER_STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {orderStatusLabel(option)}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-field">
        <label htmlFor="order-note">Internal note</label>
        <textarea
          id="order-note"
          name="note"
          rows={3}
          defaultValue={internalNote ?? ""}
          placeholder="Payment received, customer called, delivery scheduled…"
        />
        <p className="admin-field-hint">Staff only. Never shown to the customer.</p>
      </div>

      {state.message ? (
        <p
          className={`admin-alert ${state.ok ? "admin-alert--ok" : "admin-alert--error"}`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}

      <button className="admin-btn admin-btn--primary" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
