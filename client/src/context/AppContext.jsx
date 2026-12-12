import { createContext, useContext, useState, useCallback, useMemo } from "react";

const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const stored = localStorage.getItem("estatex_compare");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const persist = useCallback((next) => {
    try {
      localStorage.setItem("estatex_compare", JSON.stringify(next));
    } catch {
      // Comparison state remains available for this session.
    }
  }, []);

  const add = useCallback((property) => {
    setItems((prev) => {
      if (prev.some((p) => p._id === property._id)) return prev;
      const next = prev.length >= 3 ? [...prev.slice(1), property] : [...prev, property];
      persist(next);
      return next;
    });
  }, [persist]);

  const remove = useCallback((id) => {
    setItems((prev) => {
      const next = prev.filter((p) => p._id !== id);
      persist(next);
      return next;
    });
  }, [persist]);

  const toggle = useCallback((property) => {
    setItems((prev) => {
      const exists = prev.some((p) => p._id === property._id);
      const next = exists
        ? prev.filter((p) => p._id !== property._id)
        : prev.length >= 3 ? [...prev.slice(1), property] : [...prev, property];
      persist(next);
      return next;
    });
  }, [persist]);

  const clear = useCallback(() => {
    setItems([]);
    persist([]);
  }, [persist]);

  const isInCompare = useCallback((id) => items.some((p) => p._id === id), [items]);

  const value = useMemo(() => ({ items, add, remove, toggle, clear, isInCompare }), [items, add, remove, toggle, clear, isInCompare]);

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) throw new Error("useCompare must be used within CompareProvider");
  return context;
}

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(() => {
    try {
      const stored = localStorage.getItem("estatex_favorites");
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  const toggle = useCallback((property) => {
    setFavorites((prev) => {
      const exists = prev.some((p) => p._id === property._id);
      const next = exists ? prev.filter((p) => p._id !== property._id) : [...prev, property];
      localStorage.setItem("estatex_favorites", JSON.stringify(next));
      return next;
    });
  }, []);

  const isFavorite = useCallback((id) => favorites.some((p) => p._id === id), [favorites]);

  const value = useMemo(() => ({ favorites, toggle, isFavorite }), [favorites, toggle, isFavorite]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used within FavoritesProvider");
  return context;
}
