import Link from "next/link";
import type { CSSProperties } from "react";
import {
  availabilityLabel,
  formatRwf,
  type Product,
} from "@/lib/catalogue";

export function ProductCard({
  product,
  index = 0,
  reveal = true,
}: {
  product: Product;
  index?: number;
  reveal?: boolean;
}) {
  const avail = availabilityLabel[product.availability];
  const style = index
    ? ({ "--d": `${index * 70}ms` } as CSSProperties)
    : undefined;

  return (
    <article
      className="product-card"
      data-reveal={reveal ? "" : undefined}
      style={style}
    >
      <Link
        className="product-media"
        href={`/automotive/${product.id}`}
        aria-label={product.name}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width="900"
          height="700"
        />
        {product.badge ? <span className="product-flag">{product.badge}</span> : null}
        <span className="product-cta">
          <span>View part</span>
          <span aria-hidden="true">→</span>
        </span>
      </Link>
      <div className="product-body">
        <span className="product-cat">{product.category}</span>
        <h3 className="product-name">
          <Link href={`/automotive/${product.id}`}>{product.name}</Link>
        </h3>
        <div className="product-foot">
          <span className="product-price">{formatRwf(product.price)}</span>
          <span className="product-avail">
            <i className={`dot ${avail.dot}`}></i>
            {avail.label}
          </span>
        </div>
      </div>
    </article>
  );
}
