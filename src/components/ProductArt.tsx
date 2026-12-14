// Illustrated stand-ins for product photography until Sewasew's shoot (Phase 4).
// Each garment is an SVG silhouette in the colourway's fabric colour with a
// woven tibeb band. The same drawing powers the design-your-own preview, so
// it also takes a tibeb pattern, band placement, embroidery and sleeve length.
import type { Garment } from "@/lib/catalog";
import type { Embroidery, Placement, Sleeve, TibebPattern } from "@/lib/types";

type View = "front" | "back" | "detail" | "fabric";
type Band = { x: number; y: number; w: number; h: number };

const SHAPES: Record<string, string> = {
  kemis:
    "M130 58 Q150 72 170 58 L205 72 Q222 80 228 110 L246 228 L222 234 L204 130 L210 200 L236 380 L64 380 L90 200 L96 130 L78 234 L54 228 L72 110 Q78 80 95 72 Z",
  dress:
    "M128 58 Q150 74 172 58 L200 68 L216 112 L194 122 L188 170 Q186 190 196 210 L242 380 L58 380 L104 210 Q114 190 112 170 L106 122 L84 112 L100 68 Z",
  shirt:
    "M128 70 Q150 82 172 70 L210 82 Q226 90 230 120 L250 240 L224 246 L208 150 L208 320 L92 320 L92 150 L76 246 L50 240 L70 120 Q74 90 90 82 Z",
  suitShirt:
    "M128 50 Q150 62 172 50 L210 62 Q226 70 230 100 L250 215 L224 221 L208 125 L208 270 L92 270 L92 125 L76 221 L50 215 L70 100 Q74 70 90 62 Z",
  trousers: "M98 258 L202 258 L208 386 L160 386 L150 296 L140 386 L92 386 Z",
  shawl: "M58 78 Q150 48 242 78 Q236 200 250 334 Q150 362 50 334 Q64 200 58 78 Z",
};

// Inner sleeve line (armpit → cuff) for shapes whose sleeves can be shortened.
const SLEEVES: Record<string, { a: [number, number]; c: [number, number]; bottom: number; cut: Record<Exclude<Sleeve, "long">, number> }> = {
  kemis: { a: [204, 130], c: [222, 234], bottom: 252, cut: { "three-quarter": 185, short: 146 } },
  shirt: { a: [208, 150], c: [224, 246], bottom: 264, cut: { "three-quarter": 200, short: 166 } },
  suitShirt: { a: [208, 125], c: [224, 221], bottom: 238, cut: { "three-quarter": 172, short: 140 } },
};

export function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}
const light = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 170;
};

function bands(garment: Garment, view: View): Band[] {
  const front = view !== "back";
  switch (garment) {
    case "kemis":
    case "kids-dress":
      return [
        { x: 0, y: 334, w: 300, h: 34 },
        ...(front ? [{ x: 139, y: 62, w: 22, h: 272 }] : []),
        { x: 0, y: 214, w: 86, h: 16 },
        { x: 214, y: 214, w: 86, h: 16 },
      ];
    case "dress":
      return [
        { x: 0, y: 166, w: 300, h: 16 },
        { x: 0, y: 346, w: 300, h: 26 },
        ...(front ? [{ x: 141, y: 182, w: 18, h: 164 }] : []),
      ];
    case "shirt":
    case "kids-shirt":
      return [
        ...(front ? [{ x: 142, y: 74, w: 16, h: 110 }] : []),
        { x: 0, y: 296, w: 300, h: 16 },
        { x: 0, y: 226, w: 92, h: 14 },
        { x: 208, y: 226, w: 92, h: 14 },
      ];
    case "suit":
      return [
        ...(front ? [{ x: 142, y: 54, w: 16, h: 110 }] : []),
        { x: 0, y: 248, w: 300, h: 14 },
        { x: 0, y: 202, w: 92, h: 13 },
        { x: 208, y: 202, w: 92, h: 13 },
      ];
    case "shawl":
      return [
        { x: 0, y: 66, w: 300, h: 30 },
        { x: 0, y: 300, w: 300, h: 36 },
      ];
  }
}

function place(list: Band[], placement: Placement): Band[] {
  if (placement === "hem") {
    const hem = list.filter((b) => b.w === 300).sort((a, b) => b.y - a.y)[0];
    return hem ? [hem] : list;
  }
  if (placement === "bold") {
    return list.map((b) =>
      b.h > b.w
        ? { ...b, x: b.x - b.w * 0.35, w: b.w * 1.7 }
        : { ...b, y: b.y - b.h * (b.y > 200 ? 0.7 : 0.35), h: b.h * 1.7 }
    );
  }
  return list;
}

