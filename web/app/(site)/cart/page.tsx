import type { Metadata } from "next";
import Link from "next/link";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review your selected automotive parts before checkout.",
  alternates: { canonical: "/cart" },
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <main id="main">
      <section className="page-hero page-hero--compact">
        <div className="shell">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep" aria-hidden="true">
              /
            </span>
            <span aria-current="page">Cart</span>
          </nav>
          <div className="section-head">
            <div>
              <p className="eyebrow" data-reveal>
                Your order
              </p>
              <h1 className="h2 mt-2" data-reveal>
                Cart.
              </h1>
            </div>
            <p className="lede" data-reveal>
              Review your parts, adjust quantities, then continue to checkout. We confirm
              fitment and availability before taking payment.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <CartView />
        </div>
      </section>
    </main>
  );
}
