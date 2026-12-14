// Currency, shipping zones, discounts and totals. Shared by client and server,
// so the server can recompute every total instead of trusting the browser.
import { getProductById, getLook } from "./catalog";

export const currencies = {
  USD: { symbol: "$", rate: 1, label: "USD $" },
  EUR: { symbol: "€", rate: 0.92, label: "EUR €" },
  GBP: { symbol: "£", rate: 0.79, label: "GBP £" },
  CAD: { symbol: "C$", rate: 1.37, label: "CAD $" },
  ETB: { symbol: "Br ", rate: 155, label: "ETB Br" },
} as const;
export type CurrencyCode = keyof typeof currencies;

/** Placeholder rates. The charged currency is settled with the gateway at onboarding. */
export function formatPrice(usd: number, code: CurrencyCode) {
  const c = currencies[code];
  const v = usd * c.rate;
  const digits = code === "ETB" ? 0 : 2;
  return c.symbol + v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export interface ShippingZone {
  id: string;
  name: string;
  countries: string[];
  rate: number;
  freeOver: number;
  days: string;
  duties: boolean;
}

export const shippingZones: ShippingZone[] = [
  { id: "et", name: "Ethiopia", countries: ["Ethiopia"], rate: 5, freeOver: 100, days: "2–5 days", duties: false },
  { id: "na", name: "North America", countries: ["United States", "Canada"], rate: 25, freeOver: 250, days: "7–12 days", duties: true },
  { id: "eu", name: "Europe & UK", countries: ["United Kingdom", "Germany", "Sweden", "Netherlands", "Norway", "France", "Italy", "Switzerland"], rate: 22, freeOver: 250, days: "7–12 days", duties: true },
  { id: "me", name: "Middle East", countries: ["United Arab Emirates", "Saudi Arabia", "Israel", "Qatar"], rate: 18, freeOver: 200, days: "5–9 days", duties: true },
  { id: "row", name: "Rest of world", countries: ["Australia", "South Africa", "Kenya", "Other"], rate: 30, freeOver: 300, days: "10–18 days", duties: true },
];
export const allCountries = shippingZones.flatMap((z) => z.countries);
export const zoneFor = (country: string) =>
  shippingZones.find((z) => z.countries.includes(country)) ?? shippingZones[shippingZones.length - 1];

export interface Discount { code: string; type: "percent" | "fixed"; value: number; min: number; label: string }
export const discounts: Discount[] = [
  { code: "WELCOME10", type: "percent", value: 10, min: 0, label: "10% off your first order" },
  { code: "MESKEL15", type: "percent", value: 15, min: 150, label: "15% off orders over $150" },
  { code: "GIFT20", type: "fixed", value: 20, min: 120, label: "$20 off gifts over $120" },
];
export const findDiscount = (code?: string) =>
  code ? discounts.find((d) => d.code === code.trim().toUpperCase()) : undefined;

export interface CartLine {
  key: string;
  productId: string; // product id, or "giftcard"
  colour: string;
  size: string;
  qty: number;
  lookSlug?: string; // added as part of a look bundle
  giftCardAmount?: number;
}

export const GIFT_CARD_AMOUNTS = [25, 50, 100, 200];

export function linePrice(line: CartLine): number {
  if (line.productId === "giftcard") return GIFT_CARD_AMOUNTS.includes(line.giftCardAmount ?? 0) ? line.giftCardAmount! : 0;
  const p = getProductById(line.productId);
  if (!p) return 0;
  const look = line.lookSlug ? getLook(line.lookSlug) : undefined;
  return p.price * (1 - (look?.bundleDiscount ?? 0));
}

export function totals(lines: CartLine[], opts: { code?: string; country?: string; giftWrap?: boolean }) {
  const subtotal = lines.reduce((s, l) => s + linePrice(l) * Math.max(1, Math.min(10, l.qty)), 0);
  const d = findDiscount(opts.code);
  let discount = 0;
  if (d && subtotal >= d.min) discount = d.type === "percent" ? (subtotal * d.value) / 100 : Math.min(d.value, subtotal);
  const zone = opts.country ? zoneFor(opts.country) : undefined;
  const afterDiscount = subtotal - discount;
  const shipping = !zone || lines.length === 0 ? 0 : afterDiscount >= zone.freeOver ? 0 : zone.rate;
  const wrap = opts.giftWrap ? 6 : 0;
  const total = Math.round((afterDiscount + shipping + wrap) * 100) / 100;
  return { subtotal, discount, discountApplied: d && discount > 0 ? d : undefined, shipping, wrap, total, zone };
}
