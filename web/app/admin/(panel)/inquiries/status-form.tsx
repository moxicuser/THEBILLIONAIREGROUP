"use client";

import { useActionState } from "react";
import { updateInquiry, type InquiryActionState } from "./actions";
import { INQUIRY_STATUS_OPTIONS, inquiryStatusLabel } from "@/lib/admin/format";

const initialState: InquiryActionState = { ok: false, message: null };

type Props = {
  inquiryId: string;
  status: string;
  notes: string | null;
};

export function InquiryStatusForm({ inquiryId, status, notes }: Props) {
  const [state, action, pending] = useActionState(updateInquiry, initialState);

  return (
    <form className="admin-form admin-form--inline" action={action}>
      <input type="hidden" name="inquiryId" value={inquiryId} />

      <div className="admin-field">
        <label htmlFor={`status-${inquiryId}`}>Status</label>
        <select id={`status-${inquiryId}`} name="status" defaultValue={status}>
          {INQUIRY_STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {inquiryStatusLabel(option)}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-field">
        <label htmlFor={`notes-${inquiryId}`}>Internal notes</label>
        <textarea
          id={`notes-${inquiryId}`}
          name="notes"
          rows={2}
          defaultValue={notes ?? ""}
          placeholder="Called customer, quoted, waiting on VIN…"
        />
      </div>

      <div className="admin-form-foot">
        <button className="admin-btn admin-btn--primary admin-btn--sm" type="submit" disabled={pending}>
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
