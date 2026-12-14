"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { currencies, formatPrice, type CurrencyCode } from "@/lib/commerce";
import { products, searchProducts } from "@/lib/catalog";
import { ROLE_LABEL } from "@/lib/types";
import ProductArt from "./ProductArt";
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "./Icons";

interface Menu {
  label: string;
  href: string;
  byProduct: { label: string; href: string }[];
  byOccasion: { label: string; href: string }[];
  tiles: { label: string; href: string; slug: string; colour: number; bg: string }[];
}

const occ = [
  { label: "Wedding season", href: "/collections/wedding" },
  { label: "Holidays", href: "/collections/holiday" },
  { label: "Everyday", href: "/collections/everyday" },
  { label: "Church", href: "/search?q=church" },
  { label: "Design your own", href: "/design" },
];
const COLOURS = [
  { name: "Ivory", hex: "#F4ECDD" }, { name: "White", hex: "#FBF8F2" }, { name: "Saffron", hex: "#E2A73C" }, { name: "Maroon", hex: "#7A2E2A" },
  { name: "Indigo", hex: "#2E3B5E" }, { name: "Forest", hex: "#2F5A45" }, { name: "Sand", hex: "#D8C3A0" }, { name: "Sky", hex: "#BCD3E0" },
];

const MENUS: Menu[] = [
  {
    label: "Women", href: "/collections/women",
    byProduct: [{ label: "Shop all women", href: "/collections/women" }, { label: "New in", href: "/collections/new" }, { label: "Habesha kemis", href: "/search?q=kemis" }, { label: "Gowns & dresses", href: "/search?q=dress" }, { label: "Netela & shawls", href: "/collections/accessories" }, { label: "Sale", href: "/collections/sale" }],
    byOccasion: occ,
    tiles: [{ label: "Wedding", href: "/collections/wedding", slug: "lalibela-menen-dress", colour: 0, bg: "#B9AC98" }, { label: "Holiday", href: "/collections/holiday", slug: "meskel-daisy-dress", colour: 0, bg: "#A39684" }],
  },
  {
    label: "Men", href: "/collections/men",
    byProduct: [{ label: "Shop all men", href: "/collections/men" }, { label: "Tibeb shirts", href: "/search?q=shirt" }, { label: "Habesha suits", href: "/search?q=suit" }, { label: "Linen", href: "/search?q=linen" }, { label: "Gabi wraps", href: "/products/gabi-wrap" }, { label: "Sale", href: "/collections/sale" }],
    byOccasion: occ,
    tiles: [{ label: "The groom", href: "/products/simien-habesha-suit", slug: "simien-habesha-suit", colour: 1, bg: "#B9AC98" }, { label: "Everyday", href: "/collections/everyday", slug: "entoto-linen-shirt", colour: 0, bg: "#A39684" }],
  },
  {
    label: "Kids", href: "/collections/kids",
    byProduct: [{ label: "Shop all kids", href: "/collections/kids" }, { label: "Kids kemis", href: "/products/little-tsehay-kids-kemis" }, { label: "Kids shirts", href: "/products/kids-habesha-shirt" }, { label: "Family looks", href: "/looks/meskel-family" }],
    byOccasion: occ,
    tiles: [{ label: "Little Tsehay", href: "/products/little-tsehay-kids-kemis", slug: "little-tsehay-kids-kemis", colour: 1, bg: "#B9AC98" }, { label: "Family looks", href: "/looks/meskel-family", slug: "kids-habesha-shirt", colour: 0, bg: "#A39684" }],
  },
  {
    label: "Gifts", href: "/gifts",
    byProduct: [{ label: "Gift guide", href: "/gifts" }, { label: "For her", href: "/gifts?for=her" }, { label: "For him", href: "/gifts?for=him" }, { label: "For kids", href: "/gifts?for=kids" }, { label: "Under $50", href: "/gifts?price=50" }, { label: "Gift cards", href: "/gifts#giftcard" }],
    byOccasion: occ,
    tiles: [{ label: "Under $50", href: "/gifts?price=50", slug: "tana-tibeb-scarf", colour: 1, bg: "#B9AC98" }, { label: "Netela", href: "/products/netela-gauze-shawl", slug: "netela-gauze-shawl", colour: 1, bg: "#A39684" }],
  },
];
const LINKS = [
  { label: "Design your own", href: "/design" },
  { label: "Our story", href: "/story" },
  { label: "About", href: "/about" },
];
const POPULAR = ["Kemis", "Netela", "Wedding", "Tibeb shirt", "Kids", "Gift"];

