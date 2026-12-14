import { NextResponse } from "next/server";
import { REF_RE } from "@/lib/orders";
import { paymentProvider } from "@/lib/payments";
import { clientIp, limited } from "@/lib/ratelimit";

// Called by the success page and by Chapa's callback. The payment status
// always comes from the provider, never from query parameters or the browser.
export async function GET(req: Request) {
  if (limited(`verify:${clientIp(req)}`, 30, 60_000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const ref = new URL(req.url).searchParams.get("ref") ?? "";
  if (!REF_RE.test(ref)) return NextResponse.json({ error: "Unknown order reference" }, { status: 400 });
  const provider = paymentProvider();
  const payment = await provider.verify(ref);
  return NextResponse.json({ ref, payment, provider: provider.id });
}
