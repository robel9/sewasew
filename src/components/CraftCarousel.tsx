"use client";
import Link from "next/link";
import { useRef } from "react";
import { crafts } from "@/lib/catalog";
import { CRAFT_PHOTO } from "@/lib/photos";
import ProductArt from "./ProductArt";
import Photo from "./Photo";
import { ArrowL, ArrowR } from "./Icons";

export default function CraftCarousel() {
  const ref = useRef<HTMLDivElement>(null);
  const move = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.5, behavior: "smooth" });
  return (
    <>
      <div className="section-head">
        <div>
          <h2>Craft treasures <em>of Ethiopia</em></h2>
          <p className="muted small" style={{ margin: 0 }}>The techniques behind every Sewasew piece</p>
        </div>
        <div className="carousel-nav">
          <button aria-label="Previous" onClick={() => move(-1)}><ArrowL size={18} /></button>
          <button aria-label="Next" onClick={() => move(1)}><ArrowR size={18} /></button>
        </div>
      </div>
      <div className="carousel" ref={ref}>
        {crafts.map((c, i) => (
          <Link key={c.slug} href={`/craft/${c.slug}`} className="craft-card">
            <div className="tile">
              {CRAFT_PHOTO[c.slug]
                ? <Photo {...CRAFT_PHOTO[c.slug].card} sizes="(max-width: 900px) 72vw, 25vw" />
                : <ProductArt garment="kemis" fabric={c.colour} band={c.band} view={i % 2 ? "fabric" : "detail"} label={c.title} />}
            </div>
            <h3>{c.tagline}</h3>
            <span className="link" style={{ fontSize: 11 }}>Explore {c.title}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
