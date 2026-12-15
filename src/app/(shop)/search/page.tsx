import CollectionView from "@/components/CollectionView";
import { searchProducts } from "@/lib/catalog";

export const metadata = { title: "Search" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").slice(0, 80);
  const items = searchProducts(q);
  return (
    <div className="container" style={{ paddingBlock: "32px 72px" }}>
      <form action="/search" role="search" style={{ display: "flex", gap: 8, maxWidth: 560 }}>
        <input className="input" name="q" defaultValue={q} placeholder="Search kemis, netela, wedding…" aria-label="Search" autoFocus={!q} />
        <button className="btn">Search</button>
      </form>
      {q && <h1 className="h-lg" style={{ marginTop: 28 }}>{items.length} {items.length === 1 ? "result" : "results"} for “{q}”</h1>}
      {q && items.length > 0 && <CollectionView key={q} items={items} showTiles={false} promo={false} />}
      {q && items.length === 0 && <p className="muted">Nothing matched. Try “kemis”, “shirt”, “netela” or ask our assistant.</p>}
    </div>
  );
}
