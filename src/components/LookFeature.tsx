"use client";
import Link from "next/link";
import { Fragment, useState } from "react";
import { lookProducts, type Look } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { formatPrice } from "@/lib/commerce";
import ProductArt from "./ProductArt";

const LAYOUT = [
  { left: 0, top: 0, w: 58, h: 100 },
  { left: 58, top: 0, w: 42, h: 50 },
  { left: 58, top: 50, w: 42, h: 50 },
];

export default function LookFeature({ look, showTitle = true }: { look: Look; showTitle?: boolean }) {
  const items = lookProducts(look);
  const { currency, addMany, addWishes, showToast } = useStore();
  const [active, setActive] = useState<number | null>(null);
  const [sizes, setSizes] = useState(() => items.map((p) => (p.sizes.includes("M") ? "M" : p.sizes[0])));
  const full = items.reduce((s, p) => s + p.price, 0);
  const bundle = full * (1 - look.bundleDiscount);

  return (
    <div className="look">
      <div className="look-photo" style={{ background: `linear-gradient(135deg, ${look.backdrop[0]}, ${look.backdrop[1]})` }}>
        {items.map((p, i) => {
          const L = LAYOUT[i];
          const c = p.colours[0];
          return (
            <div key={p.id} style={{ position: "absolute", left: `${L.left}%`, top: `${L.top}%`, width: `${L.w}%`, height: `${L.h}%`, padding: 6 }}>
              <div style={{ width: "100%", height: "100%", borderRadius: 3, overflow: "hidden" }}>
                <ProductArt garment={p.garment} fabric={c.hex} band={c.band} backdrop={look.backdrop[0]} className="cover-svg" label={p.name} />
              </div>
            </div>
          );
        })}
        {items.map((p, i) => {
          const L = LAYOUT[i];
          const x = L.left + L.w / 2, y = L.top + L.h * 0.55;
          return (
            <Fragment key={p.id}>
              <button className={`hotspot ${active === i ? "on" : ""}`} style={{ left: `${x}%`, top: `${y}%` }} aria-label={`Show ${p.name}`} onClick={() => setActive(active === i ? null : i)} />
              {active === i && (
                <div className="hotspot-tip" style={{ left: `${x}%`, top: `${y}%` }}>
                  <b>{p.name}</b>
                  <div>{formatPrice(p.price * (1 - look.bundleDiscount), currency)} in this look</div>
                  <Link className="link" href={`/products/${p.slug}`}>View piece</Link>
                </div>
              )}
            </Fragment>
          );
        })}
      </div>
      <div className="look-panel">
        {showTitle && <div className="eyebrow">Shop the look</div>}
        <h2 className="h-md" style={{ margin: "6px 0 2px" }}>{look.title}</h2>
        <p className="muted small">{look.subtitle}. Buy the outfit together and save {Math.round(look.bundleDiscount * 100)}%.</p>
        <div>
          {items.map((p, i) => (
            <div key={p.id} className={`look-item ${active === i ? "on" : ""}`} onMouseEnter={() => setActive(i)}>
              <div>
                <Link href={`/products/${p.slug}`} style={{ fontWeight: 500 }}>{p.name}</Link>
                <div className="price" style={{ marginTop: 4 }}>
                  {formatPrice(p.price * (1 - look.bundleDiscount), currency)} <s>{formatPrice(p.price, currency)}</s>
                </div>
                {p.sizes.length > 1 && (
                  <select className="select" style={{ height: 34, width: 110, marginTop: 8, fontSize: 13 }} value={sizes[i]} aria-label={`Size for ${p.name}`}
                    onChange={(e) => setSizes((s) => s.map((x, j) => (j === i ? e.target.value : x)))}>
                    {p.sizes.map((s) => (<option key={s}>{s}</option>))}
                  </select>
                )}
              </div>
              <div className="thumb"><ProductArt garment={p.garment} fabric={p.colours[0].hex} band={p.colours[0].band} /></div>
            </div>
          ))}
        </div>
        <div className="look-total"><s>{formatPrice(full, currency)}</s>{formatPrice(bundle, currency)}</div>
        <div className="look-actions">
          <button className="btn" onClick={() => addMany(items.map((p, i) => ({ productId: p.id, colour: p.colours[0].name, size: sizes[i], lookSlug: look.slug })))}>Add all to bag</button>
          <button className="btn btn-outline" onClick={() => { addWishes(items.map((p) => p.slug)); showToast("Look saved to wishlist"); }}>Wishlist all</button>
        </div>
      </div>
    </div>
  );
}

