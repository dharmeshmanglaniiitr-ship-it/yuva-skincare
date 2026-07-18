"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, ProductVariant } from "@/lib/types";

type CartContextValue = {
  items: CartItem[];
  count: number;
  totalPaise: number;
  ready: boolean;
  add: (product: ProductVariant) => void;
  setQuantity: (sku: string, quantity: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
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
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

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

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      totalPaise: items.reduce((sum, item) => sum + item.pricePaise * item.quantity, 0),
      ready,
      add,
      setQuantity,
      remove,
      clear,
    }),
    [items, ready, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
