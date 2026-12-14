"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { currencies, formatPrice, type CurrencyCode } from "@/lib/commerce";
import { products, searchProducts } from "@/lib/catalog";
import ProductArt from "./ProductArt";
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "./Icons";

interface Menu {
  label: string;
  href: string;
  sub: { label: string; href: string }[];
  byProduct: { label: string; href: string }[];
  byOccasion: { label: string; href: string }[];
  tiles: { label: string; href: string; slug: string; colour: number }[];
}

const occ = [
  { label: "Wedding season", href: "/collections/wedding" },
  { label: "Holidays", href: "/collections/holiday" },
  { label: "Everyday", href: "/collections/everyday" },
  { label: "Church", href: "/search?q=church" },
  { label: "Gifting", href: "/gifts" },
];
const COLOURS = [
  { name: "Ivory", hex: "#F4ECDD" }, { name: "White", hex: "#FBF8F2" }, { name: "Saffron", hex: "#E2A73C" }, { name: "Maroon", hex: "#7A2E2A" },
  { name: "Indigo", hex: "#2E3B5E" }, { name: "Forest", hex: "#2F5A45" }, { name: "Sand", hex: "#D8C3A0" }, { name: "Sky", hex: "#BCD3E0" },
];

const MENUS: Menu[] = [
  {
    label: "Women", href: "/collections/women",
    sub: [{ label: "New in", href: "/collections/new" }, { label: "Habesha kemis", href: "/search?q=kemis" }, { label: "Dresses", href: "/search?q=dress" }, { label: "Netela", href: "/collections/accessories" }, { label: "Sale", href: "/collections/sale" }],
    byProduct: [{ label: "Shop all women", href: "/collections/women" }, { label: "Habesha kemis", href: "/search?q=kemis" }, { label: "Gowns & dresses", href: "/search?q=dress" }, { label: "Netela & shawls", href: "/collections/accessories" }, { label: "Bestsellers", href: "/collections/all?badge=Bestseller" }],
    byOccasion: occ,
    tiles: [{ label: "Wedding", href: "/collections/wedding", slug: "lalibela-menen-dress", colour: 0 }, { label: "Holiday", href: "/collections/holiday", slug: "meskel-daisy-dress", colour: 0 }],
  },
  {
    label: "Men", href: "/collections/men",
    sub: [{ label: "New in", href: "/collections/new" }, { label: "Tibeb shirts", href: "/search?q=shirt" }, { label: "Habesha suits", href: "/search?q=suit" }, { label: "Gabi", href: "/products/gabi-wrap" }, { label: "Sale", href: "/collections/sale" }],
    byProduct: [{ label: "Shop all men", href: "/collections/men" }, { label: "Tibeb shirts", href: "/search?q=shirt" }, { label: "Habesha suits", href: "/search?q=suit" }, { label: "Linen", href: "/search?q=linen" }, { label: "Gabi wraps", href: "/products/gabi-wrap" }],
    byOccasion: occ,
    tiles: [{ label: "The groom", href: "/products/simien-habesha-suit", slug: "simien-habesha-suit", colour: 1 }, { label: "Everyday", href: "/collections/everyday", slug: "entoto-linen-shirt", colour: 0 }],
  },
  {
    label: "Kids", href: "/collections/kids",
    sub: [{ label: "Girls", href: "/search?q=kids kemis" }, { label: "Boys", href: "/search?q=kids shirt" }, { label: "Family looks", href: "/looks/meskel-family" }],
    byProduct: [{ label: "Shop all kids", href: "/collections/kids" }, { label: "Kids kemis", href: "/products/little-tsehay-kids-kemis" }, { label: "Kids shirts", href: "/products/kids-habesha-shirt" }],
    byOccasion: occ,
    tiles: [{ label: "Little Tsehay", href: "/products/little-tsehay-kids-kemis", slug: "little-tsehay-kids-kemis", colour: 1 }, { label: "Family looks", href: "/looks/meskel-family", slug: "kids-habesha-shirt", colour: 0 }],
  },
  {
    label: "Gifting", href: "/gifts",
    sub: [{ label: "For her", href: "/gifts?for=her" }, { label: "For him", href: "/gifts?for=him" }, { label: "For kids", href: "/gifts?for=kids" }, { label: "Under $50", href: "/gifts?price=50" }, { label: "Gift cards", href: "/gifts#giftcard" }],
    byProduct: [{ label: "Gift guide", href: "/gifts" }, { label: "Netela", href: "/products/netela-gauze-shawl" }, { label: "Scarves", href: "/products/tana-tibeb-scarf" }, { label: "Gift cards", href: "/gifts#giftcard" }],
    byOccasion: occ,
    tiles: [{ label: "Under $50", href: "/gifts?price=50", slug: "tana-tibeb-scarf", colour: 1 }, { label: "For family home", href: "/gifts", slug: "netela-gauze-shawl", colour: 1 }],
  },
];

