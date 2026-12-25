export type CartItem = {
  /** Product slug / id used in the catalogue. */
  productId: string;
  name: string;
  priceRwf: number;
  image: string;
  sku: string;
  quantity: number;
};

export type Cart = {
  items: CartItem[];
};

export const EMPTY_CART: Cart = { items: [] };

export const CART_STORAGE_KEY = "tbg.cart.v1";
export const MAX_CART_QTY = 20;

export function cartCount(cart: Cart): number {
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
}

export function cartSubtotalRwf(cart: Cart): number {
  return cart.items.reduce((sum, item) => sum + item.priceRwf * item.quantity, 0);
}

export function clampQty(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(MAX_CART_QTY, Math.max(1, Math.floor(value)));
}

export function addItem(cart: Cart, item: Omit<CartItem, "quantity">, qty = 1): Cart {
  const quantity = clampQty(qty);
  const existing = cart.items.find((entry) => entry.productId === item.productId);

  if (existing) {
    return {
      items: cart.items.map((entry) =>
        entry.productId === item.productId
          ? { ...entry, quantity: clampQty(entry.quantity + quantity) }
          : entry,
      ),
    };
  }

  return { items: [...cart.items, { ...item, quantity }] };
}

export function updateQty(cart: Cart, productId: string, quantity: number): Cart {
  return {
    items: cart.items.map((entry) =>
      entry.productId === productId
        ? { ...entry, quantity: clampQty(quantity) }
        : entry,
    ),
  };
}

export function removeItem(cart: Cart, productId: string): Cart {
  return { items: cart.items.filter((entry) => entry.productId !== productId) };
}
