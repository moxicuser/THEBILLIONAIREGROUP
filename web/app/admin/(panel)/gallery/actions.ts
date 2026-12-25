"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin/auth";

function clean(value: FormDataEntryValue | null, max = 500): string {
  return String(value ?? "").trim().slice(0, max);
}

function isUuid(value: string): boolean {
  return /^[0-9a-f-]{36}$/i.test(value);
}

function category(value: FormDataEntryValue | null): string {
  return clean(value, 30) === "logistics" ? "Logistics" : "Automotive";
}

async function revalidateGallery() {
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
}

export async function uploadGalleryImage(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;

  const alt = clean(formData.get("alt"), 160) || "Gallery image";
  const caption = clean(formData.get("caption"), 240) || null;
  const cat = category(formData.get("category"));
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return;
  if (!file.type.startsWith("image/")) return;
  if (file.size > 10 * 1024 * 1024) return;

  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `gallery/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await staff.supabase.storage
    .from("media")
    .upload(path, file, { upsert: false, contentType: file.type });
  if (uploadError) return;

  const { data: first } = await staff.supabase
    .from("gallery_images")
    .select("sort_order")
    .order("sort_order", { ascending: true })
    .limit(1)
    .maybeSingle<{ sort_order: number }>();

  const sortOrder = (first?.sort_order ?? 0) - 1;

  const { data, error } = await staff.supabase
    .from("gallery_images")
    .insert({ path, alt, caption, category: cat, sort_order: sortOrder, is_published: true })
    .select("id")
    .maybeSingle<{ id: string }>();

  if (error || !data) {
    await staff.supabase.storage.from("media").remove([path]);
    return;
  }

  await staff.supabase.from("audit_log").insert({
    actor_id: staff.user.id,
    action: "gallery.created",
    entity: "gallery_images",
    entity_id: data.id,
    before: null,
    after: { path, alt, caption, category: cat, sort_order: sortOrder },
  });

  await revalidateGallery();
}

export async function updateGalleryImage(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;

  const id = clean(formData.get("id"), 36);
  if (!isUuid(id)) return;

  const alt = clean(formData.get("alt"), 160);
  const caption = clean(formData.get("caption"), 240) || null;
  const cat = category(formData.get("category"));
  const sortRaw = clean(formData.get("sort_order"), 10);
  const sortOrder = /^-?\d+$/.test(sortRaw) ? Number(sortRaw) : 0;
  if (!alt) return;

  const { data: before } = await staff.supabase
    .from("gallery_images")
    .select("alt, caption, category, sort_order, is_published")
    .eq("id", id)
    .maybeSingle();

  const { error } = await staff.supabase
    .from("gallery_images")
    .update({ alt, caption, category: cat, sort_order: sortOrder })
    .eq("id", id);
  if (error) return;

  await staff.supabase.from("audit_log").insert({
    actor_id: staff.user.id,
    action: "gallery.updated",
    entity: "gallery_images",
    entity_id: id,
    before,
    after: { alt, caption, category: cat, sort_order: sortOrder },
  });

  await revalidateGallery();
}

export async function toggleGalleryPublished(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;

  const id = clean(formData.get("id"), 36);
  const next = clean(formData.get("next"), 5) === "true";
  if (!isUuid(id)) return;

  const { data: before } = await staff.supabase
    .from("gallery_images")
    .select("is_published, alt")
    .eq("id", id)
    .maybeSingle<{ is_published: boolean; alt: string }>();
  if (!before) return;

  await staff.supabase.from("gallery_images").update({ is_published: next }).eq("id", id);
  await staff.supabase.from("audit_log").insert({
    actor_id: staff.user.id,
    action: next ? "gallery.published" : "gallery.unpublished",
    entity: "gallery_images",
    entity_id: id,
    before: { is_published: before.is_published },
    after: { is_published: next },
  });

  await revalidateGallery();
}

export async function removeGalleryImage(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;

  const id = clean(formData.get("id"), 36);
  if (!isUuid(id)) return;

  const { data: before } = await staff.supabase
    .from("gallery_images")
    .select("path, alt, caption, category, sort_order")
    .eq("id", id)
    .maybeSingle<{ path: string; alt: string; caption: string | null; category: string | null; sort_order: number }>();
  if (!before) return;

  await staff.supabase.from("gallery_images").delete().eq("id", id);
  if (before.path && !before.path.startsWith("/") && !before.path.startsWith("http")) {
    await staff.supabase.storage.from("media").remove([before.path]);
  }

  await staff.supabase.from("audit_log").insert({
    actor_id: staff.user.id,
    action: "gallery.deleted",
    entity: "gallery_images",
    entity_id: id,
    before,
    after: null,
  });

  await revalidateGallery();
}
