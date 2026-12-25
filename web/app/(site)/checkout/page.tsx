import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout-form";
import { getDeliveryZones } from "@/lib/data/delivery-zones";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Place your automotive parts order with The Billionaire Group.",
  alternates: { canonical: "/checkout" },
  robots: { index: false, follow: true },
};

export default async function CheckoutPage() {
  const zones = await getDeliveryZones();

  return (
    <main id="main">
      <section className="page-hero page-hero--compact">
        <div className="shell">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep" aria-hidden="true">/</span>
            <Link href="/cart">Cart</Link>
            <span className="sep" aria-hidden="true">/</span>
            <span aria-current="page">Checkout</span>
          </nav>
          <div className="section-head">
            <div>
              <p className="eyebrow" data-reveal>
                Checkout
              </p>
              <h1 className="h2 mt-2" data-reveal>
                Place your order.
              </h1>
            </div>
            <p className="lede" data-reveal>
              Manual payment for now. We confirm availability, then share payment
              instructions by WhatsApp or phone.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <CheckoutForm zones={zones} />
        </div>
      </section>
    </main>
  );
}
