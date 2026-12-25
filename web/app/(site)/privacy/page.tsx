import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "How The Billionaire Group collects, uses and protects personal information shared through this website.",
  alternates: { canonical: "/privacy" },
};

const toc = [
  ["who", "Who we are"],
  ["collect", "What we collect"],
  ["use", "How we use it"],
  ["sharing", "Sharing"],
  ["retention", "Retention"],
  ["rights", "Your rights"],
  ["cookies", "Cookies"],
  ["security", "Security"],
  ["contact", "Contact"],
];

export default function PrivacyPage() {
  return (
    <main id="main">
      <section className="page-hero page-hero--compact">
        <div className="shell">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep" aria-hidden="true">
              /
            </span>
            <span aria-current="page">Privacy policy</span>
          </nav>
          <p className="eyebrow">Legal</p>
          <h1 className="h1 mt-2">Privacy policy</h1>
          <div className="prose-meta mt-3">
            <span>Effective: December 2026</span>
            <span>Applies to: thebillionairegroup.com</span>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="legal-layout">
            <nav className="legal-toc" aria-label="On this page">
              {toc.map(([id, label]) => (
                <a key={id} href={`#${id}`}>
                  {label}
                </a>
              ))}
            </nav>

            <div className="prose">
              <h2 id="who">Who we are</h2>
              <p>
                The Billionaire Group (“we”, “us”) is a company based in Kigali,
                Rwanda, operating an automotive parts and accessories division and a
                container logistics division. This policy explains how we handle
                personal information collected through this website.
              </p>

              <h2 id="collect">What we collect</h2>
              <p>
                We collect only what you choose to send us or what is needed to
                operate the site:
              </p>
              <ul>
                <li>
                  <strong>Inquiry details</strong> — your name, phone number, email
                  address, vehicle details, container type, pickup and destination,
                  preferred date and message.
                </li>
                <li>
                  <strong>WhatsApp messages</strong> — when you contact us through
                  WhatsApp, the message content and your WhatsApp number are processed
                  by WhatsApp under its own terms.
                </li>
                <li>
                  <strong>Technical data</strong> — basic, aggregated information such
                  as pages visited and device type, if analytics are enabled. We do not
                  use this to identify you personally.
                </li>
              </ul>

              <h2 id="use">How we use it</h2>
              <ul>
                <li>
                  To answer your inquiry and prepare a quote or sourcing confirmation.
                </li>
                <li>
                  To arrange and communicate about a part order or transport booking.
                </li>
                <li>To follow up on an active request or resolve a problem.</li>
                <li>To improve the clarity and performance of this website.</li>
              </ul>
              <p>
                We do not sell your personal information, and we do not add you to
                marketing lists without your consent.
              </p>

              <h2 id="sharing">Sharing</h2>
              <p>
                We share information only as needed to deliver what you asked for — for
                example with a carrier, clearing agent or supplier involved in your
                shipment or order — or where required by law. Service providers who
                host or support this website process data on our instructions.
              </p>

              <h2 id="retention">Retention</h2>
              <p>
                Inquiry and transaction records are kept for as long as needed to serve
                you and to meet accounting or legal obligations. Messages that do not
                lead to a transaction are kept for a reasonable period and then
                deleted.
              </p>

              <h2 id="rights">Your rights</h2>
              <p>
                Subject to applicable Rwandan law, you may ask us to access, correct or
                delete the personal information we hold about you, or to stop using it
                for a particular purpose. To make a request, contact us using the
                details below. We may need to verify your identity before acting.
              </p>

              <h2 id="cookies">Cookies</h2>
              {/* TODO(analytics): update once analytics/consent is added. */}
              <p>
                This site does not set advertising cookies. If we add analytics or
                embedded media in future, this section will be updated and, where
                required, consent will be requested first.
              </p>

              <h2 id="security">Security</h2>
              <p>
                We use reasonable technical and organisational measures to protect the
                information you share. No website or message channel is completely
                secure, so please avoid sending sensitive financial details through a
                contact form or WhatsApp.
              </p>

              <h2 id="contact">Contact</h2>
              <p>
                Questions about this policy or your data can be sent to{" "}
                <a href={`mailto:${site.email}`}>{site.email}</a> or by phone on{" "}
                <a href={`tel:${site.phone}`}>{site.phoneDisplay}</a>.
              </p>
              <p>
                We may update this policy from time to time. The effective date at the
                top of the page shows the current version.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
