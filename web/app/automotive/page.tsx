import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Catalogue } from "@/components/catalogue";
import { getCatalogueCategories, getProducts } from "@/lib/data/catalogue";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Automotive — parts and accessories",
  description:
    "Brakes, lighting, wheels, fluids, electrical and interior parts stocked in Kigali. Retail at the counter, wholesale for workshops and fleets.",
  alternates: { canonical: "/automotive" },
};

function delay(ms: number): CSSProperties {
  return { "--d": `${ms}ms` } as CSSProperties;
}

export default async function AutomotivePage() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCatalogueCategories(),
  ]);

  return (
    <main id="main">
      <section className="page-hero">
        <div className="shell">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep" aria-hidden="true">
              /
            </span>
            <span aria-current="page">Automotive</span>
          </nav>
          <div className="page-hero-grid">
            <div>
              <p className="eyebrow" data-reveal>
                Division 01 — Automotive
              </p>
              <h1 className="display mt-2" data-reveal style={delay(60)}>
                Parts that keep <em>Rwanda</em> moving.
              </h1>
              <p className="lede" data-reveal style={delay(120)}>
                Brakes, lighting, wheels, fluids, electrical and interior — chosen for
                the roads and the climate here. Retail at the counter, wholesale for
                workshops and fleets.
              </p>
              <div className="page-hero-meta" data-reveal style={delay(180)}>
                <div className="meta">
                  <b>In stock</b>
                  <span>Everyday essentials</span>
                </div>
                <div className="meta">
                  <b>Sourced to order</b>
                  <span>Specific fitments</span>
                </div>
                <div className="meta">
                  <b>Fitment support</b>
                  <span>Before you pay</span>
                </div>
              </div>
            </div>
            <div className="page-hero-media" data-reveal="scale" style={delay(100)}>
              <img
                src="/img/auto-hero.jpg"
                alt="Interior of a well-stocked automotive parts store"
                width="1600"
                height="900"
                fetchPriority="high"
              />
              <span className="ph-tag">Kigali parts counter</span>
            </div>
          </div>
        </div>
      </section>

      <Catalogue products={products} categories={categories} />

      <section className="section section--ink">
        <div className="shell">
          <div className="grid-2">
            <div>
              <p className="eyebrow eyebrow--light" data-reveal>
                Sourcing desk
              </p>
              <h2 className="h2 mt-2" data-reveal style={delay(60)}>
                Not in the catalogue?
                <br />
                <em>We’ll find it.</em>
              </h2>
              <p className="lede mt-3" data-reveal style={delay(120)}>
                The shelf is not the limit. Send us the vehicle details and the part you
                need — we will confirm fitment, price and lead time before you commit.
              </p>
            </div>
            <div data-reveal style={delay(160)}>
              <ul className="quote-points">
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M4 12.5l5 5L20 6.5" />
                  </svg>
                  <span>
                    <b>Vehicle-specific sourcing.</b> Share the make, model, year and
                    engine code.
                  </span>
                </li>
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M4 12.5l5 5L20 6.5" />
                  </svg>
                  <span>
                    <b>Workshop and fleet supply.</b> Recurring parts lists handled on
                    account.
                  </span>
                </li>
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M4 12.5l5 5L20 6.5" />
                  </svg>
                  <span>
                    <b>No surprises.</b> Price and lead time confirmed in writing
                    first.
                  </span>
                </li>
              </ul>
              <div className="cluster mt-4">
                <a
                  className="btn btn--accent"
                  href={`${site.whatsappUrl}?text=${encodeURIComponent(
                    "Hello The Billionaire Group, I am looking for a specific part.",
                  )}`}
                  target="_blank"
                  rel="noopener"
                >
                  Ask for a part <span className="arw" aria-hidden="true">→</span>
                </a>
                <Link className="btn btn--ghost-light" href="/contact">
                  Send a list
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
