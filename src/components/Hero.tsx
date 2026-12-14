"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getProduct } from "@/lib/catalog";
import ProductArt from "./ProductArt";

// Full-bleed campaign, following the Ethiopian calendar (proposal: Brand
// storytelling). `from` is month-day in the Gregorian calendar; the campaign
// whose date comes next leads. Left: the piece as a still life. Right: a
// close-up of its weave. Both swap for campaign photography in Phase 4.
const CAMPAIGNS = [
  { from: "01-07", eyebrow: "The Genna edit", title: <>Gather for <em>Genna</em></>, primary: { label: "Shop the edit", href: "/collections/holiday" }, secondary: { label: "Design your own", href: "/design" }, piece: "axum-tibeb-kemis", c: 0, bgL: "#A79B8B", bgR: "#7d7266" },
  { from: "01-19", eyebrow: "Timkat", title: <>White for <em>Timkat</em></>, primary: { label: "Shop Timkat", href: "/looks/timkat-morning" }, secondary: { label: "Netela", href: "/collections/accessories" }, piece: "gondar-everyday-kemis", c: 0, bgL: "#8E9AA0", bgR: "#6d787e" },
  { from: "02-01", eyebrow: "Wedding season", title: <>Made for <em>the melse</em></>, primary: { label: "Shop wedding", href: "/collections/wedding" }, secondary: { label: "Design your own", href: "/design" }, piece: "lalibela-menen-dress", c: 0, bgL: "#A48E82", bgR: "#7a645a" },
  { from: "09-11", eyebrow: "Enkutatash · Meskel", title: <>A new year <em>in bloom</em></>, primary: { label: "Shop holiday", href: "/collections/holiday" }, secondary: { label: "Family looks", href: "/looks/meskel-family" }, piece: "meskel-daisy-dress", c: 0, bgL: "#A69878", bgR: "#7c6f55" },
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
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 8000);
    return () => clearInterval(t);
  }, [slides.length]);
  const s = slides[i];
  const p = getProduct(s.piece)!;
  const c = p.colours[s.c] ?? p.colours[0];

  return (
    <section className="hero-full" aria-roledescription="carousel" aria-label="Campaigns">
      <div className="art" key={`l${s.from}`}>
        <ProductArt garment={p.garment} fabric={c.hex} band={c.band} backdrop={s.bgL} scale={0.74} label={p.name} />
      </div>
      <div className="art" key={`r${s.from}`}>
        <ProductArt garment={p.garment} fabric={c.hex} band={c.band} view="detail" label={`Close-up of the woven tibeb on the ${p.name}`} />
      </div>
      <div className="hero-caption">
        <span className="eyebrow">{s.eyebrow}</span>
        <h1>{s.title}</h1>
        <div className="cta-row">
          <Link href={s.primary.href} className="btn btn-light">{s.primary.label}</Link>
          <Link href={s.secondary.href} className="btn btn-ghost">{s.secondary.label}</Link>
        </div>
      </div>
      <div className="hero-dots" role="tablist">
        {slides.map((x, j) => (
          <button key={x.from} role="tab" aria-selected={i === j} aria-label={x.eyebrow} className={i === j ? "on" : ""} onClick={() => setI(j)} />
        ))}
      </div>
    </section>
  );
}
