# The Billionaire Group — Technical Specification

Status: agreed direction, ready for implementation
Supersedes: "Recommended stack" notes in `PROJECT_BRIEF.md` §8 (kept for history)
Scope: full public site, admin, orders, cart and checkout. Payments are built last,
behind an adapter, but the data model and order pipeline are payment-ready from day one.

---

## 1. Decision record

| Decision | Choice | Reason |
| --- | --- | --- |
| Language | **TypeScript** end to end | One language for pages, server, admin and payment logic |
| Framework | **Next.js (App Router)** | Server rendering for SEO, server actions for forms, one deploy |
| Styling | **Tailwind CSS** + existing tokens | Ports the approved design without a second CSS system |
| Database | **PostgreSQL (Supabase)** via SQL migrations | Relational orders/payments, portable, auditable |
| Auth | **Supabase Auth** | Admin now, optional customer accounts later |
| Files | **Supabase Storage** | Product and gallery images, signed uploads |
| Email | **Resend** | Inquiry and order notifications |
| Hosting | **Vercel + Supabase** | HTTPS, previews, managed Postgres, backups |
| Pricing | **All products have fixed online prices** | Full cart and checkout at launch |
| Checkout | **Guest + optional account** | Lowest friction; accounts add history only |
| Payments | **Adapter pattern, one provider at a time** | Add eKash, Visa/Mastercard, MTN MoMo, Airtel Money, PayPal, Google Pay without rewrites |

Rejected: Laravel/PHP (two languages, admin cannot share the React design system),
Django (same problem), WooCommerce (design, performance and logistics workflow
trade-offs). These only make sense if the long-term maintainer is PHP- or
Python-only, which is not the case here.

---

## 2. Runtime shape

```
Browser ──HTTPS──> Next.js on Vercel ──> Supabase (Postgres, Auth, Storage)
                          │
                          ├──> Resend (email)
                          └──> Payment provider APIs (server only)
                                     ▲
                        webhooks ────┘ (signature verified, idempotent)
```

Rules that never change:

- **The browser never decides a price.** It sends product IDs and quantities.
  The server loads prices, stock, delivery fee and totals from the database.
- **The browser never sees a secret.** Provider keys live in server env vars only.
- **Card data never touches our systems.** Hosted checkout or provider SDK iframe.
- **Every webhook is verified and idempotent.** A retry cannot pay an order twice.
- **Money is integer RWF.** RWF is a zero-decimal currency; no floats anywhere.

---

## 3. Repository layout

The production app lives in `web/` so the approved static prototype stays
previewable at the repository root until the ported pages are signed off.

```
web/
  /app
    /(public)          home, about, automotive, product, logistics, gallery,
                       contact, privacy, terms, 404
    /(shop)            cart, checkout, order confirmation, account
    /admin             dashboard, products, orders, inquiries, transport,
                       gallery, settings, staff
    /api/webhooks/[provider]/route.ts
  /src
    /components        design system + admin UI
    /lib
      /db              typed queries, money helpers
      /payments        provider adapters, registry, state machine
      /validation      Zod schemas shared by client and server
    /content           copy that is not database-driven
  /supabase
    /migrations        numbered SQL, forward-only
    /seed              demo data for local and preview
  /tests               Playwright critical flows
```

The prototype's own files (`*.html`, `assets/`) stay untouched at the root and
are archived under `/legacy` once every page is ported.

---

## 4. Environments

| Environment | Branch | Data | Payments |
| --- | --- | --- | --- |
| Local | any | Local Supabase, seeded | Provider sandbox, `manual` provider |
| Preview | pull request | Branch database or shared staging | Sandbox only |
| Production | `main` | Production | Live, per-provider feature flag |

Migrations run with the Supabase CLI in CI before deploy. No hand-edited
production schema. Secrets are stored in Vercel project settings; `.env.example`
documents every key with no values.

---

## 5. Auth and roles

| Role | How created | Can do |
| --- | --- | --- |
| `admin` | Invited by existing admin | Everything, including staff and settings |
| `staff` | Invited by admin | Products, orders, inquiries; no settings, no refunds |
| `customer` | Self sign-up (optional) | Own orders, own addresses, reorder |

- Admin and staff sign in with email + password + TOTP two-factor. No public
  admin sign-up. A database trigger creates the `profiles` row.
- Customers may register with email, or check out as a guest. Guest orders are
  claimed by matching verified phone/email later if the customer registers.
