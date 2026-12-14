"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { occasionLabels, type Occasion, type Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import ProductCard from "./ProductCard";
import ProductArt from "./ProductArt";

type Key = "fabric" | "colour" | "size" | "occasion" | "craft" | "price";
const PRICE_BANDS = [
  { id: "u50", label: "Under $50", test: (p: number) => p < 50 },
  { id: "50-120", label: "$50 – $120", test: (p: number) => p >= 50 && p <= 120 },
  { id: "120-200", label: "$120 – $200", test: (p: number) => p > 120 && p <= 200 },
  { id: "o200", label: "Over $200", test: (p: number) => p > 200 },
];
const CRAFT_LABEL: Record<string, string> = { tibeb: "Tibeb", shemma: "Shemma weave", embroidery: "Embroidery", netela: "Netela gauze" };

export default function CollectionView({
  items,
  initial = {},
  showTiles = true,
  promo = true,
}: {
  items: Product[];
  initial?: Partial<Record<Key, string>> & { badge?: string };
  showTiles?: boolean;
  promo?: boolean;
}) {
  const { currency } = useStore();
  const [sel, setSel] = useState<Record<Key, string[]>>({
    fabric: initial.fabric ? [initial.fabric] : [],
    colour: initial.colour ? [initial.colour] : [],
    size: [], occasion: initial.occasion ? [initial.occasion] : [], craft: [], price: initial.price ? [initial.price] : [],
  });
  const [open, setOpen] = useState<Key | null>(null);
  const [sort, setSort] = useState("featured");
  const [tileMode, setTileMode] = useState<"fabric" | "style">("style");

  const options = useMemo(() => ({
    fabric: Array.from(new Set(items.map((p) => p.fabric))),
    colour: Array.from(new Set(items.flatMap((p) => p.colours.map((c) => c.name)))),
    size: Array.from(new Set(items.flatMap((p) => p.sizes))),
    occasion: Array.from(new Set(items.flatMap((p) => p.occasions))),
    craft: Array.from(new Set(items.map((p) => p.craft))),
    price: PRICE_BANDS.map((b) => b.id),
  }), [items]);

  const filtered = useMemo(() => {
    let r = items.filter((p) =>
      (!initial.badge || p.badges.includes(initial.badge as never)) &&
      (!sel.fabric.length || sel.fabric.includes(p.fabric)) &&
      (!sel.colour.length || p.colours.some((c) => sel.colour.includes(c.name))) &&
      (!sel.size.length || p.sizes.some((s) => sel.size.includes(s))) &&
      (!sel.occasion.length || p.occasions.some((o) => sel.occasion.includes(o))) &&
      (!sel.craft.length || sel.craft.includes(p.craft)) &&
      (!sel.price.length || PRICE_BANDS.some((b) => sel.price.includes(b.id) && b.test(p.price)))
    );
    if (sort === "low") r = [...r].sort((a, b) => a.price - b.price);
    if (sort === "high") r = [...r].sort((a, b) => b.price - a.price);
    if (sort === "rating") r = [...r].sort((a, b) => b.rating - a.rating);
    if (sort === "new") r = [...r].sort((a, b) => Number(b.badges.includes("New")) - Number(a.badges.includes("New")));
    return r;
  }, [items, sel, sort, initial.badge]);

  const toggle = (k: Key, v: string) => setSel((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }));
  const label = (k: Key, v: string) =>
    k === "occasion" ? occasionLabels[v as Occasion] : k === "price" ? PRICE_BANDS.find((b) => b.id === v)!.label : k === "craft" ? CRAFT_LABEL[v] : v;
  const active = Object.values(sel).flat().length;

  // Category tiles: by style (garment) or by fabric
  const tiles = tileMode === "style"
    ? Array.from(new Map(items.map((p) => [p.garment, p])).values()).map((p) => ({ key: p.garment, label: { kemis: "Kemis", dress: "Dresses", shirt: "Shirts", suit: "Suits", shawl: "Shawls & wraps", "kids-dress": "Girls", "kids-shirt": "Boys" }[p.garment], p, k: null as Key | null, v: "" }))
    : options.fabric.map((f) => ({ key: f, label: f, p: items.find((x) => x.fabric === f)!, k: "fabric" as Key, v: f }));

  return (
    <>
      {showTiles && tiles.length > 1 && (
        <>
          <div className="tabs" role="tablist">
            <button role="tab" aria-selected={tileMode === "fabric"} className={tileMode === "fabric" ? "on" : ""} onClick={() => setTileMode("fabric")}>Fabric</button>
            <button role="tab" aria-selected={tileMode === "style"} className={tileMode === "style" ? "on" : ""} onClick={() => setTileMode("style")}>Style</button>
          </div>
          <div className="cat-tiles">
            {tiles.map((t) => {
              const on = t.k ? sel.fabric.includes(t.v) : false;
              return (
                <Link key={t.key} href={t.k ? "#" : `/search?q=${encodeURIComponent(String(t.label).split(" ")[0])}`} className={`cat-tile ${on ? "on" : ""}`}
                  onClick={(e) => { if (t.k) { e.preventDefault(); toggle(t.k, t.v); } }}>
                  <div className="thumb"><ProductArt garment={t.p.garment} fabric={t.p.colours[0].hex} band={t.p.colours[0].band} /></div>
                  {t.label}
                </Link>
              );
            })}
          </div>
        </>
      )}

      <div className="filter-bar">
        {(["fabric", "craft", "occasion", "colour", "size", "price"] as Key[]).map((k) => (
          <button key={k} className={`chip ${sel[k].length ? "on" : ""}`} aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)}>
            {k}{sel[k].length ? ` (${sel[k].length})` : ""} ▾
          </button>
        ))}
        {active > 0 && (
          <button className="chip" onClick={() => setSel({ fabric: [], colour: [], size: [], occasion: [], craft: [], price: [] })}>Clear all</button>
        )}
        <select className="chip" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="featured">Sort: Featured</option>
          <option value="new">Newest</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
        <span className="count">{filtered.length} {filtered.length === 1 ? "product" : "products"}</span>
        {open && (
          <div className="filter-pop" role="dialog" aria-label={`Filter by ${open}`}>
            {options[open].map((v) => {
              const n = items.filter((p) =>
                open === "fabric" ? p.fabric === v : open === "colour" ? p.colours.some((c) => c.name === v) : open === "size" ? p.sizes.includes(v)
                : open === "occasion" ? p.occasions.includes(v as Occasion) : open === "craft" ? p.craft === v : PRICE_BANDS.find((b) => b.id === v)!.test(p.price)
              ).length;
              return (
                <label key={v} className="check">
                  <input type="checkbox" checked={sel[open].includes(v)} onChange={() => toggle(open, v)} />
                  {open === "colour" && <span className="dot" style={{ background: items.flatMap((p) => p.colours).find((c) => c.name === v)?.hex }} />}
                  {label(open, v)} <span className="muted small">({n})</span>
                </label>
              );
            })}
            <button className="btn btn-sm" onClick={() => setOpen(null)}>Show {filtered.length}</button>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="empty">No products match these filters. <button className="link" style={{ background: "none", border: 0 }} onClick={() => setSel({ fabric: [], colour: [], size: [], occasion: [], craft: [], price: [] })}>Clear filters</button></div>
      ) : (
        <div className="grid-4">
          {filtered.map((p, i) => (
            <FragmentWithPromo key={p.id} show={promo && i === 2 && filtered.length > 4}>
              <ProductCard p={p} initialColour={sel.colour.find((c) => p.colours.some((x) => x.name === c))} />
            </FragmentWithPromo>
          ))}
        </div>
      )}
      <p className="small muted" style={{ marginTop: 24 }}>Prices shown in {currency}, converted from US dollar prices at indicative rates.</p>
    </>
  );
}

function FragmentWithPromo({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <>
      {show && (
        <Link href="/looks" className="promo-tile">
          <span className="eyebrow" style={{ color: "#f0d9a0" }}>Complete outfits</span>
          <b>Save 10%</b>
          <span>when you shop the whole look</span>
          <span className="btn btn-light btn-sm" style={{ marginTop: 8 }}>Shop the look</span>
        </Link>
      )}
      {children}
    </>
  );
}
