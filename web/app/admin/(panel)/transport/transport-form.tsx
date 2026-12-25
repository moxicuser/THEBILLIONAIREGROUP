"use client";

import { useActionState } from "react";
import { updateTransportRequest, type TransportActionState } from "./actions";
import {
  TRANSPORT_STATUS_OPTIONS,
  transportStatusLabel,
} from "@/lib/admin/format";

const initialState: TransportActionState = { ok: false, message: null };

type Props = {
  requestId: string;
  status: string;
  quote: number | null;
  notes: string | null;
};

export function TransportStatusForm({ requestId, status, quote, notes }: Props) {
  const [state, action, pending] = useActionState(
    updateTransportRequest,
    initialState,
  );

  return (
    <form className="admin-form admin-form--inline" action={action}>
      <input type="hidden" name="requestId" value={requestId} />

      <div className="admin-field">
        <label htmlFor={`tstatus-${requestId}`}>Status</label>
        <select id={`tstatus-${requestId}`} name="status" defaultValue={status}>
          {TRANSPORT_STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {transportStatusLabel(option)}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-field">
        <label htmlFor={`tquote-${requestId}`}>Quote (RWF)</label>
        <input
          id={`tquote-${requestId}`}
          name="quote"
          type="text"
          inputMode="numeric"
          pattern="[0-9 ,]*"
          defaultValue={quote ?? ""}
          placeholder="e.g. 850000"
        />
        <p className="admin-field-hint">Whole RWF. Leave blank until quoted.</p>
      </div>

      <div className="admin-field">
        <label htmlFor={`tnotes-${requestId}`}>Internal notes</label>
        <textarea
          id={`tnotes-${requestId}`}
          name="notes"
          rows={2}
          defaultValue={notes ?? ""}
          placeholder="Truck assigned, documents verified, waiting on deposit…"
        />
      </div>

      <div className="admin-form-foot">
        <button
          className="admin-btn admin-btn--primary admin-btn--sm"
          type="submit"
          disabled={pending}
        >
          {pending ? "Saving…" : "Save"}
        </button>
        {state.message ? (
          <span
            className={`admin-inline-msg ${state.ok ? "is-ok" : "is-error"}`}
            role="status"
          >
            {state.message}
          </span>
        ) : null}
      </div>
    </form>
  );
}
