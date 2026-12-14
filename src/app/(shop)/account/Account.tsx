"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { allCountries, formatPrice } from "@/lib/commerce";
import { getProduct } from "@/lib/catalog";
import { describe } from "@/lib/design";
import { ROLE_LABEL, type DesignRequest, type ShopOrder } from "@/lib/types";
import ProductCard from "@/components/ProductCard";
import DesignArt from "@/components/DesignArt";
import { LineThumb } from "@/components/CartDrawer";
import { PaymentPill, ShipmentBox, StatusPill, Timeline, fmtDate } from "@/components/Tracking";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "orders", label: "Orders" },
  { id: "designs", label: "My designs" },
  { id: "wishlist", label: "Wishlist" },
  { id: "profile", label: "Profile" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function Account() {
  const { ready: authReady, user, isAdmin, signOut } = useAuth();
  const { ready, orders, designs, wishlist } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const tab = (TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "overview") as Tab;

  useEffect(() => {
    if (authReady && !user) router.replace("/sign-in?next=/account");
  }, [authReady, user, router]);

  if (!authReady || !ready) return <div className="container empty">Loading your account…</div>;
  if (!user) return <div className="container empty">Taking you to sign in…</div>;

  const mine = (x: { userId?: string; email: string }) => x.userId === user.id || x.email.toLowerCase() === user.email;
  const myOrders = orders.filter(mine);
  const myDesigns = designs.filter(mine);
  const wished = wishlist.map(getProduct).filter((p) => p !== undefined);
  const go = (t: Tab) => router.replace(t === "overview" ? "/account" : `/account?tab=${t}`, { scroll: false });

  return (
    <div className="container page">
      <div className="admin-top" style={{ alignItems: "end" }}>
        <div>
          <span className="eyebrow">My account · {ROLE_LABEL[user.role]}</span>
          <h1 style={{ margin: 0 }}>Hello, {user.name.split(" ")[0]}</h1>
        </div>
        <div className="cta-row">
          {isAdmin && <Link href="/admin" className="btn btn-sm">Admin dashboard</Link>}
          <button className="btn btn-sm btn-outline" onClick={() => { signOut(); router.push("/"); }}>Sign out</button>
        </div>
      </div>

      <nav className="tabs-line" aria-label="Account sections">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? "on" : ""} aria-current={tab === t.id ? "page" : undefined} onClick={() => go(t.id)}>
            {t.label}{t.id === "orders" && myOrders.length ? ` (${myOrders.length})` : ""}{t.id === "designs" && myDesigns.length ? ` (${myDesigns.length})` : ""}{t.id === "wishlist" && wished.length ? ` (${wished.length})` : ""}
          </button>
        ))}
      </nav>

      {tab === "overview" && <Overview orders={myOrders} designs={myDesigns} wishCount={wished.length} go={go} />}
      {tab === "orders" && <Orders orders={myOrders} />}
      {tab === "designs" && <Designs designs={myDesigns} />}
      {tab === "wishlist" && (
        wished.length === 0
          ? <p className="muted">Tap the heart on any product to save it here. <Link className="u" href="/collections/all">Browse the collection</Link></p>
          : <div className="grid-4">{wished.map((p) => (<ProductCard key={p.id} p={p} />))}</div>
      )}
      {tab === "profile" && <Profile />}
    </div>
  );
}

