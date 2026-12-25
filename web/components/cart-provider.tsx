"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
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

function readStoredCart(): Cart {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return EMPTY_CART;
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

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>(EMPTY_CART);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCart(readStoredCart());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart, ready]);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      ready,
      count: cartCount(cart),
      subtotalRwf: cartSubtotalRwf(cart),
      addItem: (item, qty = 1) => setCart((current) => addItemToCart(current, item, qty)),
      updateQty: (productId, quantity) =>
        setCart((current) => updateCartQty(current, productId, quantity)),
      removeItem: (productId) =>
        setCart((current) => removeItemFromCart(current, productId)),
      clear: () => setCart(EMPTY_CART),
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