- Role checks live in one SQL function, `is_staff()`, used by row-level security,
  plus a server-side guard in every admin route. Never trust the UI alone.

---

## 6. Database schema

Conventions: `id uuid primary key default gen_random_uuid()`, `created_at` and
`updated_at timestamptz not null default now()`, snake_case, no soft deletes
except where stated. All money columns are `integer` RWF.

### Catalogue

| Table | Key columns |
| --- | --- |
| `categories` | `slug` unique, `name`, `division` (`automotive`/`logistics`), `description`, `image_path`, `sort_order`, `is_published` |
| `brands` | `slug` unique, `name`, `logo_path` |
| `products` | `sku` unique, `slug` unique, `name`, `category_id`, `brand_id`, `summary`, `description`, `specs jsonb`, `price_rwf`, `compare_at_price_rwf`, `tax_inclusive bool default true`, `availability` (`in_stock`/`out_of_stock`/`on_order`), `stock_qty int null`, `is_published`, `is_featured`, `seo_title`, `seo_description` |
| `product_images` | `product_id`, `path`, `alt`, `sort_order` |
| `delivery_zones` | `name`, `district`, `fee_rwf`, `eta_text`, `is_active` |
| `gallery_images` | `path`, `alt`, `caption`, `category`, `sort_order`, `is_published` |

`price_rwf >= 0`, `stock_qty >= 0` or null. A product is buyable only when
`is_published` and `availability = 'in_stock'`. `on_order` products fall back to
the existing WhatsApp quote flow.

### Orders

| Table | Key columns |
| --- | --- |
| `orders` | `order_number` unique (`TBG-YYYYMMDD-XXXX`), `customer_id` nullable, `status`, `payment_status`, `contact_name`, `contact_phone`, `contact_email`, `fulfilment` (`delivery`/`pickup`), `delivery_zone_id` nullable, `delivery_address`, `subtotal_rwf`, `delivery_fee_rwf`, `discount_rwf`, `tax_rwf`, `total_rwf`, `currency` default `'RWF'`, `customer_note`, `internal_note`, `placed_at`, `expires_at` |
| `order_items` | `order_id`, `product_id` nullable, `name_snapshot`, `sku_snapshot`, `unit_price_rwf`, `quantity > 0`, `line_total_rwf` |
| `order_events` | `order_id`, `type`, `actor_id` nullable, `data jsonb` — append-only history |
| `payments` | `order_id`, `provider`, `provider_reference`, `idempotency_key`, `amount_rwf`, `currency`, `status`, `method_detail text`, `failure_code`, `failure_reason`, `raw jsonb`, `initiated_at`, `completed_at` |
| `refunds` | `payment_id`, `order_id`, `amount_rwf`, `reason`, `status`, `provider_reference`, `created_by`, `completed_at` |
| `webhook_events` | `provider`, `provider_event_id`, `signature_valid`, `payload jsonb`, `received_at`, `processed_at`, `error` |
| `discount_codes` | `code` unique, `type` (`fixed`/`percent`), `value`, `min_subtotal_rwf`, `starts_at`, `ends_at`, `max_uses`, `uses`, `is_active` |

Snapshots matter: `order_items` copies name, SKU and unit price so a later price
change or deleted product never rewrites history.

Critical constraints:

```sql
-- one provider event can only ever be processed once
alter table webhook_events add constraint webhook_events_unique
  unique (provider, provider_event_id);

-- a checkout attempt is idempotent per order
alter table payments add constraint payments_idempotency_unique
  unique (order_id, idempotency_key);

-- totals must be internally consistent
alter table orders add constraint orders_totals_check
  check (subtotal_rwf >= 0 and delivery_fee_rwf >= 0 and discount_rwf >= 0
         and tax_rwf >= 0
         and total_rwf = subtotal_rwf + delivery_fee_rwf - discount_rwf);
```

### Operations

`inquiries`, `transport_requests`, `settings (key primary key, value jsonb)`,
`audit_log (actor_id, action, entity, entity_id, before jsonb, after jsonb)`.

`audit_log` is written for price changes, refunds, status overrides, role
changes and settings edits. Never edited or deleted by the app.

### Row-level security

- Published catalogue, gallery and public settings: `select` for `anon`.
- `orders`, `order_items`, `payments`, `refunds`: no `anon` access. Customers read
  only rows where `customer_id = auth.uid()`. All writes go through server code
  using the service role, never from the browser.