export default function Header() {
  const { currency, setCurrency, cart, setCartOpen, wishlist } = useStore();
  const [open, setOpen] = useState<number | null>(null);
  const [mobile, setMobile] = useState(false);
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const router = useRouter();
  const path = usePathname();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => { setOpen(null); setMobile(false); setFocus(false); }, [path]);

  const count = cart.reduce((s, l) => s + l.qty, 0);
  const results = q.length > 1 ? searchProducts(q).slice(0, 5) : [];
  const enter = (i: number) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(i), 120); };
  const leave = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(null), 160); };

  return (
    <>
      <div className="announce">
        Free worldwide shipping over <b>{formatPrice(250, currency)}</b> · Handwoven in Ethiopia · Duties shown before you pay
      </div>
      <header className="header" onMouseLeave={leave}>
        <div className="container header-main">
          <nav className="nav desktop-only" aria-label="Main">
            {MENUS.map((m, i) => (
              <div key={m.label} onMouseEnter={() => enter(i)}>
                <Link href={m.href} className={`nav-link ${open === i ? "active" : ""}`} aria-expanded={open === i} onFocus={() => setOpen(i)}>
                  {m.label}
                </Link>
              </div>
            ))}
            <div onMouseEnter={() => enter(-1)}>
              <Link href="/collections/sale" className="nav-link sale">Sale</Link>
            </div>
            <div onMouseEnter={() => enter(-1)}>
              <Link href="/story" className="nav-link">Our story</Link>
            </div>
          </nav>
          <button className="icon-btn mobile-only" aria-label="Open menu" onClick={() => setMobile(true)}><MenuIcon /></button>
          <Link href="/" className="logo" aria-label="Sewasew Design home">
            Sewasew<small>Design · Addis Ababa</small>
          </Link>
          <div className="tools">
            <form
              className="search-box desktop-only"
              role="search"
              onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`); }}
            >
              <SearchIcon size={16} />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onFocus={() => setFocus(true)}
                onBlur={() => setTimeout(() => setFocus(false), 150)}
                placeholder="Search kemis, netela…"
                aria-label="Search products"
              />
              {focus && results.length > 0 && (
                <div className="suggest">
                  {results.map((p) => (
                    <Link key={p.id} href={`/products/${p.slug}`}>
                      <ProductArt garment={p.garment} fabric={p.colours[0].hex} band={p.colours[0].band} />
                      <span>{p.name}</span>
                      <b>{formatPrice(p.price, currency)}</b>
                    </Link>
                  ))}
                </div>
              )}
            </form>
            <Link href="/search" className="icon-btn mobile-only" aria-label="Search"><SearchIcon /></Link>
            <select className="currency desktop-only" value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)} aria-label="Currency">
              {Object.entries(currencies).map(([k, v]) => (<option key={k} value={k}>{v.label}</option>))}
            </select>
            <Link href="/account" className="icon-btn desktop-only" aria-label="Account"><UserIcon /></Link>
            <Link href="/account#wishlist" className="icon-btn" aria-label={`Wishlist, ${wishlist.length} items`}>
              <HeartIcon />{wishlist.length > 0 && <span className="badge-count">{wishlist.length}</span>}
            </Link>
            <button className="icon-btn" aria-label={`Bag, ${count} items`} onClick={() => setCartOpen(true)}>
              <BagIcon />{count > 0 && <span className="badge-count">{count}</span>}
            </button>
          </div>
        </div>

        {open !== null && open >= 0 && (
          <div className="mega" onMouseEnter={() => clearTimeout(timer.current)}>
            <div className="container">
              <div className="mega-sub">
                {MENUS[open].sub.map((s) => (<Link key={s.label} href={s.href}>{s.label}</Link>))}
              </div>
              <div className="mega-grid">
                <div className="mega-col">
                  <h4>Shop by product</h4>
                  {MENUS[open].byProduct.map((s) => (<Link key={s.label} href={s.href}>{s.label}</Link>))}
                </div>
                <div className="mega-col">
                  <h4>Shop by occasion</h4>
                  {MENUS[open].byOccasion.map((s) => (<Link key={s.label} href={s.href}>{s.label}</Link>))}
                </div>
                <div className="mega-col">
                  <h4>Shop by colour</h4>
                  <div className="swatch-grid">
                    {COLOURS.map((c) => (
                      <Link key={c.name} href={`/collections/${MENUS[open].href.split("/").pop() === "gifts" ? "all" : MENUS[open].href.split("/").pop()}?colour=${c.name}`}>
                        <span className="dot" style={{ background: c.hex }} /> {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="mega-tiles">
                  {MENUS[open].tiles.map((t) => {
                    const p = products.find((x) => x.slug === t.slug)!;
                    const c = p.colours[t.colour] ?? p.colours[0];
                    return (
                      <Link key={t.label} href={t.href} className="tile" style={{ aspectRatio: "4 / 3" }}>
                        <ProductArt garment={p.garment} fabric={c.hex} band={c.band} backdrop="#D9C6A5" />
                        <span className="tile-label">{t.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {mobile && (
        <>
          <div className="overlay" onClick={() => setMobile(false)} />
          <nav className="mobile-nav" aria-label="Mobile">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span className="logo" style={{ fontSize: 24 }}>Sewasew</span>
              <button className="icon-btn" aria-label="Close menu" onClick={() => setMobile(false)}><CloseIcon /></button>
            </div>
            {MENUS.map((m) => (<Link key={m.label} href={m.href}>{m.label}</Link>))}
            <Link href="/collections/sale" style={{ color: "var(--sale)" }}>Sale</Link>
            <Link href="/looks">Shop the look</Link>
            <Link href="/story">Our story & craft</Link>
            <Link href="/account">Account</Link>
            <Link href="/size-guide">Size guide</Link>
            <Link href="/contact">Contact</Link>
            <div className="field" style={{ marginTop: 20 }}>
              <label htmlFor="m-cur">Currency</label>
              <select id="m-cur" className="select" value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)}>
                {Object.entries(currencies).map(([k, v]) => (<option key={k} value={k}>{v.label}</option>))}
              </select>
            </div>
          </nav>
        </>
      )}
    </>
  );
}