function TibebTile({ id, pattern, fabric, band }: { id: string; pattern: TibebPattern; fabric: string; band: string }) {
  return (
    <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
      <rect width="24" height="24" fill={band} />
      {pattern === "diamond" && (
        <>
          <path d="M12 2 L22 12 L12 22 L2 12 Z" fill={fabric} opacity="0.9" />
          <path d="M12 7 L17 12 L12 17 L7 12 Z" fill={band} />
          <rect x="11" y="9" width="2" height="6" fill={fabric} />
          <rect x="9" y="11" width="6" height="2" fill={fabric} />
        </>
      )}
      {pattern === "meskel" && (
        <>
          <rect x="10" y="3" width="4" height="18" fill={fabric} />
          <rect x="3" y="10" width="18" height="4" fill={fabric} />
          <rect x="8" y="3" width="8" height="2.4" fill={fabric} />
          <rect x="8" y="18.6" width="8" height="2.4" fill={fabric} />
          <rect x="3" y="8" width="2.4" height="8" fill={fabric} />
          <rect x="18.6" y="8" width="2.4" height="8" fill={fabric} />
          <rect x="11" y="11" width="2" height="2" fill={band} />
        </>
      )}
      {pattern === "zigzag" && (
        <>
          <path d="M0 10 L6 4 L12 10 L18 4 L24 10" stroke={fabric} strokeWidth="2.6" fill="none" />
          <path d="M0 20 L6 14 L12 20 L18 14 L24 20" stroke={fabric} strokeWidth="1.4" fill="none" opacity="0.85" />
        </>
      )}
      {pattern === "stripe" && (
        <>
          <rect y="3" width="24" height="3" fill={fabric} />
          <rect y="10.5" width="24" height="1.6" fill={fabric} opacity="0.85" />
          <rect y="16" width="24" height="3" fill={fabric} />
        </>
      )}
    </pattern>
  );
}

function Daisy({ x, y, petal, edge }: { x: number; y: number; petal: string; edge: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <ellipse key={r} cx="0" cy="-4" rx="2.1" ry="4" fill={petal} stroke={edge} strokeWidth="0.4" transform={`rotate(${r})`} />
      ))}
      <circle r="2.1" fill="#E2A73C" />
    </g>
  );
}

