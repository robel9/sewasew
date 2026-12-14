import { NextResponse } from "next/server";
import { allCountries, currencies, linePrice, totals, GIFT_CARD_AMOUNTS, type CartLine, type CurrencyCode } from "@/lib/commerce";
import { getLook, getProductById } from "@/lib/catalog";
import { newRef, type Order } from "@/lib/orders";
import { paymentProvider } from "@/lib/payments";
import { clientIp, limited } from "@/lib/ratelimit";

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  if (limited(`co:${clientIp(req)}`, 10, 60_000)) return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  // Rebuild cart lines from trusted catalogue data; prices are never taken from the browser.
  const lines: CartLine[] = (Array.isArray(body.lines) ? body.lines : []).slice(0, 50).flatMap((l: CartLine) => {
    const qty = Math.max(1, Math.min(10, Math.floor(Number(l.qty) || 1)));
    if (l.productId === "giftcard") {
      const amount = Number(l.giftCardAmount);
      return GIFT_CARD_AMOUNTS.includes(amount) ? [{ key: `gc${amount}`, productId: "giftcard", colour: "-", size: "-", qty, giftCardAmount: amount }] : [];
    }
    const p = getProductById(str(l.productId, 20));
    if (!p || !p.sizes.includes(l.size) || !p.colours.some((c) => c.name === l.colour)) return [];
    // The look bundle price only applies to pieces that belong to that look.
    const look = getLook(str(l.lookSlug, 60));
    const lookSlug = look && look.items.includes(p.slug) ? look.slug : undefined;
    return [{ key: `${p.id}|${l.colour}|${l.size}|${lookSlug ?? ""}`, productId: p.id, colour: l.colour, size: l.size, qty, lookSlug }];
  });
  if (!lines.length) return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });

  const c = body.customer ?? {};
  const country = str(c.country, 60);
  const email = str(c.email, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  if (!allCountries.includes(country)) return NextResponse.json({ error: "Please choose a delivery country." }, { status: 400 });
  if (!str(c.name) || !str(c.line1) || !str(c.city)) return NextResponse.json({ error: "Please complete your delivery address." }, { status: 400 });

  const method = str(body.method, 20);
  const isAddis = country === "Ethiopia" && /addis/i.test(str(c.city));
  if (method === "cod" && !isAddis) return NextResponse.json({ error: "Cash on delivery is only available in Addis Ababa." }, { status: 400 });

  const meta = body.meta ?? {};
  const t = totals(lines, { code: str(meta.code, 30), country, giftWrap: Boolean(meta.giftWrap) });
  const chargeCurrency = country === "Ethiopia" ? "ETB" : "USD";
  const currency = (Object.keys(currencies).includes(body.currency) ? body.currency : "USD") as CurrencyCode;

  const order: Order = {
    ref: newRef(),
    createdAt: new Date().toISOString(),
    email, name: str(c.name), phone: str(c.phone, 30),
    address: { line1: str(c.line1), city: str(c.city, 80), postal: str(c.postal, 20), country },
    lines, currency, chargeCurrency,
    chargeAmount: Math.round(t.total * (chargeCurrency === "ETB" ? currencies.ETB.rate : 1) * 100) / 100,
    totals: { subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, wrap: t.wrap, total: t.total },
    giftMessage: str(meta.giftMessage, 240), note: str(meta.note, 500),
    method, provider: method === "cod" ? "cod" : paymentProvider().id,
    status: method === "cod" ? "cod" : "pending",
  };

  // What the browser stores. Names and unit prices come from the catalogue.
  const summary = {
    number: order.ref, createdAt: order.createdAt, email, name: order.name, phone: order.phone, address: order.address,
    items: lines.map((l) => ({
      productId: l.productId, qty: l.qty, size: l.size, colour: l.colour, unit: linePrice(l),
      name: l.productId === "giftcard" ? `Sewasew gift card ($${l.giftCardAmount})` : getProductById(l.productId)?.name ?? "Item",
    })),
    totals: order.totals, currency, chargeCurrency, chargeAmount: order.chargeAmount, method, provider: order.provider,
    payment: order.status, giftMessage: order.giftMessage, note: order.note,
  };

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
  const returnUrl = `${origin}/checkout/success?ref=${order.ref}`;
  if (method === "cod") return NextResponse.json({ order: summary, redirectUrl: returnUrl });
  try {
    const { redirectUrl } = await paymentProvider().start(order, { returnUrl, callbackUrl: `${origin}/api/checkout/verify?ref=${order.ref}` });
    return NextResponse.json({ order: summary, redirectUrl });
  } catch (e) {
    console.error("payment start failed", e);
    return NextResponse.json({ error: "We could not start the payment. Please try again or contact us." }, { status: 502 });
  }
}
