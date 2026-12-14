// Options and price guide for "Design your own". Prices are an estimate in
// USD; Sewasew's team sends the final quote before anything is made.
import type { DesignGarment, DesignSpec, Embroidery, Measurements, Placement, Sleeve, TibebPattern } from "./types";

export const GARMENTS: { id: DesignGarment; label: string; note: string; from: number; who: string }[] = [
  { id: "kemis", label: "Habesha kemis", note: "Full-length, relaxed through the body", from: 220, who: "Women" },
  { id: "dress", label: "Tibeb wrap dress", note: "Fitted bodice, flowing skirt", from: 180, who: "Women" },
  { id: "shirt", label: "Tibeb shirt", note: "Long tunic shirt with a woven placket", from: 110, who: "Men" },
  { id: "suit", label: "Habesha suit", note: "Tunic shirt with matching trousers", from: 290, who: "Men" },
  { id: "kids-dress", label: "Kids kemis", note: "For ages 2 to 12", from: 85, who: "Kids" },
];

export const FABRICS: { name: string; hex: string; note: string }[] = [
  { name: "Ivory shemma", hex: "#F4ECDD", note: "Handwoven cotton, classic" },
  { name: "Pure white", hex: "#FBF8F2", note: "For church and Timkat" },
  { name: "Sand", hex: "#D8C3A0", note: "Warm undyed tone" },
  { name: "Saffron", hex: "#E2A73C", note: "Meskel gold" },
  { name: "Blush", hex: "#E9C5BA", note: "Soft rose" },
  { name: "Sky", hex: "#BCD3E0", note: "Pale blue" },
  { name: "Forest", hex: "#2F5A45", note: "Deep green" },
  { name: "Maroon", hex: "#7A2E2A", note: "Berbere red" },
  { name: "Indigo", hex: "#2E3B5E", note: "Night blue" },
  { name: "Charcoal", hex: "#3A3633", note: "Modern dark" },
];

export const THREADS: { name: string; hex: string }[] = [
  { name: "Antique gold", hex: "#B8862E" },
  { name: "Soft gold", hex: "#D9B160" },
  { name: "Emerald", hex: "#2F6B4F" },
  { name: "Berbere red", hex: "#9B2D2A" },
  { name: "Royal blue", hex: "#2E3B5E" },
  { name: "Saffron", hex: "#E2A73C" },
  { name: "Black", hex: "#1C1A19" },
  { name: "Silver", hex: "#B9B6B0" },
];

export const PATTERNS: { id: TibebPattern; label: string; note: string; add: number }[] = [
  { id: "diamond", label: "Diamond", note: "The classic woven tibeb", add: 0 },
  { id: "meskel", label: "Meskel cross", note: "Cross motif, for holidays", add: 15 },
  { id: "zigzag", label: "Mountain", note: "Zigzag, like the highlands", add: 10 },
  { id: "stripe", label: "Line", note: "Quiet, modern stripes", add: 0 },
];

export const PLACEMENTS: { id: Placement; label: string; note: string; add: number }[] = [
  { id: "classic", label: "Classic", note: "Front panel, cuffs and hem", add: 0 },
  { id: "hem", label: "Hem only", note: "Minimal, one band at the hem", add: -20 },
  { id: "bold", label: "Bold", note: "Wider bands for celebrations", add: 35 },
];

export const EMBROIDERY: { id: Embroidery; label: string; note: string; add: number }[] = [
  { id: "none", label: "None", note: "Let the weave speak", add: 0 },
  { id: "adey", label: "Adey abeba", note: "Hand-embroidered daisies above the hem", add: 30 },
  { id: "cross", label: "Neckline cross", note: "An embroidered cross at the chest", add: 20 },
  { id: "gold", label: "Gold thread edge", note: "Fine gold lines framing each band", add: 25 },
];

export const SLEEVE_OPTIONS: { id: Sleeve; label: string }[] = [
  { id: "long", label: "Long" },
  { id: "three-quarter", label: "Three-quarter" },
  { id: "short", label: "Short" },
];

