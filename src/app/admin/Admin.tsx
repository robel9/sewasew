"use client";
import Link from "next/link";
import Logo from "@/components/Logo";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { formatPrice } from "@/lib/commerce";
import { products } from "@/lib/catalog";
import { describe, MEASURE_FIELDS } from "@/lib/design";
import { CONTACT } from "@/lib/policies";
import { makeSamples } from "@/lib/samples";
import { DESIGN_STEPS, ORDER_STEPS, ROLE_LABEL, statusLabel, type DesignRequest, type Role, type Shipment, type ShopOrder } from "@/lib/types";
import DesignArt from "@/components/DesignArt";
import { LineThumb } from "@/components/CartDrawer";
import { PaymentPill, StatusPill, Timeline, fmtDate } from "@/components/Tracking";

type Section = "overview" | "orders" | "designs" | "customers" | "catalogue" | "users" | "settings";
const CARRIERS = ["DHL Express", "FedEx", "UPS", "EMS (Ethiopian Post)", "Ethiopian Airlines Cargo", "Local courier (Addis Ababa)"];
const trackUrl = (carrier: string, n: string) =>
  carrier === "DHL Express" ? `https://www.dhl.com/global-en/home/tracking/tracking-express.html?submit=1&tracking-id=${encodeURIComponent(n)}`
  : carrier === "FedEx" ? `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(n)}`
  : carrier === "UPS" ? `https://www.ups.com/track?tracknum=${encodeURIComponent(n)}`
  : "";
const waTo = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

export default function Admin() {
  const { ready: authReady, user, isAdmin, isSuper, signOut } = useAuth();
  const { ready, orders, designs } = useStore();
  const [section, setSection] = useState<Section>("overview");

  if (!authReady || !ready) return <main className="empty">Loading…</main>;
  if (!user) {
    return (
      <main className="empty container">
        <div className="logo" style={{ marginBottom: 28 }}><Logo /><small>Admin</small></div>
        <h1 style={{ fontSize: 36 }}>Please sign in</h1>
        <p>The admin dashboard is for Sewasew staff.</p>
        <Link href="/sign-in?next=/admin" className="btn">Sign in</Link>
      </main>
    );
  }
  if (!isAdmin) {
    return (
      <main className="empty container">
        <div className="logo" style={{ marginBottom: 28 }}><Logo /><small>Admin</small></div>
        <h1 style={{ fontSize: 36 }}>No access</h1>
        <p>{user.email} is a customer account. Ask a super admin to give you the admin role.</p>
        <Link href="/account" className="btn btn-outline">My account</Link>
      </main>
    );
  }

  const waiting = designs.filter((d) => d.status === "submitted").length;
  const toShip = orders.filter((o) => ["confirmed", "preparing"].includes(o.status)).length;
  const NAV: { id: Section; label: string; count?: number; superOnly?: boolean }[] = [
    { id: "overview", label: "Overview" },
    { id: "orders", label: "Orders", count: toShip },
    { id: "designs", label: "Custom designs", count: waiting },
    { id: "customers", label: "Customers" },
    { id: "catalogue", label: "Catalogue" },
    { id: "users", label: "Users & roles", superOnly: true },
    { id: "settings", label: "Settings", superOnly: true },
  ];

  return (
    <div className="admin">
      <aside className="admin-side" aria-label="Admin sections">
        <Link href="/" className="logo"><Logo /><small>{ROLE_LABEL[user.role]}</small></Link>
        {NAV.filter((n) => !n.superOnly).map((n) => (
          <button key={n.id} className={section === n.id ? "on" : ""} aria-current={section === n.id ? "page" : undefined} onClick={() => setSection(n.id)}>
            {n.label}{n.count ? <span className="pill" style={{ marginLeft: 8 }}>{n.count}</span> : null}
          </button>
        ))}
        {isSuper && <div className="group">Super admin</div>}
        {isSuper && NAV.filter((n) => n.superOnly).map((n) => (
          <button key={n.id} className={section === n.id ? "on" : ""} aria-current={section === n.id ? "page" : undefined} onClick={() => setSection(n.id)}>{n.label}</button>
        ))}
        <div className="group">Account</div>
        <Link href="/account">My account</Link>
        <Link href="/">View shop</Link>
        <button onClick={() => { signOut(); window.location.href = "/"; }}>Sign out</button>
      </aside>
      <main className="admin-main">
        {section === "overview" && <Overview go={setSection} />}
        {section === "orders" && <Orders />}
        {section === "designs" && <Designs />}
        {section === "customers" && <Customers />}
        {section === "catalogue" && <Catalogue />}
        {section === "users" && isSuper && <Users />}
        {section === "settings" && isSuper && <Settings />}
      </main>
    </div>
  );
}

