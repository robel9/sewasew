"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartLine, CurrencyCode } from "./commerce";

export interface SavedOrder {
  number: string;
  date: string;
  email: string;
  total: number;
  currency: CurrencyCode;
  items: { name: string; qty: number; size: string; colour: string }[];
  country: string;
  status: "Paid" | "Processing" | "Shipped";
  provider: string;
}

interface StoreState {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  cart: CartLine[];
  addToCart: (l: Omit<CartLine, "key" | "qty"> & { qty?: number }) => void;
  addMany: (ls: (Omit<CartLine, "key" | "qty"> & { qty?: number })[]) => void;
  setQty: (key: string, qty: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (o: boolean) => void;
  wishlist: string[];
  toggleWish: (slug: string) => void;
  addWishes: (slugs: string[]) => void;
  orders: SavedOrder[];
  saveOrder: (o: SavedOrder) => void;
  cartMeta: { code: string; giftMessage: string; note: string; giftWrap: boolean };
  setCartMeta: (m: Partial<StoreState["cartMeta"]>) => void;
  toast: string | null;
  showToast: (t: string) => void;
}

const Ctx = createContext<StoreState | null>(null);

function usePersisted<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setV(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (ready) localStorage.setItem(key, JSON.stringify(v));
  }, [key, v, ready]);
  return [v, setV] as const;
}

const lineKey = (l: Omit<CartLine, "key" | "qty">) =>
  [l.productId, l.colour, l.size, l.lookSlug ?? "", l.giftCardAmount ?? ""].join("|");

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = usePersisted<CurrencyCode>("sw-currency", "USD");
  const [cart, setCart] = usePersisted<CartLine[]>("sw-cart", []);
  const [wishlist, setWishlist] = usePersisted<string[]>("sw-wish", []);
  const [orders, setOrders] = usePersisted<SavedOrder[]>("sw-orders", []);
  const [cartMeta, setMeta] = usePersisted("sw-cartmeta", { code: "", giftMessage: "", note: "", giftWrap: false });
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((t: string) => {
    setToast(t);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const addMany: StoreState["addMany"] = useCallback(
    (ls) => {
      setCart((prev) => {
        const next = [...prev];
        for (const l of ls) {
          const key = lineKey(l);
          const i = next.findIndex((x) => x.key === key);
          if (i >= 0) next[i] = { ...next[i], qty: Math.min(10, next[i].qty + (l.qty ?? 1)) };
          else next.push({ ...l, key, qty: l.qty ?? 1 });
        }
        return next;
      });
      setCartOpen(true);
    },
    [setCart]
  );

  const value = useMemo<StoreState>(
    () => ({
      currency, setCurrency,
      cart,
      addToCart: (l) => addMany([l]),
      addMany,
      setQty: (key, qty) => setCart((c) => (qty <= 0 ? c.filter((x) => x.key !== key) : c.map((x) => (x.key === key ? { ...x, qty: Math.min(10, qty) } : x)))),
      removeLine: (key) => setCart((c) => c.filter((x) => x.key !== key)),
      clearCart: () => setCart([]),
      cartOpen, setCartOpen,
      wishlist,
      toggleWish: (slug) => setWishlist((w) => (w.includes(slug) ? w.filter((x) => x !== slug) : [...w, slug])),
      addWishes: (slugs) => setWishlist((w) => Array.from(new Set([...w, ...slugs]))),
      orders,
      saveOrder: (o) => setOrders((os) => (os.some((x) => x.number === o.number) ? os : [o, ...os])),
      cartMeta,
      setCartMeta: (m) => setMeta((p) => ({ ...p, ...m })),
      toast, showToast,
    }),
    [currency, setCurrency, cart, setCart, addMany, cartOpen, wishlist, setWishlist, orders, setOrders, cartMeta, setMeta, toast, showToast]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside StoreProvider");
  return s;
}
