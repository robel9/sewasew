import LookFeature from "@/components/LookFeature";
import { looks } from "@/lib/catalog";

export const metadata = { title: "Shop the look", description: "Complete Ethiopian outfits, bought together at a bundle price." };

export default function LooksPage() {
  return (
    <div className="container" style={{ paddingBottom: 72 }}>
      <div className="center" style={{ padding: "48px 0 32px" }}>
        <div className="eyebrow">Complete outfits</div>
        <h1>Shop the look</h1>
        <p className="muted" style={{ maxWidth: 520, margin: "0 auto" }}>Tap a piece on the photo to see it. Buy the whole outfit together and save on every item.</p>
      </div>
      <div style={{ display: "grid", gap: 48 }}>
        {looks.map((l) => (<LookFeature key={l.slug} look={l} />))}
      </div>
    </div>
  );
}
