# THEBILLIONAIREGROUP — Project Brief

> Status: Phase 1 public site approved as a static build; the production Next.js
> app in `web/` has every public page ported (M0 + M1). Waiting on final business
> content and photos before M2 (cart and checkout) and the admin dashboard.

## 1. Project goal

Build one credible corporate website for The Billionaire Group with two clear
business divisions:

1. **Automotive** — car accessories, spare parts, equipment and related products.
2. **Logistics** — container transportation, port collection, cargo movement and
   commercial haulage.

The website must make the group look established, reliable and ready for larger
contracts. The primary actions are phone calls, WhatsApp messages, product
inquiries and transport quote requests.

## 2. Recommended public structure

| Page | Purpose |
| --- | --- |
| Home | Group positioning, two divisions, proof, gallery preview, contact CTA |
| About | Story, mission, vision, values, leadership, why choose us |
| Automotive | Product catalogue with categories, search, filters and inquiry |
| Automotive product detail | Images, description, specs, availability and inquiry |
| Logistics | Services, container types, coverage, carrier partners, quote process |
| Gallery | Real photos of the shop, products, trucks, containers and team |
| Contact | Phone, WhatsApp, email, address, map, hours and forms |
| Privacy policy | Required for inquiry data and analytics |
| Terms of use | Basic website terms |
| 404 / thank-you pages | Polished error and form-confirmation states |

Navigation: Home · About · Automotive · Logistics · Contact · **Get a Quote**.
Gallery stays in the footer and mobile menu to keep the desktop bar to five links.

Do not add a separate "Our Businesses" page for now. Use a dropdown or link the
two division pages directly.

## 3. Homepage section order

1. Sticky header with logo, navigation, phone number and quote button
2. Hero: headline, supporting line, two CTAs, strong truck/container or shop image
3. Trust strip: location, years, product range, coverage, response time
4. Two division cards: Automotive and Logistics
5. Automotive highlights: categories, brands, "Send us your car model"
6. Logistics highlights: container sizes, services, coverage, "Request a quote"
7. How it works: 3–4 steps
8. Why choose us: reliability, pricing, communication, safe handling
9. About preview: owner/team photo and short story
10. Gallery preview
11. Testimonials or partner brands — only if real
12. FAQ
13. Final CTA with phone, WhatsApp and quote form
14. Footer with contact, hours, map, social links and legal pages

## 4. Automotive page

- Hero with search and category shortcuts
- Categories: engine, brakes, suspension, electrical, filters, oils, body parts,
  accessories, equipment
- Brand filter and availability filter
- Product cards: image, name, brand, price (optional), availability, "View details"
- Product detail: gallery, description, specifications, compatibility, inquiry CTA
- "Not sure what fits? Send your car make, model and year."
- Inquiry form and WhatsApp click-to-chat
- No cart or online payment in phase one

## 5. Logistics page

- Hero: "From port to destination, handled."
- Services: container haulage, port collection, warehouse delivery, local and
  regional trucking, commercial cargo transport
- Container types: 20ft, 40ft, 40ft high cube
- Carrier partner types and capacity (do not claim an owned fleet)
- Service coverage: ports, cities, routes and countries
- Quote process and what the customer must provide
- Transport request form:
  - Full name
  - Phone/WhatsApp
  - Email (optional)
  - Container type
  - Pickup location
  - Destination
  - Preferred date
  - Cargo details
- Status: live now or launching soon — decide before writing copy
- No live GPS tracking in phase one

## 6. Admin dashboard (MVP)

Protected by login. Only admin users. No public sign-up.

- **Overview** — product count, new inquiries, new transport requests, recent activity
- **Products** — create, edit, delete, images, price, availability, category, brand,
  featured flag, specifications
- **Categories/brands** — manage the catalogue structure
- **Inquiries** — list, detail, status, notes, email/WhatsApp reply link
- **Transport requests** — list, detail, status, notes, quoted amount
- **Gallery** — upload, delete, caption and alt text
- **Settings** — company details, phone, WhatsApp, email, address, hours, social links
- **Users** — admin only in phase one; staff roles later

Status values:

- Inquiries: new → contacted → quoted → closed
- Transport requests: new → reviewing → quoted → scheduled → in transit → delivered → cancelled

## 7. Data model

- `profiles` — Supabase auth user + role
- `categories` — name, slug, division, description, image, sort order
- `products` — category, brand, name, slug, description, specs, price, currency,
  availability, featured, SEO fields
- `product_images` — product, URL, alt text, sort order
- `inquiries` — type, product, name, phone, email, message, status
- `transport_requests` — customer, container type, pickup, destination, date,
  cargo details, status, quoted amount