function Overview({ orders, designs, wishCount, go }: { orders: ShopOrder[]; designs: DesignRequest[]; wishCount: number; go: (t: Tab) => void }) {
  const open = orders.filter((o) => !["delivered", "cancelled"].includes(o.status));
  const quoted = designs.filter((d) => d.status === "quoted");
  const last = orders[0];
  return (
    <>
      <div className="stat-row">
        <button className="stat" style={{ textAlign: "left" }} onClick={() => go("orders")}><b>{orders.length}</b><span>Orders</span></button>
        <button className="stat" style={{ textAlign: "left" }} onClick={() => go("orders")}><b>{open.length}</b><span>On the way</span></button>
        <button className="stat" style={{ textAlign: "left" }} onClick={() => go("designs")}><b>{designs.length}</b><span>Designs</span></button>
        <button className="stat" style={{ textAlign: "left" }} onClick={() => go("wishlist")}><b>{wishCount}</b><span>Wishlist</span></button>
      </div>
      {quoted.length > 0 && (
        <div className="notice" style={{ marginBottom: 24 }}>
          You have {quoted.length} design quote{quoted.length > 1 ? "s" : ""} waiting. <button className="text-btn" onClick={() => go("designs")}>Review now</button>
        </div>
      )}
      <div className="grid-2" style={{ alignItems: "start" }}>
        <div className="panel">
          <h2 className="h-label">Latest order</h2>
          {last ? (
            <>
              <p style={{ margin: "0 0 14px" }}><b>{last.number}</b> · {fmtDate(last.createdAt)} · <StatusPill status={last.status} /></p>
              <Timeline item={last} />
              <Link href={`/track?order=${last.number}&email=${encodeURIComponent(last.email)}`} className="link" style={{ marginTop: 20 }}>Open tracker</Link>
            </>
          ) : (
            <p className="muted">No orders yet. <Link href="/collections/new" className="u">Shop new arrivals</Link></p>
          )}
        </div>
        <div className="panel">
          <h2 className="h-label">Design your own</h2>
          <p className="muted">Choose the garment, colour, tibeb and embroidery, add your measurements, and our atelier sends you a quote.</p>
          <Link href="/design" className="btn btn-sm">Start a design</Link>
        </div>
      </div>
    </>
  );
}

