import test from "node:test";
import assert from "node:assert/strict";
import {
  EMPTY_CART,
  addItem,
  cartCount,
  cartSubtotalRwf,
  clampQty,
  removeItem,
  updateQty,
} from "../lib/cart.ts";
import {
  getEnabledPaymentProviders,
  getPaymentProvider,
  PAYMENT_PROVIDERS,
  PaymentProviderNotEnabledError,
} from "../lib/payments/adapter.ts";

const sample = {
  productId: "brake-pads",
  name: "Ceramic Brake Pad Set",
  priceRwf: 45000,
  image: "/img/brakes.jpg",
  sku: "TBG-BRK-001",
};

test("cart quantities clamp to 1..20 integer values", () => {
  assert.equal(clampQty(NaN), 1);
  assert.equal(clampQty(0), 1);
  assert.equal(clampQty(2.9), 2);
  assert.equal(clampQty(99), 20);
});

test("cart add, update, remove and RWF totals", () => {
  let cart = addItem(EMPTY_CART, sample, 2);
  cart = addItem(cart, sample, 1);
  assert.equal(cart.items.length, 1);
  assert.equal(cartCount(cart), 3);
  assert.equal(cartSubtotalRwf(cart), 135000);

  cart = updateQty(cart, "brake-pads", 25);
  assert.equal(cart.items[0].quantity, 20);
  assert.equal(cartSubtotalRwf(cart), 900000);

  cart = removeItem(cart, "brake-pads");
  assert.deepEqual(cart, EMPTY_CART);
  assert.equal(cartSubtotalRwf(cart), 0);
});

test("only manual payment provider is enabled", async () => {
  assert.deepEqual(
    getEnabledPaymentProviders().map((p) => p.id),
    ["manual"],
  );
  for (const id of ["mtn_momo", "airtel_money", "ekash", "card", "paypal", "google_pay"]) {
    assert.equal(PAYMENT_PROVIDERS[id].enabled, false);
    await assert.rejects(
      () => getPaymentProvider(id).initiate({ orderId: "x", orderNumber: "x", amountRwf: 1000, currency: "RWF", idempotencyKey: "k" }),
      PaymentProviderNotEnabledError,
    );
  }
  assert.equal(getPaymentProvider("unknown"), null);
  const manual = await getPaymentProvider("manual").initiate({
    orderId: "x",
    orderNumber: "x",
    amountRwf: 1000,
    currency: "RWF",
    idempotencyKey: "k",
  });
  assert.equal(manual.status, "pending");
});
