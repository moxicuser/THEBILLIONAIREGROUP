# Launch checklist — The Billionaire Group

Live site: https://thebillionairegroup.vercel.app
Admin login: https://thebillionairegroup.vercel.app/admin/login

## Done

- [x] Free hosting on Vercel Hobby, GitHub auto-deploy (`main`, Root Directory `web`).
- [x] Supabase project connected, migrations applied, seeded catalogue/gallery/zones.
- [x] Public pages, cart, server-priced manual checkout, order confirmation.
- [x] Admin console: orders, inquiries, transport, products + image uploads, gallery, settings, audit, security.
- [x] TOTP MFA enabled in Supabase Auth, AAL2 enforced in `proxy.ts`, panel layout and every admin Server Action.
- [x] Browser E2E (`npm run e2e`), unit tests (`npm test`), `/api/health` monitoring endpoint.
- [x] Supabase Auth Site URL / redirect URLs set to the live domain.

## Your action required

1. **Enroll MFA and change the temporary password**
   - Sign in at https://thebillionairegroup.vercel.app/admin/login
   - Open https://thebillionairegroup.vercel.app/admin/security → **Set up authenticator app**, scan the QR with Google Authenticator / 1Password / Authy, enter the 6-digit code → **Enable two-factor**.
   - Sign out and sign in again to confirm the `/admin/mfa` challenge appears.
   - Change the temporary password in Supabase → Authentication → Users → `moxicuser@gmail.com` → Reset password (or from your account settings).

2. **Replace demo content** (see `CONTENT_INTAKE.md`)
   - 8 seeded products and placeholder gallery images are demo data.
   - Add your real parts, prices and photos in `/admin/products`; upload real frames in `/admin/gallery`.
   - Review About / Logistics / Home copy and confirm carrier-partner wording matches reality.

3. **Legal review**
   - Privacy policy and Terms of service are templates in `web/app/(site)/privacy` and `web/app/(site)/terms`.
   - Have them reviewed for Rwandan data-protection and consumer-law compliance before advertising the site.
   - They currently display the live host automatically from `NEXT_PUBLIC_SITE_URL`; update if you move to a custom domain (and update that env var + Supabase Auth redirects).

4. **Payments (manual MTN MoMo for now)**
   - Only `manual` is enabled. Customers pay directly by MTN MoMo to `0791 126 670` (MTN) and use their order number as reference.
   - Banks will be added after this manual/dev flow is confirmed.
   - When merchant accounts are ready, implement providers behind `web/lib/payments/adapter.ts` with signed webhooks in `web/app/api/webhooks/[provider]/route.ts`.

## Deferred by agreement

Inventory sync, live GPS tracking, analytics/consent, multi-language.
