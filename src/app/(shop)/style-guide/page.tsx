import ProductCard from "@/components/ProductCard";
import { products } from "@/lib/catalog";

export const metadata = { title: "Style guide", robots: { index: false } };

const COLOURS = [
  ["Ivory", "--ivory", "#faf6ef", "Page background"], ["Paper", "--paper", "#f3ece0", "Panels, summaries"], ["Line", "--line", "#e2d7c5", "Borders"],
  ["Ink", "--ink", "#1f1a16", "Text, outline buttons"], ["Ink 2", "--ink-2", "#5a5048", "Secondary text"], ["Berbere", "--accent", "#7a2e2a", "Primary actions only"],
  ["Tibeb gold", "--gold", "#b8862e", "Stars, small highlights"], ["Forest", "--green", "#2f6b4f", "Success, free shipping"],
];

export default function StyleGuide() {
  return (
    <div className="container" style={{ paddingBlock: "48px 72px" }}>
      <div className="eyebrow">Phase 2 deliverable</div>
      <h1>Sewasew style guide</h1>
      <p className="muted" style={{ maxWidth: 640 }}>Warm, editorial and unhurried: large imagery, generous white space, one deep accent colour for actions, refined serif headlines over a clean sans-serif for interface text.</p>

      <h2 style={{ marginTop: 48 }}>Colour</h2>
      <div className="grid-4">
        {COLOURS.map(([n, v, hex, use]) => (
          <div key={n}>
            <div style={{ height: 90, background: `var(${v})`, border: "1px solid var(--line)", borderRadius: 4 }} />
            <b>{n}</b> <span className="small muted">{hex}</span>
            <div className="small muted">{use}</div>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: 48 }}>Type</h2>
      <div className="panel" style={{ display: "grid", gap: 16 }}>
        <div><div className="eyebrow">Display · Cormorant Garamond 500</div><h1 style={{ margin: 0 }}>Gather for <em>Genna</em></h1></div>
        <div><div className="eyebrow">Heading · Cormorant Garamond</div><h2 style={{ margin: 0 }}>Shop the look</h2></div>
        <div><div className="eyebrow">Body · Inter 15/1.55</div><p style={{ margin: 0 }}>A floor-length kemis woven on a traditional handloom, finished with a wide tibeb band.</p></div>
        <div><div className="eyebrow">Amharic · Noto Sans Ethiopic</div><p className="ethiopic" style={{ margin: 0, fontSize: 18 }}>ሰላም! እንኳን ወደ ሰዋሰው በደህና መጡ።</p></div>
        <div><div className="eyebrow">Eyebrow · Inter 11 / 600 / 0.22em caps</div><span className="eyebrow">New arrivals</span></div>
      </div>

      <h2 style={{ marginTop: 48 }}>Buttons</h2>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <button className="btn">Add to bag</button>
        <button className="btn btn-outline">Wishlist all</button>
        <button className="btn btn-sm">Small</button>
        <button className="btn" disabled>Disabled</button>
        <a className="link" href="#">Text link</a>
        <span className="chip">Filter</span><span className="chip on">Active filter</span>
      </div>

      <h2 style={{ marginTop: 48 }}>Spacing & shape</h2>
      <p className="muted">8px base grid. Sections 72px apart on desktop, 48px on mobile. Radius 4px. Product images 3:4. Max content width 1320px.</p>

      <h2 style={{ marginTop: 48 }}>Product card</h2>
      <div className="grid-4">{products.slice(2, 6).map((p) => (<ProductCard key={p.id} p={p} />))}</div>
    </div>
  );
}
