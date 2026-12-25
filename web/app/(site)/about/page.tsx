import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About — two divisions, one standard",
  description:
    "A Kigali-based group with two divisions: automotive parts and accessories, and container transport and port collection. One standard of service.",
  alternates: { canonical: "/about" },
};

function delay(ms: number): CSSProperties {
  return { "--d": `${ms}ms` } as CSSProperties;
}

const values = [
  {
    num: "01 / Availability",
    title: "Answer the phone.",
    body: "During working hours, a person responds. Quotes, fitment questions and shipment updates do not sit in an inbox for days.",
  },
  {
    num: "02 / Transparency",
    title: "Say the real price.",
    body: "Parts, transport, clearance, waiting time — itemised before you commit. If something changes, you hear it from us first.",
  },
  {
    num: "03 / Speed",
    title: "Move with intent.",
    body: "Fast is not reckless. We confirm the details, then execute without unnecessary back-and-forth or dead time.",
  },
  {
    num: "04 / Accountability",
    title: "Own the outcome.",
    body: "One contact owns your order or shipment from start to finish. When something goes wrong, we fix it rather than forward it.",
  },
];

const stats = [
  { value: "02", label: "Divisions" },
  { value: "03", label: "Container classes" },
  { value: "01", label: "Point of contact" },
  { value: "100%", label: "Follow-up" },
];

