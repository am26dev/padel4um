"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

// Subset of ShopProduct stored in localStorage — enough to render the favorites page
export type FavoriteProduct = {
  id: string;
  name: string;
  price: number;
  img: string;
  brand: string;
  category: string;
};

type FavoritesCtx = {
  favorites: FavoriteProduct[];
  isFavorite: (id: string) => boolean;
  toggle: (product: FavoriteProduct) => void;
  count: number;
};

const Ctx = createContext<FavoritesCtx>({
  favorites: [],
  isFavorite: () => false,
  toggle: () => {},
  count: 0,
});

export const useFavorites = () => useContext(Ctx);

const STORAGE_KEY = "p4u_favorites";
const MAX = 100;

function load(): FavoriteProduct[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"); }
  catch { return []; }
}
function save(list: FavoriteProduct[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }
  catch { /* storage full or SSR */ }
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<FavoriteProduct[]>([]);

  // Só lemos localStorage no cliente
  useEffect(() => { setFavorites(load()); }, []);

  const isFavorite = useCallback(
    (id: string) => favorites.some((f) => f.id === id),
    [favorites]
  );

  const toggle = useCallback((product: FavoriteProduct) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.id === product.id);
      const next = exists
        ? prev.filter((f) => f.id !== product.id)
        : [product, ...prev].slice(0, MAX);
      save(next);
      return next;
    });
  }, []);

  return (
    <Ctx.Provider value={{ favorites, isFavorite, toggle, count: favorites.length }}>
      {children}
    </Ctx.Provider>
  );
}
