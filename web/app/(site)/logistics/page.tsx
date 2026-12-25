import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { QuoteForm } from "@/components/quote-form";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Logistics — container transport and port collection",
  description:
    "Container transport and port collection across the East African corridor. 20ft, 40ft and high-cube haulage, warehousing and last-mile delivery from Kigali.",
  alternates: { canonical: "/logistics" },
};

function delay(ms: number): CSSProperties {
  return { "--d": `${ms}ms` } as CSSProperties;
}

const services = [
  {
    num: "01",
    title: "Port collection",
    body: "Container picked up from Mombasa or Dar es Salaam, with the paperwork checked before it leaves the yard.",
    icon: (
      <>
        <path d="M6 32V18l6-5h24l6 5v14" />
        <path d="M6 32h36" />
        <path d="M14 32v5M34 32v5" />
        <path d="M16 21h16M16 26h10" />
      </>
    ),
  },
  {
    num: "02",
    title: "Container haulage",
    body: "20ft, 40ft and high-cube containers moved on the corridor with a confirmed carrier and schedule.",
    icon: (
      <>
        <rect x="4" y="12" width="26" height="18" />
        <path d="M30 18h8l6 7v5h-14" />
        <circle cx="13" cy="34" r="4" />
        <circle cx="35" cy="34" r="4" />
        <path d="M9 12v18M15 12v18M21 12v18" />
      </>
    ),
  },
  {
    num: "03",
    title: "Door to door",
    body: "Port, warehouse or supplier door — collected, transported and delivered to your address in Kigali or upcountry.",
    icon: (
      <>
        <path d="M8 40V16l16-8 16 8v24" />
        <path d="M8 40h32" />
        <path d="M18 40V26h12v14" />
        <path d="M18 20h12" />
      </>
    ),
  },
  {
    num: "04",
    title: "Warehousing",
    body: "Short-term storage and container loading or offloading, so your goods are not stuck on the truck.",
    icon: (
      <>
        <path d="M6 40V14h20v26" />
        <path d="M26 22h12l4 6v12" />
        <path d="M4 40h40" />
        <path d="M12 21h8M12 27h8M12 33h8" />
        <path d="M31 28h6" />
      </>
    ),
  },
];

const containers = [
  {
    label: "Standard · Dense cargo",
    size: "20",
    sup: "FT",
    rows: [
      ["Internal", "5.90 × 2.35 × 2.39 m"],
      ["Capacity", "≈ 33 m³"],
      ["Payload", "Up to 28 t"],
      ["Best for", "Machinery, tiles, dense goods"],
    ],
    featured: false,
  },
  {
    label: "Standard · Volume cargo",
    size: "40",
    sup: "FT",
    rows: [
      ["Internal", "12.03 × 2.35 × 2.39 m"],
      ["Capacity", "≈ 67 m³"],
      ["Payload", "Up to 26.5 t"],
      ["Best for", "General merchandise, pallets"],
    ],
    featured: false,
  },
  {
    label: "High cube · Light bulk",
    size: "40",
    sup: "FT HC",
    rows: [
      ["Internal", "12.03 × 2.35 × 2.69 m"],
      ["Capacity", "≈ 76 m³"],
      ["Payload", "Up to 26 t"],
      ["Best for", "Furniture, appliances, light bulk"],
    ],
    featured: true,
  },
];

const routes = [
  {
    num: "01",
    from: "Mombasa",
    to: "Kigali",
    kind: "Import containers",
    time: "Typically 7–10 days",
  },
  {
    num: "02",
    from: "Dar es Salaam",
    to: "Kigali",
    kind: "Import containers",
    time: "Typically 8–12 days",
  },
  {
    num: "03",
    from: "Kigali",
    to: "Upcountry Rwanda",
    kind: "Last-mile cargo",
    time: "Scheduled per load",
  },
  {
    num: "04",
    from: "Kigali",
    to: "Regional capitals",
    kind: "Cross-border cargo",
    time: "Quoted per route",
  },
];