- `orders` — number, customer or guest contact, fulfilment, totals in integer RWF,
  status, payment status, expiry
- `order_items` — product snapshot, quantity, unit price, line total
- `payments` — provider, provider reference, amount, status, idempotency key
- `refunds` — payment, amount, reason, status
- `webhook_events` — provider event ID (unique), payload, processed timestamp
- `delivery_zones` — district, fee, ETA
- `discount_codes` — code, type, value, limits
- `gallery_images` — URL, alt text, caption, category, sort order
- `settings` — public company/contact settings
- `activity_log` — optional admin audit trail

## 8. Stack (locked)

Full detail, schema and payment design live in `TECH_SPEC.md`. Summary:

- **Next.js (App Router) + TypeScript** — public site and admin
- **Tailwind CSS + shadcn/ui** — design system and admin components
- **Supabase** — PostgreSQL, authentication, storage and row-level security
- **Supabase Storage** instead of Cloudinary for phase one (fewer services)
- **React Hook Form + Zod** — validated forms
- **Resend** — inquiry notification emails
- **Cloudflare Turnstile** — spam protection
- **Vercel** — deployment and preview environments
- **Git + GitHub** — version control and CI
- **Playwright + Lighthouse** — critical-flow and performance checks

Cloudinary can be added later if advanced image transformations are needed.

Confirmed decisions:

- All products carry **fixed online prices**, so a cart and checkout are in scope
  at launch.
- Checkout is **guest-first, with optional customer accounts** for order history.
- Every payment method requested — eKash, Visa, MTN Mobile Money, Airtel Money,
  Mastercard, PayPal and Google Pay — is built through one provider adapter, one
  provider at a time, **after** the rest of the system works.
- Until merchant accounts exist, a `manual` payment method (bank transfer or pay
  on delivery) keeps checkout fully usable and testable.
- Live shipment tracking, inventory sync and multi-language stay deferred.

## 9. Security and operations

- Supabase row-level security on every table
- Public read only for published content
- Admin-only writes
- Server-side validation for every form
- Rate limiting, honeypot and Turnstile on public forms
- Image type and size validation
- Secrets only in environment variables
- HTTPS, privacy policy and data-retention rules
- Email notifications so inquiries are never missed
- Database backups and export plan
- Admin training and handover document

## 10. Information needed from the owner

### Brand
- [ ] Exact company name and tagline
- [ ] Logo files (SVG/PNG)
- [ ] Brand colors and fonts, if any
- [ ] Domain name
- [ ] Social media links

### Contact
- [ ] Phone number
- [ ] WhatsApp number
- [ ] Email address
- [ ] Physical address and Google Maps location
- [ ] Opening hours
- [ ] Service areas

### Automotive
- [ ] Main product categories
- [ ] Brands stocked
- [ ] 20–30 launch products with photos, specs and prices
- [ ] Currency
- [ ] Availability process
- [ ] Delivery or pickup options
- [ ] Shop photos

### Logistics
- [ ] Is the service live now or launching soon?
- [ ] Services offered
- [ ] Container sizes
- [ ] Truck types and capacity
- [ ] Ports, routes and coverage
- [ ] Quote process and pricing rules
- [ ] Truck/container photos
- [ ] Any partners or licenses

### Proof and content
- [ ] Years in business
- [ ] Customers or deliveries completed
- [ ] Testimonials
- [ ] Partner brands
- [ ] Owner/team photo and short story
- [ ] Mission, vision and values

### Access and decisions
- [ ] Who owns the domain and hosting accounts?
- [ ] Admin email addresses
- [ ] Preferred notification method: email, WhatsApp or both
- [ ] English only, or English + Kinyarwanda/French?
- [x] Design direction: electric blue + periwinkle + deep navy (approved)
- [ ] Launch deadline

## 11. Photo shoot list

Professional photos matter more than animations. Minimum set:

- Shop exterior and interior
- Product close-ups on a clean background
- Owner/team portrait
- Trucks and containers at the port or on the road
- Loading and unloading action
- Wide hero image for desktop and mobile
- Logo on a clean background

## 12. Delivery phases

**Phase 0 — discovery and content**
Brand, contact details, product data, logistics details, photos, domain.

**Phase 1 — public website**
Design system, Home, About, Automotive catalogue, product detail, Logistics,
quote form, Gallery, Contact, legal pages, SEO and analytics.

**Phase 2 — admin dashboard**
Authentication, overview, product CRUD, inquiries, transport requests, gallery,
settings, email notifications, training.

**Phase 2b — commerce core (before any payment provider)**
Cart, delivery zones, server-side totals, checkout creating orders, `manual`
payment method, order confirmation email, admin order management, stock handling,
audit log.

