"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { formatPrice } from "@/lib/commerce";
import { describe } from "@/lib/design";
import { whatsappWith } from "@/lib/policies";
import { statusLabel } from "@/lib/types";
import DesignArt from "@/components/DesignArt";
import { LineThumb } from "@/components/CartDrawer";
import { PaymentPill, ShipmentBox, StatusPill, Timeline, fmtDate } from "@/components/Tracking";

export default function Tracker() {
  const { ready, orders, designs } = useStore();
  const { user } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const qOrder = (params.get("order") ?? "").trim().toUpperCase();
  const qEmail = (params.get("email") ?? "").trim().toLowerCase();
  const [f, setF] = useState({ order: qOrder, email: qEmail });
  useEffect(() => setF({ order: qOrder, email: qEmail }), [qOrder, qEmail]);

  const searched = Boolean(qOrder && qEmail);
  const found = searched
    ? orders.find((o) => o.number === qOrder && o.email.toLowerCase() === qEmail) ?? designs.find((d) => d.number === qOrder && d.email.toLowerCase() === qEmail)
    : undefined;
  const mine = user ? [...orders, ...designs].filter((x) => x.userId === user.id || x.email.toLowerCase() === user.email).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6) : [];

  return (
    <div className="container page">
      <div className="track">
        <div>
          <span className="eyebrow">Delivery tracker</span>
          <h1>Track your order</h1>
          <p className="lede">Enter the order number from your confirmation (SW-…) or your design reference (SD-…), and the email you used.</p>
          <form
            style={{ marginTop: 28 }}
            onSubmit={(e) => { e.preventDefault(); router.push(`/track?order=${encodeURIComponent(f.order.trim().toUpperCase())}&email=${encodeURIComponent(f.email.trim().toLowerCase())}`, { scroll: false }); }}
          >
            <div className="field"><label htmlFor="t-order">Order or design number</label><input id="t-order" className="input" required placeholder="SW-… or SD-…" value={f.order} onChange={(e) => setF({ ...f, order: e.target.value })} /></div>
            <div className="field"><label htmlFor="t-email">Email</label><input id="t-email" className="input" type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
            <button className="btn btn-block">Track</button>
          </form>
          {mine.length > 0 && (
            <div style={{ marginTop: 40 }}>
              <h2 className="h-label">Your recent orders & designs</h2>
              <div style={{ display: "grid", gap: 2 }}>
                {mine.map((x) => (
                  <Link key={x.number} href={`/track?order=${x.number}&email=${encodeURIComponent(x.email)}`} className="sum-row" style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                    <span><b style={{ fontWeight: 500 }}>{x.number}</b> <span className="muted small">· {fmtDate(x.createdAt)}</span></span>
                    <span className="small muted">{statusLabel(x.status)}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          {!ready && searched && <div className="panel">Looking up your order…</div>}
          {ready && searched && !found && (
            <div className="panel">
              <h2 style={{ fontSize: 22 }}>We could not find that order here</h2>
              <p className="muted">Check the number and email. Orders are saved on the device and browser they were placed on (we have no shared database yet), so open this page there, or ask us on WhatsApp.</p>
              <a className="btn btn-sm" href={whatsappWith(`Hello Sewasew, can you tell me the status of order ${qOrder}?`)} target="_blank" rel="noreferrer">Ask on WhatsApp</a>
            </div>
          )}
          {found && (
            <div className="panel" style={{ padding: 32 }}>
              <div className="admin-top" style={{ marginBottom: 20 }}>
                <div>
                  <span className="eyebrow" style={{ marginBottom: 6 }}>{found.kind === "order" ? "Order" : "Custom design"}</span>
                  <h2 style={{ margin: 0 }}>{found.number}</h2>
                  <div className="small muted">Placed {fmtDate(found.createdAt)}</div>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <StatusPill status={found.status} />
                  {found.kind === "order" && <PaymentPill payment={found.payment} />}
                </div>
              </div>
              <Timeline item={found} />
              <div style={{ marginTop: 24, display: "grid", gap: 16 }}>
                <ShipmentBox item={found} />
                {found.kind === "order" ? (
                  <div>
                    {found.items.map((i, k) => (
                      <div key={k} className="line" style={{ gridTemplateColumns: "48px 1fr auto", padding: "10px 0" }}>
                        <div className="thumb"><LineThumb productId={i.productId} colour={i.colour} /></div>
                        <div>{i.name}<div className="small muted">{i.size !== "-" ? `${i.colour} · ${i.size} · ` : ""}Qty {i.qty}</div></div>
                        <div className="small">{formatPrice(i.unit * i.qty, found.currency)}</div>
                      </div>
                    ))}
                    <div className="sum-row total" style={{ marginTop: 10 }}><span>Total</span><span>{formatPrice(found.totals.total, found.currency)}</span></div>
                    <p className="small muted" style={{ marginTop: 10 }}>Delivering to {found.address.city}, {found.address.country}.</p>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: 18, alignItems: "start" }}>
                    <div style={{ aspectRatio: "3 / 4", background: "var(--stone)" }}><DesignArt spec={found.spec} /></div>
                    <div>
                      <p className="small" style={{ marginTop: 0 }}>{describe(found.spec)}</p>
                      {found.quote ? <p className="small">Quote: <b>{formatPrice(found.quote.amount, "USD")}</b>{found.quote.note ? ` · ${found.quote.note}` : ""}</p> : <p className="small muted">Estimate {formatPrice(found.estimate, "USD")}. Quote to follow.</p>}
                      {found.status === "quoted" && <Link href="/account?tab=designs" className="btn btn-sm">Review quote</Link>}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          {!searched && (
            <div className="panel" style={{ padding: 32 }}>
              <h2 className="h-label">How tracking works</h2>
              <ol className="small muted" style={{ paddingLeft: 18, lineHeight: 2, margin: 0 }}>
                <li>Order placed, and payment confirmed.</li>
                <li>Prepared, pressed and packed in our Addis Ababa studio.</li>
                <li>Shipped with a courier tracking number.</li>
                <li>Out for delivery, then delivered.</li>
              </ol>
              <p className="small muted" style={{ marginTop: 16, marginBottom: 0 }}>Custom designs add a quote and a weaving and tailoring step.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