function Head({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="admin-top">
      <div>
        <h1>{title}</h1>
        {sub && <p className="small muted" style={{ margin: "6px 0 0" }}>{sub}</p>}
      </div>
      <div className="cta-row">{children}</div>
    </div>
  );
}

const DEVICE_NOTE = "Demo mode: no database yet, so this dashboard shows the orders, designs and accounts saved in this browser only.";

function SampleButton() {
  const { saveOrder, saveDesign, showToast } = useStore();
  return (
    <button className="btn btn-sm btn-outline" onClick={() => {
      const s = makeSamples();
      [...s.orders].reverse().forEach(saveOrder);
      [...s.designs].reverse().forEach(saveDesign);
      showToast("Sample orders and designs added");
    }}>Load sample data</button>
  );
}

function Overview({ go }: { go: (s: Section) => void }) {
  const { orders, designs, currency } = useStore();
  const { users } = useAuth();
  const live = orders.filter((o) => o.status !== "cancelled");
  const revenue = live.filter((o) => o.payment === "paid" || o.payment === "cod").reduce((s, o) => s + o.totals.total, 0);
  const open = live.filter((o) => o.status !== "delivered");
  const waiting = designs.filter((d) => d.status === "submitted");
  const hasSamples = orders.some((o) => o.sample) || designs.some((d) => d.sample);
  return (
    <>
      <Head title="Overview" sub={DEVICE_NOTE}>{!hasSamples && <SampleButton />}</Head>
      <div className="stat-row">
        <div className="stat"><b>{formatPrice(revenue, currency)}</b><span>Sales (paid & cash on delivery)</span></div>
        <div className="stat"><b>{open.length}</b><span>Open orders</span></div>
        <div className="stat"><b>{waiting.length}</b><span>Designs awaiting quote</span></div>
        <div className="stat"><b>{users.filter((u) => u.role === "customer").length}</b><span>Customer accounts</span></div>
      </div>
      <div className="grid-2" style={{ alignItems: "start", gap: 24 }}>
        <div className="panel">
          <div style={{ display: "flex", justifyContent: "space-between" }}><h4>Latest orders</h4><button className="text-btn" onClick={() => go("orders")}>All orders</button></div>
          {orders.length === 0 ? <p className="muted small">No orders in this browser yet. Place a test order in the shop, or load sample data.</p> : (
            <table className="table"><tbody>
              {orders.slice(0, 6).map((o) => (
                <tr key={o.number}><td><b style={{ fontWeight: 500 }}>{o.number}</b><div className="small muted">{o.name}</div></td><td>{formatPrice(o.totals.total, currency)}</td><td><StatusPill status={o.status} /></td></tr>
              ))}
            </tbody></table>
          )}
        </div>
        <div className="panel">
          <div style={{ display: "flex", justifyContent: "space-between" }}><h4>Custom designs</h4><button className="text-btn" onClick={() => go("designs")}>All designs</button></div>
          {designs.length === 0 ? <p className="muted small">No design requests yet. Try the <Link className="u" href="/design">design builder</Link>.</p> : (
            <table className="table"><tbody>
              {designs.slice(0, 6).map((d) => (
                <tr key={d.number}><td style={{ width: 56 }}><div style={{ width: 44, aspectRatio: "3 / 4", background: "var(--stone)" }}><DesignArt spec={d.spec} /></div></td><td><b style={{ fontWeight: 500 }}>{d.number}</b><div className="small muted">{d.name} · {d.occasion}</div></td><td><StatusPill status={d.status} /></td></tr>
              ))}
            </tbody></table>
          )}
        </div>
      </div>
    </>
  );
}

