"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CART_KEY, type CartItem } from "@/lib/cart-types";
import { useToast } from "@/components/ui/ToastProvider";

type CartContextValue = {
  cart: CartItem[];
  count: number;
  total: number;
  add: (id: string, qty?: number, opts?: { color?: string | null; size?: string | null; name?: string; price?: number; img?: string }) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const toast = useToast();

  useEffect(() => {
    setCart(readCart());
  }, []);

  const persist = useCallback((next: CartItem[]) => {
    setCart(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  }, []);

  const add = useCallback(
    (id: string, qty = 1, opts: { color?: string | null; size?: string | null; name?: string; price?: number; img?: string } = {}) => {
      const key = `${id}|${opts.color || ""}|${opts.size || ""}`;
      const current = readCart();
      const found = current.find((i) => i.key === key);
      let next: CartItem[];
      if (found) {
        next = current.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      } else {
        next = [...current, { key, id, qty, color: opts.color || null, size: opts.size || null, name: opts.name, price: opts.price, img: opts.img }];
      }
      persist(next);
      toast(`${opts.name || "Produto"} adicionado ao carrinho`);
    },
    [persist, toast]
  );

  const setQty = useCallback(
    (key: string, qty: number) => {
      const current = readCart();
      const next = current.map((i) => (i.key === key ? { ...i, qty: Math.max(1, qty) } : i));
      persist(next);
    },
    [persist]
  );

  const remove = useCallback(
    (key: string) => {
      persist(readCart().filter((i) => i.key !== key));
    },
    [persist]
  );

  const clear = useCallback(() => {
    persist([]);
  }, [persist]);

  const count = cart.reduce((n, i) => n + i.qty, 0);
  const total = cart.reduce((s, i) => {
    return s + ((i.price ?? 0) * i.qty);
  }, 0);

  return (
    <CartContext.Provider value={{ cart, count, total, add, setQty, remove, clear }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
