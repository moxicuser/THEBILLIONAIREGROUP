"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/admin/auth";
import { parseSpecs, slugify } from "@/lib/admin/storage";

export type ProductActionState = { ok: boolean; message: string | null };

const AVAILABILITY = new Set(["in_stock", "out_of_stock", "on_order"]);

function clean(value: FormDataEntryValue | null, max = 500): string {
  return String(value ?? "").trim().slice(0, max);
}

function optional(value: FormDataEntryValue | null, max = 500): string | null {
  const v = clean(value, max);
  return v ? v : null;
}

function intValue(value: FormDataEntryValue | null): number | null {
  const raw = clean(value, 30).replace(/[\s,]/g, "");
  if (!raw) return null;
  if (!/^\d+$/.test(raw)) return NaN;
  const n = Number(raw);
  return Number.isSafeInteger(n) ? n : NaN;
}

async function revalidateProduct(slug?: string | null) {
  revalidatePath("/admin/products");
  revalidatePath("/automotive");
  revalidatePath("/");
  if (slug) revalidatePath(`/automotive/${slug}`);
}

export async function saveProduct(
  _prev: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  const staff = await requireStaff();
  if (!staff) {
    return { ok: false, message: "Your session has expired or needs verification. Sign in again." };
  }

  const id = clean(formData.get("id"), 36);
  const isNew = !id;
  if (id && !/^[0-9a-f-]{36}$/i.test(id)) {
    return { ok: false, message: "Invalid product id." };
  }

  const name = clean(formData.get("name"), 160);
  const sku = clean(formData.get("sku"), 80);
  const slugInput = clean(formData.get("slug"), 120);
  const slug = slugify(slugInput || name);
  const categoryId = clean(formData.get("category_id"), 36);
  const brandId = optional(formData.get("brand_id"), 36);
  const summary = optional(formData.get("summary"), 280);
  const description = optional(formData.get("description"), 8000);
  const specs = parseSpecs(clean(formData.get("specs"), 8000));
  const price = intValue(formData.get("price_rwf"));
  const compareAt = intValue(formData.get("compare_at_price_rwf"));
  const stockQty = intValue(formData.get("stock_qty"));
  const availability = clean(formData.get("availability"), 30) || "in_stock";
  const seoTitle = optional(formData.get("seo_title"), 160);
  const seoDescription = optional(formData.get("seo_description"), 320);
  const isPublished = formData.get("is_published") === "on";
  const isFeatured = formData.get("is_featured") === "on";

  if (!name) return { ok: false, message: "Product name is required." };
  if (!sku) return { ok: false, message: "SKU is required." };
  if (!slug) return { ok: false, message: "A valid slug is required." };
  if (!categoryId || !/^[0-9a-f-]{36}$/i.test(categoryId)) {
    return { ok: false, message: "Choose a category." };
  }
  if (brandId && !/^[0-9a-f-]{36}$/i.test(brandId)) {
    return { ok: false, message: "Invalid brand." };
  }
  if (price === null || Number.isNaN(price) || price < 0) {
    return { ok: false, message: "Price must be a whole number of RWF (0 or more)." };
  }
  if (compareAt !== null && (Number.isNaN(compareAt) || compareAt < 0)) {
    return { ok: false, message: "Compare-at price must be a whole number of RWF." };
  }
  if (stockQty !== null && (Number.isNaN(stockQty) || stockQty < 0)) {
    return { ok: false, message: "Stock quantity must be a whole number." };
  }
  if (!AVAILABILITY.has(availability)) {
    return { ok: false, message: "Choose a valid availability." };
  }

  const payload = {
    name,
    sku,
    slug,
    category_id: categoryId,
    brand_id: brandId,
    summary,
    description,
    specs,
    price_rwf: price,
    compare_at_price_rwf: compareAt,
    tax_inclusive: true,
    availability,
    stock_qty: stockQty,
    is_published: isPublished,
    is_featured: isFeatured,
    seo_title: seoTitle,
    seo_description: seoDescription,
  };

  if (isNew) {
    const { data, error } = await staff.supabase
      .from("products")
      .insert(payload)
      .select("id, slug")
      .single<{ id: string; slug: string }>();

    if (error || !data) {
      const msg = error?.code === "23505"
        ? "A product with this SKU or slug already exists."
        : "The product was not saved. Please try again.";
      return { ok: false, message: msg };
    }

    await staff.supabase.from("audit_log").insert({
      actor_id: staff.user.id,
      action: "product.created",
      entity: "products",
      entity_id: data.id,
      before: null,
      after: { name, sku, slug, price_rwf: price, is_published: isPublished },
    });

    await revalidateProduct(data.slug);
    redirect(`/admin/products/${data.id}?saved=1`);
  }

  const { data: before } = await staff.supabase
    .from("products")
    .select("name, sku, slug, price_rwf, is_published, is_featured, availability")
    .eq("id", id)
    .maybeSingle();

  const { data, error } = await staff.supabase
    .from("products")
    .update(payload)
    .eq("id", id)
    .select("id, slug")
    .single<{ id: string; slug: string }>();

  if (error || !data) {
    const msg = error?.code === "23505"
      ? "A product with this SKU or slug already exists."
      : "The product was not saved. Please try again.";
    return { ok: false, message: msg };
  }

  await staff.supabase.from("audit_log").insert({
    actor_id: staff.user.id,
    action: "product.updated",
    entity: "products",
    entity_id: data.id,
    before,
    after: { name, sku, slug, price_rwf: price, is_published: isPublished, is_featured: isFeatured, availability },
  });

  // Revalidate old slug too if it changed.
  const oldSlug = (before as { slug?: string } | null)?.slug;
  await revalidateProduct(oldSlug);
  await revalidateProduct(data.slug);
  revalidatePath(`/admin/products/${data.id}`);
  return { ok: true, message: "Product saved." };
}

