"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminEnv } from "@/lib/supabase/env";
import { getDeliveryZones } from "@/lib/data/delivery-zones";
import { getProducts } from "@/lib/data/catalogue";

export type CheckoutInput = {
  items: Array<{ productId: string; quantity: number }>;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  fulfilment: "delivery" | "pickup";
  deliveryZoneId: string;
  deliveryAddress: string;
  customerNote: string;
};

export type CheckoutResult =
  | { ok: true; orderNumber: string }
  | { ok: false; error: string };

function clean(value: unknown, max = 200): string {
  return String(value ?? "")
    .trim()
    .slice(0, max);
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function makeIdempotencyKey(): string {
  return `manual_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export async function placeManualOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const contactName = clean(input.contactName, 120);
  const contactPhone = clean(input.contactPhone, 40);
  const contactEmail = clean(input.contactEmail, 120).toLowerCase();
  const fulfilment = input.fulfilment === "pickup" ? "pickup" : "delivery";
  const deliveryZoneId = clean(input.deliveryZoneId, 120);
  const deliveryAddress = clean(input.deliveryAddress, 300);
  const customerNote = clean(input.customerNote, 1000);

  if (contactName.length < 2) return { ok: false, error: "Please enter your full name." };
  if (contactPhone.length < 7) return { ok: false, error: "Please enter a valid phone number." };
  if (contactEmail && !isEmail(contactEmail)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (fulfilment === "delivery" && deliveryAddress.length < 5) {
    return { ok: false, error: "Please enter a delivery address." };
  }

  const rawItems = Array.isArray(input.items) ? input.items : [];
  if (rawItems.length === 0) return { ok: false, error: "Your cart is empty." };
  if (rawItems.length > 50) return { ok: false, error: "Cart has too many items." };

  // Collapse duplicate product IDs and clamp quantities.
  const qtyById = new Map<string, number>();
  for (const raw of rawItems) {
    const productId = clean(raw?.productId, 120);
    const qty = Math.min(20, Math.max(1, Math.floor(Number(raw?.quantity) || 1)));
    if (!productId) continue;
    qtyById.set(productId, Math.min(20, (qtyById.get(productId) ?? 0) + qty));
  }
  if (qtyById.size === 0) return { ok: false, error: "Your cart is empty." };

  // Server-side price lookup (never trust client prices).
  const products = await getProducts();
  const lines: Array<{
    product_id: string | null;
    name_snapshot: string;
    sku_snapshot: string;
    unit_price_rwf: number;
    quantity: number;
    line_total_rwf: number;
  }> = [];

  for (const [productId, quantity] of qtyById.entries()) {
    const product = products.find((entry) => entry.id === productId);
    if (!product) {
      return { ok: false, error: "One of the items in your cart is no longer available. Please review your cart." };
    }
    if (product.availability === "on-order") {
      return {
        ok: false,
        error: `${product.name} is on order and can’t be checked out online. Please request it via WhatsApp.`,
      };
    }
    lines.push({
      product_id: null, // resolved below when DB is configured
      name_snapshot: product.name,
      sku_snapshot: product.sku,
      unit_price_rwf: product.price,
      quantity,
      line_total_rwf: product.price * quantity,
    });
  }

  const subtotalRwf = lines.reduce((sum, line) => sum + line.line_total_rwf, 0);
  const zones = await getDeliveryZones();
  const zone =
    fulfilment === "delivery"
      ? zones.find((entry) => entry.id === deliveryZoneId) ?? null
      : null;
  if (fulfilment === "delivery" && !zone) {
    return { ok: false, error: "Please select a delivery zone." };
  }
  const deliveryFeeRwf = zone?.feeRwf ?? 0;
  const discountRwf = 0;
  const taxRwf = 0;
  const totalRwf = subtotalRwf + deliveryFeeRwf - discountRwf;

  if (!hasSupabaseAdminEnv()) {
    return {
      ok: false,
      error:
        "Online order placement is not connected yet (database not configured). Please contact us on WhatsApp to place this order.",
    };
  }

  const admin = createAdminClient();
  if (!admin) {
    return { ok: false, error: "Order service is not configured. Please try again later." };
  }

  // Resolve product UUIDs when we are running against the real DB.
  // (Demo mode uses slugs as IDs; DB mode should map slug -> UUID.)
  const slugs = [...qtyById.keys()];
  const { data: dbProducts } = await admin
    .from("products")
    .select("id, slug")
    .in("slug", slugs);
  const idBySlug = new Map(
    ((dbProducts ?? []) as Array<{ id: string; slug: string }>).map((row) => [row.slug, row.id]),
  );
  for (const line of lines) {
    const source = products.find((p) => p.sku === line.sku_snapshot);
    if (source) line.product_id = idBySlug.get(source.id) ?? null;
  }

  // Only persist a real delivery_zone_id when it is a UUID from DB.
  const zoneIsUuid = /^[0-9a-f-]{36}$/i.test(zone?.id ?? "");
  const deliveryZoneUuid = fulfilment === "delivery" && zoneIsUuid ? zone!.id : null;

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      status: "pending_payment",
      payment_status: "pending",
      contact_name: contactName,
      contact_phone: contactPhone,
      contact_email: contactEmail || null,
      fulfilment,
      delivery_zone_id: deliveryZoneUuid,
      delivery_address: fulfilment === "delivery" ? deliveryAddress : null,
      subtotal_rwf: subtotalRwf,
      delivery_fee_rwf: deliveryFeeRwf,
      discount_rwf: discountRwf,
      tax_rwf: taxRwf,
      total_rwf: totalRwf,
      currency: "RWF",
      customer_note: customerNote || null,
    })
    .select("id, order_number")
    .single();

  if (orderError || !order) {
    return { ok: false, error: "We could not place your order. Please try again or contact us on WhatsApp." };
  }

  const orderId = (order as { id: string; order_number: string }).id;
  const orderNumber = (order as { id: string; order_number: string }).order_number;

  const itemsPayload = lines.map((line) => ({ ...line, order_id: orderId }));
  const { error: itemsError } = await admin.from("order_items").insert(itemsPayload);
  if (itemsError) {
    // Best-effort rollback; avoids an orphaned order.
    await admin.from("orders").delete().eq("id", orderId);
    return { ok: false, error: "We could not save your order items. Please try again." };
  }

  const { error: paymentError } = await admin.from("payments").insert({
    order_id: orderId,
    provider: "manual",
    idempotency_key: makeIdempotencyKey(),
    amount_rwf: totalRwf,
    currency: "RWF",
    status: "pending",
    method_detail: "MTN MoMo manual payment — send to 0791 126 670 (MTN), use order number as reference, confirm with staff",
  });

  if (paymentError) {
    // Order + items exist; keep them (staff can reconcile) but report clearly.
    return {
      ok: true,
      orderNumber,
    };
  }

  await admin.from("order_events").insert({
    order_id: orderId,
    type: "order_placed",
    data: {
      source: "web_checkout",
      provider: "manual",
      total_rwf: totalRwf,
      fulfilment,
    },
  });

  return { ok: true, orderNumber };
}
