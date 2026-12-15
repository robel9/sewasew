"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { PhotoKey } from "@/lib/photos";
import Photo from "./Photo";

// Campaigns follow the Ethiopian calendar (proposal: Brand storytelling).
// `from` is month-day in the Gregorian calendar; the campaign whose date comes
// next leads. The words sit on a cotton panel beside the photos, never on them,
// with a woven tibeb strip between the two (one photo on phones).
const CAMPAIGNS: { from: string; eyebrow: string; title: React.ReactNode; sub: string; primary: { label: string; href: string }; secondary: { label: string; href: string }; photos: [PhotoKey, PhotoKey] }[] = [
  { from: "01-07", eyebrow: "The Genna edit", title: <>Gather for <em>Genna</em></>, sub: "Handwoven kemis and family looks for Ethiopian Christmas, shipped worldwide.", primary: { label: "Shop the edit", href: "/collections/holiday" }, secondary: { label: "Design your own", href: "/design" }, photos: ["taupe", "charcoal"] },
  { from: "01-19", eyebrow: "Timkat", title: <>White for <em>Timkat</em></>, sub: "White cotton, fine tibeb and the netela, for Epiphany morning.", primary: { label: "Shop Timkat", href: "/looks/timkat-morning" }, secondary: { label: "Netela", href: "/collections/accessories" }, photos: ["whiteKemis", "whiteGabi"] },
  { from: "02-01", eyebrow: "Wedding season", title: <>Made for <em>the melse</em></>, sub: "Made to measure for the couple and the whole wedding party.", primary: { label: "Shop wedding", href: "/collections/wedding" }, secondary: { label: "Design your own", href: "/design" }, photos: ["charcoal", "whiteKemis"] },
  { from: "09-11", eyebrow: "Enkutatash · Meskel", title: <>A new year <em>in bloom</em></>, sub: "Bright tibeb for the new year and Meskel, for the whole family.", primary: { label: "Shop holiday", href: "/collections/holiday" }, secondary: { label: "Family looks", href: "/looks/meskel-family" }, photos: ["taupe", "whiteGabi"] },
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
  // Slides whose photos may load: the first at once, each next one shortly before it shows.
  const [loaded, setLoaded] = useState<number[]>([0]);
  // Rotation waits while the visitor points at or tabs into the hero, and is off
  // for anyone who asks their device to reduce motion. Each slide gets its full 8 s.
  const [paused, setPaused] = useState(false);
  useEffect(() => setSlides(ordered()), []);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((x) => (x + 1) % slides.length), 8000);
    return () => clearTimeout(t);
  }, [i, paused, slides.length]);
  useEffect(() => {
    const next = (i + 1) % slides.length;
    setLoaded((l) => (l.includes(i) ? l : [...l, i]));
    const t = setTimeout(() => setLoaded((l) => (l.includes(next) ? l : [...l, next])), 2500);
    return () => clearTimeout(t);
  }, [i, slides.length]);
  const s = slides[i];

  return (
    <section className="hero-full" aria-roledescription="carousel" aria-label="Campaigns" data-fab-clear
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false); }}>
      <div className="hero-side">
        <div className="hero-caption" key={s.from}>
          <span className="eyebrow">{s.eyebrow}</span>
          <h1>{s.title}</h1>
          <p className="hero-sub">{s.sub}</p>
          <div className="cta-row">
            <Link href={s.primary.href} className="btn">{s.primary.label}</Link>
            <Link href={s.secondary.href} className="link">{s.secondary.label}</Link>
          </div>
        </div>
        <div className="hero-nav">
          <span className="hero-count" aria-hidden>{String(i + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
          <div className="hero-dots" role="tablist" aria-label="Choose a campaign">
            {slides.map((x, j) => (
              <button key={x.from} role="tab" aria-selected={i === j} aria-label={x.eyebrow} className={i === j ? "on" : ""} onClick={() => setI(j)} />
            ))}
          </div>
        </div>
      </div>
      <div className="weave weave-v" aria-hidden />
      <div className="hero-photos">
        {slides.map((x, j) => (
          <div key={x.from} className={`hero-slide${j === i ? " on" : ""}`} aria-hidden={j !== i}>
            {loaded.includes(j) && x.photos.map((k, n) => (
              <div className="art" key={k}>
                <Photo name={k} sizes="(max-width: 900px) 100vw, 32vw" priority={j === 0 && n === 0} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