export async function toggleProductPublished(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;

  const id = clean(formData.get("id"), 36);
  const next = clean(formData.get("next"), 5) === "true";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;

  const { data: before } = await staff.supabase
    .from("products")
    .select("slug, is_published, name")
    .eq("id", id)
    .maybeSingle<{ slug: string; is_published: boolean; name: string }>();

  if (!before) return;

  await staff.supabase.from("products").update({ is_published: next }).eq("id", id);
  await staff.supabase.from("audit_log").insert({
    actor_id: staff.user.id,
    action: next ? "product.published" : "product.unpublished",
    entity: "products",
    entity_id: id,
    before: { is_published: before.is_published },
    after: { is_published: next },
  });

  await revalidateProduct(before.slug);
}

export async function uploadProductImage(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;

  const productId = clean(formData.get("productId"), 36);
  const alt = clean(formData.get("alt"), 160) || "Product image";
  const file = formData.get("file");
  if (!/^[0-9a-f-]{36}$/i.test(productId)) return;
  if (!(file instanceof File) || file.size === 0) return;
  if (!file.type.startsWith("image/")) return;
  if (file.size > 10 * 1024 * 1024) return;

  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `products/${productId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await staff.supabase.storage
    .from("media")
    .upload(path, file, { upsert: false, contentType: file.type });

  if (uploadError) return;

  const { data: existing } = await staff.supabase
    .from("product_images")
    .select("sort_order")
    .eq("product_id", productId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle<{ sort_order: number }>();

  const sortOrder = (existing?.sort_order ?? -1) + 1;

  await staff.supabase.from("product_images").insert({
    product_id: productId,
    path,
    alt,
    sort_order: sortOrder,
  });

  await staff.supabase.from("audit_log").insert({
    actor_id: staff.user.id,
    action: "product.image_added",
    entity: "product_images",
    entity_id: productId,
    before: null,
    after: { path, alt },
  });

  const { data: product } = await staff.supabase
    .from("products")
    .select("slug")
    .eq("id", productId)
    .maybeSingle<{ slug: string }>();
  await revalidateProduct(product?.slug);
  revalidatePath(`/admin/products/${productId}`);
}

export async function removeProductImage(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;

  const imageId = clean(formData.get("imageId"), 36);
  const productId = clean(formData.get("productId"), 36);
  if (!/^[0-9a-f-]{36}$/i.test(imageId) || !/^[0-9a-f-]{36}$/i.test(productId)) return;

  const { data: image } = await staff.supabase
    .from("product_images")
    .select("path")
    .eq("id", imageId)
    .eq("product_id", productId)
    .maybeSingle<{ path: string }>();

  if (!image) return;

  await staff.supabase.from("product_images").delete().eq("id", imageId);

  // Only remove from storage for storage-managed paths (not legacy /img/*).
  if (image.path && !image.path.startsWith("/") && !image.path.startsWith("http")) {
    await staff.supabase.storage.from("media").remove([image.path]);
  }

  await staff.supabase.from("audit_log").insert({
    actor_id: staff.user.id,
    action: "product.image_removed",
    entity: "product_images",
    entity_id: productId,
    before: { image_id: imageId, path: image.path },
    after: null,
  });

  const { data: product } = await staff.supabase
    .from("products")
    .select("slug")
    .eq("id", productId)
    .maybeSingle<{ slug: string }>();
  await revalidateProduct(product?.slug);
  revalidatePath(`/admin/products/${productId}`);
}
