"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { formatPrice } from "@/lib/commerce";
import { whatsappWith } from "@/lib/policies";

function Success() {
  const ref = useSearchParams().get("ref") ?? "";
  const { ready, orders, updateOrder, clearCart, setCartMeta } = useStore();
  const order = orders.find((o) => o.number === ref);
  const [checking, setChecking] = useState(false);
  const [err, setErr] = useState("");
  const done = useRef(false);

  useEffect(() => {
    if (!ready || !order || done.current) return;
    done.current = true;
    const finish = () => {
      clearCart();
      setCartMeta({ code: "", giftMessage: "", note: "", giftWrap: false });
    };
    if (order.payment === "cod") { finish(); return; }
    if (order.payment === "paid") return;
    setChecking(true);
    fetch(`/api/checkout/verify?ref=${encodeURIComponent(ref)}`)
      .then(async (res) => {
        const d = await res.json();
        if (!res.ok) throw new Error(d.error ?? "Could not confirm payment.");
        if (d.payment === "paid") {
          updateOrder(ref, { payment: "paid", status: "confirmed" }, { status: "confirmed", note: d.provider === "demo" ? "Demo payment (no charge)" : "Paid via Chapa" });
          finish();
        } else if (d.payment === "failed") {
          updateOrder(ref, { payment: "failed" });
        }
      })
      .catch((e) => setErr(e.message))
      .finally(() => setChecking(false));
  }, [ready, order, ref, clearCart, setCartMeta, updateOrder]);

  if (!ready) return <div className="empty">Loading…</div>;
  if (!order) {
    return (
      <div className="empty">
        <h1>We could not find this order</h1>
        <p>Order {ref || "reference missing"} is not saved in this browser. If you paid, please contact us with your email and we will help.</p>
        <Link className="btn" href="/contact">Contact us</Link>
      </div>
    );
  }
  if (checking) return <div className="empty">Confirming your payment…</div>;

  const ok = order.payment === "paid" || order.payment === "cod";
  const message = `Hello Sewasew, I just placed order ${order.number} (${formatPrice(order.totals.total, "USD")}).`;

  return (
    <div className="confirm">
      <div className="eyebrow" style={{ color: ok ? "var(--green)" : "var(--sale)" }}>
        {ok ? "Order confirmed" : order.payment === "failed" ? "Payment failed" : "Payment pending"}
      </div>
      <h1>{ok ? "Amesegnalehu — thank you." : "We have not received payment yet"}</h1>
      <p className="muted">
        Order <b>{order.number}</b>.{" "}
        {ok ? <>Follow every step on the <Link href={`/track?order=${order.number}&email=${encodeURIComponent(order.email)}`} className="u">delivery tracker</Link>.</> : <>If you completed payment, refresh in a minute. Otherwise <Link href="/checkout" className="u">try again</Link>.</>}
      </p>
      {err && <p className="notice">{err}</p>}
      {order.provider === "demo" && ok && order.payment !== "cod" && (
        <p className="notice" style={{ textAlign: "left" }}>Demo mode: no payment gateway key is set, so this order was confirmed without charging. Add CHAPA_SECRET_KEY to take real payments.</p>
      )}
      {order.payment === "cod" && <p className="notice green">Pay in cash when your order arrives in Addis Ababa.</p>}
      <div className="summary" style={{ textAlign: "left", position: "static", marginTop: 24 }}>
        {order.items.map((i, k) => (
          <div key={k} className="sum-row"><span>{i.qty} × {i.name}{i.size !== "-" && ` (${i.colour}, ${i.size})`}</span><span>{formatPrice(i.unit * i.qty, order.currency)}</span></div>
        ))}
        <div className="sum-row total"><span>Total</span><span>{formatPrice(order.totals.total, order.currency)}</span></div>
      </div>
      <div className="confirm-actions">
        <Link href={`/track?order=${order.number}&email=${encodeURIComponent(order.email)}`} className="btn">Track this order</Link>
        <a href={whatsappWith(message)} target="_blank" rel="noreferrer" className="btn btn-outline">Message us on WhatsApp</a>
        <Link href="/" className="btn btn-outline">Continue shopping</Link>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return <div className="container"><Suspense fallback={<div className="empty">Loading…</div>}><Success /></Suspense></div>;
}
