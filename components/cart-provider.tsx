"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import type { CartItem, ProductVariant } from "@/lib/types";

type CartContextValue = {
  items: CartItem[];
  count: number;
  totalPaise: number;
  ready: boolean;
  lastAdded: ProductVariant | null;
  add: (product: ProductVariant) => void;
  setQuantity: (sku: string, quantity: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  dismissAdded: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "yuva-cart-v1";

export function sanitiseCart(input: unknown): CartItem[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  return input.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const item = entry as Partial<CartItem>;
    if (
      typeof item.sku !== "string" ||
      seen.has(item.sku) ||
      typeof item.quantity !== "number" ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 5 ||
      typeof item.pricePaise !== "number" ||
      typeof item.sizeMl !== "number" ||
      typeof item.name !== "string" ||
      typeof item.imagePath !== "string"
    ) {
      return [];
    }
    seen.add(item.sku);
    return [item as CartItem];
  });
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [lastAdded, setLastAdded] = useState<ProductVariant | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setItems(sanitiseCart(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")));
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      } finally {
        setReady(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback((product: ProductVariant) => {
    if (!product.available) return;
    setLastAdded(product);
    setItems((current) => {
      const found = current.find((item) => item.sku === product.sku);
      if (found) {
        return current.map((item) =>
          item.sku === product.sku ? { ...item, ...product, quantity: Math.min(5, item.quantity + 1) } : item,
        );
      }
      return [...current, { ...product, quantity: 1 }];
    });
  }, []);

  const setQuantity = useCallback((sku: string, quantity: number) => {
    if (!Number.isInteger(quantity)) return;
    if (quantity <= 0) {
      setItems((current) => current.filter((item) => item.sku !== sku));
      return;
    }
    setItems((current) =>
      current.map((item) => (item.sku === sku ? { ...item, quantity: Math.min(5, quantity) } : item)),
    );
  }, []);

  const remove = useCallback((sku: string) => setItems((current) => current.filter((item) => item.sku !== sku)), []);
  const clear = useCallback(() => {
    setItems([]);
    localStorage.setItem(STORAGE_KEY, "[]");
  }, []);
  const dismissAdded = useCallback(() => setLastAdded(null), []);

  useEffect(() => {
    if (!lastAdded) return;
    const timer = window.setTimeout(() => setLastAdded(null), 3600);
    return () => window.clearTimeout(timer);
  }, [lastAdded]);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      totalPaise: items.reduce((sum, item) => sum + item.pricePaise * item.quantity, 0),
      ready,
      lastAdded,
      add,
      setQuantity,
      remove,
      clear,
      dismissAdded,
    }),
    [items, ready, lastAdded, add, setQuantity, remove, clear, dismissAdded],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {lastAdded && pathname === "/" && (
        <aside className="cart-toast" role="status" aria-live="polite" data-testid="cart-toast">
          <span className="toast-check" aria-hidden="true">✓</span>
          <span><strong>Added to cart</strong><small>{lastAdded.sizeMl} ml moisturizer</small></span>
          <a href="/cart">View cart</a>
          <button type="button" onClick={dismissAdded} aria-label="Dismiss cart message">×</button>
        </aside>
      )}
      {ready && items.length > 0 && pathname === "/" && (
        <a className="mobile-cart-bar" href="/cart" aria-label={`View cart with ${value.count} items`}>
          <span>View cart <small>{value.count} {value.count === 1 ? "item" : "items"}</small></span>
          <strong>₹{Math.trunc(value.totalPaise / 100).toLocaleString("en-IN")}</strong>
        </a>
      )}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
