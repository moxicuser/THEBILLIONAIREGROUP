"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin/auth";

function clean(value: FormDataEntryValue | null, max = 300): string {
  return String(value ?? "").trim().slice(0, max);
}

function isUuid(value: string): boolean {
  return /^[0-9a-f-]{36}$/i.test(value);
}

async function revalidateSettings() {
  revalidatePath("/admin/settings");
  revalidatePath("/checkout");
  revalidatePath("/contact");
  revalidatePath("/");
}

export async function saveDeliveryZone(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;

  const id = clean(formData.get("id"), 36);
  if (id && !isUuid(id)) return;

  const name = clean(formData.get("name"), 120);
  const district = clean(formData.get("district"), 160) || null;
  const feeRaw = clean(formData.get("fee_rwf"), 30).replace(/[\s,]/g, "");
  const etaText = clean(formData.get("eta_text"), 120) || null;
  const isActive = formData.get("is_active") === "on";
  const sortRaw = clean(formData.get("sort_order"), 10);
  const sortOrder = /^-?\d+$/.test(sortRaw) ? Number(sortRaw) : 0;

  if (!name) return;
  if (!/^\d+$/.test(feeRaw)) return;
  const feeRwf = Number(feeRaw);
  if (!Number.isSafeInteger(feeRwf) || feeRwf < 0) return;

  const payload = {
    name,
    district,
    fee_rwf: feeRwf,
    eta_text: etaText,
    is_active: isActive,
    sort_order: sortOrder,
  };

  if (id) {
    const { data: before } = await staff.supabase
      .from("delivery_zones")
      .select("name, district, fee_rwf, eta_text, is_active, sort_order")
      .eq("id", id)
      .maybeSingle();

    const { error } = await staff.supabase.from("delivery_zones").update(payload).eq("id", id);
    if (error) return;

    await staff.supabase.from("audit_log").insert({
      actor_id: staff.user.id,
      action: "delivery_zone.updated",
      entity: "delivery_zones",
      entity_id: id,
      before,
      after: payload,
    });
  } else {
    const { data, error } = await staff.supabase
      .from("delivery_zones")
      .insert(payload)
      .select("id")
      .maybeSingle<{ id: string }>();
    if (error || !data) return;

    await staff.supabase.from("audit_log").insert({
      actor_id: staff.user.id,
      action: "delivery_zone.created",
      entity: "delivery_zones",
      entity_id: data.id,
      before: null,
      after: payload,
    });
  }

  await revalidateSettings();
}

export async function deleteDeliveryZone(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;

  const id = clean(formData.get("id"), 36);
  if (!isUuid(id)) return;

  const { data: before } = await staff.supabase
    .from("delivery_zones")
    .select("name, fee_rwf, is_active")
    .eq("id", id)
    .maybeSingle();
  if (!before) return;

  await staff.supabase.from("delivery_zones").delete().eq("id", id);
  await staff.supabase.from("audit_log").insert({
    actor_id: staff.user.id,
    action: "delivery_zone.deleted",
    entity: "delivery_zones",
    entity_id: id,
    before,
    after: null,
  });

  await revalidateSettings();
}

export async function saveBusinessSettings(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;

  const value = {
    phone: clean(formData.get("phone"), 40),
    phoneDisplay: clean(formData.get("phoneDisplay"), 40),
    whatsapp: clean(formData.get("whatsapp"), 30),
    email: clean(formData.get("email"), 120),
    location: clean(formData.get("location"), 120),
    hours: clean(formData.get("hours"), 120),
    note: clean(formData.get("note"), 400),
  };

  if (!value.phone || !value.email) return;

  const { data: before } = await staff.supabase
    .from("settings")
    .select("value")
    .eq("key", "public_business")
    .maybeSingle();

  const { error } = await staff.supabase.from("settings").upsert({
    key: "public_business",
    value,
    is_public: true,
  });
  if (error) return;

  await staff.supabase.from("audit_log").insert({
    actor_id: staff.user.id,
    action: "settings.updated",
    entity: "settings",
    entity_id: "public_business",
    before: before?.value ?? null,
    after: value,
  });

  await revalidateSettings();
}
