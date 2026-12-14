"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import type { ShopOrder } from "@/lib/types";
import { allCountries, formatPrice, linePrice, totals, zoneFor } from "@/lib/commerce";
import { LineThumb, lineName } from "@/components/CartDrawer";
import { ShieldIcon } from "@/components/Icons";

const STEPS = ["Details", "Shipping", "Payment"];

export default function CheckoutPage() {
  const { cart, currency, cartMeta, saveOrder, ready } = useStore();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ email: "", name: "", phone: "", country: "United States", line1: "", city: "", postal: "", news: true });
  // Signed-in customers start with their saved details.
  useEffect(() => {
    if (!user) return;
    setF((x) => ({
      ...x,
      email: x.email || user.email, name: x.name || user.name, phone: x.phone || user.phone,
      ...(user.address && !x.line1 ? { line1: user.address.line1, city: user.address.city, postal: user.address.postal, country: user.address.country || x.country } : {}),
    }));
  }, [user]);
  const [method, setMethod] = useState("card");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((x) => ({ ...x, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  const t = totals(cart, { code: cartMeta.code, country: step >= 1 ? f.country : undefined, giftWrap: cartMeta.giftWrap });
  const zone = zoneFor(f.country);
  const ethiopia = f.country === "Ethiopia";
  const addis = ethiopia && /addis/i.test(f.city);

  if (!ready) return <div className="container empty">Loading your bag…</div>;
  if (cart.length === 0) {
    return (
      <div className="container empty">
        <h1>Your bag is empty</h1>
        <Link href="/collections/all" className="btn">Continue shopping</Link>
      </div>
    );
  }

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: cart, customer: f, meta: cartMeta, method, currency }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Payment could not start");
      // No database yet: the order is kept in this browser (and in the user's account if signed in).
      const o = data.order;
      const order: ShopOrder = {
        kind: "order", ...o, userId: user?.id,
        status: "placed",
        history: [{ status: "placed", at: o.createdAt }],
      };
      saveOrder(order);
      window.location.href = data.redirectUrl;
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  const methods = [
    { id: "card", label: "Card (Visa, Mastercard)", sub: "International cards accepted, via Chapa", show: true },
    { id: "paypal", label: "PayPal", sub: "Via Chapa's secure page", show: true },
    { id: "telebirr", label: "telebirr / CBE Birr / local bank card", sub: "For customers in Ethiopia", show: ethiopia },
    { id: "cod", label: "Cash on delivery", sub: "Addis Ababa only", show: addis },
  ].filter((m) => m.show);

  return (
    <div className="container checkout">
      <div>
        <nav className="steps" aria-label="Checkout steps">
          {STEPS.map((s, i) => (
            <span key={s} className={i === step ? "on" : i < step ? "done" : ""}>{i + 1}. {s}{i < STEPS.length - 1 && <span style={{ margin: "0 6px" }}>›</span>}</span>
          ))}
        </nav>

        {step === 0 && (
          <form onSubmit={(e) => { e.preventDefault(); setStep(1); }}>
            <h2>Your details</h2>
            {user ? (
              <p className="small muted">Signed in as {user.email}. This order will appear in <Link href="/account" style={{ textDecoration: "underline" }}>your account</Link>.</p>
            ) : (
              <p className="small muted">Checking out as a guest. <Link href="/sign-in?next=/checkout" style={{ textDecoration: "underline" }}>Sign in</Link> to keep your orders in one place.</p>
            )}
            <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" type="email" required autoComplete="email" value={f.email} onChange={set("email")} /></div>
            <div className="row">
              <div className="field"><label htmlFor="name">Full name</label><input id="name" className="input" required autoComplete="name" value={f.name} onChange={set("name")} /></div>
              <div className="field"><label htmlFor="phone">Phone (for the courier)</label><input id="phone" className="input" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} /></div>
            </div>
            <label className="check" style={{ marginBottom: 20 }}><input type="checkbox" checked={f.news} onChange={set("news")} /> Email me holiday edits and new arrivals</label>
            <button className="btn btn-block">Continue to shipping</button>
          </form>
        )}

        {step === 1 && (
          <form onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
            <h2>Shipping</h2>
            <div className="field">
              <label htmlFor="country">Country</label>
              <select id="country" className="select" value={f.country} onChange={set("country")} autoComplete="country-name">
                {allCountries.map((c) => (<option key={c}>{c}</option>))}
              </select>
            </div>
            <div className="field"><label htmlFor="line1">Address</label><input id="line1" className="input" required autoComplete="address-line1" value={f.line1} onChange={set("line1")} /></div>
            <div className="row">
              <div className="field"><label htmlFor="city">City</label><input id="city" className="input" required autoComplete="address-level2" value={f.city} onChange={set("city")} /></div>
              <div className="field"><label htmlFor="postal">Postal code</label><input id="postal" className="input" autoComplete="postal-code" value={f.postal} onChange={set("postal")} /></div>
            </div>
            <div className="pay-option on" style={{ cursor: "default" }}>
              <div style={{ flex: 1 }}>
                <b>{zone.name} standard</b>
                <div className="small muted">{zone.days} · tracked courier</div>
              </div>
              <b>{t.shipping === 0 ? "Free" : formatPrice(t.shipping, currency)}</b>
            </div>
            {zone.duties && (
              <div className="notice" style={{ marginBottom: 16 }}>
                <b>Import duties and taxes</b> may be charged by {f.country} customs and are paid by you on delivery. They are not included in this total.
              </div>
            )}
            <div style={{ display: "flex", gap: 12 }}>
              <button type="button" className="btn btn-outline" onClick={() => setStep(0)}>Back</button>
              <button className="btn" style={{ flex: 1 }}>Continue to payment</button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div>
            <h2>Payment</h2>
            <p className="small muted">Ship to {f.name}, {f.line1}, {f.city}, {f.country}. <button onClick={() => setStep(1)} style={{ background: "none", border: 0, textDecoration: "underline" }}>Change</button></p>
            <div role="radiogroup" aria-label="Payment method">
              {methods.map((m) => (
                <label key={m.id} className={`pay-option ${method === m.id ? "on" : ""}`}>
                  <input type="radio" name="method" checked={method === m.id} onChange={() => setMethod(m.id)} />
                  <div><b>{m.label}</b><div className="small muted">{m.sub}</div></div>
                </label>
              ))}
            </div>
            <p className="small muted" style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <ShieldIcon size={16} /> You will be sent to Chapa's secure page. Sewasew never sees your card details. Charged in {ethiopia ? "Ethiopian birr" : "US dollars"}.
            </p>
            {error && <div className="notice" style={{ borderColor: "#e3b3ae", background: "#fbeeed", color: "#7a2e2a", marginBottom: 12 }}>{error}</div>}
            <div style={{ display: "flex", gap: 12 }}>
              <button className="btn btn-outline" onClick={() => setStep(1)}>Back</button>
              <button className="btn" style={{ flex: 1 }} disabled={busy} onClick={pay}>{busy ? "Starting payment…" : method === "cod" ? "Place order" : `Pay ${formatPrice(t.total, currency)}`}</button>
            </div>
          </div>
        )}
      </div>

      <aside className="summary" aria-label="Order summary">
        <h3 style={{ margin: 0 }}>Order summary</h3>
        {cart.map((l) => (
          <div key={l.key} className="line" style={{ gridTemplateColumns: "56px 1fr auto", padding: "8px 0" }}>
            <div className="thumb"><LineThumb productId={l.productId} colour={l.colour} /></div>
            <div><div>{lineName(l.productId, l.giftCardAmount)}</div><div className="muted small">{l.productId !== "giftcard" && `${l.colour} · ${l.size} · `}Qty {l.qty}</div></div>
            <div>{formatPrice(linePrice(l) * l.qty, currency)}</div>
          </div>
        ))}
        <div className="sum-row"><span>Subtotal</span><span>{formatPrice(t.subtotal, currency)}</span></div>
        {t.discount > 0 && <div className="sum-row" style={{ color: "var(--green)" }}><span>Discount ({t.discountApplied?.code})</span><span>−{formatPrice(t.discount, currency)}</span></div>}
        {t.wrap > 0 && <div className="sum-row"><span>Gift wrap</span><span>{formatPrice(t.wrap, currency)}</span></div>}
        <div className="sum-row"><span>Shipping</span><span>{step >= 1 ? (t.shipping === 0 ? "Free" : formatPrice(t.shipping, currency)) : "Next step"}</span></div>
        <div className="sum-row total"><span>Total</span><span>{formatPrice(t.total, currency)}</span></div>
        {cartMeta.giftMessage && <div className="small muted">Gift message: “{cartMeta.giftMessage}”</div>}
        {currency !== "USD" && currency !== "ETB" && <div className="small muted">Shown in {currency} for reference.</div>}
      </aside>
    </div>
  );
}
