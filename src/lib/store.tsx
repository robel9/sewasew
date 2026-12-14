"use client";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { CartLine, CurrencyCode } from "./commerce";
import { usePersisted } from "./persist";
import type { DesignRequest, ShopOrder, TimelineEvent } from "./types";

interface CartMeta { code: string; giftMessage: string; note: string; giftWrap: boolean }
const EMPTY_META: CartMeta = { code: "", giftMessage: "", note: "", giftWrap: false };

interface StoreState {
  ready: boolean;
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
  orders: ShopOrder[];
  saveOrder: (o: ShopOrder) => void;
  updateOrder: (number: string, patch: Partial<ShopOrder>, event?: Omit<TimelineEvent, "at">) => void;
  designs: DesignRequest[];
  saveDesign: (d: DesignRequest) => void;
  updateDesign: (number: string, patch: Partial<DesignRequest>, event?: Omit<TimelineEvent, "at">) => void;
  removeSamples: () => void;
  cartMeta: CartMeta;
  setCartMeta: (m: Partial<CartMeta>) => void;
  toast: string | null;
  showToast: (t: string) => void;
}

const Ctx = createContext<StoreState | null>(null);

const lineKey = (l: Omit<CartLine, "key" | "qty">) =>
  [l.productId, l.colour, l.size, l.lookSlug ?? "", l.giftCardAmount ?? ""].join("|");

const withEvent = <T extends { history: TimelineEvent[] }>(x: T, patch: Partial<T>, event?: Omit<TimelineEvent, "at">): T => ({
  ...x,
  ...patch,
  history: event ? [...x.history, { ...event, at: new Date().toISOString() }] : x.history,
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = usePersisted<CurrencyCode>("sw-currency", "USD");
  const [cart, setCart, cartReady] = usePersisted<CartLine[]>("sw-cart", []);
  const [wishlist, setWishlist] = usePersisted<string[]>("sw-wish", []);
  const [rawOrders, setOrders, ordersReady] = usePersisted<ShopOrder[]>("sw-orders-v2", []);
  const [designs, setDesigns, designsReady] = usePersisted<DesignRequest[]>("sw-designs", []);
  const [cartMeta, setMeta] = usePersisted<CartMeta>("sw-cartmeta", EMPTY_META);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const orders = Array.isArray(rawOrders) ? rawOrders : [];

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
      ready: cartReady && ordersReady && designsReady,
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
      saveOrder: (o) => setOrders((os) => [o, ...os.filter((x) => x.number !== o.number)]),
      updateOrder: (n, patch, ev) => setOrders((os) => os.map((o) => (o.number === n ? withEvent(o, patch, ev) : o))),
      designs,
      saveDesign: (d) => setDesigns((ds) => [d, ...ds.filter((x) => x.number !== d.number)]),
      updateDesign: (n, patch, ev) => setDesigns((ds) => ds.map((d) => (d.number === n ? withEvent(d, patch, ev) : d))),
      removeSamples: () => {
        setOrders((os) => os.filter((o) => !o.sample));
        setDesigns((ds) => ds.filter((d) => !d.sample));
      },
      cartMeta,
      setCartMeta: (m) => setMeta((p) => ({ ...p, ...m })),
      toast, showToast,
    }),
    [cartReady, ordersReady, designsReady, currency, setCurrency, cart, setCart, addMany, cartOpen, wishlist, setWishlist, orders, setOrders, designs, setDesigns, cartMeta, setMeta, toast, showToast]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside StoreProvider");
  return s;
}