function Orders({ orders }: { orders: ShopOrder[] }) {
  const [open, setOpen] = useState<string | null>(orders[0]?.number ?? null);
  if (orders.length === 0) return <p className="muted">No orders yet. Orders you place while signed in, or with this email, appear here. <Link href="/collections/all" className="u">Start shopping</Link></p>;
  return (
    <div className="cards">
      {orders.map((o) => (
        <div key={o.number}>
          <div className="order-card">
            <div className="thumb"><LineThumb productId={o.items[0]?.productId ?? "giftcard"} colour={o.items[0]?.colour ?? ""} /></div>
            <div>
              <h2>{o.number}</h2>
              <div className="small muted">{fmtDate(o.createdAt)} · {o.items.reduce((s, i) => s + i.qty, 0)} item(s) · {formatPrice(o.totals.total, o.currency)}</div>
              <div className="small" style={{ marginTop: 6 }}>{o.items.map((i) => `${i.qty} × ${i.name}`).join(", ")}</div>
              <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}><StatusPill status={o.status} /><PaymentPill payment={o.payment} /></div>
            </div>
            <div className="actions">
              <button className="btn btn-sm btn-outline" onClick={() => setOpen(open === o.number ? null : o.number)} aria-expanded={open === o.number}>{open === o.number ? "Hide" : "Track"}</button>
              <Link className="text-btn" href={`/track?order=${o.number}&email=${encodeURIComponent(o.email)}`}>Tracker page</Link>
            </div>
          </div>
          {open === o.number && (
            <div className="detail">
              <Timeline item={o} />
              <ShipmentBox item={o} />
              <div className="small muted">Ships to {o.name}, {o.address.line1}, {o.address.city}, {o.address.country}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Designs({ designs }: { designs: DesignRequest[] }) {
  const { updateDesign, showToast } = useStore();
  if (designs.length === 0) return <p className="muted">No designs yet. <Link href="/design" className="u">Design your own piece</Link> and it will appear here with its quote and progress.</p>;
  return (
    <div className="cards">
      {designs.map((d) => (
        <div key={d.number} className="order-card" style={{ gridTemplateColumns: "120px 1fr auto" }}>
          <div className="thumb"><DesignArt spec={d.spec} /></div>
          <div>
            <h2>{d.number}</h2>
            <div className="small muted">Sent {fmtDate(d.createdAt)} · {d.occasion}{d.neededBy ? ` · needed by ${fmtDate(d.neededBy)}` : ""}</div>
            <p className="small" style={{ margin: "8px 0" }}>{describe(d.spec)}</p>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}><StatusPill status={d.status} /></div>
            {d.quote ? (
              <div className="notice" style={{ display: "grid", gap: 6 }}>
                <div>Quote: <b>{formatPrice(d.quote.amount, "USD")}</b>{d.quote.note ? ` · ${d.quote.note}` : ""}</div>
                {d.status === "quoted" && (
                  <div className="edit-row">
                    <button className="btn btn-sm" onClick={() => { updateDesign(d.number, { status: "accepted" }, { status: "accepted", note: "Accepted by customer" }); showToast("Quote accepted. We will contact you about payment."); }}>Accept quote</button>
                    <button className="btn btn-sm btn-outline" onClick={() => { updateDesign(d.number, { status: "declined" }, { status: "declined", note: "Declined by customer" }); showToast("Quote declined"); }}>Decline</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="small muted">Estimate {formatPrice(d.estimate, "USD")}. Our atelier will send a quote.</div>
            )}
          </div>
          <div className="actions">
            <Link className="btn btn-sm btn-outline" href={`/track?order=${d.number}&email=${encodeURIComponent(d.email)}`}>Track</Link>
          </div>
        </div>
      ))}
    </div>
  );
}

function Profile() {
  const { user, updateProfile, changePassword } = useAuth();
  const { showToast } = useStore();
  const [p, setP] = useState({
    name: user?.name ?? "", phone: user?.phone ?? "",
    line1: user?.address?.line1 ?? "", city: user?.address?.city ?? "", postal: user?.address?.postal ?? "", country: user?.address?.country ?? "United States",
  });
  const [pw, setPw] = useState({ current: "", next: "" });
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof p) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setP((x) => ({ ...x, [k]: e.target.value }));
  if (!user) return null;
  return (
    <div className="grid-2" style={{ alignItems: "start" }}>
      <form className="panel" onSubmit={(e) => { e.preventDefault(); updateProfile({ name: p.name, phone: p.phone, address: { line1: p.line1, city: p.city, postal: p.postal, country: p.country } }); showToast("Profile saved"); }}>
        <h2 className="h-label">Details & delivery address</h2>
        <div className="field"><label htmlFor="p-name">Full name</label><input id="p-name" className="input" value={p.name} onChange={set("name")} required /></div>
        <div className="field"><label htmlFor="p-email">Email</label><input id="p-email" className="input" value={user.email} disabled /></div>
        <div className="field"><label htmlFor="p-phone">Phone or WhatsApp</label><input id="p-phone" className="input" value={p.phone} onChange={set("phone")} /></div>
        <div className="field"><label htmlFor="p-line1">Address</label><input id="p-line1" className="input" value={p.line1} onChange={set("line1")} /></div>
        <div className="row">
          <div className="field"><label htmlFor="p-city">City</label><input id="p-city" className="input" value={p.city} onChange={set("city")} /></div>
          <div className="field"><label htmlFor="p-postal">Postal code</label><input id="p-postal" className="input" value={p.postal} onChange={set("postal")} /></div>
        </div>
        <div className="field"><label htmlFor="p-country">Country</label>
          <select id="p-country" className="select" value={p.country} onChange={set("country")}>{allCountries.map((c) => (<option key={c}>{c}</option>))}</select>
        </div>
        <button className="btn">Save profile</button>
        <p className="small muted" style={{ marginTop: 12 }}>Used to fill in checkout for you.</p>
      </form>
      <form className="panel" onSubmit={async (e) => {
        e.preventDefault();
        const err = await changePassword(pw.current, pw.next);
        setPwMsg(err ? { ok: false, text: err } : { ok: true, text: "Password changed." });
        if (!err) setPw({ current: "", next: "" });
      }}>
        <h2 className="h-label">Change password</h2>
        <div className="field"><label htmlFor="pw-cur">Current password</label><input id="pw-cur" type="password" className="input" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required /></div>
        <div className="field"><label htmlFor="pw-new">New password</label><input id="pw-new" type="password" className="input" autoComplete="new-password" minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required /></div>
        {pwMsg && <p className={`notice ${pwMsg.ok ? "green" : "red"}`}>{pwMsg.text}</p>}
        <button className="btn btn-outline">Update password</button>
      </form>
    </div>
  );
}
