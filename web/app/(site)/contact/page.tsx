import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ContactForm } from "@/components/contact-form";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact — talk to the group",
  description:
    "Phone, WhatsApp, email or a message form. Tell us the part or the container and The Billionaire Group will reply with a straight answer.",
  alternates: { canonical: "/contact" },
};

function delay(ms: number): CSSProperties {
  return { "--d": `${ms}ms` } as CSSProperties;
}

const channels = [
  {
    label: "Phone",
    value: site.phoneDisplay,
    href: `tel:${site.phone}`,
    external: false,
  },
  {
    label: "WhatsApp",
    value: "Message the shop",
    href: site.whatsappUrl,
    external: true,
  },
  {
    label: "Email",
    value: site.email,
    href: `mailto:${site.email}`,
    external: false,
  },
  {
    label: "Location",
    value: "Kigali, Rwanda",
    href: "https://www.google.com/maps/search/?api=1&query=Kigali%2C+Rwanda",
    external: true,
  },
];

const steps = [
  {
    num: "01",
    title: "We read it",
    body: "Your message lands with the team, not a shared inbox nobody owns.",
  },
  {
    num: "02",
    title: "We reply",
    body: "WhatsApp or email, whichever you used — with the next question or a price.",
  },
  {
    num: "03",
    title: "We confirm",
    body: "Price, availability and timing in writing before anything is committed.",
  },
  {
    num: "04",
    title: "We deliver",
    body: "Part collected or container moved — then we follow up to close the loop.",
  },
];

export default function ContactPage() {
  return (
    <main id="main">
      <section className="page-hero page-hero--compact">
        <div className="shell">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep" aria-hidden="true">
              /
            </span>
            <span aria-current="page">Contact</span>
          </nav>
          <div className="page-hero-grid">
            <div>
              <p className="eyebrow" data-reveal>
                Contact
              </p>
              <h1 className="display mt-2" data-reveal style={delay(60)}>
                Talk to a <em>human.</em>
              </h1>
              <p className="lede" data-reveal style={delay(120)}>
                A part number, a container, a recurring supply list — send what you
                have and we will reply with a straight answer. No call centre, no
                runaround.
              </p>
            </div>
            <div data-reveal style={delay(160)}>
              <p className="serif-note">
                “One message is enough to start. We take it from there.”
              </p>
              <div className="page-hero-meta">
                <div className="meta">
                  <b>Kigali</b>
                  <span>Rwanda</span>
                </div>
                <div className="meta">
                  <b>English</b>
                  <span>We reply in</span>
                </div>
                <div className="meta">
                  <b>Mon–Sat</b>
                  <span>08:00–18:00</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className="section section--tight"
        aria-labelledby="contactDetailsHeading"
      >
        <div className="shell">
          {/* Keeps the outline h1 → h2 → h3 for the map panel below. */}
          <h2 id="contactDetailsHeading" className="visually-hidden">
            Contact details
          </h2>
          <div className="contact-grid">
            <div>
              <div className="channels">
                {channels.map((channel, index) => (
                  <a
                    className="channel"
                    key={channel.label}
                    href={channel.href}
                    target={channel.external ? "_blank" : undefined}
                    rel={channel.external ? "noopener" : undefined}
                    data-reveal
                    style={index ? delay(index * 50) : undefined}
                  >
                    <span className="channel-main">
                      <span>{channel.label}</span>
                      <b>{channel.value}</b>
                    </span>
                    <span className="arw" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                ))}
              </div>

              <div className="map-panel" data-reveal style={delay(200)}>
                <span className="map-pin" aria-hidden="true"></span>
                <p className="mono">Head office · Rwanda</p>
                <h3>
                  Kigali,
                  <br />
                  Rwanda
                </h3>
                <p>
                  Exact street address and pin will be published with the final
                  business profile.
                </p>
                <a
                  className="link link--light"
                  href="https://www.google.com/maps/search/?api=1&query=Kigali%2C+Rwanda"
                  target="_blank"
                  rel="noopener"
                >
                  Open in Maps <span className="arw" aria-hidden="true">→</span>
                </a>
              </div>

              <p className="contact-note" data-reveal style={delay(240)}>
                <span aria-hidden="true">◆</span>
                <span>
                  For transport quotes, include the container type, pickup location
                  and destination — it saves a round trip.
                </span>
              </p>
            </div>

            <div className="contact-form-wrap" data-reveal style={delay(100)}>
              <div className="contact-form-head">
                <h2>Send a message</h2>
                <p>
                  We prepare your message in WhatsApp so it reaches a person directly.
                </p>
              </div>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--paper">
        <div className="shell">
          <div className="section-head">
            <div>
              <p className="eyebrow" data-reveal>
                After you hit send
              </p>
              <h2 className="h2 mt-2" data-reveal style={delay(60)}>
                Three steps,
                <br />
                no mystery.
              </h2>
            </div>
            <p className="lede" data-reveal style={delay(120)}>
              What happens between your message and a confirmed order — so you know
              exactly what to expect from us.
            </p>
          </div>
          <div className="steps">
            {steps.map((step, index) => (
              <div
                className="step"
                key={step.num}
                data-reveal
                style={index ? delay(index * 90) : undefined}
              >
                <span className="step-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
