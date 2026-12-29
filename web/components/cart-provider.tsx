"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  addItem as addItemToCart,
  CART_STORAGE_KEY,
  cartCount,
  cartSubtotalRwf,
  EMPTY_CART,
  removeItem as removeItemFromCart,
  updateQty as updateCartQty,
  type Cart,
  type CartItem,
} from "@/lib/cart";

type CartContextValue = {
  cart: Cart;
  ready: boolean;
  count: number;
  subtotalRwf: number;
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  updateQty: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const CART_CHANGE_EVENT = "tbg:cart-change";

let cachedRaw: string | null | undefined;
let cachedCart: Cart = EMPTY_CART;

function parseCart(raw: string | null): Cart {
  if (!raw) return EMPTY_CART;
  try {
    const parsed = JSON.parse(raw) as Cart;
    if (!parsed || !Array.isArray(parsed.items)) return EMPTY_CART;
    return {
      items: parsed.items
        .filter(
          (item) =>
            item &&
            typeof item.productId === "string" &&
            typeof item.name === "string" &&
            typeof item.priceRwf === "number" &&
            typeof item.quantity === "number",
        )
        .map((item) => ({
          productId: item.productId,
          name: item.name,
          priceRwf: item.priceRwf,
          image: typeof item.image === "string" ? item.image : "",
          sku: typeof item.sku === "string" ? item.sku : "",
          quantity: Math.min(20, Math.max(1, Math.floor(item.quantity))),
        })),
    };
  } catch {
    return EMPTY_CART;
  }
}

function getCartSnapshot(): Cart {
  if (typeof window === "undefined") return EMPTY_CART;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(CART_STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedCart = parseCart(raw);
  }
  return cachedCart;
}

function writeCart(cart: Cart) {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Storage may be disabled (private browsing / quota); keep in-memory state.
  }
  // Force getCartSnapshot to re-read storage on the next render.
  cachedRaw = undefined;
  window.dispatchEvent(new Event(CART_CHANGE_EVENT));
}

function subscribeCart(onStoreChange: () => void): () => void {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(CART_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(CART_CHANGE_EVENT, onStoreChange);
  };
}

function subscribeReady(): () => void {
  return () => {};
}

export function CartProvider({ children }: { children: ReactNode }) {
  // External-store snapshots hydrate without an effect-driven setState and
  // avoid hydration mismatches between the server (empty cart) and browser.
  const cart = useSyncExternalStore(subscribeCart, getCartSnapshot, () => EMPTY_CART);
  const ready = useSyncExternalStore(subscribeReady, () => true, () => false);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      ready,
      count: cartCount(cart),
      subtotalRwf: cartSubtotalRwf(cart),
      addItem: (item, qty = 1) =>
        writeCart(addItemToCart(getCartSnapshot(), item, qty)),
      updateQty: (productId, quantity) =>
        writeCart(updateCartQty(getCartSnapshot(), productId, quantity)),
      removeItem: (productId) =>
        writeCart(removeItemFromCart(getCartSnapshot(), productId)),
      clear: () => writeCart(EMPTY_CART),
    }),
    [cart, ready],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) {
    throw new Error("useCart must be used within <CartProvider>");
  }
  return value;
}
