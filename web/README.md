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

- `0001_init.sql` — enums, tables, constraints, indexes and row-level security.
- `0002_seed.sql` — demo catalogue, gallery, delivery zones and settings.
  Safe to re-run; replace with real data before launch.

Money is always integer RWF. Never introduce floats for prices or totals.

### First admin

Public sign-up must stay disabled for staff. Create the account in the Supabase
dashboard (Authentication → Users → Add user), then promote it once:

```sql
update profiles set role = 'admin' where id = (
  select id from auth.users where email = 'you@example.com'
);
```

Admin and staff accounts should have TOTP two-factor enabled before launch.


## Structure

```
app/                 routes, layout, global styles
  styles/base.css    ported design system (tokens, header, footer, forms)
  styles/home.css    ported home page sections
components/          header, footer, product card, scroll effects
lib/site.ts          company constants and navigation
lib/catalogue.ts     typed demo catalogue (mirrors the products table)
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

The public site (M1) is ported: every marketing page, the product detail route and
the three WhatsApp handoff forms (quote, contact, product inquiry) render from the
same CSS as the approved design. Forms prepare the message and show a "Send on
WhatsApp" link; nothing is posted to a server yet.

M2 adds the cart, delivery zones, server-computed totals and checkout with the
`manual` payment method. M3 adds the admin dashboard. Payment providers come last,
behind the adapter documented in `TECH_SPEC.md`.

## Rendering notes

- `app/automotive/[id]` sets `export const instant = false`: the whole page is
  URL-dependent, so there is no shared shell worth prefetching.
- With Cache Components, a `notFound()` raised at request time streams a `200`
  response with the not-found UI plus `<meta name="robots" content="noindex">`.
  A cached second request returns `404`. Search engines are told not to index it;
  add a Proxy slug check later if a hard `404` status is needed for reporting.

