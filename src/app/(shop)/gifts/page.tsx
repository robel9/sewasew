import Link from "next/link";
import CollectionView from "@/components/CollectionView";
import GiftCard from "@/components/GiftCard";
import { products } from "@/lib/catalog";

export const metadata = { title: "Gifts", description: "Gifts for family at home and abroad: netela, scarves, kids outfits and gift cards." };

const FOR = [
  { id: "all", label: "All gifts" },
  { id: "her", label: "For her" },
  { id: "him", label: "For him" },
  { id: "kids", label: "For kids" },
];

export default async function GiftsPage({ searchParams }: { searchParams: Promise<{ for?: string; price?: string }> }) {
  const sp = await searchParams;
  const who = sp.for ?? "all";
  const giftable = products.filter((p) => p.occasions.includes("gift") || p.occasions.includes("holiday") || p.price < 60);
  const items = giftable.filter((p) =>
    who === "her" ? p.category === "women" || p.category === "accessories"
    : who === "him" ? p.category === "men" || p.slug === "gabi-wrap" || p.slug === "tana-tibeb-scarf"
    : who === "kids" ? p.category === "kids" : true
  );
  return (
    <div className="container" style={{ paddingBottom: 72 }}>
      <nav className="crumbs"><Link href="/">Home</Link>/<span>Gifts</span></nav>
      <h1 style={{ fontSize: 44 }}>Better gifts, handwoven</h1>
      <p className="muted" style={{ maxWidth: 600 }}>For family in Ethiopia or celebrations abroad. Add a gift message and handwoven-ribbon wrap in your bag, or send a gift card.</p>
      <div className="tabs" style={{ marginTop: 20 }}>
        {FOR.map((f) => (
          <Link key={f.id} href={f.id === "all" ? "/gifts" : `/gifts?for=${f.id}`} className={`chip ${who === f.id ? "on" : ""}`} style={{ marginRight: 6 }}>{f.label}</Link>
        ))}
      </div>
      <CollectionView key={who + (sp.price ?? "")} items={items} initial={{ price: sp.price === "50" ? "u50" : undefined }} showTiles={false} promo={false} />
      <GiftCard />
    </div>
  );
}
