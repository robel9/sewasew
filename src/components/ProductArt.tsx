// Illustrated stand-ins for product photography until Sewasew's shoot (Phase 4).
// Each garment is an SVG silhouette in the colourway's fabric colour with a
// woven tibeb band, so swatches, colour pickers and looks stay meaningful.
import type { Garment } from "@/lib/catalog";

type View = "front" | "back" | "detail" | "fabric";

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

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function bands(garment: Garment, view: View) {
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

export default function ProductArt({
  garment,
  fabric,
  band,
  view = "front",
  backdrop = "#EFE6D8",
  className,
  label,
}: {
  garment: Garment;
  fabric: string;
  band: string;
  view?: View;
  backdrop?: string;
  className?: string;
  label?: string;
}) {
  const id = `g${garment}${fabric}${band}${view}`.replace(/[^a-zA-Z0-9]/g, "");
  const kids = garment === "kids-dress" || garment === "kids-shirt";
  const base = garment === "kids-dress" ? "kemis" : garment === "kids-shirt" ? "shirt" : garment === "suit" ? "suitShirt" : garment;
  const transform = kids ? "translate(45 105) scale(0.7)" : undefined;
  const dark = parseInt(fabric.slice(1, 3), 16) < 120;

  const defs = (
    <defs>
      <pattern id={`${id}t`} width="24" height="24" patternUnits="userSpaceOnUse">
        <rect width="24" height="24" fill={band} />
        <path d="M12 2 L22 12 L12 22 L2 12 Z" fill={fabric} opacity="0.9" />
        <path d="M12 7 L17 12 L12 17 L7 12 Z" fill={band} />
        <rect x="11" y="9" width="2" height="6" fill={fabric} />
        <rect x="9" y="11" width="6" height="2" fill={fabric} />
      </pattern>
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
        <stop offset="0" stopColor={shade(backdrop, 14)} />
        <stop offset="1" stopColor={shade(backdrop, -14)} />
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
            <rect x="0" y="150" width="300" height="96" fill={`url(#${id}t)`} transform="rotate(-8 150 200)" />
            <rect x="0" y="140" width="300" height="4" fill={band} transform="rotate(-8 150 200)" />
            <rect x="0" y="252" width="300" height="4" fill={band} transform="rotate(-8 150 200)" />
          </>
        )}
        {view === "fabric" && <rect x="0" y="0" width="300" height="400" fill={`url(#${id}w)`} transform="scale(3)" />}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%" }} className={className} role="img" aria-label={label ?? "Garment illustration"}>
      {defs}
      <rect width="300" height="400" fill={`url(#${id}b)`} />
      <ellipse cx="150" cy="388" rx={kids ? 80 : 110} ry="8" fill="#000" opacity="0.08" />
      {garment === "suit" && <path d={SHAPES.trousers} fill={shade(fabric, -8)} />}
      <path d={SHAPES[base]} transform={transform} fill={fabric} />
      <g clipPath={`url(#${id}c)`}>
        <rect width="300" height="400" fill={`url(#${id}w)`} />
        {bands(garment, view)!.map((b, i) => (
          <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} fill={`url(#${id}t)`} transform={transform} />
        ))}
        <rect width="300" height="400" fill={`url(#${id}s)`} />
      </g>
      {garment === "shawl" &&
        Array.from({ length: 30 }).map((_, i) => (
          <line key={i} x1={56 + i * 6.6} y1={336 + Math.sin(i) * 3} x2={56 + i * 6.6} y2={352 + Math.sin(i) * 3} stroke={band} strokeWidth="1.4" opacity="0.8" />
        ))}
    </svg>
  );
}
