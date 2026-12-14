import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of service",
  description:
    "The terms that apply to using The Billionaire Group website, quotes, orders, delivery and transport services.",
  alternates: { canonical: "/terms" },
};

const toc = [
  ["site", "Using this site"],
  ["quotes", "Quotes and pricing"],
  ["orders", "Orders and payment"],
  ["delivery", "Delivery and collection"],
  ["transport", "Transport services"],
  ["liability", "Limitation of liability"],
  ["ip", "Intellectual property"],
  ["law", "Governing law"],
  ["changes", "Changes to these terms"],
  ["contact", "Contact"],
];

export default function TermsPage() {
  return (
    <main id="main">
      <section className="page-hero page-hero--compact">
        <div className="shell">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep" aria-hidden="true">
              /
            </span>
            <span aria-current="page">Terms of service</span>
          </nav>
          <p className="eyebrow">Legal</p>
          <h1 className="h1 mt-2">Terms of service</h1>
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
              <h2 id="site">Using this site</h2>
              <p>
                This website is operated by The Billionaire Group, a company based in
                Kigali, Rwanda. By browsing the site or contacting us through it, you
                agree to these terms. If you do not agree, please do not use the site.
              </p>
              <p>
                The site is provided for information and inquiry purposes. Product
                listings, container specifications, routes and transit times are
                indicative and may change without notice.
              </p>

              <h2 id="quotes">Quotes and pricing</h2>
              <p>
                Prices shown for automotive parts are in Rwandan francs and are
                indicative. Availability and the final price are confirmed by our team
                before payment. Prices may change with supply, exchange rates, duties or
                taxes.
              </p>
              <p>
                Transport quotes are prepared per shipment. A quote is valid for the
                period stated in it and assumes the cargo details, route and dates you
                provided. Material changes — weight, volume, route, waiting time or
                clearance delays — may change the final cost, and we will tell you
                before additional charges are applied.
              </p>

              <h2 id="orders">Orders and payment</h2>
              {/* TODO(payments): revise this section before online checkout goes live. */}
              <p>
                No payment is taken through this website. An order or booking is
                confirmed only when we have confirmed availability, price and timing
                with you and you have accepted those terms. Payment methods and
                schedules are agreed directly with our team.
              </p>
              <p>
                Where a part is sourced to order, a deposit may be required before
                sourcing begins. Deposit and cancellation terms will be confirmed in
                writing at that point.
              </p>

              <h2 id="delivery">Delivery and collection</h2>
              <p>
                Estimated delivery or collection times are given in good faith but are
                not guaranteed. Delays caused by traffic, weather, border procedures,
                port congestion, carrier availability or events outside our control do
                not constitute a breach of these terms.
              </p>
              <p>
                Risk in goods passes as agreed at the point of sale. Please inspect
                parts at collection or delivery and raise any issue promptly so we can
                resolve it.
              </p>

              <h2 id="transport">Transport services</h2>
              <p>
                Container transport and port collection are arranged using vetted
                carrier partners. We coordinate the booking, schedule and
                communication, and we confirm the carrier and total cost in writing
                before cargo moves.
              </p>
              <p>
                You are responsible for providing accurate cargo details, correct
                documentation and lawful packaging. Customs duties, taxes and clearance
                agent fees are separate from the transport rate unless expressly
                included in a written quote.
              </p>

              <h2 id="liability">Limitation of liability</h2>
              <p>
                To the extent permitted by law, The Billionaire Group is not liable for
                indirect or consequential loss, loss of profit or loss of business
                arising from use of this site or from services provided. Nothing in
                these terms excludes liability that cannot be excluded under Rwandan
                law.
              </p>
              <p>
                Claims relating to goods or transport must be raised within a reasonable
                time of delivery or collection so that they can be investigated while
                the facts are fresh.
              </p>

              <h2 id="ip">Intellectual property</h2>
              <p>
                The name, logo, design, text and layout of this site belong to The
                Billionaire Group or are used with permission. You may view and print
                pages for your own reference, but you may not copy, republish or use
                them commercially without our written consent.
              </p>

              <h2 id="law">Governing law</h2>
              <p>
                These terms are governed by the laws of Rwanda. Any dispute will first
                be discussed in good faith; if it cannot be resolved, it will be
                subject to the competent courts of Rwanda.
              </p>

              <h2 id="changes">Changes to these terms</h2>
              <p>
                We may update these terms from time to time. The effective date at the
                top of the page shows the current version. Continued use of the site
                after a change means you accept the updated terms.
              </p>

              <h2 id="contact">Contact</h2>
              <p>
                Questions about these terms can be sent to{" "}
                <a href={`mailto:${site.email}`}>{site.email}</a> or by phone on{" "}
                <a href={`tel:${site.phone}`}>{site.phoneDisplay}</a>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
