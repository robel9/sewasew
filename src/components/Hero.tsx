"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getProduct } from "@/lib/catalog";
import ProductArt from "./ProductArt";

// Campaign slots follow the Ethiopian calendar (proposal: Brand storytelling).
// `from` is month-day in the Gregorian calendar; the slot whose date comes
// next leads the carousel. Images swap for campaign photography in Phase 4.
const CAMPAIGNS = [
  { from: "01-07", eyebrow: "The Genna edit", title: <>Gather for <em>Genna</em></>, copy: "Handwoven white and gold for Ethiopian Christmas, ready to ship worldwide.", primary: { label: "Shop the edit", href: "/collections/holiday" }, secondary: { label: "Gift guide", href: "/gifts" }, pieces: ["axum-tibeb-kemis", "abbay-tibeb-shirt"], bg: "#2B2420" },
  { from: "01-19", eyebrow: "Timkat", title: <>White for <em>Timkat</em></>, copy: "Netela, gabi and kemis for the Epiphany procession.", primary: { label: "Shop Timkat", href: "/looks/timkat-morning" }, secondary: { label: "Netela", href: "/collections/accessories" }, pieces: ["gondar-everyday-kemis", "gabi-wrap"], bg: "#24313A" },
  { from: "02-01", eyebrow: "Wedding season", title: <>Made for <em>the melse</em></>, copy: "Matching tibeb for the couple, the family and every guest.", primary: { label: "Shop wedding", href: "/collections/wedding" }, secondary: { label: "Made to measure", href: "/appointments" }, pieces: ["lalibela-menen-dress", "simien-habesha-suit"], bg: "#3A1E1C" },
  { from: "09-11", eyebrow: "Enkutatash · Meskel", title: <>A new year <em>in bloom</em></>, copy: "Adey abeba daisies, embroidered by hand for the new year and Meskel.", primary: { label: "Shop holiday", href: "/collections/holiday" }, secondary: { label: "Family looks", href: "/looks/meskel-family" }, pieces: ["meskel-daisy-dress", "little-tsehay-kids-kemis"], bg: "#3B2A12" },
];

function ordered(today = new Date()) {
  const md = `${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const idx = CAMPAIGNS.findIndex((c) => c.from >= md);
  const start = idx === -1 ? 0 : idx;
  return [...CAMPAIGNS.slice(start), ...CAMPAIGNS.slice(0, start)];
}

export default function Hero() {
  const [slides, setSlides] = useState(() => ordered(new Date(2026, 11, 14)));
  const [i, setI] = useState(0);
  useEffect(() => setSlides(ordered()), []);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 7000);
    return () => clearInterval(t);
  }, [slides.length]);
  const s = slides[i];

  return (
    <section className="hero" style={{ background: s.bg, color: "#f6efe3", transition: "background .6s" }} aria-roledescription="carousel">
      <div className="hero-copy">
        <div className="eyebrow" style={{ color: "#e6c877" }}>{s.eyebrow}</div>
        <h1>{s.title}</h1>
        <p style={{ fontSize: 17, maxWidth: 440, opacity: 0.85 }}>{s.copy}</p>
        <div className="cta-row">
          <Link href={s.primary.href} className="btn btn-light">{s.primary.label}</Link>
          <Link href={s.secondary.href} className="link" style={{ color: "#fff" }}>{s.secondary.label}</Link>
        </div>
        <div className="hero-dots" role="tablist">
          {slides.map((x, j) => (
            <button key={x.from} role="tab" aria-selected={i === j} aria-label={x.eyebrow} className={i === j ? "on" : ""} style={i === j ? { background: "#fff" } : { background: "rgba(255,255,255,.3)" }} onClick={() => setI(j)} />
          ))}
        </div>
      </div>
      <div className="hero-art">
        {s.pieces.map((slug, k) => {
          const p = getProduct(slug)!;
          const c = p.colours[0];
          return <ProductArt key={slug + k} garment={p.garment} fabric={c.hex} band={c.band} backdrop={k ? "#CDB89A" : "#E3D3BA"} label={p.name} />;
        })}
      </div>
    </section>
  );
}
