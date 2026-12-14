"use client";
import Link from "next/link";
import { useState } from "react";
import type { Discount, ShippingZone } from "@/lib/commerce";
import type { ChatLog } from "@/lib/chatlog";

interface O { ref: string; createdAt: string; email: string; country: string; total: number; status: string; provider: string; items: string; giftMessage: string; note: string }
interface P { id: string; slug: string; name: string; category: string; price: number; compareAt?: number; stock: number; variants: number; badges: string[] }

const TABS = ["Dashboard", "Orders", "Products", "Collections", "Discounts", "Shipping", "Assistant"] as const;

export default function AdminTabs(props: { orders: O[]; products: P[]; collections: { slug: string; title: string; count: number }[]; discounts: Discount[]; zones: ShippingZone[]; chats: ChatLog[]; gateway: string; assistant: string }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Dashboard");
  const paid = props.orders.filter((o) => o.status === "paid" || o.status === "cod");
  const revenue = paid.reduce((s, o) => s + o.total, 0);
  const lowStock = props.products.filter((p) => p.stock < 12);

  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="logo" style={{ color: "#fff", textAlign: "left", fontSize: 24, padding: "0 12px 20px" }}>Sewasew<small style={{ color: "#9b8f80" }}>Admin</small></div>
        {TABS.map((t) => (<button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>))}
        <form method="post" action="/api/admin"><input type="hidden" name="logout" value="1" /><button>Sign out</button></form>
        <Link href="/" style={{ display: "block", padding: "10px 12px", fontSize: 14 }}>← View shop</Link>
      </aside>
      <main className="admin-main">
        <h1 style={{ fontSize: 36 }}>{tab}</h1>
        <p className="notice" style={{ marginBottom: 24 }}>Staging admin: read-only view of the catalogue file and orders held in server memory. Editing, bulk import and reports arrive when the commerce engine and database are connected.</p>

        {tab === "Dashboard" && (
          <>
            <div className="stat-row">
              <div className="stat"><span className="small muted">Revenue (paid)</span><b>${revenue.toFixed(2)}</b></div>
              <div className="stat"><span className="small muted">Orders</span><b>{props.orders.length}</b></div>
              <div className="stat"><span className="small muted">Average order</span><b>${paid.length ? (revenue / paid.length).toFixed(2) : "0.00"}</b></div>
              <div className="stat"><span className="small muted">Low stock</span><b>{lowStock.length}</b></div>
            </div>
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="panel"><h3>Integrations</h3><p>Payments: <b>{props.gateway}</b></p><p>Assistant: <b>{props.assistant}</b></p></div>
              <div className="panel"><h3>Low stock</h3>{lowStock.map((p) => (<div key={p.id} className="sum-row"><span>{p.name}</span><span className="pill warn">{p.stock} left</span></div>))}</div>
            </div>
          </>
        )}

        {tab === "Orders" && (
          <div className="panel">
            {props.orders.length === 0 ? <p className="muted">No orders since the server started.</p> : (
              <table className="table">
                <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th></tr></thead>
                <tbody>{props.orders.map((o) => (
                  <tr key={o.ref}>
                    <td><b>{o.ref}</b>{o.giftMessage && <div className="small muted">Gift: “{o.giftMessage}”</div>}{o.note && <div className="small muted">Note: {o.note}</div>}</td>
                    <td>{new Date(o.createdAt).toLocaleString()}</td><td>{o.email}<div className="small muted">{o.country}</div></td><td>{o.items}</td><td>${o.total.toFixed(2)}</td>
                    <td><span className={`pill ${o.status === "paid" ? "ok" : "warn"}`}>{o.status}</span><div className="small muted">{o.provider}</div></td>
                  </tr>))}</tbody>
              </table>
            )}
          </div>
        )}

        {tab === "Products" && (
          <div className="panel">
            <table className="table">
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Variants</th><th>Stock</th><th>Badges</th></tr></thead>
              <tbody>{props.products.map((p) => (
                <tr key={p.id}><td><Link href={`/products/${p.slug}`} style={{ textDecoration: "underline" }}>{p.name}</Link></td><td>{p.category}</td>
                  <td>${p.price}{p.compareAt && <s className="muted"> ${p.compareAt}</s>}</td><td>{p.variants}</td>
                  <td><span className={`pill ${p.stock < 12 ? "warn" : "ok"}`}>{p.stock}</span></td><td>{p.badges.join(", ")}</td></tr>))}</tbody>
            </table>
          </div>
        )}

        {tab === "Collections" && (
          <div className="panel"><table className="table"><thead><tr><th>Collection</th><th>URL</th><th>Products</th></tr></thead>
            <tbody>{props.collections.map((c) => (<tr key={c.slug}><td>{c.title}</td><td><Link href={`/collections/${c.slug}`}>/collections/{c.slug}</Link></td><td>{c.count}</td></tr>))}</tbody></table></div>
        )}

        {tab === "Discounts" && (
          <div className="panel"><table className="table"><thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Minimum</th><th>Description</th></tr></thead>
            <tbody>{props.discounts.map((d) => (<tr key={d.code}><td><b>{d.code}</b></td><td>{d.type}</td><td>{d.type === "percent" ? `${d.value}%` : `$${d.value}`}</td><td>${d.min}</td><td>{d.label}</td></tr>))}</tbody></table></div>
        )}

        {tab === "Shipping" && (
          <div className="panel"><table className="table"><thead><tr><th>Zone</th><th>Countries</th><th>Rate</th><th>Free over</th><th>Delivery</th><th>Duties notice</th></tr></thead>
            <tbody>{props.zones.map((z) => (<tr key={z.id}><td><b>{z.name}</b></td><td>{z.countries.join(", ")}</td><td>${z.rate}</td><td>${z.freeOver}</td><td>{z.days}</td><td>{z.duties ? "Yes" : "No"}</td></tr>))}</tbody></table></div>
        )}

        {tab === "Assistant" && (
          <div className="panel">
            <p className="small muted">Answers are grounded in <code>src/lib/catalog.ts</code> and <code>src/lib/policies.ts</code>. Latest conversations since the server started:</p>
            {props.chats.length === 0 ? <p className="muted">No conversations yet.</p> : (
              <table className="table"><thead><tr><th>Time</th><th>Lang</th><th>Source</th><th>Question</th><th>Answer</th></tr></thead>
                <tbody>{props.chats.map((c, i) => (<tr key={i}><td className="small">{new Date(c.at).toLocaleString()}</td><td>{c.lang}</td><td><span className="pill">{c.source}</span></td><td>{c.question}</td><td className="small" style={{ whiteSpace: "pre-wrap" }}>{c.answer}</td></tr>))}</tbody></table>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
