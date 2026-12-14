import Link from "next/link";
import ProductArt from "@/components/ProductArt";
import CraftCarousel from "@/components/CraftCarousel";

export const metadata = { title: "Our story", description: "The people and crafts behind Sewasew Design." };

export default function StoryPage() {
  return (
    <>
      <section className="hero" style={{ background: "#2B2420", color: "#f6efe3", minHeight: 480 }}>
        <div className="hero-copy">
          <div className="eyebrow" style={{ color: "#e6c877" }}>Our story</div>
          <h1>Rooted in craft.<br /><em>Built for tomorrow.</em></h1>
          <p style={{ maxWidth: 460, opacity: 0.85 }}>Sewasew means "grammar" in Amharic: the rules that make a language whole. We see Ethiopian dress the same way, a language of thread, pattern and occasion that we want to share with the world.</p>
        </div>
        <div className="hero-art"><ProductArt garment="kemis" fabric="#F3EADB" band="#9B2D2A" view="detail" /><ProductArt garment="kemis" fabric="#EDE4D3" band="#2F6B4F" view="fabric" /></div>
      </section>
      <section className="section container" style={{ maxWidth: 820 }}>
        <h2>The people behind the clothes</h2>
        <p className="muted">
          [Founding story supplied by Sewasew in Phase 4.] Our pieces are woven and embroidered by artisans in Ethiopia. We pay for the time handwork takes, and we name the crafts on every product page so you know how your clothes were made.
        </p>
        <div className="notice" style={{ margin: "24px 0" }}>
          Figures such as the number of artisans or years in business are shown here only once Sewasew confirms them, as the proposal requires.
        </div>
        <h3>Artisan profiles</h3>
        <div className="grid-3" style={{ marginTop: 16 }}>
          {["Weaver", "Embroiderer", "Tailor"].map((r, i) => (
            <div key={r}>
              <div className="tile" style={{ aspectRatio: "1" }}><ProductArt garment="shawl" fabric={["#F4ECDD", "#E2A73C", "#D8C3A0"][i]} band={["#2F6B4F", "#7A2E2A", "#2E3B5E"][i]} view="detail" /></div>
              <h4 style={{ margin: "10px 0 2px" }}>{r}</h4>
              <p className="small muted">Profile and portrait supplied by Sewasew.</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section" style={{ background: "var(--paper)" }}><div className="container"><CraftCarousel /></div></section>
      <section className="section container center">
        <h2>Wear the story</h2>
        <Link href="/collections/all" className="btn">Shop all</Link>
      </section>
    </>
  );
}