const faqs = [
  {
    q: "Which ports do you collect from?",
    a: "Our corridor planning covers Mombasa and Dar es Salaam as the main import gateways into Rwanda, with regional routes quoted on request. Tell us where the container is and we will confirm collection.",
  },
  {
    q: "How is the transport price calculated?",
    a: "Route distance, container size, cargo weight, waiting time at the port and any clearance coordination all feed into the quote. We itemise the total before you commit, so there are no invented charges halfway through.",
  },
  {
    q: "Do you handle customs clearance?",
    a: "We coordinate with licensed clearing agents and keep the transport schedule aligned with clearance. Duties, taxes and agent fees are separate from the transport rate and are shown clearly.",
  },
  {
    q: "How early should I book?",
    a: "For import containers, three to five working days before the vessel is expected to discharge is comfortable. Peak season and port congestion can tighten availability, so earlier is always better.",
  },
  {
    q: "Do you move personal goods or only commercial cargo?",
    a: "Both. A single household container and a recurring commercial lane get the same planning process — only the paperwork and pricing scale change.",
  },
];

export default function LogisticsPage() {
  return (
    <main id="main">
      {/* Hero ------------------------------------------------------------- */}
      <section className="logi-hero">
        <img
          className="logi-hero-bg"
          src="/img/truck.jpg"
          alt=""
          width="1600"
          height="1000"
          fetchPriority="high"
          aria-hidden="true"
        />
        <div className="shell">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep" aria-hidden="true">
              /
            </span>
            <span aria-current="page">Logistics</span>
          </nav>
          <p className="eyebrow eyebrow--light" data-reveal>
            Division 02 — Logistics
          </p>
          <h1 className="display mt-2" data-reveal style={delay(60)}>
            From port to door,
            <br />
            without the <em>guesswork.</em>
          </h1>
          <p className="lede mt-3" data-reveal style={delay(120)}>
            Container transport and port collection across the East African corridor —
            planned, priced and followed through by one team. No vanishing drivers, no
            surprise line items.
          </p>
          <div className="hero-actions" data-reveal style={delay(180)}>
            <a className="btn btn--accent" href="#quote">
              Request a quote <span className="arw" aria-hidden="true">→</span>
            </a>
            <a className="btn btn--ghost-light" href="#containers">
              Container types
            </a>
          </div>
          <div className="logi-hero-foot" data-reveal style={delay(240)}>
            <span className="item">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M3 16V8l4-3h10l4 3v8" />
                <path d="M3 16h18" />
                <path d="M7 16v3M17 16v3" />
                <path d="M8 9h8" />
              </svg>
              Port collection
            </span>
            <span className="item">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <rect x="3" y="5" width="18" height="14" />
                <path d="M7 5v14M11 5v14M15 5v14" />
              </svg>
              20ft · 40ft · 40ft HC
            </span>
            <span className="item">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M12 21s7-6.1 7-11a7 7 0 10-14 0c0 4.9 7 11 7 11z" />
                <circle cx="12" cy="10" r="2.4" />
              </svg>
              Kigali based
            </span>
          </div>
        </div>
      </section>

      {/* Services --------------------------------------------------------- */}
      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow" data-reveal>
                What we move
              </p>
              <h2 className="h2 mt-2" data-reveal style={delay(60)}>
                One shipment.
                <br />
                One owner.
              </h2>
            </div>
            <p className="lede" data-reveal style={delay(120)}>
              From a single container at the port to a recurring cargo lane for your
              business — we scope the job, price it honestly and stay on it until
              delivery.
            </p>
          </div>

          <div className="service-grid">
            {services.map((service, index) => (
              <article
                className="service"
                key={service.num}
                data-reveal
                style={index ? delay(index * 80) : undefined}
              >
                <span className="service-num">{service.num}</span>
                <svg
                  className="service-icon"
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  {service.icon}
                </svg>
                <div>
                  <h3>{service.title}</h3>
                  <p>{service.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Containers ------------------------------------------------------- */}
      <section className="section section--paper" id="containers">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow" data-reveal>
                Equipment
              </p>
              <h2 className="h2 mt-2" data-reveal style={delay(60)}>
                Three containers.
                <br />
                Every load.
              </h2>
            </div>
            <p className="lede" data-reveal style={delay(120)}>
              The right box depends on volume, weight and what you are moving. If you
              are not sure, tell us the cargo and we will recommend the class.
            </p>
          </div>

          <div className="container-grid">
            {containers.map((box, index) => (
              <article
                className={`container-card${
                  box.featured ? " container-card--featured" : ""
                }`}
                key={`${box.size}-${box.sup}`}
                data-reveal
                style={index ? delay(index * 80) : undefined}
              >
                {box.featured ? (
                  <span className="cc-badge">Most requested</span>
                ) : null}
                <p className="cc-label">{box.label}</p>
                <p className="size">
                  {box.size}
                  <sup>{box.sup}</sup>
                </p>
                <ul className="cc-list">
                  {box.rows.map(([key, value]) => (
                    <li key={key}>
                      <span>{key}</span>
                      <span>{value}</span>
                    </li>
                  ))}
                </ul>
                {box.featured ? (
                  <span className="cc-foot">Extra height, same footprint</span>
                ) : null}
              </article>
            ))}
          </div>
          <p className="form-note mt-4">
            Dimensions and payloads are indicative and subject to carrier limits,
            weight distribution and route restrictions. Final capacity is confirmed
            per booking.
          </p>
        </div>
      </section>

      {/* Coverage --------------------------------------------------------- */}
      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow" data-reveal>
                Coverage
              </p>
              <h2 className="h2 mt-2" data-reveal style={delay(60)}>
                The corridor,
                <br />
                connected.
              </h2>
            </div>
            <p className="lede" data-reveal style={delay(120)}>
              Import containers from the coast, regional cargo across borders and
              last-mile delivery inside Rwanda. Transit times below are typical, not
              promises.
            </p>
          </div>

          <div className="routes">
            {routes.map((route, index) => (
              <div
                className="route"
                key={route.num}
                data-reveal
                style={index ? delay(index * 60) : undefined}
              >
                <span className="r-num">{route.num}</span>
                <div className="route-path">
                  <span>{route.from}</span>
                  <span className="rp-line" aria-hidden="true"></span>
                  <span>{route.to}</span>
                </div>
                <div className="route-meta">
                  <b>{route.kind}</b>
                  <span>{route.time}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="form-note mt-4">
            Capacity is arranged per shipment with vetted carrier partners. We confirm
            the carrier, schedule and total cost in writing before your cargo moves.
          </p>
        </div>
      </section>

      {/* Quote ------------------------------------------------------------ */}
      <section className="section quote-section" id="quote">
        <div className="shell">
          <div className="quote-grid">
            <div className="quote-copy">
              <p className="eyebrow eyebrow--light" data-reveal>
                Transport quote
              </p>
              <h2 className="h2 mt-2" data-reveal style={delay(60)}>
                Tell us the load.
                <br />
                We’ll tell you the <em>plan.</em>
              </h2>
              <p className="lede mt-3" data-reveal style={delay(120)}>
                Fill this in and we will come back with a written quote: route,
                container, carrier and timing. No payment is taken on this site.
              </p>
              <ul className="quote-points" data-reveal style={delay(160)}>
                {[
                  "Route and rate confirmed per shipment.",
                  "Container and carrier matched to your cargo.",
                  "Updates from collection through to delivery.",
                ].map((point) => (
                  <li key={point}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="M4 12.5l5 5L20 6.5" />
                    </svg>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <p className="quote-alt" data-reveal style={delay(200)}>
                Prefer to talk it through? Call{" "}
                <a href={`tel:${site.phone}`}>{site.phoneDisplay}</a> or{" "}
                <a href={site.whatsappUrl} target="_blank" rel="noopener">
                  message us on WhatsApp
                </a>
                .
              </p>
            </div>

            <div className="quote-card" data-reveal style={delay(100)}>
              <div className="quote-card-head">
                <h3>Request a quote</h3>
                <span>No payment online</span>
              </div>
              <QuoteForm />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ -------------------------------------------------------------- */}
      <section className="section">
        <div className="shell">
          <div className="section-head section-head--center">
            <div>
              <p className="eyebrow eyebrow--plain" data-reveal>
                Straight answers
              </p>
              <h2 className="h2 mt-2" data-reveal style={delay(60)}>
                Before you book
              </h2>
            </div>
          </div>
          <div className="faq" data-reveal>
            {faqs.map((faq, index) => (
              <details name="faq" key={faq.q} open={index === 0}>
                <summary>
                  {faq.q} <span className="plus" aria-hidden="true"></span>
                </summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
