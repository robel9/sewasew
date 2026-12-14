"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { formatPrice, type CurrencyCode } from "@/lib/commerce";

interface Result { ref: string; status: string; email: string; total: number; currency: CurrencyCode; country: string; provider: string; createdAt: string; items: { name: string; qty: number; size: string; colour: string }[] }

function Success() {
  const ref = useSearchParams().get("ref") ?? "";
  const { clearCart, saveOrder, setCartMeta } = useStore();
  const [r, setR] = useState<Result | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!ref) { setErr("Missing order reference."); return; }
    fetch(`/api/checkout/verify?ref=${encodeURIComponent(ref)}`)
      .then(async (res) => { if (!res.ok) throw new Error((await res.json()).error); return res.json(); })
      .then((d: Result) => {
        setR(d);
        if (d.status === "paid" || d.status === "cod") {
          clearCart();
          setCartMeta({ code: "", giftMessage: "", note: "", giftWrap: false });
          saveOrder({ number: d.ref, date: d.createdAt, email: d.email, total: d.total, currency: d.currency, items: d.items, country: d.country, status: "Processing", provider: d.provider });
        }
      })
      .catch((e) => setErr(e.message || "Could not load your order."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);

  if (err) return <div className="empty"><h1>Something went wrong</h1><p>{err}</p><Link className="btn" href="/contact">Contact us</Link></div>;
  if (!r) return <div className="empty">Confirming your payment…</div>;
  const ok = r.status === "paid" || r.status === "cod";

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "64px 0" }} className="center">
      <div className="eyebrow" style={{ color: ok ? "var(--green)" : "var(--sale)" }}>{ok ? "Order confirmed" : r.status === "failed" ? "Payment failed" : "Payment pending"}</div>
      <h1>{ok ? "Amesegnalehu — thank you!" : "We have not received payment yet"}</h1>
      <p className="muted">Order <b>{r.ref}</b>. {ok ? <>A confirmation is on its way to {r.email}. We will email tracking when it ships.</> : <>If you completed payment, refresh in a minute. Otherwise <Link href="/checkout" style={{ textDecoration: "underline" }}>try again</Link>.</>}</p>
      {r.provider === "demo" && <p className="notice" style={{ textAlign: "left" }}>Staging: no payment gateway key is set, so this order was completed without charging. Add CHAPA_SECRET_KEY to test real payments.</p>}
      {r.status === "cod" && <p className="notice green">Pay in cash when your order arrives in Addis Ababa.</p>}
      <div className="summary" style={{ textAlign: "left", position: "static", marginTop: 24 }}>
        {r.items.map((i, k) => (<div key={k} className="sum-row"><span>{i.qty} × {i.name}{i.size !== "-" && ` (${i.colour}, ${i.size})`}</span></div>))}
        <div className="sum-row total"><span>Total</span><span>{formatPrice(r.total, r.currency)}</span></div>
      </div>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 28 }}>
        <Link href="/account" className="btn btn-outline">View orders</Link>
        <Link href="/" className="btn">Continue shopping</Link>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return <div className="container"><Suspense fallback={<div className="empty">Loading…</div>}><Success /></Suspense></div>;
}
