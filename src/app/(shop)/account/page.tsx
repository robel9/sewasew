"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { formatPrice } from "@/lib/commerce";
import { getProduct } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";

export default function AccountPage() {
  const { orders, wishlist } = useStore();
  const wished = wishlist.map(getProduct).filter((p) => p !== undefined);
  return (
    <div className="container" style={{ padding: "40px 24px 72px" }}>
      <h1 style={{ fontSize: 44 }}>Your account</h1>
      <p className="notice" style={{ maxWidth: 640 }}>Orders and wishlist are saved in this browser. Sign-in, saved addresses and cross-device history arrive with customer accounts in the commerce engine.</p>

      <section style={{ marginTop: 40 }}>
        <h2>Orders</h2>
        {orders.length === 0 ? <p className="muted">No orders yet.</p> : (
          <div className="panel">
            <table className="table">
              <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.number}>
                    <td><b>{o.number}</b></td>
                    <td>{new Date(o.date).toLocaleDateString()}</td>
                    <td>{o.items.map((i) => `${i.qty} × ${i.name}`).join(", ")}</td>
                    <td>{formatPrice(o.total, o.currency)}</td>
                    <td><span className="pill warn">{o.status}</span><div className="small muted">Tracking emailed when shipped</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section id="wishlist" style={{ marginTop: 48 }}>
        <h2>Wishlist</h2>
        {wished.length === 0 ? <p className="muted">Tap the heart on any product to save it here. <Link className="link" href="/collections/all">Browse</Link></p> : (
          <div className="grid-4">{wished.map((p) => (<ProductCard key={p.id} p={p} />))}</div>
        )}
      </section>
    </div>
  );
}
