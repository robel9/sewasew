// The order the server builds from trusted catalogue prices before a payment
// starts. There is no database yet: the server does not keep it. It is sent
// back to the browser, which stores it (see src/lib/store.tsx), and the
// payment status is always re-checked with the provider by reference.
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
  status: "pending" | "cod";
}

export const newRef = () => `SW-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
export const REF_RE = /^SW-[A-Z0-9]{4,12}-[A-Z0-9]{2,8}$/;