export default function AboutPage() {
  return (
    <main id="main">
      {/* Hero ------------------------------------------------------------- */}
      <section className="page-hero">
        <div className="shell">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep" aria-hidden="true">
              /
            </span>
            <span aria-current="page">About</span>
          </nav>
          <div className="page-hero-grid">
            <div>
              <p className="eyebrow" data-reveal>
                The group
              </p>
              <h1 className="display mt-2" data-reveal style={delay(60)}>
                Built to carry <em>more</em> than cargo.
              </h1>
              <p className="lede" data-reveal style={delay(120)}>
                The Billionaire Group is a Kigali-based company with two divisions —
                automotive supply and container logistics — built around one idea:
                trade works when someone actually follows through.
              </p>
              <div className="page-hero-meta" data-reveal style={delay(180)}>
                <div className="meta">
                  <b>Kigali</b>
                  <span>Home base</span>
                </div>
                <div className="meta">
                  <b>02</b>
                  <span>Divisions</span>
                </div>
                <div className="meta">
                  <b>B2B + retail</b>
                  <span>Who we serve</span>
                </div>
              </div>
            </div>
            <div className="page-hero-media" data-reveal="scale" style={delay(100)}>
              <img
                src="/img/kigali.jpg"
                alt="Kigali city on a clear day"
                width="1200"
                height="1000"
                fetchPriority="high"
              />
              <span className="ph-tag">Kigali, Rwanda</span>
            </div>
          </div>
        </div>
      </section>

      {/* Story ------------------------------------------------------------ */}
      <section className="section">
        <div className="shell">
          <div className="about-story">
            <div className="about-media" data-reveal="scale">
              <img
                src="/img/forklift.jpg"
                alt="Forklift handling cargo in a warehouse"
                width="900"
                height="1200"
                loading="lazy"
              />
              <span className="am-tag">Two divisions. One accountable team.</span>
            </div>
            <div className="about-copy" data-reveal style={delay(80)}>
              <p className="eyebrow">Why we exist</p>
              <h2 className="h2 mt-2">
                The market is full of sellers. It is short on{" "}
                <em>follow-through.</em>
              </h2>
              <p className="mt-3">
                Finding a part or a truck in this region is rarely the hard part. The
                hard part is knowing whether it is really in stock, what it will
                actually cost, and when it will actually arrive. That uncertainty is
                what we built the group to remove.
              </p>
              <p>
                Our automotive division keeps a working range of parts and accessories
                on the shelf and sources specific fitments to order. Our logistics
                division coordinates container transport and port collection across the
                East African corridor, matching each shipment to the right container and
                carrier.
              </p>
              <blockquote className="pullquote">
                “We would rather give you the honest lead time than win the order with a
                promise we cannot keep.”
              </blockquote>
              <p>
                Two different services, one operating standard: confirm what is true,
                price it clearly, and communicate until the job is done. That is the
                whole promise.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values ----------------------------------------------------------- */}
      <section className="section section--paper">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow" data-reveal>
                How we operate
              </p>
              <h2 className="h2 mt-2" data-reveal style={delay(60)}>
                The standard,
                <br />
                in four words.
              </h2>
            </div>
            <p className="lede" data-reveal style={delay(120)}>
              These are not wall posters. They are the four questions we ask before we
              take on a job — and the four things you can hold us to.
            </p>
          </div>

          <div className="values">
            {values.map((value, index) => (
              <div
                className="value"
                key={value.num}
                data-reveal
                style={index ? delay(index * 80) : undefined}
              >
                <span className="v-num">{value.num}</span>
                <h3>{value.title}</h3>
                <p>{value.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Numbers ---------------------------------------------------------- */}
      <section className="section section--tight">
        <div className="shell">
          <div className="stat-band">
            {stats.map((stat, index) => (
              <div
                className="sb"
                key={stat.label}
                data-reveal
                style={index ? delay(index * 70) : undefined}
              >
                <b>{stat.value}</b>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Divisions -------------------------------------------------------- */}
      <section className="section section--flush-top">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow" data-reveal>
                The divisions
              </p>
              <h2 className="h2 mt-2" data-reveal style={delay(60)}>
                Choose your lane.
              </h2>
            </div>
            <p className="lede" data-reveal style={delay(120)}>
              Both divisions run from Kigali and share the same back office, so a
              customer who buys parts can also move a container through us — without
              repeating themselves.
            </p>
          </div>

          <div className="division-rows">
            <article className="division-row" data-reveal>
              <img
                src="/img/auto-store.jpg"
                alt="Automotive parts store interior"
                width="1200"
                height="900"
                loading="lazy"
              />
              <div>
                <h3>Automotive</h3>
                <p>
                  Parts, accessories and equipment for passenger cars, SUVs and light
                  commercial vehicles. Retail at the counter, wholesale for workshops
                  and fleets.
                </p>
              </div>
              <Link className="btn btn--ghost btn--sm" href="/automotive">
                Browse parts <span className="arw" aria-hidden="true">→</span>
              </Link>
            </article>
            <article className="division-row" data-reveal style={delay(80)}>
              <img
                src="/img/truck.jpg"
                alt="Container truck on the highway"
                width="1600"
                height="1000"
                loading="lazy"
              />
              <div>
                <h3>Logistics</h3>
                <p>
                  Container transport, port collection, cross-border cargo and
                  last-mile delivery — planned per shipment with vetted carrier
                  partners.
                </p>
              </div>
              <Link className="btn btn--ghost btn--sm" href="/logistics">
                See logistics <span className="arw" aria-hidden="true">→</span>
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* CTA -------------------------------------------------------------- */}
      <section className="cta">
        <div className="shell">
          <div className="cta-grid">
            <div>
              <p className="eyebrow eyebrow--light" data-reveal>
                Work with us
              </p>
              <h2 className="display mt-2" data-reveal style={delay(60)}>
                One group.
                <br />
                <em>One standard.</em>
              </h2>
            </div>
            <div className="cta-side" data-reveal style={delay(120)}>
              <p>
                Whether you need a part today or a container next week, the first step
                is the same — tell us what you need.
              </p>
              <div className="cta-actions">
                <Link className="btn btn--accent" href="/contact">
                  Contact the group <span className="arw" aria-hidden="true">→</span>
                </Link>
                <a
                  className="btn btn--ghost-light"
                  href={site.whatsappUrl}
                  target="_blank"
                  rel="noopener"
                >
                  WhatsApp us
                </a>
              </div>
              <div className="cta-contact">
                <span>Direct line</span>
                <a href={`tel:${site.phone}`}>{site.phoneDisplay}</a>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