- Admin/staff tables: `is_staff()` in `using` clauses.
- Storage buckets: public read for `media`, authenticated staff-only write.

---

## 7. Checkout and order flow

```
cart (browser, localStorage, no prices trusted)
   │  POST /checkout  { items[{productId, qty}], contact, fulfilment, zoneId,
   │                    paymentMethod, idempotencyKey }
   ▼
server: reload products → validate published/stock → recompute subtotal
        → add delivery fee from delivery_zone → apply discount code
        → compute VAT → create order + order_items in one transaction
        → set expires_at = now() + 30 min
   ▼
payment step (adapter chosen by paymentMethod)
   │
   ├─ provider redirect/prompt → user approves
   └─ webhook → verify signature → dedupe → amount check → mark paid
   ▼
confirmation page, email to customer, notification to staff
```

- Order creation and payment initiation are separate steps. A failed payment
  leaves a `pending_payment` order that can be retried, not a lost sale.
- Stock is decremented when payment succeeds. Concurrent last-unit purchases are
  handled by a conditional update; if it fails, the order is flagged for review
  and refunded, never silently oversold. With `stock_qty` null, stock is skipped.
- `expires_at` passing moves an unpaid order to `cancelled` via a scheduled job.
- Prices are VAT-inclusive at 18%. `tax_rwf` is stored for invoices and receipts.

### Order status

`pending_payment → paid → processing → ready → fulfilled`
with exits to `cancelled`, `refunded`, `partially_refunded`, `on_hold`.

Allowed transitions are enforced in one function, not scattered across routes.
`fulfilled` means delivered (delivery) or collected (pickup).

### Payment status

`initiated → pending → requires_action → succeeded`
with exits to `failed`, `expired`, `refunded`, `partially_refunded`, `disputed`.

`orders.payment_status` is a derived cache kept in sync with the latest
successful payment; `payments` is the source of truth.

### Interim payment method (before providers go live)

Build a `manual` provider from day one: checkout creates the order, shows bank
transfer or pay-on-delivery instructions, and staff mark it paid in the admin.
This exercises the whole pipeline — orders, stock, emails, admin, reconciliation —
with zero merchant accounts. Real providers replace it one at a time.

---

## 8. Payment adapter

```ts
export type ProviderId =
  | 'manual' | 'mtn_momo' | 'airtel_money' | 'ekash'
  | 'card' | 'paypal' | 'google_pay';

export interface PaymentProvider {
  id: ProviderId;
  capabilities: {
    redirect: boolean;        // hosted page
    pushPrompt: boolean;      // mobile-money approval prompt
    refunds: boolean;
    partialRefunds: boolean;
  };
  createPayment(input: {
    orderId: string;
    amountRwf: number;
    currency: 'RWF';
    customer: { name: string; phone?: string; email?: string };
    methodDetail?: string;    // masked card brand/last4, never a PAN
    idempotencyKey: string;
    returnUrl: string;
  }): Promise<{ providerReference: string; nextAction: 'redirect' | 'await_prompt' | 'none'; redirectUrl?: string }>;

  getPayment(providerReference: string): Promise<{
    status: 'pending' | 'succeeded' | 'failed' | 'expired';
    amountRwf?: number;
    failureReason?: string;
  }>;

  refund(input: { providerReference: string; amountRwf: number; reason: string }):
    Promise<{ status: 'pending' | 'succeeded' | 'failed'; providerReference?: string }>;

  verifyWebhook(rawBody: string, headers: Headers): Promise<{
    eventId: string;
    type: 'payment.succeeded' | 'payment.failed' | 'refund.succeeded' | 'refund.failed';
    providerReference: string;
    amountRwf: number;
    currency: string;
  }>;
}
```

Registry maps a checkout choice to an adapter. Providers are enabled per
environment by flag in `settings`; disabled methods are hidden in the UI.

Webhook handler, always in this order:

1. Read the raw body, verify signature. Invalid → `401`, log, stop.
2. Insert into `webhook_events`; on unique conflict, return `200` and stop.
3. Look up the payment by `provider_reference`. Unknown → log, return `200`.
4. Check `amountRwf` and `currency` match. Mismatch → mark `disputed`, alert.
5. Apply the transition inside a transaction, write `audit_log`, send email.
6. Mark the event processed. Always return `200` for handled events so the
   provider stops retrying.

