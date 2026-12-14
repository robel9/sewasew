import { NextResponse } from "next/server";
import { getOrder, saveOrder } from "@/lib/orders";
import { paymentProvider } from "@/lib/payments";
import { getProductById } from "@/lib/catalog";

// Called by the success page and by Chapa's callback. Status always comes from
// the provider, never from query parameters.
export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref") ?? "";
  const order = getOrder(ref);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.status === "pending") {
    const s = await paymentProvider().verify(ref);
    if (s !== "pending") saveOrder({ ...order, status: s });
  }
  const o = getOrder(ref)!;
  return NextResponse.json({
    ref: o.ref, status: o.status, email: o.email, total: o.totals.total, currency: o.currency, country: o.address.country,
    provider: o.provider, createdAt: o.createdAt,
    items: o.lines.map((l) => ({ name: l.productId === "giftcard" ? `Gift card ($${l.giftCardAmount})` : getProductById(l.productId)?.name ?? "Item", qty: l.qty, size: l.size, colour: l.colour })),
  });
}