function ShipmentForm({ value, onSave }: { value?: Shipment; onSave: (s: Shipment) => void }) {
  const [carrier, setCarrier] = useState(value?.carrier ?? CARRIERS[0]);
  const [number, setNumber] = useState(value?.number ?? "");
  const [url, setUrl] = useState(value?.url ?? "");
  return (
    <form className="edit-row" onSubmit={(e) => { e.preventDefault(); if (!number.trim()) return; onSave({ carrier, number: number.trim(), url: (url.trim() || trackUrl(carrier, number.trim())) || undefined }); }}>
      <select className="select" value={carrier} onChange={(e) => setCarrier(e.target.value)} aria-label="Carrier">{CARRIERS.map((c) => (<option key={c}>{c}</option>))}</select>
      <input className="input" placeholder="Tracking number" value={number} onChange={(e) => setNumber(e.target.value)} aria-label="Tracking number" />
      <input className="input" placeholder="Tracking link (optional)" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Tracking link" style={{ minWidth: 200 }} />
      <button className="btn btn-sm">Save tracking</button>
    </form>
  );
}

function StatusForm({ options, current, onSave }: { options: { id: string; label: string }[]; current: string; onSave: (status: string, note: string) => void }) {
  const [status, setStatus] = useState(current);
  const [note, setNote] = useState("");
  useEffect(() => setStatus(current), [current]);
  return (
    <form className="edit-row" onSubmit={(e) => { e.preventDefault(); if (status === current && !note.trim()) return; onSave(status, note.trim()); setNote(""); }}>
      <select className="select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
        {options.map((o) => (<option key={o.id} value={o.id}>{o.label}</option>))}
      </select>
      <input className="input" placeholder="Note for the customer (optional)" value={note} onChange={(e) => setNote(e.target.value)} aria-label="Note" style={{ minWidth: 240 }} />
      <button className="btn btn-sm">Update status</button>
    </form>
  );
}