export const OCCASIONS = ["Wedding", "Holiday (Genna, Timkat, Meskel)", "Church", "Graduation", "Everyday", "Other"];

export const DEFAULT_SPEC: DesignSpec = {
  garment: "kemis",
  fabric: FABRICS[0].name,
  fabricHex: FABRICS[0].hex,
  band: THREADS[2].name,
  bandHex: THREADS[2].hex,
  pattern: "diamond",
  placement: "classic",
  embroidery: "none",
  sleeve: "long",
};

export const EMPTY_MEASUREMENTS: Measurements = { unit: "cm", height: "", bust: "", waist: "", hips: "", shoulder: "", sleeve: "", length: "" };

export const MEASURE_FIELDS: { id: keyof Omit<Measurements, "unit">; label: string; hint: string; required: boolean; cm: [number, number] }[] = [
  { id: "height", label: "Height", hint: "Standing, without shoes", required: true, cm: [70, 220] },
  { id: "bust", label: "Bust / chest", hint: "Around the fullest part", required: true, cm: [45, 170] },
  { id: "waist", label: "Waist", hint: "Around the natural waist", required: true, cm: [40, 160] },
  { id: "hips", label: "Hips", hint: "Around the fullest part", required: true, cm: [45, 180] },
  { id: "shoulder", label: "Shoulder width", hint: "Seam to seam across the back", required: false, cm: [20, 65] },
  { id: "sleeve", label: "Sleeve length", hint: "Shoulder to wrist", required: false, cm: [20, 80] },
  { id: "length", label: "Garment length", hint: "Shoulder to where it should end", required: false, cm: [40, 170] },
];

/** Returns an error message per field, using cm ranges (converted for inches). */
export function checkMeasurements(m: Measurements) {
  const errors: Partial<Record<keyof Measurements, string>> = {};
  const f = m.unit === "in" ? 1 / 2.54 : 1;
  for (const field of MEASURE_FIELDS) {
    const raw = m[field.id].trim();
    if (!raw) {
      if (field.required) errors[field.id] = "Required";
      continue;
    }
    const v = Number(raw.replace(",", "."));
    const [lo, hi] = field.cm.map((x) => Math.round(x * f));
    if (!Number.isFinite(v) || v < lo || v > hi) errors[field.id] = `Between ${lo} and ${hi} ${m.unit}`;
  }
  return errors;
}

export function estimate(spec: DesignSpec) {
  const g = GARMENTS.find((x) => x.id === spec.garment)!;
  const p = PATTERNS.find((x) => x.id === spec.pattern)!;
  const pl = PLACEMENTS.find((x) => x.id === spec.placement)!;
  const e = EMBROIDERY.find((x) => x.id === spec.embroidery)!;
  const kidsFactor = spec.garment === "kids-dress" ? 0.5 : 1;
  return Math.max(60, Math.round(g.from + (p.add + pl.add + e.add) * kidsFactor));
}

export const sleeveAllowed = (g: DesignGarment) => g !== "dress";

export function describe(spec: DesignSpec) {
  const g = GARMENTS.find((x) => x.id === spec.garment)!.label;
  const p = PATTERNS.find((x) => x.id === spec.pattern)!.label;
  const pl = PLACEMENTS.find((x) => x.id === spec.placement)!.label;
  const e = EMBROIDERY.find((x) => x.id === spec.embroidery)!.label;
  const s = sleeveAllowed(spec.garment) ? `, ${SLEEVE_OPTIONS.find((x) => x.id === spec.sleeve)!.label.toLowerCase()} sleeves` : "";
  return `${g} in ${spec.fabric}, ${p.toLowerCase()} tibeb in ${spec.band.toLowerCase()} (${pl.toLowerCase()})${e !== "None" ? `, ${e.toLowerCase()} embroidery` : ""}${s}`;
}

export const newDesignRef = () => `SD-${Date.now().toString(36).toUpperCase().slice(-6)}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
