import Link from "next/link";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import LookFeature from "@/components/LookFeature";
import ProductArt from "@/components/ProductArt";
import CraftCarousel from "@/components/CraftCarousel";
import { getProduct, looks, products } from "@/lib/catalog";
import { BRAND } from "@/lib/brand";
import { ChatIcon, PenIcon, TruckIcon } from "@/components/Icons";

const OCCASIONS = [
  { label: "Wedding", sub: "For the couple & every guest", href: "/collections/wedding", slug: "lalibela-menen-dress", c: 1, bg: "#9C8F80" },
  { label: "Holidays", sub: "Genna · Timkat · Meskel", href: "/collections/holiday", slug: "meskel-daisy-dress", c: 0, bg: "#8F8574" },
  { label: "Church", sub: "Netela & white", href: "/search?q=church", slug: "netela-gauze-shawl", c: 0, bg: "#8C949A" },
];

export default function Home() {
  // Newest first, then bestsellers, then everything else, so the row is always full (8 pieces).
  const rank = (p: (typeof products)[number]) => (p.badges.includes("New") ? 0 : p.badges.includes("Bestseller") ? 1 : 2);
  const newIn = products.map((p, i) => ({ p, i })).sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i).slice(0, 8).map(({ p }) => p);
  const women = getProduct("axum-tibeb-kemis")!;
  const men = getProduct("simien-habesha-suit")!;
  return (
    <>
      <Hero />

      <section className="motto-band">
        <span className="eyebrow">Sewasew Design · {BRAND.city}</span>
        <h2 className="motto">{BRAND.motto}</h2>
        <p>{BRAND.mottoSub}</p>
        <div className="cta-row" style={{ justifyContent: "center" }}>
          <Link href="/design" className="btn">Design your own</Link>
          <Link href="/story" className="link">Read our story</Link>
        </div>
      </section>

      <section className="duo" aria-label="Shop women and men">
        <Link href="/collections/women" className="tile">
          <ProductArt garment={women.garment} fabric={women.colours[1].hex} band={women.colours[1].band} backdrop="#A79B8B" scale={0.78} label="Women" />
          <div className="tile-copy"><h3>Women</h3><span className="link">Shop women</span></div>
        </Link>
        <Link href="/collections/men" className="tile">
          <ProductArt garment={men.garment} fabric={men.colours[0].hex} band={men.colours[0].band} backdrop="#8E8579" scale={0.78} label="Men" />
          <div className="tile-copy"><h3>Men</h3><span className="link">Shop men</span></div>
        </Link>
      </section>

      <section className="section container">
        <div className="section-head centered">
          <span className="eyebrow">New arrivals</span>
          <h2>Fresh from the loom</h2>
          <Link href="/collections/new" className="link">View all</Link>
        </div>
        <div className="grid-4">
          {newIn.map((p) => (<ProductCard key={p.id} p={p} />))}
        </div>
      </section>

      <section className="split" aria-label="Design your own">
        <div className="art">
          <ProductArt garment="kemis" fabric="#F4ECDD" band="#9B2D2A" pattern="meskel" embroidery="adey" sleeve="three-quarter" backdrop="#CFC6BA" scale={0.8} label="A kemis designed with the Sewasew builder" />
        </div>
        <div className="copy">
          <span className="eyebrow">Design your own</span>
          <h2>Your dress. <em>Your tibeb.</em></h2>
          <p className="lede">Choose the garment, the fabric colour, the woven pattern and the embroidery. Watch it come together as you go, then send it with your measurements. Our atelier replies with a quote before a single thread is woven.</p>
          <ol className="small muted" style={{ paddingLeft: 18, margin: "0 0 28px", lineHeight: 2 }}>
            <li>Choose a garment and fabric</li>
            <li>Pick your tibeb pattern and thread</li>
            <li>Add embroidery and your measurements</li>
            <li>Receive a quote, then follow it on the tracker</li>
          </ol>
          <Link href="/design" className="btn">Start designing</Link>
        </div>
      </section>

      <section className="section container">
        <div className="section-head centered">
          <span className="eyebrow">Shop by occasion</span>
          <h2>Dressed for every celebration</h2>
        </div>
        <div className="trio">
          {OCCASIONS.map((o) => {
            const p = getProduct(o.slug)!;
            const c = p.colours[o.c] ?? p.colours[0];
            return (
              <Link key={o.label} href={o.href} className="tile">
                <ProductArt garment={p.garment} fabric={c.hex} band={c.band} backdrop={o.bg} scale={0.8} label={o.label} />
                <div className="tile-copy"><h3>{o.label}</h3><span className="small">{o.sub}</span></div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container" style={{ paddingBottom: "clamp(64px, 8vw, 120px)" }}>
        <div className="section-head centered">
          <span className="eyebrow">Complete outfits</span>
          <h2>Shop the look</h2>
          <Link href="/looks" className="link">All looks</Link>
        </div>
        <LookFeature look={looks[0]} showTitle={false} />
      </section>

      <section className="split reverse" aria-label="Our story">
        <div className="art">
          <ProductArt garment="kemis" fabric="#F3EADB" band="#2F6B4F" view="detail" label="Close-up of woven tibeb" />
        </div>
        <div className="copy">
          <span className="eyebrow">From {BRAND.city}</span>
          <h2>Rooted in craft. <em>Made to be worn.</em></h2>
          <p className="lede">Sewasew works with weavers and embroiderers to bring Ethiopian clothing to customers wherever they live. Every piece carries the hand of the person who made it.</p>
          {/* Proposal: only figures Sewasew can state accurately. */}
          <div className="figures">
            <div><b>Handwoven</b><span>on traditional pit looms</span></div>
            <div><b>Worldwide</b><span>shipping from {BRAND.city}</span></div>
          </div>
          <div className="cta-row">
            <Link href="/story" className="btn btn-outline">Our story</Link>
            <Link href="/about" className="link">About Sewasew</Link>
          </div>
        </div>
      </section>

      <section className="section container">
        <CraftCarousel />
      </section>

      <section className="container" style={{ paddingBottom: "clamp(64px, 8vw, 110px)" }}>
        <div className="values">
          <div>
            <TruckIcon size={22} />
            <h3 style={{ marginTop: 14 }}>Worldwide, tracked</h3>
            <p className="small muted">Duties shown before you pay. Follow every step on the <Link href="/track" className="u">delivery tracker</Link>.</p>
          </div>
          <div>
            <PenIcon size={22} />
            <h3 style={{ marginTop: 14 }}>Made for you</h3>
            <p className="small muted">Design your own piece or <Link href="/appointments" className="u">book a fitting</Link> in {BRAND.city}.</p>
          </div>
          <div>
            <ChatIcon size={22} />
            <h3 style={{ marginTop: 14 }}>Talk to us</h3>
            <p className="small muted">Chat on WhatsApp or Telegram, or ask our assistant in English, Amharic or Afaan Oromoo.</p>
          </div>
          <div>
            <span style={{ fontFamily: "var(--font-serif)", fontSize: 22, lineHeight: 1 }}>30</span>
            <h3 style={{ marginTop: 14 }}>Day returns</h3>
            <p className="small muted">Unworn pieces back within 30 days. <Link href="/shipping-returns" className="u">Details</Link>.</p>
          </div>
        </div>
      </section>
    </>
  );
}