function Orders() {
  const { orders, updateOrder, currency, showToast } = useStore();
  const { user } = useAuth();
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const list = orders.filter((o) => (filter === "all" || o.status === filter) && (!q || `${o.number} ${o.name} ${o.email}`.toLowerCase().includes(q.toLowerCase())));
  const by = user?.name;
  const options = [...ORDER_STEPS.map((s) => ({ id: s.id, label: s.label })), { id: "cancelled", label: "Cancelled" }];

  return (
    <>
      <Head title="Orders" sub="Update the status and add tracking; customers see each change on their tracker and in their account." />
      <div className="edit-row" style={{ marginBottom: 16 }}>
        <select className="select" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
          <option value="all">All statuses</option>
          {options.map((o) => (<option key={o.id} value={o.id}>{o.label}</option>))}
        </select>
        <input className="input" placeholder="Search number, name or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search orders" style={{ minWidth: 260 }} />
        <span className="small muted">{list.length} of {orders.length}</span>
      </div>
      {orders.length === 0 ? <div className="panel"><p className="muted">No orders in this browser yet.</p><SampleButton /></div> : (
        <div className="panel" style={{ padding: 0 }}>
          <table className="table">
            <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th /></tr></thead>
            <tbody>
              {list.map((o) => (
                <OrderRow key={o.number} o={o} open={open === o.number} toggle={() => setOpen(open === o.number ? null : o.number)} currency={currency}>
                  <div className="detail">
                    <div className="grid-2" style={{ gap: 24, alignItems: "start" }}>
                      <div>
                        <h4>Timeline</h4>
                        <Timeline item={o} />
                      </div>
                      <div style={{ display: "grid", gap: 16 }}>
                        <div>
                          <h4>Status</h4>
                          <StatusForm options={options} current={o.status} onSave={(status, note) => {
                            updateOrder(o.number, { status: status as ShopOrder["status"] }, { status, note: note || undefined, by });
                            showToast(`${o.number}: ${statusLabel(status)}`);
                          }} />
                        </div>
                        <div>
                          <h4>Courier & tracking</h4>
                          <ShipmentForm value={o.shipment} onSave={(s) => {
                            updateOrder(o.number, { shipment: s, ...(["placed", "confirmed", "preparing"].includes(o.status) ? { status: "shipped" as const } : {}) }, ["placed", "confirmed", "preparing"].includes(o.status) ? { status: "shipped", note: `${s.carrier} ${s.number}`, by } : undefined);
                            showToast("Tracking saved");
                          }} />
                        </div>
                        {o.payment !== "paid" && (
                          <div>
                            <h4>Payment</h4>
                            <button className="btn btn-sm btn-outline" onClick={() => {
                              updateOrder(o.number, { payment: "paid", ...(o.status === "placed" ? { status: "confirmed" as const } : {}) }, { status: o.status === "placed" ? "confirmed" : o.status, note: "Payment received", by });
                              showToast("Marked as paid");
                            }}>Mark as paid</button>
                          </div>
                        )}
                        <dl className="kv">
                          <dt>Email</dt><dd><a className="u" href={`mailto:${o.email}`}>{o.email}</a></dd>
                          <dt>Phone</dt><dd>{o.phone ? <a className="u" href={waTo(o.phone, `Hello ${o.name.split(" ")[0]}, this is Sewasew about order ${o.number}.`)} target="_blank" rel="noreferrer">{o.phone} (WhatsApp)</a> : "—"}</dd>
                          <dt>Ship to</dt><dd>{o.name}, {o.address.line1}, {o.address.city} {o.address.postal}, {o.address.country}</dd>
                          <dt>Paid with</dt><dd>{o.method} via {o.provider}</dd>
                          {o.giftMessage && (<><dt>Gift message</dt><dd>“{o.giftMessage}”</dd></>)}
                          {o.note && (<><dt>Note</dt><dd>{o.note}</dd></>)}
                        </dl>
                      </div>
                    </div>
                  </div>
                </OrderRow>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function OrderRow({ o, open, toggle, currency, children }: { o: ShopOrder; open: boolean; toggle: () => void; currency: ReturnType<typeof useStore>["currency"]; children: React.ReactNode }) {
  return (
    <>
      <tr>
        <td><b style={{ fontWeight: 500, whiteSpace: "nowrap" }}>{o.number}</b>{o.sample && <span className="pill" style={{ marginLeft: 6 }}>Sample</span>}<div className="small muted">{fmtDate(o.createdAt)}</div></td>
        <td>{o.name}<div className="small muted">{o.address.country}</div></td>
        <td style={{ maxWidth: 260 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <div style={{ width: 32, flex: "none", aspectRatio: "3 / 4", background: "var(--stone)" }}><LineThumb productId={o.items[0]?.productId ?? "giftcard"} colour={o.items[0]?.colour ?? ""} /></div>
            <span className="small">{o.items.map((i) => `${i.qty} × ${i.name}`).join(", ")}</span>
          </div>
        </td>
        <td>{formatPrice(o.totals.total, currency)}</td>
        <td><PaymentPill payment={o.payment} /></td>
        <td><StatusPill status={o.status} />{o.shipment && <div className="small muted" style={{ marginTop: 4 }}>{o.shipment.carrier}</div>}</td>
        <td><button className="btn btn-sm btn-outline" onClick={toggle} aria-expanded={open}>{open ? "Close" : "Manage"}</button></td>
      </tr>
      {open && <tr><td colSpan={7} style={{ padding: "0 12px 16px" }}>{children}</td></tr>}
    </>
  );
}

function Designs() {
  const { designs, updateDesign, currency, showToast } = useStore();
  const { user } = useAuth();
  const [open, setOpen] = useState<string | null>(null);
  const [quote, setQuote] = useState({ amount: "", note: "" });
  const by = user?.name;
  const options = [...DESIGN_STEPS.map((s) => ({ id: s.id, label: s.label })), { id: "cancelled", label: "Cancelled" }];
  if (designs.length === 0) return (<><Head title="Custom designs" sub={DEVICE_NOTE} /><div className="panel"><p className="muted">No design requests in this browser yet.</p><SampleButton /></div></>);

  return (
    <>
      <Head title="Custom designs" sub="Review each design, send a quote, then move it through production. Customers accept quotes in their account." />
      <div className="cards">
        {designs.map((d) => (
          <div key={d.number} className="panel" style={{ padding: 20 }}>
            <div style={{ display: "grid", gridTemplateColumns: "96px 1fr auto", gap: 20, alignItems: "start" }}>
              <div style={{ aspectRatio: "3 / 4", background: "var(--stone)" }}><DesignArt spec={d.spec} /></div>
              <div>
                <b style={{ fontWeight: 500 }}>{d.number}</b>{d.sample && <span className="pill" style={{ marginLeft: 6 }}>Sample</span>}
                <div className="small muted">{d.name} · {d.country} · sent {fmtDate(d.createdAt)} · prefers {d.contactVia}</div>
                <p className="small" style={{ margin: "8px 0" }}>{describe(d.spec)}</p>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  <StatusPill status={d.status} />
                  <span className="small muted">Estimate {formatPrice(d.estimate, currency)}{d.quote ? ` · Quoted ${formatPrice(d.quote.amount, currency)}` : ""}</span>
                </div>
              </div>
              <button className="btn btn-sm btn-outline" onClick={() => { setOpen(open === d.number ? null : d.number); setQuote({ amount: String(d.quote?.amount ?? d.estimate), note: d.quote?.note ?? "" }); }} aria-expanded={open === d.number}>{open === d.number ? "Close" : "Manage"}</button>
            </div>
            {open === d.number && (
              <div className="detail">
                <div className="grid-2" style={{ gap: 24, alignItems: "start" }}>
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 18 }}>
                      <div style={{ aspectRatio: "3 / 4", background: "var(--stone)" }}><DesignArt spec={d.spec} /></div>
                      <div style={{ aspectRatio: "3 / 4", background: "var(--stone)" }}><DesignArt spec={d.spec} view="detail" /></div>
                    </div>
                    <h4>Timeline</h4>
                    <Timeline item={d} />
                  </div>
                  <div style={{ display: "grid", gap: 18 }}>
                    <dl className="kv">
                      <dt>Garment</dt><dd>{describe(d.spec)}</dd>
                      <dt>Fabric</dt><dd>{d.spec.fabric} <span className="dot" style={{ background: d.spec.fabricHex, verticalAlign: "middle" }} /></dd>
                      <dt>Thread</dt><dd>{d.spec.band} <span className="dot" style={{ background: d.spec.bandHex, verticalAlign: "middle" }} /></dd>
                      <dt>Measurements</dt><dd>{MEASURE_FIELDS.filter((f) => d.measurements[f.id]).map((f) => `${f.label} ${d.measurements[f.id]} ${d.measurements.unit}`).join(" · ")}</dd>
                      <dt>Occasion</dt><dd>{d.occasion}{d.neededBy ? ` · needed by ${fmtDate(d.neededBy)}` : ""}</dd>
                      {d.notes && (<><dt>Notes</dt><dd>{d.notes}</dd></>)}
                      <dt>Contact</dt><dd>
                        <a className="u" href={`mailto:${d.email}`}>{d.email}</a>
                        {d.phone && <> · <a className="u" href={waTo(d.phone, `Hello ${d.name.split(" ")[0]}, this is Sewasew about your design ${d.number}.`)} target="_blank" rel="noreferrer">{d.phone} (WhatsApp)</a></>}
                      </dd>
                    </dl>
                    {["submitted", "quoted", "declined"].includes(d.status) && (
                      <div>
                        <h4>{d.quote ? "Update quote" : "Send quote"}</h4>
                        <form className="edit-row" onSubmit={(e) => {
                          e.preventDefault();
                          const amount = Math.round(Number(quote.amount));
                          if (!amount || amount < 1) return;
                          updateDesign(d.number, { quote: { amount, note: quote.note.trim(), at: new Date().toISOString() }, status: "quoted" }, { status: "quoted", note: `${formatPrice(amount, "USD")}${quote.note.trim() ? ` · ${quote.note.trim()}` : ""}`, by });
                          showToast("Quote sent to the customer's account");
                        }}>
                          <input className="input" inputMode="numeric" style={{ width: 110, minWidth: 0 }} value={quote.amount} onChange={(e) => setQuote({ ...quote, amount: e.target.value.replace(/\D/g, "").slice(0, 6) })} aria-label="Quote in US dollars" />
                          <span className="small muted">USD</span>
                          <input className="input" placeholder="Note, e.g. includes shipping" value={quote.note} onChange={(e) => setQuote({ ...quote, note: e.target.value })} aria-label="Quote note" style={{ minWidth: 220 }} />
                          <button className="btn btn-sm">Send quote</button>
                        </form>
                        <p className="small muted" style={{ marginTop: 8 }}>Also message the customer: no emails are sent automatically yet.</p>
                      </div>
                    )}
                    <div>
                      <h4>Status</h4>
                      <StatusForm options={options} current={d.status} onSave={(status, note) => {
                        updateDesign(d.number, { status: status as DesignRequest["status"] }, { status, note: note || undefined, by });
                        showToast(`${d.number}: ${statusLabel(status)}`);
                      }} />
                    </div>
                    <div>
                      <h4>Courier & tracking</h4>
                      <ShipmentForm value={d.shipment} onSave={(s) => {
                        const move = ["accepted", "in_production"].includes(d.status);
                        updateDesign(d.number, { shipment: s, ...(move ? { status: "shipped" as const } : {}) }, move ? { status: "shipped", note: `${s.carrier} ${s.number}`, by } : undefined);
                        showToast("Tracking saved");
                      }} />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function Customers() {
  const { users } = useAuth();
  const { orders, designs, currency } = useStore();
  const rows = useMemo(() => {
    const map = new Map<string, { name: string; email: string; account: string; orders: number; designs: number; spent: number; country: string }>();
    for (const u of users) map.set(u.email, { name: u.name, email: u.email, account: ROLE_LABEL[u.role], orders: 0, designs: 0, spent: 0, country: u.address?.country ?? "" });
    for (const o of orders) {
      const k = o.email.toLowerCase();
      const r = map.get(k) ?? { name: o.name, email: k, account: "Guest", orders: 0, designs: 0, spent: 0, country: o.address.country };
      r.orders++;
      if (o.status !== "cancelled" && (o.payment === "paid" || o.payment === "cod")) r.spent += o.totals.total;
      r.country ||= o.address.country;
      map.set(k, r);
    }
    for (const d of designs) {
      const k = d.email.toLowerCase();
      const r = map.get(k) ?? { name: d.name, email: k, account: "Guest", orders: 0, designs: 0, spent: 0, country: d.country };
      r.designs++;
      map.set(k, r);
    }
    return [...map.values()].sort((a, b) => b.spent - a.spent);
  }, [users, orders, designs]);
  return (
    <>
      <Head title="Customers" sub="Accounts and guest buyers found in this browser." />
      <div className="panel" style={{ padding: 0 }}>
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Account</th><th>Country</th><th>Orders</th><th>Designs</th><th>Spent</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.email}><td>{r.name}</td><td>{r.email}</td><td>{r.account}</td><td>{r.country || "—"}</td><td>{r.orders}</td><td>{r.designs}</td><td>{formatPrice(r.spent, currency)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Catalogue() {
  const { currency } = useStore();
  return (
    <>
      <Head title="Catalogue" sub="Read-only for now: product editing arrives with the database (Phase 3 commerce engine). Products live in src/lib/catalog.ts." />
      <div className="panel" style={{ padding: 0 }}>
        <table className="table">
          <thead><tr><th>Product</th><th>Category</th><th>Colours</th><th>Sizes</th><th>Price</th><th>Stock</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td><Link className="u" href={`/products/${p.slug}`} target="_blank">{p.name}</Link></td>
                <td style={{ textTransform: "capitalize" }}>{p.category}</td>
                <td><span style={{ display: "flex", gap: 4 }}>{p.colours.map((c) => (<span key={c.name} title={c.name} className="dot" style={{ background: c.hex }} />))}</span></td>
                <td className="small">{p.sizes.join(", ")}</td>
                <td>{formatPrice(p.price, currency)}{p.compareAt && <s className="muted small" style={{ marginLeft: 6 }}>{formatPrice(p.compareAt, currency)}</s>}</td>
                <td>{p.stock > 0 ? p.stock : <span className="pill bad">Sold out</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Users() {
  const { users, user, setRole, setDisabled, removeUser, createUser } = useAuth();
  const { showToast } = useStore();
  const [err, setErr] = useState("");
  const [f, setF] = useState({ name: "", email: "", password: "", role: "admin" as Role });
  const act = (e: string | null, ok: string) => { setErr(e ?? ""); if (!e) showToast(ok); };
  return (
    <>
      <Head title="Users & roles" sub="Super admins manage staff and roles. Admins run orders and designs. Customers see only their own account." />
      {err && <p className="notice red" role="alert">{err}</p>}
      <div className="panel" style={{ padding: 0, marginBottom: 28 }}>
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}{u.id === user?.id && <span className="pill" style={{ marginLeft: 6 }}>You</span>}</td>
                <td>{u.email}</td>
                <td>
                  <select className="select" style={{ height: 34, width: "auto" }} value={u.role} aria-label={`Role for ${u.email}`} onChange={(e) => act(setRole(u.id, e.target.value as Role), `${u.name} is now ${ROLE_LABEL[e.target.value as Role]}`)}>
                    {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (<option key={r} value={r}>{ROLE_LABEL[r]}</option>))}
                  </select>
                </td>
                <td>{u.disabled ? <span className="pill bad">Disabled</span> : <span className="pill ok">Active</span>}</td>
                <td className="small muted">{fmtDate(u.createdAt)}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  {u.id !== user?.id && (
                    <>
                      <button className="text-btn" onClick={() => act(setDisabled(u.id, !u.disabled), u.disabled ? "Account enabled" : "Account disabled")}>{u.disabled ? "Enable" : "Disable"}</button>
                      <button className="text-btn" style={{ marginLeft: 14, color: "var(--sale)" }} onClick={() => { if (confirm(`Delete the account ${u.email}? Their orders stay.`)) act(removeUser(u.id), "Account deleted"); }}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form className="panel" style={{ maxWidth: 640 }} onSubmit={async (e) => {
        e.preventDefault();
        const error = await createUser(f);
        act(error, `Account created for ${f.email}`);
        if (!error) setF({ name: "", email: "", password: "", role: "admin" });
      }}>
        <h4>Add a staff account</h4>
        <div className="row">
          <div className="field"><label htmlFor="n-name">Name</label><input id="n-name" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></div>
          <div className="field"><label htmlFor="n-email">Email</label><input id="n-email" type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></div>
        </div>
        <div className="row">
          <div className="field"><label htmlFor="n-pw">Temporary password</label><input id="n-pw" type="password" className="input" autoComplete="new-password" minLength={8} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required /></div>
          <div className="field"><label htmlFor="n-role">Role</label>
            <select id="n-role" className="select" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as Role })}>
              {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (<option key={r} value={r}>{ROLE_LABEL[r]}</option>))}
            </select>
          </div>
        </div>
        <button className="btn btn-sm">Create account</button>
        <p className="small muted" style={{ marginTop: 12 }}>The account is created in this browser. Staff sign in on this device until a database is connected.</p>
      </form>
    </>
  );
}

function Settings() {
  const { orders, designs, removeSamples, showToast } = useStore();
  const { users } = useAuth();
  const [status, setStatus] = useState<{ payments: string; assistant: string; siteUrl: boolean } | null>(null);
  useEffect(() => { fetch("/api/status").then((r) => r.json()).then(setStatus).catch(() => setStatus(null)); }, []);
  const row = (label: string, ok: boolean | undefined, on: string, off: string) => (
    <tr><td>{label}</td><td>{ok === undefined ? "…" : ok ? <span className="pill ok">{on}</span> : <span className="pill warn">{off}</span>}</td></tr>
  );
  const exportData = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), orders, designs, users }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `sewasew-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <>
      <Head title="Settings" sub="What is switched on for this site, and the data kept in this browser." />
      <div className="grid-2" style={{ alignItems: "start", gap: 24 }}>
        <div className="panel">
          <h4>Site configuration</h4>
          <table className="table"><tbody>
            {row("Payments", status ? status.payments === "chapa" : undefined, "Chapa live", "Demo (no charge)")}
            {row("Chat assistant", status ? status.assistant === "gemini" : undefined, "Gemini", "Built-in FAQ answers")}
            {row("WhatsApp button", CONTACT.configured.whatsapp, "Connected", "Number not set")}
            {row("Telegram button", CONTACT.configured.telegram, "Connected", "Username not set")}
            {row("Contact email", CONTACT.configured.email, CONTACT.email, "Placeholder")}
            {row("Database", false, "Connected", "None: data stays in each browser")}
          </tbody></table>
          <p className="small muted" style={{ marginTop: 14 }}>Set these in Vercel → Project → Settings → Environment Variables: NEXT_PUBLIC_WHATSAPP_NUMBER (digits with country code), NEXT_PUBLIC_TELEGRAM_USERNAME, NEXT_PUBLIC_CONTACT_EMAIL, CHAPA_SECRET_KEY, GEMINI_API_KEY. Then redeploy.</p>
        </div>
        <div className="panel">
          <h4>Data in this browser</h4>
          <dl className="kv" style={{ marginBottom: 18 }}>
            <dt>Orders</dt><dd>{orders.length}</dd>
            <dt>Designs</dt><dd>{designs.length}</dd>
            <dt>Accounts</dt><dd>{users.length}</dd>
          </dl>
          <div className="edit-row">
            <button className="btn btn-sm" onClick={exportData}>Export as JSON</button>
            <button className="btn btn-sm btn-outline" onClick={() => { removeSamples(); showToast("Sample data removed"); }}>Remove sample data</button>
          </div>
          <p className="small muted" style={{ marginTop: 14 }}>Without a database, each browser keeps its own accounts and orders and staff cannot see orders placed on other devices. Connecting a database (for example Supabase/PostgreSQL, as the proposal plans) makes accounts, orders and tracking shared and secure.</p>
        </div>
      </div>
    </>
  );
}