export default function Header() {
  const { currency, setCurrency, cart, setCartOpen, wishlist } = useStore();
  const { user, isAdmin, signOut } = useAuth();
  const [open, setOpen] = useState<number | null>(null);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [account, setAccount] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const path = usePathname();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const accountRef = useRef<HTMLDivElement>(null);
  const home = path === "/";

  useEffect(() => { setOpen(null); setMobile(false); setSearch(false); setAccount(false); }, [path]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setSearch(false); setAccount(false); setMobile(false); } };
    const onClick = (e: MouseEvent) => { if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccount(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("mousedown", onClick); };
  }, []);

  const count = cart.reduce((s, l) => s + l.qty, 0);
  const results = q.trim().length > 1 ? searchProducts(q).slice(0, 5) : products.filter((p) => p.badges.includes("Bestseller")).slice(0, 5);
  const enter = (i: number) => { clearTimeout(timer.current); timer.current = setTimeout(() => { setOpen(i); setSearch(false); }, 120); };
  const leave = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(null), 180); };
  const solid = !home || scrolled || open !== null || search || account || mobile;
  const firstName = user?.name.split(" ")[0] ?? "";
  const doSignOut = () => { signOut(); setAccount(false); setMobile(false); router.push("/"); };

  return (
    <>
      <header className={`masthead ${home ? "home" : ""} ${solid ? "solid" : ""} ${scrolled ? "scrolled" : ""}`}>
        <div className="announce">
          Free worldwide shipping over {formatPrice(250, currency)} · Handwoven in Addis Ababa · Duties shown before you pay
        </div>
        <div className="header" onMouseLeave={leave}>
          <div className="container header-top">
            <div className="header-left">
              <button className="icon-btn mobile-only" aria-label="Open menu" onClick={() => setMobile(true)}><MenuIcon /></button>
              <button className="tool-link desktop-only" aria-expanded={search} onClick={() => { setSearch((s) => !s); setOpen(null); }}>
                <SearchIcon size={15} /> Search
              </button>
              <Link href="/track" className="tool-link desktop-only">Track order</Link>
              <button className="icon-btn mobile-only" aria-label="Search" onClick={() => setSearch((s) => !s)}><SearchIcon /></button>
            </div>
            <Link href="/" className="logo" aria-label="Sewasew Design home">
              Sewasew<small>Design · Addis Ababa</small>
            </Link>
            <div className="tools">
              <select className="currency desktop-only" value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)} aria-label="Currency">
                {Object.entries(currencies).map(([k, v]) => (<option key={k} value={k}>{v.label}</option>))}
              </select>
              <div ref={accountRef} style={{ position: "relative" }} className="desktop-only">
                {user ? (
                  <button className="tool-link" aria-expanded={account} aria-haspopup="menu" onClick={() => setAccount((a) => !a)}>
                    <UserIcon size={15} /> {firstName}
                  </button>
                ) : (
                  <Link href={`/sign-in${path && path !== "/" && path !== "/sign-in" ? `?next=${encodeURIComponent(path)}` : ""}`} className="tool-link">Sign in</Link>
                )}
                {account && user && (
                  <div className="menu-pop" role="menu">
                    <div className="who"><b>{user.name}</b>{user.email} · {ROLE_LABEL[user.role]}</div>
                    <Link href="/account" role="menuitem">My account</Link>
                    <Link href="/account?tab=orders" role="menuitem">Orders & tracking</Link>
                    <Link href="/account?tab=designs" role="menuitem">My designs</Link>
                    <Link href="/account?tab=profile" role="menuitem">Profile</Link>
                    {isAdmin && <Link href="/admin" role="menuitem">Admin dashboard</Link>}
                    <button role="menuitem" onClick={doSignOut}>Sign out</button>
                  </div>
                )}
              </div>
              <Link href={user ? "/account" : "/sign-in"} className="icon-btn mobile-only" aria-label={user ? "My account" : "Sign in"}><UserIcon /></Link>
              <Link href="/account?tab=wishlist" className="icon-btn desktop-only" aria-label={`Wishlist, ${wishlist.length} items`}>
                <HeartIcon size={17} />{wishlist.length > 0 && <span className="badge-count">{wishlist.length}</span>}
              </Link>
              <button className="tool-link desktop-only" aria-label={`Bag, ${count} items`} onClick={() => setCartOpen(true)}>Bag ({count})</button>
              <button className="icon-btn mobile-only" aria-label={`Bag, ${count} items`} onClick={() => setCartOpen(true)}>
                <BagIcon />{count > 0 && <span className="badge-count">{count}</span>}
              </button>
            </div>
          </div>
          <nav className="header-nav" aria-label="Main">
            {MENUS.map((m, i) => (
              <div key={m.label} onMouseEnter={() => enter(i)}>
                <Link href={m.href} className={`nav-link ${open === i || path.startsWith(m.href) ? "active" : ""}`} aria-expanded={open === i} onFocus={() => setOpen(i)}>
                  {m.label}
                </Link>
              </div>
            ))}
            {LINKS.map((l) => (
              <div key={l.href} onMouseEnter={() => enter(-1)}>
                <Link href={l.href} className={`nav-link ${path.startsWith(l.href) ? "active" : ""}`} onFocus={() => setOpen(null)}>{l.label}</Link>
              </div>
            ))}
          </nav>

          {open !== null && open >= 0 && (
            <div className="mega" onMouseEnter={() => clearTimeout(timer.current)}>
              <div className="container mega-grid">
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
                      <Link key={c.name} href={`/collections/${MENUS[open].href === "/gifts" ? "all" : MENUS[open].href.split("/").pop()}?colour=${c.name}`}>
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
                        <ProductArt garment={p.garment} fabric={c.hex} band={c.band} backdrop={t.bg} scale={0.82} />
                        <span className="tile-label">{t.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {search && (
            <div className="search-panel">
              <div className="container">
                <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`); }}>
                  <SearchIcon size={20} />
                  <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search kemis, netela, tibeb…" aria-label="Search products" />
                  <button type="button" className="icon-btn" aria-label="Close search" onClick={() => setSearch(false)}><CloseIcon /></button>
                </form>
                <div className="chips-line">
                  {POPULAR.map((p) => (<Link key={p} href={`/search?q=${encodeURIComponent(p)}`}>{p}</Link>))}
                </div>
                {results.length > 0 && (
                  <>
                    <div className="eyebrow" style={{ marginTop: 26, marginBottom: 0 }}>{q.trim().length > 1 ? "Suggestions" : "Most loved"}</div>
                    <div className="suggest-row">
                      {results.map((p) => (
                        <Link key={p.id} href={`/products/${p.slug}`}>
                          <div className="thumb"><ProductArt garment={p.garment} fabric={p.colours[0].hex} band={p.colours[0].band} backdrop="#EFEBE5" /></div>
                          <span>{p.name}</span>
                          <span className="muted">{formatPrice(p.price, currency)}</span>
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {mobile && (
        <>
          <div className="overlay" onClick={() => setMobile(false)} />
          <nav className="mobile-nav" aria-label="Mobile">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <span className="logo" style={{ fontSize: 20 }}>Sewasew</span>
              <button className="icon-btn" aria-label="Close menu" onClick={() => setMobile(false)}><CloseIcon /></button>
            </div>
            {MENUS.map((m) => (<Link key={m.label} href={m.href}>{m.label}</Link>))}
            <Link href="/collections/sale">Sale</Link>
            {LINKS.map((l) => (<Link key={l.href} href={l.href}>{l.label}</Link>))}
            <Link href="/looks">Shop the look</Link>
            <Link href="/track">Track order</Link>
            {user ? (
              <>
                <Link href="/account">My account · {firstName}</Link>
                {isAdmin && <Link href="/admin">Admin dashboard</Link>}
                <button className="m-link" onClick={doSignOut}>Sign out</button>
              </>
            ) : (
              <Link href="/sign-in">Sign in / Create account</Link>
            )}
            <div className="field" style={{ marginTop: 24 }}>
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
