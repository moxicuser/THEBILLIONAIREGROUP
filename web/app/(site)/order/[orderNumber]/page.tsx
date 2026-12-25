import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

// Order numbers are created at runtime; this page is fully URL-dependent.
export const instant = false;

export const metadata: Metadata = {
  title: "Order received",
  description: "Your order has been received by The Billionaire Group.",
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ orderNumber: string }>;
};

export default async function OrderConfirmationPage({ params }: Props) {
  const { orderNumber } = await params;
  const decoded = decodeURIComponent(orderNumber);

  const message = encodeURIComponent(
    `Hello The Billionaire Group, I placed order ${decoded} on your website. Please confirm availability and payment instructions.`,
  );

  return (
    <main id="main">
      <section className="page-hero page-hero--compact">
        <div className="shell">
          <p className="eyebrow" data-reveal>
            Order received
          </p>
          <h1 className="h2 mt-2" data-reveal>
            Thank you. We’ve got your order.
          </h1>
          <p className="lede mt-4" data-reveal style={{ maxWidth: "38rem" }}>
            Your order number is <strong className="order-number">{decoded}</strong>. We’ll
            confirm availability and share payment instructions by WhatsApp or phone.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="order-confirm">
            <div className="order-confirm-card">
              <p className="eyebrow">What happens next</p>
              <ol className="order-steps">
                <li>
                  <span className="order-step-num">01</span>
                  <div>
                    <strong>We confirm availability.</strong>
                    <p>We check stock/fitment for the items in your order.</p>
                  </div>
                </li>
                <li>
                  <span className="order-step-num">02</span>
                  <div>
                    <strong>We share payment instructions.</strong>
                    <p>Bank transfer or pay on delivery/pickup — confirmed by our team.</p>
                  </div>
                </li>
                <li>
                  <span className="order-step-num">03</span>
                  <div>
                    <strong>We deliver or prepare pickup.</strong>
                    <p>Once payment is confirmed, we arrange delivery or pickup in Kigali.</p>
                  </div>
                </li>
              </ol>
            </div>

            <div className="order-confirm-actions">
              <p className="eyebrow">Need it faster?</p>
              <h2 className="h3 mt-2">Send us your order number.</h2>
              <p className="form-note mt-3">
                Tap below to message us on WhatsApp with your order number pre-filled.
              </p>
              <div className="cluster mt-4">
                <a
                  className="btn btn--primary"
                  href={`https://wa.me/250785325360?text=${message}`}
                  target="_blank"
                  rel="noopener"
                >
                  WhatsApp us <span className="arw" aria-hidden="true">→</span>
                </a>
                <a className="btn btn--ghost" href={`tel:${site.phone}`}>
                  Call {site.phoneDisplay}
                </a>
              </div>
              <div className="mt-5">
                <Link className="link" href="/automotive">
                  Continue shopping <span className="arw" aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
