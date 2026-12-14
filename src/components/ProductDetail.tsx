"use client";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { allCountries, formatPrice, zoneFor } from "@/lib/commerce";
import ProductArt from "./ProductArt";
import SizeGuideTable from "./SizeGuideTable";
import { CloseIcon, HeartIcon, RulerIcon, ShieldIcon, TruckIcon } from "./Icons";

export default function ProductDetail({ p, initialColour }: { p: Product; initialColour?: string }) {
  const { currency, addToCart, wishlist, toggleWish, showToast } = useStore();
  const [ci, setCi] = useState(Math.max(0, p.colours.findIndex((c) => c.name === initialColour)));
  const [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0] : "");
  const [zoom, setZoom] = useState<number | null>(null);
  const [guide, setGuide] = useState(false);
  const [country, setCountry] = useState("United States");
  const [warn, setWarn] = useState(false);
  const c = p.colours[ci];
  const wished = wishlist.includes(p.slug);
  const zone = zoneFor(country);
  const views = ["front", "back", "detail", "fabric"] as const;

  const add = () => {
    if (!size) { setWarn(true); return; }
    addToCart({ productId: p.id, colour: c.name, size });
  };

  return (
    <div className="pdp">
      <div className="gallery">
        {views.map((v, i) => (
          <button key={v} className={`shot ${zoom === i ? "zoom" : ""}`} style={{ border: 0, padding: 0, background: "none" }} onClick={() => setZoom(zoom === i ? null : i)} aria-label={zoom === i ? "Zoom out" : `Zoom ${v} view`}>
            <ProductArt garment={p.garment} fabric={c.hex} band={c.band} view={v} label={`${p.name}, ${c.name}, ${v} view`} />
          </button>
        ))}
      </div>

      <div className="pdp-info">
        <div className="eyebrow">{p.badges.join(" · ") || p.fabric}</div>
        <h1>{p.name}</h1>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13 }}>
          <span className="stars" aria-label={`${p.rating} out of 5`}>{"★".repeat(Math.round(p.rating))}</span>
          <span className="muted">{p.rating.toFixed(1)} · {p.reviews.length} reviews</span>
        </div>
        <div className="price" style={{ fontSize: 22, margin: "14px 0" }}>
          {formatPrice(p.price, currency)}
          {p.compareAt && <><s style={{ fontSize: 16 }}>{formatPrice(p.compareAt, currency)}</s><span className="off">Save {Math.round((1 - p.price / p.compareAt) * 100)}%</span></>}
        </div>
        <p className="muted">{p.description}</p>

        <div className="opt-label"><span>Colour: <span style={{ fontWeight: 400, textTransform: "none" }}>{c.name}</span></span></div>
        <div className="colour-pick" role="radiogroup" aria-label="Colour">
          {p.colours.map((x, i) => (
            <button key={x.name} role="radio" aria-checked={i === ci} aria-label={x.name} title={x.name} className={i === ci ? "on" : ""} style={{ background: x.hex }} onClick={() => setCi(i)}>
              <i style={{ background: x.band }} />
            </button>
          ))}
        </div>

        {p.sizes.length > 1 && (
          <>
            <div className="opt-label">
              <span>Size{size && <span style={{ fontWeight: 400, textTransform: "none" }}>: {size}</span>}</span>
              <button onClick={() => setGuide(true)} style={{ background: "none", border: 0, textDecoration: "underline", fontSize: 12, display: "inline-flex", gap: 6, alignItems: "center" }}><RulerIcon size={14} /> Size guide</button>
            </div>
            <div className="sizes" role="radiogroup" aria-label="Size">
              {p.sizes.map((s) => (
                <button key={s} role="radio" aria-checked={size === s} className={size === s ? "on" : ""} onClick={() => { setSize(s); setWarn(false); }}>{s}</button>
              ))}
            </div>
            {warn && <p className="small" style={{ color: "var(--sale)", marginTop: 8 }}>Please choose a size.</p>}
            <p className="small muted" style={{ marginTop: 10 }}>Fit: {p.fit}</p>
          </>
        )}

        <div className="pdp-actions">
          <button className="btn" onClick={add}>Add to bag · {formatPrice(p.price, currency)}</button>
          <button className={`wish-btn ${wished ? "on" : ""}`} aria-pressed={wished} aria-label="Wishlist" onClick={() => { toggleWish(p.slug); showToast(wished ? "Removed from wishlist" : "Saved to wishlist"); }}>
            <HeartIcon filled={wished} />
          </button>
        </div>
        {p.stock < 12 && <p className="small" style={{ color: "var(--accent)" }}>Only {p.stock} left, handwoven in small batches.</p>}

        <div className="perks">
          <div>
            <TruckIcon />
            <span>
              Delivery to{" "}
              <select value={country} onChange={(e) => setCountry(e.target.value)} aria-label="Delivery country" style={{ border: 0, borderBottom: "1px solid", background: "transparent", fontWeight: 600 }}>
                {allCountries.map((x) => (<option key={x}>{x}</option>))}
              </select>
              : <b>{zone.days}</b>, {formatPrice(zone.rate, currency)} or free over {formatPrice(zone.freeOver, currency)}
              {zone.duties && <>. Import duties may apply, payable on delivery.</>}
            </span>
          </div>
          <div><ShieldIcon /><span>Secure payment through Chapa: cards, PayPal, telebirr, CBE Birr</span></div>
          <div><RulerIcon /><span>Unsure about fit? <Link href="/appointments" style={{ textDecoration: "underline" }}>Request made to measure</Link></span></div>
        </div>

        <div className="accordion">
          <details open><summary>Fabric & craft</summary><div>{p.fabric}. Made using <Link href={`/craft/${p.craft}`} style={{ textDecoration: "underline" }}>{p.craft}</Link>. SKU {p.id.toUpperCase()}-{c.name.slice(0, 3).toUpperCase()}.</div></details>
          <details><summary>Care</summary><div>{p.care}</div></details>
          <details><summary>Shipping & returns</summary><div>Ships from Addis Ababa within 2 working days. Returns within 30 days of delivery for unworn items. <Link href="/shipping-returns" style={{ textDecoration: "underline" }}>Full policy</Link>.</div></details>
        </div>
      </div>

      {guide && (
        <>
          <div className="overlay" onClick={() => setGuide(false)} />
          <div className="modal" role="dialog" aria-label="Size guide">
            <div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <h3>Size guide</h3>
                <button className="icon-btn" onClick={() => setGuide(false)} aria-label="Close"><CloseIcon /></button>
              </div>
              <SizeGuideTable kids={p.category === "kids"} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
