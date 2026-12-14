import Link from "next/link";
import type { CSSProperties } from "react";
import { ProductCard } from "@/components/product-card";
import { getFeaturedProducts } from "@/lib/data/catalogue";
import { site } from "@/lib/site";

function delay(ms: number): CSSProperties {
  return { "--d": `${ms}ms` } as CSSProperties;
}

export default async function HomePage() {
  const featured = await getFeaturedProducts(4);

  return (
    <main id="main">
      {/* Hero ------------------------------------------------------------- */}
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          <img
            src="/img/hero-home.jpg"
            alt=""
            width="2000"
            height="1120"
            fetchPriority="high"
          />
        </div>
        <div className="shell">
          <div className="hero-inner">
            <p className="hero-kicker">Driving excellence</p>
            <h1 className="hero-title">
              <span className="hero-brand">The Billionaire Group</span>
              <span className="hero-claim">
                Move. <em>Trade.</em> Grow.
              </span>
            </h1>
            <p className="hero-lede">
              Your trusted partner for premium automotive solutions and reliable
              container transportation services — sourced, handled and delivered
              properly.
            </p>
            <div className="hero-actions">
              <a className="btn btn--accent" href="#divisions">
                Explore our services <span className="arw" aria-hidden="true">→</span>
              </a>
              <Link className="btn btn--ghost-light" href="/contact">
                Contact us
              </Link>
            </div>
            <div className="hero-meta">
              <span>
                <i className="dot" aria-hidden="true"></i>Kigali, Rwanda
              </span>
              <span>Automotive · Logistics</span>
              <span>Port to door</span>
            </div>
          </div>
        </div>
      </section>

      {/* Divisions -------------------------------------------------------- */}
      <section className="division-band" id="divisions">
        <div className="shell">
          <div className="division-cards">
            <Link className="division-card" href="/automotive" data-reveal>
              <div className="division-card-media">
                <img
                  src="/img/auto-store.jpg"
                  alt="Shelves of car parts and accessories inside an automotive store"
                  width="1200"
                  height="900"
                  loading="lazy"
                />
              </div>
              <div className="division-card-body">
                <span className="division-num">01 — Automotive</span>
                <h2>Automotive Solutions</h2>
                <p>
                  Car accessories and spare parts of the highest quality, stocked in
                  Kigali and sourced to order.
                </p>
                <span className="division-card-link">
                  Shop now <span className="arw" aria-hidden="true">→</span>
                </span>
              </div>
            </Link>

            <Link
              className="division-card"
              href="/logistics"
              data-reveal
              style={delay(90)}
            >
              <div className="division-card-media">
                <img
                  src="/img/truck.jpg"
                  alt="Container truck travelling on an open highway"
                  width="1600"
                  height="1000"
                  loading="lazy"
                />
              </div>
              <div className="division-card-body">
                <span className="division-num">02 — Logistics</span>
                <h2>Logistics Services</h2>
                <p>
                  Container transportation, port collection and cargo haulage —
                  coordinated across borders.
                </p>
                <span className="division-card-link">
                  Learn more <span className="arw" aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust strip ------------------------------------------------------- */}
      <section className="trust-strip" aria-label="Why work with The Billionaire Group">
        <div className="shell trust-inner">
          <span className="trust-label">Trusted &amp; reliable</span>
          <div className="trust-items">
            <span className="trust-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Premium quality
            </span>
            <span className="trust-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              On-time delivery
            </span>
            <span className="trust-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
                <path d="M4 14h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM20 14h-2a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1z" />
              </svg>
              24/7 support
            </span>
          </div>
        </div>
      </section>

      {/* About ------------------------------------------------------------- */}
      <section className="section about-band">
        <div className="shell about-grid">
          <div className="about-brand" data-reveal>
            <img
              src="/brand/logo-mark.png"
              alt="The Billionaire Group monogram"
              width="311"
              height="381"
            />
            <span className="about-name">The Billionaire Group Ltd</span>
            <span className="about-tag">Trusted &amp; reliable</span>
          </div>
          <div className="about-copy" data-reveal style={delay(80)}>
            <p className="eyebrow">Who we are</p>
            <h2 className="h2">About The Billionaire Group</h2>
            <p className="about-text">
              We are a dynamic company committed to delivering excellence in
              automotive solutions and logistics services. With a vision to grow and
              innovate, we aim to keep businesses and communities moving.
            </p>
            <Link className="link" href="/about">
              Learn more <span className="arw" aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="about-stats" data-reveal style={delay(160)}>
            <div className="about-stat">
              <b>1000+</b>
              <span>Happy clients</span>
            </div>
            <div className="about-stat">
              <b>Nationwide</b>
              <span>Coverage</span>
            </div>
            <div className="about-stat">
              <b>10+</b>
              <span>Years</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured parts --------------------------------------------------- */}
      <section className="section section--paper">
        <div className="shell">
          <div className="featured-head">
            <div>
              <p className="eyebrow" data-reveal>
                From the parts counter
              </p>
              <h2 className="h2 mt-2" data-reveal style={delay(60)}>
                Stocked. Priced. <em>Ready.</em>
              </h2>
            </div>
            <Link className="link" href="/automotive" data-reveal>
              View all parts <span className="arw" aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="featured-grid" id="featuredGrid">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Capability bento ------------------------------------------------- */}
      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow" data-reveal>
                Capability
              </p>
              <h2 className="h2 mt-2" data-reveal style={delay(60)}>
                Built for the way
                <br />
                trade actually moves.
              </h2>
            </div>
            <p className="lede" data-reveal style={delay(120)}>
              Not a catalogue with a phone number attached. A group set up to source,
              store, load and deliver — with one team accountable for the whole chain.
            </p>
          </div>

          <div className="bento">
            <div className="bento-cell bento-cell--media bento-a" data-reveal="scale">
              <img
                src="/img/truck-bridge.jpg"
                alt="Truck crossing a highway bridge at dusk"
                width="1200"
                height="900"
                loading="lazy"
              />
              <div className="bento-caption">
                <span>Corridor haulage</span>
                <span>Mombasa · Dar · Kigali</span>
              </div>
            </div>

            <div className="bento-cell bento-cell--navy bento-b" data-reveal style={delay(80)}>
              <span className="bento-label">Divisions</span>
              <div>
                <div className="bento-big">02</div>
                <p className="bento-text mt-2">
                  Automotive and logistics under one roof. One contact, one invoice,
                  one standard.
                </p>
              </div>
            </div>

            <div className="bento-cell bento-c" data-reveal style={delay(140)}>
              <span className="bento-label">Automotive</span>
              <div>
                <h3 className="bento-title">A parts counter stocked deep.</h3>
                <p className="bento-text mt-2">
                  Brakes, lighting, wheels, fluids, electrical and interior — for the
                  cars people actually drive here.
                </p>
                <Link className="bento-cta mt-3" href="/automotive">
                  Browse the range <span className="arw" aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            <div
              className="bento-cell bento-cell--media bento-d"
              data-reveal="scale"
              style={delay(80)}
            >
              <img
                src="/img/engine.jpg"
                alt="Detailed engine bay of a performance car"
                width="900"
                height="700"
                loading="lazy"
              />
              <div className="bento-caption">
                <span>Workshop-grade parts</span>
              </div>
            </div>

            <div className="bento-cell bento-e" data-reveal style={delay(140)}>
              <span className="bento-label">Logistics</span>
              <div>
                <h3 className="bento-title">
                  Containers moved with a plan, not a promise.
                </h3>
                <p className="bento-text mt-2">
                  We confirm the route, the carrier and the real cost before the
                  container moves. Then we keep you updated until it is off the truck.
                </p>
              </div>
              <Link className="bento-cta" href="/logistics">
                See how it works <span className="arw" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Process ---------------------------------------------------------- */}
      <section className="section section--paper">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow" data-reveal>
                How we work
              </p>
              <h2 className="h2 mt-2" data-reveal style={delay(60)}>
                Four steps.
                <br />
                No black holes.
              </h2>
            </div>
            <p className="lede" data-reveal style={delay(120)}>
              The same process whether you are buying a brake pad or moving a 40-foot
              container. Clear scope, clear price, clear next step.
            </p>
          </div>

          <div className="steps">
            <div className="step" data-reveal>
              <span className="step-num">01</span>
              <h3>Brief us</h3>
              <p>
                Tell us the part, the load, the port, the deadline — whatever you
                already know.
              </p>
            </div>
            <div className="step" data-reveal style={delay(90)}>
              <span className="step-num">02</span>
              <h3>We plan</h3>
              <p>
                Availability, route, carrier and the real cost. Confirmed before
                anything moves.
              </p>
            </div>
            <div className="step" data-reveal style={delay(180)}>
              <span className="step-num">03</span>
              <h3>We move</h3>
              <p>
                Collection, transport and clearance handled by people who answer the
                phone.
              </p>
            </div>
            <div className="step" data-reveal style={delay(270)}>
              <span className="step-num">04</span>
              <h3>We deliver</h3>
              <p>
                Checked in at the counter or dropped at your door — and followed up
                after.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Statement -------------------------------------------------------- */}
      <section className="section section--ink">
        <div className="shell">
          <div className="statement">
            <blockquote data-reveal>
              “The gap in this market isn’t stock. It’s <em>reliability</em> — someone
              who answers, follows up, and delivers exactly what was promised.”
            </blockquote>
            <div className="statement-side" data-reveal style={delay(120)}>
              <p>
                That is the whole idea behind The Billionaire Group. Two divisions
                built around the unglamorous parts of trade: honest availability,
                straight pricing and cargo that arrives when we said it would.
              </p>
              <div className="statement-stats">
                <div>
                  <b>02</b>
                  <span>Divisions</span>
                </div>
                <div>
                  <b>03</b>
                  <span>Container classes</span>
                </div>
                <div>
                  <b>01</b>
                  <span>Point of contact</span>
                </div>
                <div>
                  <b>100%</b>
                  <span>Follow-up</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery strip ---------------------------------------------------- */}
      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow" data-reveal>
                Inside the group
              </p>
              <h2 className="h2 mt-2" data-reveal style={delay(60)}>
                The work, up close.
              </h2>
            </div>
            <Link className="link" href="/gallery" data-reveal>
              Open the gallery <span className="arw" aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="gallery-strip">
            <figure data-reveal="scale">
              <img
                src="/img/warehouse.jpg"
                alt="Modern warehouse with pallet racking"
                width="1200"
                height="900"
                loading="lazy"
              />
              <figcaption>
                <span>Storage</span>
                <span>Kigali</span>
              </figcaption>
            </figure>
            <figure data-reveal="scale" style={delay(80)}>
              <img
                src="/img/forklift.jpg"
                alt="Forklift loading cargo inside a warehouse"
                width="900"
                height="1200"
                loading="lazy"
              />
              <figcaption>
                <span>Handling</span>
                <span>Container</span>
              </figcaption>
            </figure>
            <figure data-reveal="scale" style={delay(160)}>
              <img
                src="/img/headlights.jpg"
                alt="A row of car headlights on display"
                width="900"
                height="700"
                loading="lazy"
              />
              <figcaption>
                <span>Parts</span>
                <span>Lighting</span>
              </figcaption>
            </figure>
            <figure data-reveal="scale" style={delay(240)}>
              <img
                src="/img/kigali.jpg"
                alt="Kigali city skyline on a clear day"
                width="1200"
                height="1000"
                loading="lazy"
              />
              <figcaption>
                <span>Home base</span>
                <span>Rwanda</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* CTA -------------------------------------------------------------- */}
      <section className="cta">
        <div className="shell">
          <div className="cta-grid">
            <div>
              <p className="eyebrow eyebrow--light" data-reveal>
                Start here
              </p>
              <h2 className="display mt-2" data-reveal style={delay(60)}>
                Let’s get it <em>moving.</em>
              </h2>
            </div>
            <div className="cta-side" data-reveal style={delay(120)}>
              <p>
                One message is enough. Tell us the part or the container, and we will
                come back with a straight answer.
              </p>
              <div className="cta-actions">
                <a
                  className="btn btn--accent"
                  href={site.whatsappUrl}
                  target="_blank"
                  rel="noopener"
                >
                  WhatsApp us <span className="arw" aria-hidden="true">→</span>
                </a>
                <Link className="btn btn--ghost-light" href="/contact">
                  Contact the group
                </Link>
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
