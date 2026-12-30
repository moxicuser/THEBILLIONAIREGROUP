# Production site — The Billionaire Group

Next.js (App Router) + TypeScript + Tailwind v4 + Supabase.
Design, schema and payment architecture are documented in `../TECH_SPEC.md`.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the Supabase keys
npm run dev
```

Open http://localhost:3000.

The database is optional for the public pages while they render from
`lib/catalogue.ts`. It is required for admin, orders and checkout.

## Database

Migrations live in `supabase/migrations` and are applied in order.

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

Or, if you have the direct PostgreSQL connection string (Supabase → Project
Settings → Database → Connection string), apply them in one step with `psql`:

```powershell
$env:SUPABASE_DB_URL = "postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres"
.\scripts\apply-migrations.ps1
```

- `0001_init.sql` — enums, tables, constraints, indexes and row-level security.
- `0002_seed.sql` — demo catalogue, gallery, delivery zones and settings.
  Safe to re-run; replace with real data before launch.
- `0003_storage.sql` — storage buckets and policies for catalogue/gallery media.
- `0004_admin.sql` — staff INSERT policy for the append-only `audit_log`.
- `0005_grants.sql` — explicit table/sequence grants for the authenticated staff role.

Money is always integer RWF. Never introduce floats for prices or totals.

### First admin

Public sign-up must stay disabled for staff. Create the account in the Supabase
dashboard (Authentication → Users → Add user), then promote it once:

```sql
update profiles set role = 'admin' where id = (
  select id from auth.users where email = 'you@example.com'
);
```

Admin and staff accounts should have TOTP two-factor enabled. Open
`/admin/security` after signing in and pair an authenticator app; from then on
every new session must clear the `/admin/mfa` code challenge before the console
or any admin action is allowed (AAL2 enforcement).

## Admin console

`/admin` is the staff area. It is intentionally excluded from the public chrome
(no site header/footer, no cart, `noindex`) and uses a separate stylesheet
(`app/styles/admin.css`).

- `/admin/login` — email + password (Supabase Auth).
- `/admin/mfa` — TOTP challenge for accounts with a verified factor.
- `/admin` — counts for pending orders, inquiries and transport requests.
- `/admin/orders` — filter/search, order detail, status + internal note updates.
- `/admin/inquiries` — reply via WhatsApp, status and internal notes.
- `/admin/transport` — lane requests, quote (RWF), status tracking and notes.
- `/admin/products` — create/edit catalogue items, publish toggle, image upload.
- `/admin/gallery` — upload/edit/reorder/publish/delete gallery frames.
- `/admin/settings` — delivery zones (fees/ETA/active) and business contact details.
- `/admin/audit` — append-only trail of every staff change with before/after.
- `/admin/security` — enroll/remove an authenticator app and inspect AAL.

Access control is layered:

1. `proxy.ts` refreshes the Supabase session, redirects signed-out users to
   `/admin/login`, and sends sessions that still owe a TOTP code to `/admin/mfa`.
2. The panel layout verifies the profile row, requires an active `admin` or
   `staff` role, and re-checks the AAL2 level.
3. Every Server Action re-checks the session and AAL2 via `lib/admin/auth.ts` and
   writes an `audit_log` row plus an `order_events` row for status changes.

If the Supabase env is missing, `/admin` renders a setup screen instead of
crashing, so the public site can run on demo data.

## Tests and monitoring

- `npm test` — fast unit tests for cart math and the payment provider registry.
- `npm run e2e` — full browser E2E (see below).
- `GET /api/health` — returns `{ "status": "ok", "db": "ok" }` (HTTP 200) when the
  app and Supabase REST are reachable, or HTTP 503 when the database check fails.
  Point an external uptime monitor at it; `/api/` is disallowed in `robots.txt`.

## Browser E2E smoke test

`scripts/e2e.mjs` drives real Chrome (via `playwright-core`) through checkout,
contact and quote forms, admin sign-in, product create/edit with image upload,
gallery upload and public cache revalidation, then deletes every record and
storage object it created.

```powershell
$env:E2E_ADMIN_PASSWORD = "<admin password>"
npm run e2e                                        # live Vercel deployment
E2E_BASE_URL=http://127.0.0.1:3000 npm run e2e     # local dev server
```

Requires Chrome at `C:\Program Files\Google\Chrome\Application\chrome.exe`
(override with `CHROME_PATH`) and Supabase keys in `.env.local`.

## Structure

```
app/                 routes, layout, global styles
  (site)/            public route group (header, footer, cart, WhatsApp float)
  admin/             staff console (own layout, no public chrome)
  styles/base.css    ported design system (tokens, header, footer, forms)
  styles/admin.css   internal console styles
components/          header, footer, product card, scroll effects, admin shell
lib/site.ts          company constants and navigation
lib/catalogue.ts     typed demo catalogue (mirrors the products table)
lib/admin/           auth context, formatting and media URL helpers
lib/data/            public Supabase readers with demo fallback
lib/payments/        provider adapter boundary (manual enabled)
lib/supabase/        public, cookie-bound server and service-role clients
proxy.ts             session refresh + /admin gate
supabase/migrations  forward-only SQL
public/              images, brand assets and self-hosted fonts
```

## Conventions

- Server components by default; `"use client"` only for interaction.
- Prices, totals and availability are computed on the server once checkout exists.
- New UI uses Tailwind utilities from the tokens in `app/globals.css`.
  Ported marketing sections keep their existing class names for design fidelity.
- Local CSS is imported centrally; do not add per-page `<link>` tags.
- `?v=` cache busting is not used in Next.js; the build hashes assets.

## Next milestones

M1 ported the approved marketing design, product detail route and three WhatsApp
handoff forms (quote, contact, product inquiry).

M2 added the cart, delivery zones, server-computed totals and checkout with the
`manual` payment method (MTN MoMo to `0791 126 670` for now; banks later).

M3 added the full admin console: overview, orders, inquiries, transport, products,
gallery, settings, audit viewer and security/TOTP. Public data layers read from
Supabase with a demo fallback, and the three public forms save to the database
when it is configured while still preparing the WhatsApp message.

Payment providers come last, behind `lib/payments/adapter.ts` (only `manual` is
enabled; eKash, MTN MoMo, Airtel Money, Visa/Mastercard, PayPal and Google Pay are
registered as disabled until merchant accounts and webhook verification exist).
Current manual instruction: pay by MTN MoMo to `0791 126 670` and use the order
number as reference (banks to be added later).

## Rendering notes

- `app/automotive/[id]` sets `export const instant = false`: the whole page is
  URL-dependent, so there is no shared shell worth prefetching.
- With Cache Components, a `notFound()` raised at request time streams a `200`
  response with the not-found UI plus `<meta name="robots" content="noindex">`.
  A cached second request returns `404`. Search engines are told not to index it;
  add a Proxy slug check later if a hard `404` status is needed for reporting.

