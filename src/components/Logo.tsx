import full from "@/assets/brand/sewasew-logo.svg";
import lockup from "@/assets/brand/sewasew-lockup.svg";
import symbol from "@/assets/brand/sewasew-symbol.svg";

// Sewasew's logo, redrawn as vectors from the brand file
// (src/assets/brand/sewasew-logo-original.png):
//  - full:   the logo as drawn, the netela symbol above SEWASEW and DESIGN
//  - lockup: the same parts side by side, for the header and other tight rows
//  - symbol: the netela symbol on its own
// Size it with CSS height (or width for "full"); the other side follows.
// A plain <img> at low fetch priority: SVGs need no resizing, and the logo
// should never be preloaded ahead of the page's main photo.
const FILES = { full, lockup, symbol };

export default function Logo({ variant = "lockup", alt = "Sewasew Design", lazy = false, className }: {
  variant?: keyof typeof FILES;
  alt?: string;
  /** Below the fold, e.g. the footer */
  lazy?: boolean;
  className?: string;
}) {
  const f = FILES[variant];
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={f.src} width={f.width} height={f.height} alt={alt} loading={lazy ? "lazy" : undefined} fetchPriority="low" decoding="async" className={className} />;
}
