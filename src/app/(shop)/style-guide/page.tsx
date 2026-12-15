import ProductCard from "@/components/ProductCard";
import Logo from "@/components/Logo";
import { products } from "@/lib/catalog";

export const metadata = { title: "Style guide", robots: { index: false } };

// Mirrors the tokens at the top of globals.css.
const COLOURS = [
  ["Cotton", "--bg", "#faf7f3", "Page background"], ["Paper", "--paper", "#f3eee7", "Quiet panels"], ["Stone", "--stone", "#ece5dc", "Image backdrops"],
  ["Line", "--line", "#e4dbd0", "Borders and rules"], ["Ink", "--ink", "#1e1519", "Text"], ["Ink 2", "--ink-2", "#574c50", "Secondary text"],
  ["Sewasew crimson", "--brand", "#b71f4f", "Logo, buttons, links, selected states"], ["Crossbar", "--brand-deep", "#8a2246", "Pressed buttons, deep panels"], ["Tibeb gold", "--gold", "#b08a3e", "Stars, the woven band"],
  ["Forest", "--green", "#2f5d46", "Success, free shipping"], ["Sale", "--sale", "#9e1b3c", "Sale prices, errors"],
];

export default function StyleGuide() {
  return (
    <div className="container" style={{ paddingBlock: "48px 72px" }}>
      <div className="eyebrow">Phase 2 deliverable</div>
      <h1>Sewasew style guide</h1>
      <p className="muted" style={{ maxWidth: 640 }}>Everything comes from the logo: its lettering for headings, Lato (the face of DESIGN) for reading, its crimson for actions, the slanted top of the netela symbol on buttons and photographs, its fringe as small marks, and a woven tibeb band.</p>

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
        <div><div className="eyebrow">Display · Sewasew, drawn from the logo</div><h1 style={{ margin: 0 }}>Gather for <em>Genna</em></h1></div>
        <div><div className="eyebrow">Heading · Sewasew</div><h2 style={{ margin: 0 }}>Shop the look</h2></div>
        <div><div className="eyebrow">Body · Lato 15/1.65 (the face of DESIGN)</div><p style={{ margin: 0 }}>A floor-length kemis woven on a traditional handloom, finished with a wide tibeb band.</p></div>
        <div><div className="eyebrow">Alphabet · Sewasew</div><p style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 22, letterSpacing: ".06em" }}>ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789 &amp; $ € £ ?!</p></div>
        <div><div className="eyebrow">Amharic · Noto Sans Ethiopic</div><p className="ethiopic" style={{ margin: 0, fontSize: 18 }}>ሰላም! እንኳን ወደ ሰዋሰው በደህና መጡ።</p></div>
        <div><div className="eyebrow">Label · Sewasew 11 / 0.2em, with the fringe mark</div><span className="eyebrow">New arrivals</span></div>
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

      <h2 style={{ marginTop: 48 }}>Spacing, shape & pattern</h2>
      <p className="muted">8px base grid. Sections 64–120px apart, scaling with the screen. Square corners, with the netela’s 45° cut at the top left of buttons and photographs. Product images 3:4. Max content width 1440px.</p>
      <div className="weave" style={{ margin: "20px 0 8px" }} />
      <p className="small muted">The woven tibeb band (<code>.weave</code>)</p>
      <div className="fringe-row" style={{ marginTop: 20 }} />
      <p className="small muted">The netela fringe (<code>.fringe-row</code>), at the foot of every page</p>

      <h2 style={{ marginTop: 48 }}>Product card</h2>
      <div className="grid-4">{products.slice(2, 6).map((p) => (<ProductCard key={p.id} p={p} />))}</div>
    </div>
  );
}