**Phase 3 — payments and growth**
Payment adapter and webhooks first, then providers one at a time as merchant
accounts are approved (eKash and mobile money, cards, PayPal, Google Pay).
Refunds, settlement reconciliation, then customer accounts, inventory sync, live
shipment tracking, multi-language, blog and case studies.

## 13. Launch checklist

- [ ] Real content and photos in place
- [ ] Forms tested on desktop and mobile
- [ ] Admin login and permissions tested
- [ ] Email notifications tested
- [ ] SEO metadata, sitemap and robots
- [ ] Google Business Profile and Search Console
- [ ] Privacy policy and terms
- [ ] Lighthouse and accessibility checks
- [ ] Backups and handover document
- [ ] Domain, HTTPS and production deployment

## 14. Phase 1 build log

**Delivered (static Phase 1)**

- Home, About, Automotive catalogue, product detail, Logistics, Gallery,
  Contact, Privacy, Terms and 404 — 11 responsive pages.
- Design system based on the approved reference: deep navy `#060e1e`, electric
  blue `#0056fc`, periwinkle `#e4eaf9`, white surfaces. Bricolage Grotesque,
  Manrope and Instrument Serif, self-hosted.
- Dark fixed header with light logo, Home-first desktop nav, full mobile menu.
- Catalogue search, category filters, sorting, URL category links, product
  detail pages and related parts.
- WhatsApp handoff for product inquiries, transport quotes and contact messages
  (`wa.me/250785325360`).
- Gallery category filter with accessible lightbox (keyboard, Escape, backdrop,
  focus return).
- Scroll reveals, counters and reduced-motion support.
- Natural-colour photography exported from `assets/img/src/` into
  `assets/img/`; originals kept for future re-crops.
- Tested at 360 / 390 / 768 / 1280: no horizontal overflow, no missing alt text,
  no unlabeled fields, no broken internal links, no console errors.

**Still placeholder / pending owner input**

- Street address, opening hours, social links and domain.
- Real product range with photos, specifications and confirmed prices.
- Confirmed logistics operating status, routes, partners and lead times.
- Legal copy review for Rwandan compliance (privacy and terms are templates).
- `sitemap.xml` and `robots.txt` once the production domain is known.
- Analytics and cookie/consent choice.

**Asset note:** local CSS/JS links carry `?v=5` cache-busting queries. Bump the
number when changing `assets/css/*.css` or `assets/js/*.js` so browsers fetch
the new files.

## 15. Production build log (`web/`)

**M0 — foundations (in progress)**

- Next.js 16 App Router + TypeScript + Tailwind v4 app created in `web/`.
- Ported design system (`base.css`, `home.css`, `pages.css`) imported centrally;
  fonts self-hosted through `next/font/local` with the same families and weights.
- Shared header (scroll state, mobile menu, Escape/resize handling), footer,
  WhatsApp float and scroll-reveal behaviour rebuilt as React components.
- Home page ported section-for-section, including the live featured-parts grid
  rendered from the typed catalogue.
- Supabase migrations: `0001_init.sql` (enums, 18 tables, constraints, indexes,
  RLS), `0002_seed.sql` (demo catalogue, gallery, delivery zones, settings) and
  `0003_storage.sql` (public `media` bucket with staff-only writes).
- Admin bootstrap (`profiles.role`), money as integer RWF, idempotent payment
  tables and webhook deduplication in place before any provider is connected.
- `.env.example` documents every required secret.

**M1 — public pages (done)**

- About, Automotive catalogue, product detail, Logistics, Gallery, Contact and
  both legal pages ported section-for-section; markup, headings, section classes
  and images checked against the approved static pages.
- Catalogue filter/search/sort and `?category=` deep links work; unknown product
  slugs and unknown routes render the branded 404.
- Gallery filter, count badge, native `<dialog>` lightbox, arrow-key paging and
  focus return verified; all three WhatsApp forms build the message, show the
  handoff link and reset.
- Header active state (`is-active` + `aria-current`), mobile menu open/close,
  Escape, scroll lock and navigation-close verified; header CTA lands on
  `/logistics#quote` with the quote form revealed.
- Layout checked at 360, 390 and 768 px: no horizontal overflow on any route.
- Accessibility pass over all nine routes: every image has `alt`, every button and
  link has an accessible name, every field is labelled, one `h1` per page, no
  duplicate ids and no skipped heading levels. The catalogue grid and the contact
  details block gained screen-reader-only `h2` section headings so the visible
  product/step `h3`s nest correctly.
- Fixes made while porting: lightbox image overflowed its stage and covered the
  prev/next controls on short viewports (stage is now flex, not grid); reveal
  threshold widened to 1.02× viewport and a delayed re-check added so deep links
  such as `/logistics#quote` never land with visible-but-transparent content.