Provider coverage to confirm before integration (availability, fees, settlement):
MTN MoMo, Airtel Money, eKash, and card acquiring for Visa/Mastercard — likely via
a gateway such as Flutterwave or Paypack. PayPal and Google Pay are added only if
they support RWF settlement for a Rwanda-registered business. Stripe is not
available to Rwanda-based businesses and is not part of the plan.

---

## 9. Refunds and reconciliation

- Refunds are always initiated by staff from an order, recorded in `refunds`,
  and never delete or edit the original payment.
- Mobile-money reversals can be asynchronous. `pending` refunds are polled and
  reconciled; they are not shown as complete until the provider confirms.
- A daily job imports the provider settlement report and matches
  `provider_reference` and amount against `payments`.
- Mismatches, webhooks that never arrived, and payments succeeded at the provider
  but not locally go to a **review queue** in the admin. Staff can resolve each
  with an audit note.
- A failed reconciliation blocks nothing technically, but is surfaced on the
  dashboard so it cannot be forgotten.

---

## 10. Security and compliance

- Turnstile + rate limit + honeypot on every public form.
- Zod validation on server for every input, including checkout quantities and
  delivery zone IDs.
- Prices, fees and discounts recomputed server-side; the client's numbers ignored.
- Hosted payment pages keep PCI scope at SAQ A. No card number, CVV or full PAN
  enters our database, logs or analytics.
- Secrets in env vars only. Webhook secrets rotate with a documented procedure.
- Customer data: collect the minimum, keep order records for the tax retention
  period, allow deletion of marketing data on request.
- Backups: Supabase daily, plus a weekly logical export to separate storage.
- Rate-limited admin login, 2FA required, sessions expire.

---

## 11. Content port map

The static site is the source of truth for layout and copy:

| Static file | Route |
| --- | --- |
| `index.html` | `/` |
| `about.html` | `/about` |
| `automotive.html` | `/automotive` |
| `product.html?slug=` | `/automotive/[slug]` |
| `logistics.html` | `/logistics` |
| `gallery.html` | `/gallery` |
| `contact.html` | `/contact` |
| `privacy.html`, `terms.html` | `/privacy`, `/terms` |
| `404.html` | `not-found.tsx` |

`assets/js/products.js` becomes the seed file for `products` + `product_images`,
with the same names, categories, brands and image paths. Existing `?v=5` assets
are copied into `/public` during the port.

SEO: per-page metadata, Open Graph images, one `h1` per page, canonical URLs,
`sitemap.xml` and `robots.txt` generated from the database once the production
domain exists. Product JSON-LD added at the same time.

---

## 12. Build milestones

**M0 — Foundations**
Repo, TypeScript strict, Tailwind tokens ported from `base.css`, Supabase project,
migrations tooling, CI (lint, typecheck, build), preview deploys.

**M1 — Public site**
All 11 pages ported, responsive, SEO, forms with Turnstile and Resend, gallery.

**M2 — Catalogue and cart**
Products from database, filters/sort/search, cart, delivery zones, server-side
totals, checkout creating orders with the `manual` provider, confirmation email.

**M3 — Admin**
Auth with 2FA, dashboard, product CRUD with image upload, orders with status
history, inquiries, transport requests, gallery, settings, audit log.

**M4 — Customer accounts (optional layer)**
Register/sign in, order history, saved addresses, reorder. Guest checkout stays.

**M5 — Payments, one provider at a time**
Adapter interface and webhook infrastructure first, then providers in the order
that matches merchant-account readiness. Each one is feature-flagged, tested in
sandbox, then enabled. eKash and mobile money first if accounts arrive first;
cards when acquiring is approved; PayPal and Google Pay last.

**M6 — Money operations**
Refund UI, settlement import, daily reconciliation, review queue, finance export.

Launch gate: M0–M3 complete and M4 optional. Payments can go live after launch,
because `manual` keeps checkout usable in the meantime.

---

## 13. Open items

- [ ] Confirm delivery zones, fees and pickup location.
- [ ] Confirm VAT treatment on invoices (18% inclusive assumed).
- [ ] Provide real products with prices, photos and stock policy.
- [ ] Choose payment providers after merchant accounts are opened.
- [ ] Production domain for sitemap, canonical URLs and email sending.
- [ ] Rwandan legal review of privacy policy and terms.
- [ ] Decide whether `stock_qty` is tracked or availability-only at launch.
