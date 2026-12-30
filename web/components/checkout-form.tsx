"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { useCart } from "@/components/cart-provider";
import { placeManualOrder } from "@/app/(site)/checkout/actions";
import { formatRwf } from "@/lib/catalogue";
import type { DeliveryZone } from "@/lib/data/delivery-zones";

type Props = {
  zones: DeliveryZone[];
};

export function CheckoutForm({ zones }: Props) {
  const router = useRouter();
  const { cart, ready, subtotalRwf, clear } = useCart();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">("delivery");
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? "");

  const selectedZone = useMemo(
    () => zones.find((zone) => zone.id === zoneId) ?? null,
    [zones, zoneId],
  );

  const deliveryFeeRwf = fulfilment === "delivery" ? (selectedZone?.feeRwf ?? 0) : 0;
  const totalRwf = subtotalRwf + deliveryFeeRwf;

  if (!ready) {
    return <p className="mono">Loading checkout…</p>;
  }

  if (cart.items.length === 0) {
    return (
      <div className="cart-empty">
        <p className="eyebrow">Checkout</p>
        <h2 className="h2 mt-2">Your cart is empty.</h2>
        <p className="lede mt-3">Add some parts before checking out.</p>
        <div className="cluster mt-4">
          <Link className="btn btn--primary" href="/automotive">
            Browse parts <span className="arw" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    );
  }

  function onSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await placeManualOrder({
        items: cart.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        contactName: String(formData.get("name") ?? ""),
        contactPhone: String(formData.get("phone") ?? ""),
        contactEmail: String(formData.get("email") ?? ""),
        fulfilment,
        deliveryZoneId: fulfilment === "delivery" ? zoneId : "",
        deliveryAddress: String(formData.get("address") ?? ""),
        customerNote: String(formData.get("note") ?? ""),
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      clear();
      router.push(`/order/${encodeURIComponent(result.orderNumber)}`);
    });
  }

  return (
    <div className="checkout-layout">
      <form className="form checkout-form" action={onSubmit}>
        <div className="checkout-block">
          <p className="eyebrow">Contact</p>
          <h2 className="h3 mt-2">Your details</h2>
          <div className="form-row form-row--2 mt-4">
            <div className="field">
              <label htmlFor="ck-name">Full name</label>
              <input
                id="ck-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder="Your name"
              />
            </div>
            <div className="field">
              <label htmlFor="ck-phone">Phone / WhatsApp</label>
              <input
                id="ck-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                placeholder="+250 7__ ___ ___"
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="ck-email">Email (optional)</label>
            <input
              id="ck-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
            />
            <p className="field-hint">For your order confirmation. No account required.</p>
          </div>
        </div>

        <div className="checkout-block">
          <p className="eyebrow">Fulfilment</p>
          <h2 className="h3 mt-2">Delivery or pickup</h2>
          <div className="choice-row mt-4" role="radiogroup" aria-label="Fulfilment method">
            <label className={`choice ${fulfilment === "delivery" ? "is-selected" : ""}`}>
              <input
                type="radio"
                name="fulfilment"
                value="delivery"
                checked={fulfilment === "delivery"}
                onChange={() => setFulfilment("delivery")}
              />
              <span className="choice-label">Delivery</span>
              <span className="choice-note">We deliver to your location.</span>
            </label>
            <label className={`choice ${fulfilment === "pickup" ? "is-selected" : ""}`}>
              <input
                type="radio"
                name="fulfilment"
                value="pickup"
                checked={fulfilment === "pickup"}
                onChange={() => setFulfilment("pickup")}
              />
              <span className="choice-label">Pickup</span>
              <span className="choice-note">Collect from Kigali.</span>
            </label>
          </div>

          {fulfilment === "delivery" ? (
            <div className="mt-4">
              <div className="field">
                <label htmlFor="ck-zone">Delivery zone</label>
                <select
                  id="ck-zone"
                  name="zone"
                  value={zoneId}
                  onChange={(e) => setZoneId(e.target.value)}
                  required
                >
                  {zones.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name}
                      {zone.district ? ` — ${zone.district}` : ""} ({formatRwf(zone.feeRwf)})
                    </option>
                  ))}
                </select>
                {selectedZone?.etaText ? (
                  <p className="field-hint">Estimated: {selectedZone.etaText}.</p>
                ) : null}
              </div>
              <div className="field">
                <label htmlFor="ck-address">Delivery address</label>
                <textarea
                  id="ck-address"
                  name="address"
                  rows={3}
                  required={fulfilment === "delivery"}
                  placeholder="Street, landmark, district / city"
                />
              </div>
            </div>
          ) : (
            <p className="form-note mt-4">
              Pickup point: Kigali, Rwanda. We’ll confirm the exact pickup time after you place
              the order.
            </p>
          )}
        </div>

        <div className="checkout-block">
          <p className="eyebrow">Note</p>
          <div className="field mt-3">
            <label htmlFor="ck-note">Order note (optional)</label>
            <textarea
              id="ck-note"
              name="note"
              rows={3}
              placeholder="Vehicle model, fitment question, preferred delivery time, etc."
            />
          </div>
        </div>

        <div className="checkout-block">
          <p className="eyebrow">Payment</p>
          <h2 className="h3 mt-2">Pay by MTN MoMo</h2>
          <p className="form-note mt-3">
            For now, pay the order total directly by MTN MoMo to:
          </p>
          <p className="mt-3" style={{ fontSize: "1.1rem", fontWeight: 600, letterSpacing: "0.02em" }}>
            0791 126 670 <span style={{ fontWeight: 400 }}>(MTN)</span>
          </p>
          <p className="form-note mt-3">
            Place your order first, then send the payment using your order number as the
            reference. We’ll confirm receipt by WhatsApp or phone before delivery/pickup.
            Bank options and automated payments will be added later.
          </p>
        </div>

        {error ? (
          <div className="form-status form-status--error is-visible" role="alert">
            <p>{error}</p>
            <p className="mt-2">
              <a className="link" href="https://wa.me/250785325360" target="_blank" rel="noopener">
                Continue on WhatsApp <span className="arw" aria-hidden="true">→</span>
              </a>
            </p>
          </div>
        ) : null}

        <div className="checkout-submit">
          <button className="btn btn--primary" type="submit" disabled={pending}>
            {pending ? "Placing order…" : "Place order"}
            <span className="arw" aria-hidden="true">
              {pending ? "…" : "→"}
            </span>
          </button>
          <p className="form-note">
            By placing this order you agree to be contacted to confirm availability, delivery,
            and payment.
          </p>
        </div>
      </form>

      <aside className="cart-summary checkout-summary" aria-label="Order summary">
        <p className="eyebrow">Summary</p>
        <div className="checkout-lines">
          {cart.items.map((item) => (
            <div className="checkout-line" key={item.productId}>
              <span className="checkout-line-name">
                {item.name} <span className="checkout-line-qty">× {item.quantity}</span>
              </span>
              <span>{formatRwf(item.priceRwf * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="cart-summary-rows">
          <div className="cart-summary-row">
            <span>Subtotal</span>
            <strong>{formatRwf(subtotalRwf)}</strong>
          </div>
          <div className="cart-summary-row">
            <span>Delivery</span>
            <span>{fulfilment === "pickup" ? "Pickup (free)" : formatRwf(deliveryFeeRwf)}</span>
          </div>
          <div className="cart-summary-row cart-summary-row--total">
            <span>Total</span>
            <strong>{formatRwf(totalRwf)}</strong>
          </div>
        </div>
        <p className="form-note">
          Final total is calculated on the server. Prices in RWF.
        </p>
        <Link className="link mt-3" href="/cart">
          <span className="arw" aria-hidden="true">←</span> Back to cart
        </Link>
      </aside>
    </div>
  );
}
