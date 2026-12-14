"use client";
import { useState } from "react";

const ADULT = [
  ["XS", 80, 64, 88, 150], ["S", 86, 70, 94, 152], ["M", 92, 76, 100, 154],
  ["L", 100, 84, 108, 156], ["XL", 108, 92, 116, 158], ["XXL", 116, 100, 124, 160],
] as const;
const KIDS = [["2-3Y", 56, 52, 92], ["4-5Y", 60, 55, 108], ["6-7Y", 64, 58, 122], ["8-9Y", 69, 61, 134], ["10-12Y", 75, 64, 146]] as const;

export default function SizeGuideTable({ kids = false }: { kids?: boolean }) {
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const f = (n: number) => (unit === "cm" ? n : (n / 2.54).toFixed(1));
  return (
    <div>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={unit === "cm"} className={unit === "cm" ? "on" : ""} onClick={() => setUnit("cm")}>Centimetres</button>
        <button role="tab" aria-selected={unit === "in"} className={unit === "in" ? "on" : ""} onClick={() => setUnit("in")}>Inches</button>
      </div>
      <div style={{ overflowX: "auto" }}>
        {kids ? (
          <table className="table">
            <thead><tr><th>Age</th><th>Chest</th><th>Waist</th><th>Height</th></tr></thead>
            <tbody>{KIDS.map((r) => (<tr key={r[0]}><td>{r[0]}</td><td>{f(r[1])}</td><td>{f(r[2])}</td><td>{f(r[3])}</td></tr>))}</tbody>
          </table>
        ) : (
          <table className="table">
            <thead><tr><th>Size</th><th>Bust / chest</th><th>Waist</th><th>Hip</th><th>Kemis length</th></tr></thead>
            <tbody>{ADULT.map((r) => (<tr key={r[0]}><td>{r[0]}</td><td>{f(r[1])}</td><td>{f(r[2])}</td><td>{f(r[3])}</td><td>{f(r[4])}</td></tr>))}</tbody>
          </table>
        )}
      </div>
      <h2 className="h-label" style={{ margin: "20px 0 8px" }}>How to measure</h2>
      <ul className="muted small" style={{ paddingLeft: 18, margin: 0 }}>
        <li><b>Bust / chest:</b> around the fullest part, tape level under the arms.</li>
        <li><b>Waist:</b> around the narrowest part of your natural waist.</li>
        <li><b>Hip:</b> around the fullest part of the hips.</li>
        <li><b>Length:</b> from the top of the shoulder to the hem.</li>
      </ul>
      <p className="small muted" style={{ marginTop: 12 }}>Placeholder measurements until Sewasew confirms its pattern sizes.</p>
    </div>
  );
}
