"use server";

import { createAdminClient } from "@/lib/supabase/admin";

export type FormResult = { ok: boolean; saved: boolean; error?: string };

function clean(value: unknown, max = 500): string {
  return String(value ?? "").trim().slice(0, max);
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validNamePhone(name: string, phone: string): string | null {
  if (name.length < 2) return "Please enter your name.";
  if (phone.length < 7 || phone.length > 40) return "Please enter a valid phone number.";
  return null;
}

/**
 * Public forms save to the DB when Supabase is configured, then hand off to
 * WhatsApp for the human reply. When the DB is not set up, the WhatsApp handoff
 * still works and `saved` is false.
 */
export async function submitContactForm(input: {
  name: string;
  phone: string;
  email: string;
  topic: string;
  message: string;
}): Promise<FormResult> {
  const name = clean(input.name, 120);
  const phone = clean(input.phone, 40);
  const email = clean(input.email, 120).toLowerCase();
  const topic = clean(input.topic, 80) || "General inquiry";
  const message = clean(input.message, 4000);

  const invalid = validNamePhone(name, phone);
  if (invalid) return { ok: false, saved: false, error: invalid };
  if (message.length < 4) return { ok: false, saved: false, error: "Please enter a message." };
  if (email && !isEmail(email)) return { ok: false, saved: false, error: "Please enter a valid email." };

  const admin = createAdminClient();
  if (!admin) return { ok: true, saved: false };

  const { error } = await admin.from("inquiries").insert({
    type: "contact",
    name,
    phone,
    email: email || null,
    message: `[${topic}] ${message}`,
  });

  return error
    ? { ok: true, saved: false, error: "Could not record your message; please send it on WhatsApp." }
    : { ok: true, saved: true };
}

export async function submitProductInquiry(input: {
  product: string;
  name: string;
  phone: string;
  vehicle: string;
  message: string;
}): Promise<FormResult> {
  const product = clean(input.product, 160);
  const name = clean(input.name, 120);
  const phone = clean(input.phone, 40);
  const vehicle = clean(input.vehicle, 120);
  const message = clean(input.message, 4000);

  const invalid = validNamePhone(name, phone);
  if (invalid) return { ok: false, saved: false, error: invalid };

  const admin = createAdminClient();
  if (!admin) return { ok: true, saved: false };

  const { data: productRow } = await admin
    .from("products")
    .select("id")
    .eq("slug", product)
    .maybeSingle<{ id: string }>();

  const parts = [`Product: ${product}`];
  if (vehicle) parts.push(`Vehicle: ${vehicle}`);
  if (message) parts.push(message);

  const { error } = await admin.from("inquiries").insert({
    type: "product",
    product_id: productRow?.id ?? null,
    name,
    phone,
    message: parts.join("\n"),
  });

  return error
    ? { ok: true, saved: false, error: "Could not record your inquiry; please send it on WhatsApp." }
    : { ok: true, saved: true };
}

export async function submitQuoteForm(input: {
  name: string;
  phone: string;
  email: string;
  container: string;
  pickup: string;
  destination: string;
  date: string;
  company: string;
  notes: string;
}): Promise<FormResult> {
  const name = clean(input.name, 120);
  const phone = clean(input.phone, 40);
  const email = clean(input.email, 120).toLowerCase();
  const container = clean(input.container, 80);
  const pickup = clean(input.pickup, 160);
  const destination = clean(input.destination, 160);
  const date = clean(input.date, 10);
  const company = clean(input.company, 120);
  const notes = clean(input.notes, 2000);

  const invalid = validNamePhone(name, phone);
  if (invalid) return { ok: false, saved: false, error: invalid };
  if (pickup.length < 2 || destination.length < 2) {
    return { ok: false, saved: false, error: "Please enter pickup and destination." };
  }
  if (email && !isEmail(email)) return { ok: false, saved: false, error: "Please enter a valid email." };
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { ok: false, saved: false, error: "Please choose a valid date." };
  }

  const admin = createAdminClient();
  if (!admin) return { ok: true, saved: false };

  const { error } = await admin.from("transport_requests").insert({
    customer_name: name,
    company: company || null,
    phone,
    email: email || null,
    container_type: container || null,
    pickup_location: pickup,
    destination,
    preferred_date: date || null,
    cargo_details: notes || null,
  });

  return error
    ? { ok: true, saved: false, error: "Could not record your request; please send it on WhatsApp." }
    : { ok: true, saved: true };
}