export default function ProductArt({
  garment,
  fabric,
  band,
  view = "front",
  backdrop = "#EFE6D8",
  className,
  label,
  pattern = "diamond",
  placement = "classic",
  embroidery = "none",
  sleeve = "long",
  scale = 1,
}: {
  garment: Garment;
  fabric: string;
  band: string;
  view?: View;
  backdrop?: string;
  className?: string;
  label?: string;
  pattern?: TibebPattern;
  placement?: Placement;
  embroidery?: Embroidery;
  sleeve?: Sleeve;
  /** Shrink the garment inside the frame for a still-life composition. */
  scale?: number;
}) {
  const id = `g${garment}${fabric}${band}${view}${backdrop}${pattern}${placement}${embroidery}${sleeve}${scale}`.replace(/[^a-zA-Z0-9]/g, "");
  const kids = garment === "kids-dress" || garment === "kids-shirt";
  const base = garment === "kids-dress" ? "kemis" : garment === "kids-shirt" ? "shirt" : garment === "suit" ? "suitShirt" : garment;
  const transform = kids ? "translate(45 105) scale(0.7)" : undefined;
  const dark = !light(fabric);

  const defs = (
    <defs>
      <TibebTile id={`${id}t`} pattern={pattern} fabric={fabric} band={band} />
      <pattern id={`${id}w`} width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 0 L4 0" stroke={dark ? "#fff" : "#000"} strokeWidth="0.6" opacity="0.06" />
        <path d="M0 0 L0 4" stroke={dark ? "#fff" : "#000"} strokeWidth="0.6" opacity="0.04" />
      </pattern>
      <linearGradient id={`${id}s`} x1="0" x2="1">
        <stop offset="0" stopColor="#000" stopOpacity="0.10" />
        <stop offset="0.45" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.08" />
      </linearGradient>
      <radialGradient id={`${id}b`} cx="0.5" cy="0.35" r="0.8">
        <stop offset="0" stopColor={shade(backdrop, 10)} />
        <stop offset="1" stopColor={shade(backdrop, -10)} />
      </radialGradient>
      <clipPath id={`${id}c`}>
        <path d={SHAPES[base]} transform={transform} />
        {garment === "suit" && <path d={SHAPES.trousers} />}
      </clipPath>
    </defs>
  );

  if (view === "detail" || view === "fabric") {
    return (
      <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%" }} className={className} role="img" aria-label={label ?? "Fabric detail"}>
        {defs}
        <rect width="300" height="400" fill={fabric} />
        <rect width="300" height="400" fill={`url(#${id}w)`} />
        {view === "detail" && (
          <>
            <rect x="-40" y="150" width="380" height="96" fill={`url(#${id}t)`} transform="rotate(-8 150 200)" />
            <rect x="-40" y="140" width="380" height="4" fill={band} transform="rotate(-8 150 200)" />
            <rect x="-40" y="252" width="380" height="4" fill={band} transform="rotate(-8 150 200)" />
          </>
        )}
        {view === "fabric" && <rect x="0" y="0" width="300" height="400" fill={`url(#${id}w)`} transform="scale(3)" />}
        <rect width="300" height="400" fill={`url(#${id}s)`} />
      </svg>
    );
  }

  const list = place(bands(garment, view), placement);
  const sl = sleeve !== "long" ? SLEEVES[base] : undefined;
  const cut = sl ? sl.cut[sleeve as Exclude<Sleeve, "long">] : 0;
  const innerX = sl ? sl.a[0] + ((cut - sl.a[1]) * (sl.c[0] - sl.a[0])) / (sl.c[1] - sl.a[1]) : 0;
  const hem = list.filter((b) => b.w === 300).sort((a, b) => b.y - a.y)[0];
  const front = view === "front";
  const g = scale !== 1 ? `translate(150 214) scale(${scale}) translate(-150 -214)` : undefined;

  return (
    <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%" }} className={className} role="img" aria-label={label ?? "Garment illustration"}>
      {defs}
      {sl && (
        <mask id={`${id}m`}>
          <rect x="-50" y="-50" width="400" height="500" fill="#fff" />
          <g transform={transform}>
            <polygon fill="#000" points={`${innerX},${cut} 320,${cut} 320,${sl.bottom} ${sl.c[0] + 2},${sl.bottom} ${sl.c[0]},${sl.c[1]}`} />
            <polygon fill="#000" points={`${300 - innerX},${cut} -20,${cut} -20,${sl.bottom} ${298 - sl.c[0]},${sl.bottom} ${300 - sl.c[0]},${sl.c[1]}`} />
          </g>
        </mask>
      )}
      <rect width="300" height="400" fill={`url(#${id}b)`} />
      <g className="pa-figure" transform={g}>
        <ellipse cx="150" cy="388" rx={kids ? 80 : 110} ry="8" fill="#000" opacity="0.08" />
        <g mask={sl ? `url(#${id}m)` : undefined}>
          {garment === "suit" && <path d={SHAPES.trousers} fill={shade(fabric, -8)} />}
          <path d={SHAPES[base]} transform={transform} fill={fabric} />
          <g clipPath={`url(#${id}c)`}>
            <rect width="300" height="400" fill={`url(#${id}w)`} />
            {list.map((b, i) => (
              <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} fill={`url(#${id}t)`} transform={transform} />
            ))}
            {sl && placement !== "hem" && (
              <g transform={transform}>
                <rect x={innerX} y={cut - 13} width={320 - innerX} height="12" fill={`url(#${id}t)`} />
                <rect x="-20" y={cut - 13} width={320 - innerX} height="12" fill={`url(#${id}t)`} />
              </g>
            )}
            {embroidery === "gold" && (
              <g transform={transform} fill="#C9A24A">
                {list.map((b, i) =>
                  b.h > b.w ? (
                    <g key={i}><rect x={b.x - 3} y={b.y} width="1.4" height={b.h} /><rect x={b.x + b.w + 1.6} y={b.y} width="1.4" height={b.h} /></g>
                  ) : (
                    <g key={i}><rect x={b.x} y={b.y - 3} width={b.w} height="1.4" /><rect x={b.x} y={b.y + b.h + 1.6} width={b.w} height="1.4" /></g>
                  )
                )}
              </g>
            )}
            {embroidery === "adey" && hem && (
              <g transform={transform}>
                {Array.from({ length: 9 }).map((_, i) => (
                  <Daisy key={i} x={46 + i * 26} y={hem.y - 14} petal={light(fabric) ? "#FFFFFF" : "#FBF6EA"} edge={shade(band, 30)} />
                ))}
              </g>
            )}
            {embroidery === "cross" && front && (
              <g transform={transform} stroke={light(fabric) ? band : "#E6C877"} strokeWidth="2" fill="none">
                <path d={`M150 ${base === "suitShirt" ? 92 : 104} v34 M133 ${base === "suitShirt" ? 109 : 121} h34`} />
                <path d={`M150 ${base === "suitShirt" ? 97 : 109} l12 12 l-12 12 l-12 -12 Z`} />
                <g fill="#C9A24A" stroke="none">
                  <circle cx="150" cy={base === "suitShirt" ? 90 : 102} r="2.4" />
                  <circle cx="150" cy={base === "suitShirt" ? 128 : 140} r="2.4" />
                  <circle cx="131" cy={base === "suitShirt" ? 109 : 121} r="2.4" />
                  <circle cx="169" cy={base === "suitShirt" ? 109 : 121} r="2.4" />
                </g>
              </g>
            )}
            <rect width="300" height="400" fill={`url(#${id}s)`} />
          </g>
        </g>
        {garment === "shawl" &&
          Array.from({ length: 30 }).map((_, i) => (
            <line key={i} x1={56 + i * 6.6} y1={336 + Math.sin(i) * 3} x2={56 + i * 6.6} y2={352 + Math.sin(i) * 3} stroke={band} strokeWidth="1.4" opacity="0.8" />
          ))}
      </g>
    </svg>
  );
}
