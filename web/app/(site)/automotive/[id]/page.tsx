import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { InquiryForm } from "@/components/inquiry-form";
import { ProductCard } from "@/components/product-card";
import { availabilityLabel, formatRwf } from "@/lib/catalogue";
import {
  getProductBySlug,
  getProductSlugs,
  getProducts,
} from "@/lib/data/catalogue";
import { site } from "@/lib/site";

type Params = { id: string };

// Every part of this page is URL-dependent, so there is no shared shell worth
// prefetching. Let the route block instead of warning about missing Suspense.
// https://nextjs.org/docs/messages/instant-shell-url-data#allow-blocking-route
export const instant = false;

export async function generateStaticParams(): Promise<Params[]> {
  const slugs = await getProductSlugs();
  return slugs.map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductBySlug(id);
  if (!product) return { title: "Part not found" };

  return {
    title: product.name,
    description: product.blurb,
    alternates: { canonical: `/automotive/${product.id}` },
    openGraph: {
      title: `${product.name} | ${site.name}`,
      description: product.blurb,
      images: [{ url: product.image, width: 900, height: 700 }],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const [product, allProducts] = await Promise.all([
    getProductBySlug(id),
    getProducts(),
  ]);
  if (!product) notFound();

  const avail = availabilityLabel[product.availability];
  const waText = `Hello ${site.name}, I am interested in the ${product.name} (${formatRwf(product.price)}). Is it available?`;
  const waLink = `${site.whatsappUrl}?text=${encodeURIComponent(waText)}`;

  const related = allProducts
    .filter((item) => item.id !== product.id && item.category === product.category)
    .concat(
      allProducts.filter(
        (item) => item.id !== product.id && item.category !== product.category,
      ),
    )
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: `${site.url}${product.image}`,
    brand: { "@type": "Brand", name: site.name },
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "RWF",
      availability:
        product.availability === "on-order"
          ? "https://schema.org/PreOrder"
          : "https://schema.org/InStock",
      url: `${site.url}/automotive/${product.id}`,
    },
  };

  return (
    <main id="main">
      <section className="page-hero page-hero--compact">
        <div className="shell">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep" aria-hidden="true">
              /
            </span>
            <Link href="/automotive">Automotive</Link>
            <span className="sep" aria-hidden="true">
              /
            </span>
            <span aria-current="page">{product.name}</span>
          </nav>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="detail-grid">
            <div>
              <div className="detail-media">
                <img
                  src={product.image}
                  alt={product.name}
                  width="900"
                  height="700"
                />
                <span className="dm-tag">Automotive · {product.category}</span>
              </div>
              <div className="detail-note">
                <span>
                  <b>Fitment check.</b> Send your vehicle model and year and we will
                  confirm the exact fit before payment.
                </span>
              </div>
            </div>

            <div className="detail-info">
              <span className="product-cat">{product.category}</span>
              <h1 className="detail-title">{product.name}</h1>
              <div className="detail-price-row">
                <span className="detail-price">{formatRwf(product.price)}</span>
                <span className="product-avail">
                  <i className={`dot ${avail.dot}`}></i>
                  {avail.label}
                </span>
              </div>
              <p className="detail-desc">{product.description}</p>

              <dl className="spec-list">
                {product.specs.map(([key, value]) => (
                  <div className="spec-row" key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="detail-actions">
                <AddToCartButton product={product} />
              </div>

              <div className="detail-actions detail-actions--secondary">
                <a
                  className="btn btn--ghost"
                  href={waLink}
                  target="_blank"
                  rel="noopener"
                >
                  Ask on WhatsApp <span className="arw" aria-hidden="true">→</span>
                </a>
                <a className="btn btn--ghost" href={`tel:${site.phone}`}>
                  Call the shop
                </a>
              </div>

              <InquiryForm product={product.name} />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--paper">
        <div className="shell">
          <div className="featured-head">
            <div>
              <p className="eyebrow">More from the counter</p>
              <h2 className="h2 mt-2">You might also need</h2>
            </div>
            <Link className="link" href="/automotive">
              View all parts <span className="arw" aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="product-grid">
            {related.map((item, index) => (
              <ProductCard key={item.id} product={item} index={index} />
            ))}
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </main>
  );
}
