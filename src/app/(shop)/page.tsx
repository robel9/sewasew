import Link from "next/link";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import LookFeature from "@/components/LookFeature";
import ProductArt from "@/components/ProductArt";
import CraftCarousel from "@/components/CraftCarousel";
import Newsletter from "@/components/Newsletter";
import { getProduct, looks, products } from "@/lib/catalog";

const OCCASIONS = [
  { label: "Wedding", sub: "For the couple & guests", href: "/collections/wedding", slug: "lalibela-menen-dress", c: 1, bg: "#D9C2A5" },
  { label: "Holidays", sub: "Genna · Timkat · Meskel", href: "/collections/holiday", slug: "meskel-daisy-dress", c: 0, bg: "#C9B48A" },
  { label: "Church", sub: "Netela & white", href: "/search?q=church", slug: "netela-gauze-shawl", c: 0, bg: "#BFC9CF" },
  { label: "Everyday", sub: "Linen & light cotton", href: "/collections/everyday", slug: "awash-wrap-dress", c: 0, bg: "#D4C6B0" },
];

export default function Home() {
  const newIn = products.filter((p) => p.badges.includes("New")).concat(products.filter((p) => p.badges.includes("Bestseller"))).slice(0, 8);
  return (
    <>
      <Hero />

      <section className="section container">
        <div className="section-head">
          <div>
            <div className="eyebrow">Shop by occasion</div>
            <h2>Dressed for every celebration</h2>
          </div>
          <Link href="/collections/all" className="link">Shop all</Link>
        </div>
        <div className="grid-4">
          {OCCASIONS.map((o) => {
            const p = getProduct(o.slug)!;
            const c = p.colours[o.c];
            return (
              <Link key={o.label} href={o.href} className="tile occasion-tile">
                <ProductArt garment={p.garment} fabric={c.hex} band={c.band} backdrop={o.bg} label={o.label} />
                <span className="tile-sub">{o.sub}</span>
                <span className="tile-label">{o.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section container" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">New arrivals</div>
            <h2>Fresh from the loom</h2>
          </div>
          <Link href="/collections/new" className="link">View all new</Link>
        </div>
        <div className="grid-4">
          {newIn.map((p) => (<ProductCard key={p.id} p={p} />))}
        </div>
      </section>

      <section className="section container" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Complete outfits</div>
            <h2>Shop the look</h2>
          </div>
          <Link href="/looks" className="link">All looks</Link>
        </div>
        <LookFeature look={looks[0]} showTitle={false} />
      </section>

      <section className="section" style={{ background: "var(--paper)" }}>
        <div className="container">
          <CraftCarousel />
        </div>
      </section>

      <section className="section container">
        <div className="story">
          <div>
            <div className="eyebrow" style={{ color: "var(--accent)" }}>From Addis Ababa</div>
            <h2>Rooted in craft.<br /><em>Made to be worn.</em></h2>
            <p className="muted">
              Sewasew works with weavers and embroiderers to bring Ethiopian clothing to customers wherever they live. Every piece carries the hand of the person who made it.
            </p>
            {/* Proposal: only figures Sewasew can state accurately. Placeholders until confirmed. */}
            <div className="figures">
              <div><b>Handwoven</b><span>on traditional pit looms</span></div>
              <div><b>Worldwide</b><span>shipping from Addis Ababa</span></div>
            </div>
            <Link href="/story" className="btn">Read our story</Link>
          </div>
          <div className="tile" style={{ aspectRatio: "6 / 5" }}>
            <ProductArt garment="kemis" fabric="#F3EADB" band="#2F6B4F" view="detail" label="Close-up of woven tibeb" />
          </div>
        </div>
      </section>

      <section className="section container" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Gifting</div>
            <h2>Gifts for home and away</h2>
            <p className="muted" style={{ maxWidth: 520 }}>Sending love to family in Ethiopia, or celebrating a holiday abroad? Add a gift message and wrap at checkout.</p>
          </div>
          <Link href="/gifts" className="link">Gift guide</Link>
        </div>
        <div className="grid-4">
          {[
            { label: "For her", href: "/gifts?for=her", slug: "netela-gauze-shawl", c: 2, bg: "#E1CDB8" },
            { label: "For him", href: "/gifts?for=him", slug: "abbay-tibeb-shirt", c: 1, bg: "#C8B9A3" },
            { label: "For kids", href: "/gifts?for=kids", slug: "little-tsehay-kids-kemis", c: 1, bg: "#E4D3B0" },
            { label: "Under $50", href: "/gifts?price=50", slug: "tana-tibeb-scarf", c: 1, bg: "#D6C7B4" },
          ].map((g) => {
            const p = getProduct(g.slug)!;
            const c = p.colours[g.c];
            return (
              <Link key={g.label} href={g.href} className="tile occasion-tile">
                <ProductArt garment={p.garment} fabric={c.hex} band={c.band} backdrop={g.bg} label={g.label} />
                <span className="tile-sub">Explore</span>
                <span className="tile-label">{g.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 72 }}>
        <div className="service">
          <div className="service-copy">
            <div className="eyebrow" style={{ color: "#e6c877" }}>Personal service · complimentary</div>
            <h2 style={{ color: "#fff" }}>Made to measure</h2>
            <p style={{ maxWidth: 380, opacity: 0.8 }}>Send your measurements or book a fitting in Addis Ababa. Our team replies by WhatsApp, Telegram or email.</p>
            <Link href="/appointments" className="btn btn-light">Request a fitting</Link>
          </div>
          <div style={{ minHeight: 320 }}>
            <ProductArt garment="suit" fabric="#F4ECDD" band="#B8862E" backdrop="#8C7A63" label="Habesha suit" />
          </div>
        </div>
      </section>

      <Newsletter />
    </>
  );
}
