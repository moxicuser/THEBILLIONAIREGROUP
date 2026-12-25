"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin/auth";
import { TRANSPORT_STATUS_OPTIONS } from "@/lib/admin/format";

export type TransportActionState = { ok: boolean; message: string | null };

const ALLOWED = new Set<string>(TRANSPORT_STATUS_OPTIONS);
const MAX_QUOTE = 1_000_000_000;

export async function updateTransportRequest(
  _prev: TransportActionState,
  formData: FormData,
): Promise<TransportActionState> {
  const staff = await requireStaff();
  if (!staff) {
    return {
      ok: false,
      message: "Your session has expired or needs verification. Sign in again.",
    };
  }

  const id = String(formData.get("requestId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 2000);
  const quoteRaw = String(formData.get("quote") ?? "").replace(/[\s,]/g, "");

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return { ok: false, message: "Invalid request id." };
  }
  if (!ALLOWED.has(status)) {
    return { ok: false, message: "Choose a valid status." };
  }

  let quote: number | null = null;
  if (quoteRaw) {
    if (!/^\d+$/.test(quoteRaw)) {
      return { ok: false, message: "Quote must be a whole number of RWF." };
    }
    quote = Number(quoteRaw);
    if (!Number.isSafeInteger(quote) || quote > MAX_QUOTE) {
      return { ok: false, message: "That quote amount is out of range." };
    }
  }

  const { data: before, error: readError } = await staff.supabase
    .from("transport_requests")
    .select("status, quoted_amount_rwf, notes")
    .eq("id", id)
    .maybeSingle<{
      status: string;
      quoted_amount_rwf: number | null;
      notes: string | null;
    }>();

  if (readError || !before) {
    return { ok: false, message: "We could not find that request." };
  }

  const { error: updateError } = await staff.supabase
    .from("transport_requests")
    .update({ status, quoted_amount_rwf: quote, notes: notes || null })
    .eq("id", id);

  if (updateError) {
    return { ok: false, message: "The update was not saved. Please try again." };
  }

  const statusChanged = before.status !== status;
  const quoteChanged = before.quoted_amount_rwf !== quote;
  const action = statusChanged
    ? "transport.status_changed"
    : quoteChanged
      ? "transport.quote_updated"
      : "transport.note_updated";

  await staff.supabase.from("audit_log").insert({
    actor_id: staff.user.id,
    action,
    entity: "transport_requests",
    entity_id: id,
    before,
    after: { status, quoted_amount_rwf: quote, notes: notes || null },
  });

  revalidatePath("/admin/transport");
  revalidatePath("/admin");

  return { ok: true, message: "Saved." };
}
