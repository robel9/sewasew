import type { Metadata } from "next";
import { isAdmin } from "@/lib/adminAuth";
import { listOrders } from "@/lib/orders";
import { chatLogs } from "@/lib/chatlog";
import { collections, products, getProductById } from "@/lib/catalog";
import { discounts, shippingZones } from "@/lib/commerce";
import AdminTabs from "./AdminTabs";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  if (!(await isAdmin())) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
        <form method="post" action="/api/admin" className="panel" style={{ width: 360 }}>
          <div className="logo" style={{ marginBottom: 16 }}>Sewasew<small>Admin</small></div>
          {!process.env.ADMIN_PASSWORD && <p className="notice">Set ADMIN_PASSWORD (8+ characters) in the server environment to enable admin.</p>}
          {error && <p className="notice">Wrong password, or too many attempts.</p>}
          <div className="field"><label htmlFor="pw">Password</label><input id="pw" name="password" type="password" className="input" required autoComplete="current-password" /></div>
          <button className="btn btn-block">Sign in</button>
        </form>
      </div>
    );
  }
  const orders = listOrders().map((o) => ({
    ref: o.ref, createdAt: o.createdAt, email: o.email, country: o.address.country, total: o.totals.total, status: o.status, provider: o.provider,
    items: o.lines.map((l) => `${l.qty} × ${l.productId === "giftcard" ? "Gift card" : getProductById(l.productId)?.name}${l.size !== "-" ? ` (${l.colour}, ${l.size})` : ""}`).join("; "),
    giftMessage: o.giftMessage, note: o.note,
  }));
  return (
    <AdminTabs
      orders={orders}
      products={products.map((p) => ({ id: p.id, slug: p.slug, name: p.name, category: p.category, price: p.price, compareAt: p.compareAt, stock: p.stock, variants: p.colours.length * p.sizes.length, badges: p.badges }))}
      collections={collections.map((c) => ({ slug: c.slug, title: c.title, count: products.filter(c.filter).length }))}
      discounts={discounts}
      zones={shippingZones}
      chats={chatLogs().slice(0, 100)}
      gateway={process.env.CHAPA_SECRET_KEY ? "Chapa" : "Demo (no CHAPA_SECRET_KEY)"}
      assistant={process.env.GEMINI_API_KEY ? `Gemini (${process.env.GEMINI_MODEL ?? "gemini-2.5-flash"})` : "Built-in FAQ (no GEMINI_API_KEY)"}
    />
  );
}
