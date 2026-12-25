"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin/auth";
import { INQUIRY_STATUS_OPTIONS } from "@/lib/admin/format";

export type InquiryActionState = { ok: boolean; message: string | null };

const ALLOWED = new Set<string>(INQUIRY_STATUS_OPTIONS);

export async function updateInquiry(
  _prev: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  const staff = await requireStaff();
  if (!staff) return { ok: false, message: "Your session has expired or needs verification. Sign in again." };

  const id = String(formData.get("inquiryId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 2000);

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return { ok: false, message: "Invalid inquiry id." };
  }
  if (!ALLOWED.has(status)) {
    return { ok: false, message: "Choose a valid status." };
  }

  const { data: before, error: readError } = await staff.supabase
    .from("inquiries")
    .select("status, notes")
    .eq("id", id)
    .maybeSingle<{ status: string; notes: string | null }>();

  if (readError || !before) {
    return { ok: false, message: "We could not find that inquiry." };
  }

  const { error: updateError } = await staff.supabase
    .from("inquiries")
    .update({ status, notes: notes || null })
    .eq("id", id);

  if (updateError) {
    return { ok: false, message: "The update was not saved. Please try again." };
  }

  await staff.supabase.from("audit_log").insert({
    actor_id: staff.user.id,
    action: before.status !== status ? "inquiry.status_changed" : "inquiry.note_updated",
    entity: "inquiries",
    entity_id: id,
    before,
    after: { status, notes: notes || null },
  });

  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");

  return { ok: true, message: "Saved." };
}
