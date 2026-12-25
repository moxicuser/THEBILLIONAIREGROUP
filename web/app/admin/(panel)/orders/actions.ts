"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin/auth";
import { ORDER_STATUS_OPTIONS } from "@/lib/admin/format";

export type OrderActionState = { ok: boolean; message: string | null };

const ALLOWED = new Set<string>(ORDER_STATUS_OPTIONS);

export async function updateOrder(
  _prev: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  const staff = await requireStaff();
  if (!staff) return { ok: false, message: "Your session has expired or needs verification. Sign in again." };

  const id = String(formData.get("orderId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim().slice(0, 2000);

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return { ok: false, message: "Invalid order id." };
  }
  if (!ALLOWED.has(status)) {
    return { ok: false, message: "Choose a valid order status." };
  }

  const { data: before, error: readError } = await staff.supabase
    .from("orders")
    .select("status, internal_note")
    .eq("id", id)
    .maybeSingle<{ status: string; internal_note: string | null }>();

  if (readError || !before) {
    return { ok: false, message: "We could not find that order." };
  }

  const { error: updateError } = await staff.supabase
    .from("orders")
    .update({ status, internal_note: note || null })
    .eq("id", id);

  if (updateError) {
    return { ok: false, message: "The update was not saved. Please try again." };
  }

  const statusChanged = before.status !== status;

  if (statusChanged) {
    await staff.supabase.from("order_events").insert({
      order_id: id,
      type: "status_changed",
      actor_id: staff.user.id,
      data: { from: before.status, to: status, source: "admin" },
    });
  }

  await staff.supabase.from("audit_log").insert({
    actor_id: staff.user.id,
    action: statusChanged ? "order.status_changed" : "order.note_updated",
    entity: "orders",
    entity_id: id,
    before: { status: before.status, internal_note: before.internal_note },
    after: { status, internal_note: note || null },
  });

  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");

  return { ok: true, message: statusChanged ? "Status updated." : "Note saved." };
}
