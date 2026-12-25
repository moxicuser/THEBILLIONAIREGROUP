"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart-provider";
import type { Product } from "@/lib/catalogue";

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const canBuy = product.availability !== "on-order";

  function handleAdd() {
    addItem(
      {
        productId: product.id,
        name: product.name,
        priceRwf: product.price,
        image: product.image,
        sku: product.sku,
      },
      1,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  if (!canBuy) {
    return (
      <p className="form-note" role="status">
        This item is on order. Use the WhatsApp or inquiry form below and we’ll confirm
        availability and lead time.
      </p>
    );
  }

  return (
    <div className="add-to-cart">
      <button type="button" className="btn btn--primary" onClick={handleAdd}>
        {added ? "Added to cart" : "Add to cart"}
        <span className="arw" aria-hidden="true">
          {added ? "✓" : "→"}
        </span>
      </button>
      <Link className="link" href="/cart">
        View cart <span className="arw" aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
