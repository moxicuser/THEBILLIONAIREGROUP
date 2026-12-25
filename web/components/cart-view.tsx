"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { formatRwf } from "@/lib/catalogue";

export function CartView() {
  const { cart, ready, subtotalRwf, updateQty, removeItem, clear } = useCart();

  if (!ready) {
    return (
      <div className="cart-empty">
        <p className="mono">Loading cart…</p>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="cart-empty">
        <p className="eyebrow">Your cart</p>
        <h2 className="h2 mt-2">Nothing here yet.</h2>
        <p className="lede mt-3">
          Browse the parts counter and add what you need. We’ll confirm availability
          before any payment is taken.
        </p>
        <div className="cluster mt-4">
          <Link className="btn btn--primary" href="/automotive">
            Browse parts <span className="arw" aria-hidden="true">→</span>
          </Link>
          <a className="btn btn--ghost" href="https://wa.me/250785325360" target="_blank" rel="noopener">
            Ask on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <div className="cart-items" aria-label="Cart items">
        {cart.items.map((item) => (
          <article className="cart-item" key={item.productId}>
            <Link className="cart-item-media" href={`/automotive/${item.productId}`}>
              <img src={item.image} alt={item.name} width="900" height="700" loading="lazy" />
            </Link>
            <div className="cart-item-body">
              <div className="cart-item-top">
                <div>
                  <p className="product-cat">Automotive part</p>
                  <h2 className="cart-item-name">
                    <Link href={`/automotive/${item.productId}`}>{item.name}</Link>
                  </h2>
                  <p className="cart-item-sku mono">{item.sku}</p>
                </div>
                <p className="cart-item-price">{formatRwf(item.priceRwf)}</p>
              </div>

              <div className="cart-item-controls">
                <label className="cart-qty">
                  <span>Qty</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={item.quantity}
                    onChange={(event) =>
                      updateQty(item.productId, Number(event.target.value || 1))
                    }
                    inputMode="numeric"
                  />
                </label>
                <p className="cart-line-total">{formatRwf(item.priceRwf * item.quantity)}</p>
                <button
                  type="button"
                  className="cart-remove"
                  onClick={() => removeItem(item.productId)}
                  aria-label={`Remove ${item.name}`}
                >
                  Remove
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <aside className="cart-summary" aria-label="Order summary">
        <p className="eyebrow">Order summary</p>
        <div className="cart-summary-rows">
          <div className="cart-summary-row">
            <span>Subtotal</span>
            <strong>{formatRwf(subtotalRwf)}</strong>
          </div>
          <div className="cart-summary-row">
            <span>Delivery</span>
            <span>Calculated at checkout</span>
          </div>
          <div className="cart-summary-row cart-summary-row--total">
            <span>Total</span>
            <strong>{formatRwf(subtotalRwf)}</strong>
          </div>
        </div>
        <p className="form-note">
          Prices are in RWF. Delivery is confirmed by zone at checkout. Availability is
          checked before payment is taken.
        </p>
        <div className="cart-summary-actions">
          <Link className="btn btn--primary" href="/checkout">
            Continue to checkout <span className="arw" aria-hidden="true">→</span>
          </Link>
          <Link className="btn btn--ghost" href="/automotive">
            Continue shopping
          </Link>
          <button type="button" className="cart-remove" onClick={clear}>
            Clear cart
          </button>
        </div>
      </aside>
    </div>
  );
}
