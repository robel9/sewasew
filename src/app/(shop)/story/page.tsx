import Link from "next/link";
import ProductArt from "@/components/ProductArt";
import CraftCarousel from "@/components/CraftCarousel";
import { BRAND } from "@/lib/brand";

export const metadata = { title: "Our story", description: "The name, the loom and the people behind Sewasew Design." };

// Founding story, portraits and any figures are supplied and approved by Sewasew (Phase 4).
const CHAPTERS = [
  { n: "01", title: "The name", text: `${BRAND.meaning} We see Ethiopian dress the same way: a language of thread, pattern and occasion, with its own rules for weddings, holidays, church and everyday life. Sewasew exists to keep that language spoken, at home and abroad.` },
  { n: "02", title: "The loom", text: "Shemma is cotton cloth woven on traditional pit looms. The weaver sits at the edge of the loom and works the pedals below; a few metres take a day. The slight irregularity in the weave is the mark of a hand, not a fault." },
  { n: "03", title: "The pattern", text: "Tibeb is the woven border that makes a kemis a kemis. Each band is built up thread by thread in coloured yarn. Families recognise their region, their church and their celebrations in the patterns, and every Sewasew piece names its craft." },
  { n: "04", title: "The people", text: "Our pieces are woven, embroidered and tailored by artisans in Ethiopia. We pay for the time handwork takes, and we want you to know who made your clothes: artisan profiles will live here." },
  { n: "05", title: "Today", text: `Ethiopian families live all over the world now. Sewasew ships from ${BRAND.city} with prices in your currency and duties shown up front, and with our design-your-own atelier you can still have a piece made just for you, the way it has always been done at home.` },
];

export default function StoryPage() {
  return (
    <>
      <section className="page-hero">
        <div className="art">
          <ProductArt garment="kemis" fabric="#F3EADB" band="#9B2D2A" view="detail" label="Close-up of a red tibeb band" />
          <ProductArt garment="shawl" fabric="#FBF8F2" band="#C59A3D" backdrop="#8F8574" scale={0.8} label="Netela shawl" />
        </div>
        <div className="caption">
          <span className="eyebrow">Our story</span>
          <h1>Rooted in craft. <em>Built for tomorrow.</em></h1>
        </div>
      </section>

      <section className="section container" style={{ maxWidth: 1040 }}>
        {CHAPTERS.map((c) => (
          <div className="chapter" key={c.n}>
            <div className="n">{c.n}</div>
            <div>
              <h2 style={{ fontSize: 32 }}>{c.title}</h2>
              <p className="lede" style={{ maxWidth: 680 }}>{c.text}</p>
            </div>
          </div>
        ))}
        <p className="demo-note" style={{ marginTop: 24 }}>Founding story, artisan portraits and figures are added once Sewasew supplies and approves them.</p>
      </section>

      <section className="container" style={{ paddingBottom: "clamp(64px, 8vw, 120px)" }}>
        <div className="section-head centered">
          <span className="eyebrow">The makers</span>
          <h2>The hands behind the cloth</h2>
        </div>
        <div className="trio">
          {[
            { r: "The weaver", f: "#F4ECDD", b: "#2F6B4F" },
            { r: "The embroiderer", f: "#E2A73C", b: "#7A2E2A" },
            { r: "The tailor", f: "#D8C3A0", b: "#2E3B5E" },
          ].map((x) => (
            <div key={x.r} className="tile">
              <ProductArt garment="shawl" fabric={x.f} band={x.b} view="detail" label={x.r} />
              <div className="tile-copy"><h3>{x.r}</h3><span className="small">Portrait and profile to come</span></div>
            </div>
          ))}
        </div>
      </section>

      <section className="section" style={{ background: "var(--paper)" }}>
        <div className="container"><CraftCarousel /></div>
      </section>

      <section className="motto-band">
        <span className="eyebrow">Wear the story</span>
        <h2 className="motto">{BRAND.motto}</h2>
        <div className="cta-row" style={{ justifyContent: "center" }}>
          <Link href="/collections/all" className="btn">Shop all</Link>
          <Link href="/design" className="btn btn-outline">Design your own</Link>
          <Link href="/about" className="link">About Sewasew</Link>
        </div>
      </section>
    </>
  );
}
