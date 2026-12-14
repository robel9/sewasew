// Sample orders and design requests, clearly marked `sample`, so the admin
// dashboard can be explored in a fresh browser. Removable in one click.
import { getProductById } from "./catalog";
import { linePrice, totals, type CartLine } from "./commerce";
import { DEFAULT_SPEC, EMPTY_MEASUREMENTS, estimate } from "./design";
import type { DesignRequest, OrderStatus, ShopOrder, TimelineEvent } from "./types";

const DAY = 864e5;
const iso = (daysAgo: number, h = 10) => new Date(Date.now() - daysAgo * DAY + h * 36e5).toISOString();

function history(steps: string[], startDaysAgo: number): TimelineEvent[] {
  return steps.map((status, i) => ({ status, at: iso(Math.max(0, startDaysAgo - i), 9 + i), note: status === "shipped" ? "Handed to DHL Express" : undefined, by: i ? "Sewasew team" : undefined }));
}

function order(n: number, who: { name: string; email: string; phone: string; city: string; country: string }, lines: Omit<CartLine, "key">[], status: OrderStatus, daysAgo: number, method = "card"): ShopOrder {
  const cl = lines.map((l, i) => ({ ...l, key: String(i) }));
  const t = totals(cl, { country: who.country });
  const steps = ["placed", "confirmed", "preparing", "shipped", "out_for_delivery", "delivered"];
  const upto = status === "cancelled" ? ["placed", "cancelled"] : steps.slice(0, steps.indexOf(status) + 1);
  return {
    kind: "order", sample: true,
    number: `SW-SAMPLE${n}-${["KQ", "MT", "ZA", "BE", "TL"][n % 5]}`,
    createdAt: iso(daysAgo, 8),
    email: who.email, name: who.name, phone: who.phone,
    address: { line1: "12 Sample Street", city: who.city, postal: "00000", country: who.country },
    items: cl.map((l) => ({ productId: l.productId, name: getProductById(l.productId)?.name ?? "Item", qty: l.qty, size: l.size, colour: l.colour, unit: linePrice(l) })),
    totals: { subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, wrap: t.wrap, total: t.total },
    currency: who.country === "Ethiopia" ? "ETB" : "USD", chargeCurrency: who.country === "Ethiopia" ? "ETB" : "USD", chargeAmount: t.total,
    method, provider: method === "cod" ? "cod" : "demo",
    payment: method === "cod" ? (status === "delivered" ? "paid" : "cod") : status === "placed" ? "pending" : "paid",
    status,
    history: history(upto, daysAgo),
    shipment: ["shipped", "out_for_delivery", "delivered"].includes(status) ? { carrier: "DHL Express", number: `48${n}1736205`, url: `https://www.dhl.com/global-en/home/tracking/tracking-express.html?submit=1&tracking-id=48${n}1736205` } : undefined,
  };
}

export function makeSamples(): { orders: ShopOrder[]; designs: DesignRequest[] } {
  const hanna = { name: "Hanna Tesfaye (sample)", email: "hanna.sample@example.com", phone: "+1 202 555 0141", city: "Washington", country: "United States" };
  const dawit = { name: "Dawit Bekele (sample)", email: "dawit.sample@example.com", phone: "+44 20 7946 0958", city: "London", country: "United Kingdom" };
  const meron = { name: "Meron Alemu (sample)", email: "meron.sample@example.com", phone: "+251 911 000 000", city: "Addis Ababa", country: "Ethiopia" };
  const orders = [
    order(1, hanna, [{ productId: "p1", colour: "Ivory", size: "M", qty: 1 }, { productId: "p6", colour: "White", size: "One size", qty: 1 }], "shipped", 6),
    order(2, dawit, [{ productId: "p8", colour: "Ivory", size: "L", qty: 1 }], "preparing", 3),
    order(3, meron, [{ productId: "p11", colour: "Ivory", size: "4-5Y", qty: 2 }], "confirmed", 1, "cod"),
    order(4, hanna, [{ productId: "p13", colour: "Ivory & green", size: "One size", qty: 1 }], "delivered", 21),
    order(5, dawit, [{ productId: "p7", colour: "White", size: "M", qty: 1 }], "placed", 0),
  ];
  const spec1 = { ...DEFAULT_SPEC, garment: "kemis" as const, pattern: "meskel" as const, embroidery: "adey" as const, band: "Berbere red", bandHex: "#9B2D2A" };
  const spec2 = { ...DEFAULT_SPEC, garment: "suit" as const, fabric: "Indigo", fabricHex: "#2E3B5E", band: "Soft gold", bandHex: "#D9B160", pattern: "diamond" as const, placement: "bold" as const };
  const designs: DesignRequest[] = [
    {
      kind: "design", sample: true, number: "SD-SAMPLE1-WED", createdAt: iso(2), name: hanna.name, email: hanna.email, phone: hanna.phone, country: hanna.country, contactVia: "whatsapp",
      spec: spec1, measurements: { ...EMPTY_MEASUREMENTS, height: "165", bust: "90", waist: "72", hips: "98", length: "140" },
      occasion: "Wedding", neededBy: new Date(Date.now() + 45 * DAY).toISOString().slice(0, 10), notes: "Matching netela for my mother if possible.", estimate: estimate(spec1),
      status: "submitted", history: history(["submitted"], 2),
    },
    {
      kind: "design", sample: true, number: "SD-SAMPLE2-GRM", createdAt: iso(9), name: dawit.name, email: dawit.email, phone: dawit.phone, country: dawit.country, contactVia: "email",
      spec: spec2, measurements: { ...EMPTY_MEASUREMENTS, height: "182", bust: "104", waist: "88", hips: "102", shoulder: "47", sleeve: "64" },
      occasion: "Wedding", neededBy: "", notes: "", estimate: estimate(spec2),
      quote: { amount: 320, note: "Includes express shipping to London", at: iso(7) },
      status: "in_production", history: history(["submitted", "quoted", "accepted", "in_production"], 9),
    },
  ];
  return { orders, designs };
}
