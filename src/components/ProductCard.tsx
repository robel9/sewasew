"use client";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { formatPrice } from "@/lib/commerce";
import ProductArt from "./ProductArt";
import { HeartIcon } from "./Icons";

export default function ProductCard({ p, initialColour }: { p: Product; initialColour?: string }) {
  const { currency, wishlist, toggleWish, addToCart, showToast } = useStore();
  const start = Math.max(0, p.colours.findIndex((c) => c.name === initialColour));
  const [ci, setCi] = useState(start);
  const c = p.colours[ci];
  const wished = wishlist.includes(p.slug);
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  const badge = off ? `−${off}%` : p.badges[0];
  const oneSize = p.sizes.length === 1;

  return (
    <div className="card">
      <div className="card-media">
        {badge && <span className={`card-badge ${off ? "sale" : ""}`}>{badge}</span>}
        <button className={`card-wish ${wished ? "on" : ""}`} aria-label={wished ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={wished}
          onClick={() => { toggleWish(p.slug); showToast(wished ? "Removed from wishlist" : "Saved to wishlist"); }}>
          <HeartIcon size={17} filled={wished} />
        </button>
        <Link href={`/products/${p.slug}?colour=${encodeURIComponent(c.name)}`} aria-label={p.name}>
          <ProductArt garment={p.garment} fabric={c.hex} band={c.band} backdrop="#ECE7E0" scale={0.9} label={`${p.name} in ${c.name}`} />
          <span className="alt" aria-hidden><ProductArt garment={p.garment} fabric={c.hex} band={c.band} view="detail" label="" /></span>
        </Link>
        <div className="card-quick">
          {oneSize ? (
            <button className="btn btn-block btn-sm" onClick={() => addToCart({ productId: p.id, colour: c.name, size: p.sizes[0] })}>Add to bag</button>
          ) : (
            <Link className="btn btn-block btn-sm" href={`/products/${p.slug}?colour=${encodeURIComponent(c.name)}`}>Choose size</Link>
          )}
        </div>
      </div>
      <div className="swatches" role="radiogroup" aria-label="Colour">
        {p.colours.map((x, i) => (
          <button key={x.name} role="radio" aria-checked={i === ci} aria-label={x.name} title={x.name} className={i === ci ? "on" : ""} onClick={() => setCi(i)}>
            <span className="sw" style={{ background: x.hex }}><i style={{ background: x.band }} /></span>
          </button>
        ))}
      </div>
      <Link href={`/products/${p.slug}`} className="card-name">{p.name}</Link>
      <div className="price">
        {formatPrice(p.price, currency)}
        {p.compareAt && <s>{formatPrice(p.compareAt, currency)}</s>}
      </div>
    </div>
  );
}
