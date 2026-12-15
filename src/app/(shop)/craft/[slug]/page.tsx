import Link from "next/link";
import { notFound } from "next/navigation";
import ProductArt from "@/components/ProductArt";
import Photo from "@/components/Photo";
import { CRAFT_PHOTO } from "@/lib/photos";
import ProductCard from "@/components/ProductCard";
import { crafts, getCraft, products } from "@/lib/catalog";

export function generateStaticParams() {
  return crafts.map((c) => ({ slug: c.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCraft((await params).slug);
  return c ? { title: c.title, description: c.tagline } : {};
}

export default async function CraftPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCraft((await params).slug);
  if (!c) notFound();
  const made = products.filter((p) => p.craft === c.slug);
  return (
    <div className="container" style={{ paddingBottom: 72 }}>
      <nav className="crumbs"><Link href="/">Home</Link>/<Link href="/story">Our story</Link>/<span>{c.title}</span></nav>
      <div className="story" style={{ marginBottom: 56 }}>
        <div>
          <div className="eyebrow">Craft</div>
          <h1>{c.title}</h1>
          <p style={{ fontSize: 20 }} className="serif">{c.tagline}</p>
          {c.body.map((b) => (<p key={b} className="muted">{b}</p>))}
        </div>
        <div className="tile plain" style={{ aspectRatio: "5 / 4" }}>
          {CRAFT_PHOTO[c.slug]
            ? <Photo {...CRAFT_PHOTO[c.slug].page} sizes="(max-width: 900px) 100vw, 55vw" priority />
            : <ProductArt garment="kemis" fabric={c.colour} band={c.band} view="detail" label={c.title} />}
        </div>
      </div>
      <h2>Made with {c.title.toLowerCase()}</h2>
      {made.length ? <div className="grid-4">{made.map((p) => (<ProductCard key={p.id} p={p} />))}</div> : <p className="muted">Coming soon.</p>}
      <div style={{ display: "flex", gap: 16, marginTop: 40, flexWrap: "wrap" }}>
        {crafts.filter((x) => x.slug !== c.slug).map((x) => (<Link key={x.slug} href={`/craft/${x.slug}`} className="link">Explore {x.title}</Link>))}
      </div>
    </div>
  );
}
