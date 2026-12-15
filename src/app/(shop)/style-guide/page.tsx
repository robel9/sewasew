import ProductCard from "@/components/ProductCard";
import Logo from "@/components/Logo";
import { products } from "@/lib/catalog";

export const metadata = { title: "Style guide", robots: { index: false } };

// Mirrors the tokens at the top of globals.css.
const COLOURS = [
  ["Ivory", "--bg", "#fbfaf8", "Page background"], ["Paper", "--paper", "#f4f1ec", "Quiet panels"], ["Stone", "--stone", "#efebe5", "Image backdrops"],
  ["Line", "--line", "#e3ded6", "Borders and rules"], ["Ink", "--ink", "#141414", "Text and primary actions"], ["Ink 2", "--ink-2", "#55514b", "Secondary text"],
  ["Sewasew crimson", "--brand", "#b71f4f", "The logo only"], ["Tibeb gold", "--gold", "#a8864f", "Stars, tiny details"], ["Forest", "--green", "#2f5d46", "Success, free shipping"],
  ["Sale", "--sale", "#8b2b26", "Sale prices, errors"],
];

export default function StyleGuide() {
  return (
    <div className="container" style={{ paddingBlock: "48px 72px" }}>
      <div className="eyebrow">Phase 2 deliverable</div>
      <h1>Sewasew style guide</h1>
      <p className="muted" style={{ maxWidth: 640 }}>Luxury minimal: quiet off-white pages, black type and actions, thin rules and square edges. The photographs carry the colour; the crimson of the logo is the one brand colour, kept for the logo itself.</p>

      <h2 style={{ marginTop: 48 }}>Logo</h2>
      <p className="muted" style={{ maxWidth: 640 }}>The netela symbol above the SEWASEW wordmark, with DESIGN under a fine rule. Use the full logo where there is room, the side-by-side lockup in the header and other tight rows, and the symbol alone for icons. Leave clear space around it the height of the wordmark; don’t recolour, stretch or add effects. Files: <a className="link" href="/brand/sewasew-logo.svg">full logo SVG</a>, <a className="link" href="/brand/sewasew-logo.png">PNG</a>, <a className="link" href="/brand/sewasew-lockup.svg">lockup</a>, <a className="link" href="/brand/sewasew-symbol.svg">symbol</a>.</p>
      <div className="brand-sheet">
        <div><Logo variant="full" alt="Sewasew Design full logo" /><span className="small muted">Full logo</span></div>
        <div><Logo alt="Sewasew Design lockup" /><span className="small muted">Lockup</span></div>
        <div><Logo variant="symbol" alt="Sewasew Design symbol" /><span className="small muted">Symbol</span></div>
      </div>

      <h2 style={{ marginTop: 48 }}>Colour</h2>
      <div className="grid-4">
        {COLOURS.map(([n, v, hex, use]) => (
          <div key={n}>
            <div style={{ height: 90, background: `var(${v})`, border: "1px solid var(--line)" }} />
            <b>{n}</b> <span className="small muted">{hex}</span>
            <div className="small muted">{use}</div>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: 48 }}>Type</h2>
      <div className="panel" style={{ display: "grid", gap: 16 }}>
        <div><div className="eyebrow">Display · Cormorant Garamond 400</div><h1 style={{ margin: 0 }}>Gather for <em>Genna</em></h1></div>
        <div><div className="eyebrow">Heading · Cormorant Garamond</div><h2 style={{ margin: 0 }}>Shop the look</h2></div>
        <div><div className="eyebrow">Body · Inter 14/1.6</div><p style={{ margin: 0 }}>A floor-length kemis woven on a traditional handloom, finished with a wide tibeb band.</p></div>
        <div><div className="eyebrow">Amharic · Noto Sans Ethiopic</div><p className="ethiopic" style={{ margin: 0, fontSize: 18 }}>ሰላም! እንኳን ወደ ሰዋሰው በደህና መጡ።</p></div>
        <div><div className="eyebrow">Eyebrow · Inter 10.5 / 500 / 0.26em caps</div><span className="eyebrow">New arrivals</span></div>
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
      <p className="muted">8px base grid. Sections 64–120px apart, scaling with the screen. Square corners everywhere. Product images 3:4. Max content width 1440px.</p>

      <h2 style={{ marginTop: 48 }}>Product card</h2>
      <div className="grid-4">{products.slice(2, 6).map((p) => (<ProductCard key={p.id} p={p} />))}</div>
    </div>
  );
}
