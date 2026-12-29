/**
 * Real-browser end-to-end smoke test for The Billionaire Group.
 * Drives Chrome via playwright-core against the live Vercel deployment (or a
 * local dev server with E2E_BASE_URL), verifies DB writes and cache revalidation,
 * then deletes all records and storage objects it created.
 *
 * Usage: npm run e2e
 *        E2E_BASE_URL=http://127.0.0.1:3000 npm run e2e
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const WEB_DIR = path.resolve(import.meta.dirname, "..");
const BASE = (process.env.E2E_BASE_URL || "https://thebillionairegroup.vercel.app").replace(/\/$/, "");
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL || "moxicuser@gmail.com";
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD;

const envFile = fs.readFileSync(path.join(WEB_DIR, ".env.local"), "utf8");
function envValue(name) {
  const line = envFile.split(/\r?\n/).find((l) => l.startsWith(`${name}=`));
  return line ? line.slice(name.length + 1).trim() : undefined;
}
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || envValue("NEXT_PUBLIC_SUPABASE_URL");
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || envValue("SUPABASE_SERVICE_ROLE_KEY");
assert.ok(SUPABASE_URL && SERVICE_KEY, "Supabase URL and service role key are required in .env.local");
assert.ok(ADMIN_PASSWORD, "Set E2E_ADMIN_PASSWORD in the environment before running E2E");

const TAG = `E2E-${Date.now().toString(36).toUpperCase()}`;
const runStartedAt = new Date().toISOString();
const created = { orderIds: [], productId: null, productImagePaths: [], galleryImagePaths: [] };

// Tiny valid 1x1 PNG used for image upload checks.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9EAAAAASUVORK5CYII=",
  "base64",
);

async function rest(method, table, params = {}, body) {
  const url = new URL(`/rest/v1/${table}`, SUPABASE_URL);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const res = await fetch(url, {
    method,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`REST ${method} ${table}: ${res.status} ${await res.text()}`);
  const text = await res.text();
  return text ? JSON.parse(text) : [];
}

async function removeStorage(paths) {
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return;
  const res = await fetch(new URL("/storage/v1/object/media", SUPABASE_URL), {
    method: "DELETE",
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prefixes: unique }),
  });
  if (!res.ok) console.warn(`  ! storage cleanup failed: ${res.status} ${await res.text()}`);
}

async function cleanup() {
  console.log(`\nCleaning up E2E artifacts (${TAG})...`);
  try {
    const orders = await rest("GET", "orders", { "customer_note": `like.*${TAG}*`, select: "id,order_number" });
    const orderIds = orders.map((o) => o.id);
    const allOrderIds = [...new Set([...orderIds, ...created.orderIds])];
    if (allOrderIds.length) {
      const inList = `(${allOrderIds.join(",")})`;
      await rest("DELETE", "order_items", { "order_id": `in.${inList}` });
      await rest("DELETE", "payments", { "order_id": `in.${inList}` });
      await rest("DELETE", "order_events", { "order_id": `in.${inList}` });
      await rest("DELETE", "orders", { "id": `in.${inList}` });
      console.log(`  deleted ${allOrderIds.length} orders and related rows`);
    }

    const inquiries = await rest("DELETE", "inquiries", { "message": `like.*${TAG}*` });
    const transport = await rest("DELETE", "transport_requests", { "cargo_details": `like.*${TAG}*` });
    console.log(`  deleted ${inquiries.length} inquiries, ${transport.length} transport requests`);

    const productId = created.productId || (await rest("GET", "products", { "sku": `eq.TBG-${TAG}`, select: "id" }))[0]?.id;
    if (productId) {
      const images = await rest("DELETE", "product_images", { "product_id": `eq.${productId}`, select: "id,path" });
      await rest("DELETE", "products", { "id": `eq.${productId}` });
      const paths = [...created.productImagePaths, ...images.map((i) => i.path)];
      await removeStorage([...paths, `products/${productId}/`]);
      console.log(`  deleted product ${productId} and ${paths.length} images`);
    }

    const gallery = await rest("DELETE", "gallery_images", { "alt": `like.*${TAG}*`, select: "id,path" });
    if (gallery.length) {
      await removeStorage([...created.galleryImagePaths, ...gallery.map((g) => g.path)]);
      console.log(`  deleted ${gallery.length} gallery images`);
    }

    const audit = await rest("GET", "audit_log", { "created_at": `gte.${runStartedAt}`, select: "id,entity_id,action,after" });
    const entityIds = new Set([...(allOrderIds || []), productId].filter(Boolean));
    const staleAudit = audit
      .filter((row) => entityIds.has(row.entity_id) || JSON.stringify(row).includes(TAG))
      .map((row) => row.id);
    if (staleAudit.length) {
      await rest("DELETE", "audit_log", { "id": `in.(${staleAudit.join(",")})` });
      console.log(`  deleted ${staleAudit.length} audit entries`);
    }
    console.log("Cleanup done.");
  } catch (err) {
    console.error("  ! cleanup error:", err.message);
    console.error("  Manual cleanup may be needed for tag", TAG);
  }
}

const steps = [];
async function step(name, fn) {
  try {
    const detail = await fn();
    steps.push({ name, ok: true, detail });
    console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  } catch (err) {
    steps.push({ name, ok: false, detail: err.message });
    console.error(`FAIL  ${name} — ${err.message}`);
    throw err;
  }
}

let browser;
try {
  browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);

  // 1. Public checkout -> manual order in DB
  await step("add part to cart and place manual order", async () => {
    await page.goto(`${BASE}/automotive`, { waitUntil: "networkidle" });
    await page.locator(".product-card .product-name a").first().click();
    await page.waitForURL(/\/automotive\/[^/]+$/);
    const productName = (await page.locator(".detail-title").innerText()).trim();
    await page.getByRole("button", { name: /^Add to cart/ }).click();
    await page.getByRole("link", { name: /View cart/ }).click();
    await page.waitForURL(/\/cart$/);
    await page.getByRole("link", { name: /Continue to checkout/ }).click();
    await page.waitForURL(/\/checkout$/);

    await page.locator("#ck-name").fill("E2E Browser Tester");
    await page.locator("#ck-phone").fill("+250788000111");
    await page.locator("#ck-email").fill("e2e@example.invalid");
    await page.locator("#ck-address").fill("KG 7 Ave, Kigali");
    await page.locator("#ck-note").fill(`Browser E2E order ${TAG}`);
    await page.getByRole("button", { name: /Place order/ }).click();
    await page.waitForURL(/\/order\/TBG-/, { timeout: 45000 });
    const orderNumber = decodeURIComponent(page.url().split("/order/")[1]);
    const rows = await rest("GET", "orders", { "order_number": `eq.${orderNumber}`, select: "id,total_rwf,subtotal_rwf,delivery_fee_rwf,fulfilment,customer_note" });
    assert.equal(rows.length, 1, "order row not found in DB");
    created.orderIds.push(rows[0].id);
    const items = await rest("GET", "order_items", { "order_id": `eq.${rows[0].id}`, select: "id,unit_price_rwf,quantity,line_total_rwf" });
    const payments = await rest("GET", "payments", { "order_id": `eq.${rows[0].id}`, select: "id,provider,status,amount_rwf" });
    assert.ok(items.length >= 1, "order items missing");
    assert.ok(payments.some((p) => p.provider === "manual" && p.status === "pending"), "manual payment missing");
    assert.equal(rows[0].total_rwf, rows[0].subtotal_rwf + rows[0].delivery_fee_rwf, "total mismatch");
    return `${orderNumber} (${productName}, ${rows[0].total_rwf} RWF, ${items.length} item(s))`;
  });

  // 2. Contact form
  await step("submit contact form", async () => {
    await page.goto(`${BASE}/contact`, { waitUntil: "networkidle" });
    await page.locator("#c-name").fill("E2E Contact Tester");
    await page.locator("#c-phone").fill("+250788000112");
    await page.locator("#c-email").fill("e2e@example.invalid");
    await page.locator("#c-topic").selectOption("General inquiry");
    await page.locator("#c-message").fill(`Browser E2E contact ${TAG}`);
    await page.getByRole("button", { name: /Prepare message/ }).click();
    await page.locator(".form-status.is-visible", { hasText: "Your message is saved and ready." }).waitFor();
    const rows = await rest("GET", "inquiries", { "message": `like.*${TAG}*`, select: "id,type,name" });
    assert.equal(rows.length, 1);
    assert.equal(rows[0].type, "contact");
    return `inquiry ${rows[0].id}`;
  });

  // 3. Logistics quote form
  await step("submit transport quote form", async () => {
    await page.goto(`${BASE}/logistics`, { waitUntil: "networkidle" });
    await page.locator("#q-name").fill("E2E Logistics Tester");
    await page.locator("#q-phone").fill("+250788000113");
    await page.locator("#q-container").selectOption("20ft standard");
    await page.locator("#q-pickup").fill("Dar es Salaam Port");
    await page.locator("#q-destination").fill("Kigali");
    await page.locator("#q-notes").fill(`Browser E2E quote ${TAG}`);
    await page.getByRole("button", { name: /Prepare my request/ }).click();
    await page.locator(".form-status.is-visible", { hasText: "Your quote request is saved and ready." }).waitFor();
    const rows = await rest("GET", "transport_requests", { "cargo_details": `like.*${TAG}*`, select: "id,customer_name,pickup_location,destination" });
    assert.equal(rows.length, 1);
    return `request ${rows[0].id}`;
  });

  // 4. Admin login
  await step("sign in to admin console", async () => {
    await page.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
    await page.locator("#admin-email").fill(ADMIN_EMAIL);
    await page.locator("#admin-password").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: /Sign in/ }).click();
    await page.waitForURL(/\/admin$/, { timeout: 45000 });
    await page.getByRole("heading", { name: /Overview|Dashboard|Orders/i }).first().waitFor();
    return "AAL1 staff session";
  });

  // 5. Create product
  const slug = `tbg-e2e-${TAG.toLowerCase()}`;
  const sku = `TBG-${TAG}`;
  const productName = `E2E Test Part ${TAG}`;
  const editedName = `${productName} Edited`;
  await step("create product in admin", async () => {
    await page.goto(`${BASE}/admin/products/new`, { waitUntil: "networkidle" });
    await page.locator("#p-name").fill(productName);
    await page.locator("#p-sku").fill(sku);
    await page.locator("#p-slug").fill(slug);
    const categoryValue = await page.locator("#p-category option").nth(1).getAttribute("value");
    assert.ok(categoryValue, "no categories seeded");
    await page.locator("#p-category").selectOption(categoryValue);
    await page.locator("#p-price").fill("12345");
    await page.locator("#p-summary").fill("Browser E2E created product");
    await page.locator("#p-description").fill("Created by the browser E2E test.");
    await page.getByRole("button", { name: /Create product/ }).click();
    await page.waitForURL(/\/admin\/products\/[0-9a-f-]{36}\?saved=1/, { timeout: 45000 });
    // React/Next may keep the previous (hidden) create form in the DOM after a
    // server-action redirect; reload to render the edit page cleanly.
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await page.locator("#p-name").count(), 1, "edit form should be unique");
    const id = page.url().match(/products\/([0-9a-f-]{36})/)[1];
    created.productId = id;
    const rows = await rest("GET", "products", { "id": `eq.${id}`, select: "id,name,slug,price_rwf,is_published" });
    assert.equal(rows.length, 1);
    assert.equal(rows[0].price_rwf, 12345);
    return `product ${id}`;
  });

  // 6. Upload product image
  await step("upload product image", async () => {
    await page.locator("#image-file").setInputFiles({ name: `${TAG}.png`, mimeType: "image/png", buffer: PNG });
    await page.locator("#image-alt").fill(`E2E image ${TAG}`);
    await page.getByRole("button", { name: /Upload image/ }).click();
    await page.locator(".admin-media-path", { hasText: `products/${created.productId}/` }).waitFor({ timeout: 45000 });
    const rows = await rest("GET", "product_images", { "product_id": `eq.${created.productId}`, select: "id,path,alt" });
    assert.equal(rows.length, 1);
    created.productImagePaths.push(rows[0].path);
    return rows[0].path;
  });

  // 7. Edit product + public revalidation
  await step("edit product and verify public catalogue refresh", async () => {
    await page.locator("#p-name").fill(editedName);
    await page.getByRole("button", { name: /Save product/ }).click();
    await page.locator(".admin-alert--ok", { hasText: "Product saved." }).waitFor();
    const rows = await rest("GET", "products", { "id": `eq.${created.productId}`, select: "name,slug" });
    assert.equal(rows[0].name, editedName);

    await page.goto(`${BASE}/automotive`, { waitUntil: "networkidle" });
    const card = page.locator(".product-card", { hasText: editedName });
    await card.waitFor({ timeout: 45000 });
    await card.locator("a").first().click();
    await page.waitForURL(new RegExp(`/automotive/${slug}$`));
    await page.locator(".detail-media img").waitFor();
    const imgSrc = await page.locator(".detail-media img").getAttribute("src");
    assert.ok(imgSrc?.includes("supabase.co/storage"), `expected storage image URL, got ${imgSrc}`);
    return `visible at /automotive/${slug} with uploaded image`;
  });

  // 8. Upload gallery item + public refresh
  await step("upload gallery image and verify public gallery refresh", async () => {
    await page.goto(`${BASE}/admin/gallery`, { waitUntil: "networkidle" });
    await page.locator("#g-file").setInputFiles({ name: `${TAG}.png`, mimeType: "image/png", buffer: PNG });
    await page.locator("#g-alt").fill(`E2E gallery frame ${TAG}`);
    await page.locator("#g-caption").fill(`Browser E2E caption ${TAG}`);
    await page.locator("#g-category").selectOption("Logistics");
    await page.getByRole("button", { name: /Upload & publish/ }).click();
    await page.locator(".admin-media-path", { hasText: `gallery/` }).first().waitFor({ timeout: 45000 });
    const rows = await rest("GET", "gallery_images", { "alt": `like.*${TAG}*`, select: "id,path,alt,category,is_published" });
    assert.equal(rows.length, 1);
    created.galleryImagePaths.push(rows[0].path);
    assert.equal(rows[0].is_published, true);

    await page.goto(`${BASE}/gallery`, { waitUntil: "networkidle" });
    await page.getByAltText(rows[0].alt).waitFor({ timeout: 45000 });
    return `frame ${rows[0].id} visible on /gallery`;
  });

  console.log(`\nAll ${steps.length} E2E steps passed on ${BASE}`);
} catch (err) {
  console.error(`\nE2E aborted: ${err.message}`);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  await cleanup();
}
