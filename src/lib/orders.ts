// Server-side order store. In-memory for the staging build; Phase 3's
// commerce engine replaces this with PostgreSQL-backed orders.
import "server-only";
import type { CartLine, CurrencyCode } from "./commerce";

export interface Order {
  ref: string;
  createdAt: string;
  email: string;
  name: string;
  phone: string;
  address: { line1: string; city: string; postal: string; country: string };
  lines: CartLine[];
  currency: CurrencyCode;
  chargeCurrency: "USD" | "ETB";
  chargeAmount: number;
  totals: { subtotal: number; discount: number; shipping: number; wrap: number; total: number };
  giftMessage: string;
  note: string;
  method: string;
  provider: string;
  status: "pending" | "paid" | "failed" | "cod";
}

const g = globalThis as unknown as { __orders?: Map<string, Order> };
const store = (g.__orders ??= new Map<string, Order>());

export const saveOrder = (o: Order) => void store.set(o.ref, o);
export const getOrder = (ref: string) => store.get(ref);
export const listOrders = () => Array.from(store.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
export const newRef = () => `SW-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
