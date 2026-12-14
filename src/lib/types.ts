// Data kept in the browser (no database yet). Shared by the storefront,
// the customer account, the delivery tracker and the admin pages.
import type { CurrencyCode } from "./commerce";

export type Role = "customer" | "admin" | "superadmin";

export interface Address { line1: string; city: string; postal: string; country: string }

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  salt: string;
  passHash: string;
  createdAt: string;
  address?: Address;
  disabled?: boolean;
}

export interface TimelineEvent { status: string; at: string; note?: string; by?: string }
export interface Shipment { carrier: string; number: string; url?: string }

/* ---------- Shop orders ---------- */
export type OrderStatus = "placed" | "confirmed" | "preparing" | "shipped" | "out_for_delivery" | "delivered" | "cancelled";
export type PaymentState = "pending" | "paid" | "failed" | "cod";

export interface ShopOrder {
  kind: "order";
  number: string;
  createdAt: string;
  userId?: string;
  email: string;
  name: string;
  phone: string;
  address: Address;
  items: { productId: string; name: string; qty: number; size: string; colour: string; unit: number }[];
  totals: { subtotal: number; discount: number; shipping: number; wrap: number; total: number };
  currency: CurrencyCode;
  chargeCurrency: "USD" | "ETB";
  chargeAmount: number;
  method: string;
  provider: string;
  payment: PaymentState;
  status: OrderStatus;
  history: TimelineEvent[];
  shipment?: Shipment;
  giftMessage?: string;
  note?: string;
  sample?: boolean;
}

/* ---------- Design-your-own requests ---------- */
export type DesignGarment = "kemis" | "dress" | "shirt" | "suit" | "kids-dress";
export type TibebPattern = "diamond" | "meskel" | "zigzag" | "stripe";
export type Placement = "classic" | "hem" | "bold";
export type Embroidery = "none" | "adey" | "cross" | "gold";
export type Sleeve = "long" | "three-quarter" | "short";

export interface DesignSpec {
  garment: DesignGarment;
  fabric: string;
  fabricHex: string;
  band: string;
  bandHex: string;
  pattern: TibebPattern;
  placement: Placement;
  embroidery: Embroidery;
  sleeve: Sleeve;
}

export interface Measurements {
  unit: "cm" | "in";
  height: string;
  bust: string;
  waist: string;
  hips: string;
  shoulder: string;
  sleeve: string;
  length: string;
}

export type DesignStatus = "submitted" | "quoted" | "accepted" | "in_production" | "shipped" | "out_for_delivery" | "delivered" | "declined" | "cancelled";

export interface DesignRequest {
  kind: "design";
  number: string;
  createdAt: string;
  userId?: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  contactVia: "whatsapp" | "telegram" | "email";
  spec: DesignSpec;
  measurements: Measurements;
  occasion: string;
  neededBy: string;
  notes: string;
  estimate: number;
  quote?: { amount: number; note: string; at: string };
  status: DesignStatus;
  history: TimelineEvent[];
  shipment?: Shipment;
  sample?: boolean;
}

/* ---------- Status labels and the delivery timeline ---------- */
export const ORDER_STEPS: { id: OrderStatus; label: string; hint: string }[] = [
  { id: "placed", label: "Order placed", hint: "We have your order." },
  { id: "confirmed", label: "Payment confirmed", hint: "Payment received, or cash on delivery confirmed." },
  { id: "preparing", label: "Preparing", hint: "Checked, pressed and packed in our Addis Ababa studio." },
  { id: "shipped", label: "Shipped", hint: "Handed to the courier. Tracking number below." },
  { id: "out_for_delivery", label: "Out for delivery", hint: "With your local courier today." },
  { id: "delivered", label: "Delivered", hint: "Enjoy your Sewasew piece." },
];

export const DESIGN_STEPS: { id: DesignStatus; label: string; hint: string }[] = [
  { id: "submitted", label: "Design received", hint: "Our atelier reviews your design and measurements." },
  { id: "quoted", label: "Quote sent", hint: "Accept the quote in your account to start production." },
  { id: "accepted", label: "Quote accepted", hint: "We arrange payment with you and book loom time." },
  { id: "in_production", label: "Weaving & tailoring", hint: "Your fabric is on the loom, then with our tailors." },
  { id: "shipped", label: "Shipped", hint: "Handed to the courier. Tracking number below." },
  { id: "out_for_delivery", label: "Out for delivery", hint: "With your local courier today." },
  { id: "delivered", label: "Delivered", hint: "Made for you, by hand." },
];

export const statusLabel = (s: string) =>
  ORDER_STEPS.find((x) => x.id === s)?.label ??
  DESIGN_STEPS.find((x) => x.id === s)?.label ??
  ({ cancelled: "Cancelled", declined: "Quote declined" } as Record<string, string>)[s] ??
  s;

export const ROLE_LABEL: Record<Role, string> = { customer: "Customer", admin: "Admin", superadmin: "Super admin" };
