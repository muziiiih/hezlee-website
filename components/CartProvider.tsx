"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Product } from "@/lib/products";

type Item = { product: Product; size: string; qty: number };

type CartContextType = {
  items: Item[];
  add: (p: Product, size: string, amount?: number) => void;
  change: (slug: string, size: string, qty: number) => void;
  remove: (slug: string, size: string) => void;
  clear: () => void;
  count: number;
  subtotal: number;
};

const CartContext = createContext<CartContextType | null>(null);

function maxAllowedFor(product: Product): number {
  const stock = typeof product.stock === "number" ? product.stock : 50;
  const limit = typeof product.max_quantity === "number" ? product.max_quantity : 5;
  return Math.max(0, Math.min(stock, limit));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("hezlee-cart");
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // ignore corrupted storage
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("hezlee-cart", JSON.stringify(items));
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      add: (product: Product, size: string, amount = 1) =>
        setItems((old) => {
          const cap = maxAllowedFor(product);
          if (cap <= 0) return old;
          const found = old.find(
            (i) => i.product.slug === product.slug && i.size === size
          );
          if (found) {
            return old.map((i) =>
              i === found
                ? { ...i, product, qty: Math.min(cap, i.qty + amount) }
                : i
            );
          }
          return [...old, { product, size, qty: Math.min(cap, Math.max(1, amount)) }];
        }),
      change: (slug: string, size: string, qty: number) =>
        setItems((old) => {
          if (qty <= 0) {
            return old.filter(
              (i) => !(i.product.slug === slug && i.size === size)
            );
          }
          return old.map((i) => {
            if (i.product.slug === slug && i.size === size) {
              const cap = maxAllowedFor(i.product);
              return { ...i, qty: cap > 0 ? Math.min(cap, qty) : qty };
            }
            return i;
          });
        }),
      remove: (slug: string, size: string) =>
        setItems((old) =>
          old.filter((i) => !(i.product.slug === slug && i.size === size))
        ),
      clear: () => setItems([]),
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce(
        (sum, i) => sum + (Number(i.product.price) || 0) * i.qty,
        0
      ),
    }),
    [items]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
