// Placeholder catalogue. Phase 4 replaces this with Sewasew's real products,
// and Phase 3 (commerce engine) moves it behind an API. Keep every page
// reading through the functions at the bottom so that swap is one file.

export type Category = "women" | "men" | "kids" | "accessories";
export type Garment = "kemis" | "dress" | "shirt" | "suit" | "shawl" | "kids-dress" | "kids-shirt";
export type Occasion = "wedding" | "holiday" | "everyday" | "church" | "gift";

export interface Colour {
  name: string;
  hex: string;
  /** colour of the woven tibeb band on this colourway */
  band: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Category;
  garment: Garment;
  fabric: "Shemma cotton" | "Menen chiffon" | "Linen" | "Cotton gauze" | "Gabi cotton";
  craft: "tibeb" | "shemma" | "embroidery" | "netela";
  occasions: Occasion[];
  price: number; // USD base
  compareAt?: number;
  badges: ("New" | "Sale" | "Bestseller" | "Handwoven")[];
  colours: Colour[];
  sizes: string[];
  description: string;
  fit: string;
  care: string;
  rating: number;
  reviews: { name: string; country: string; stars: number; text: string }[];
  stock: number;
}

const ADULT = ["XS", "S", "M", "L", "XL", "XXL"];
const KIDS = ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-12Y"];
const ONE = ["One size"];

const C = {
  ivory: { name: "Ivory", hex: "#F4ECDD", band: "#B8862E" },
  ivoryGreen: { name: "Ivory & green", hex: "#F2EBDC", band: "#2F6B4F" },
  ivoryRed: { name: "Ivory & red", hex: "#F3EADB", band: "#9B2D2A" },
  white: { name: "White", hex: "#FBF8F2", band: "#C59A3D" },
  saffron: { name: "Saffron", hex: "#E2A73C", band: "#6B3A1F" },
  maroon: { name: "Maroon", hex: "#7A2E2A", band: "#D9B160" },
  indigo: { name: "Indigo", hex: "#2E3B5E", band: "#D9B160" },
  forest: { name: "Forest", hex: "#2F5A45", band: "#E6C877" },
  sand: { name: "Sand", hex: "#D8C3A0", band: "#7A2E2A" },
  charcoal: { name: "Charcoal", hex: "#3A3633", band: "#C59A3D" },
  sky: { name: "Sky", hex: "#BCD3E0", band: "#2E3B5E" },
  blush: { name: "Blush", hex: "#E9C5BA", band: "#8A3A36" },
};

const care = "Hand wash cold or dry clean. Dry flat in shade. Iron on the reverse, away from the woven band.";

export const products: Product[] = [
  {
    id: "p1", slug: "axum-tibeb-kemis", name: "Axum Tibeb Habesha Kemis", category: "women", garment: "kemis",
    fabric: "Shemma cotton", craft: "tibeb", occasions: ["wedding", "holiday", "church"], price: 189,
    badges: ["Handwoven", "Bestseller"], colours: [C.ivory, C.ivoryGreen, C.ivoryRed], sizes: ADULT, stock: 24,
    description: "A floor-length kemis woven on a traditional handloom, finished with a wide tibeb band at the hem, cuffs and neckline. Made for weddings, Timkat and Meskel.",
    fit: "Relaxed through the body, full length. Most customers take their usual size.", care, rating: 4.9,
    reviews: [
      { name: "Hana", country: "United States", stars: 5, text: "The weaving is even finer in person. Arrived in Washington in 9 days." },
      { name: "Meron", country: "Canada", stars: 5, text: "Wore it to my cousin's wedding. True to size." },
    ],
  },
  {
    id: "p2", slug: "lalibela-menen-dress", name: "Lalibela Menen Gown", category: "women", garment: "dress",
    fabric: "Menen chiffon", craft: "embroidery", occasions: ["wedding"], price: 240,
    badges: ["New"], colours: [C.white, C.blush], sizes: ADULT, stock: 10,
    description: "Light menen chiffon with hand-embroidered cross motifs down the front panel. A modern line for brides, bridesmaids and mothers of the couple.",
    fit: "Fitted at the bodice, flowing skirt. Size up if between sizes.", care, rating: 4.8,
    reviews: [{ name: "Selam", country: "United Kingdom", stars: 5, text: "I felt like a queen at my melse." }],
  },
  {
    id: "p3", slug: "gondar-everyday-kemis", name: "Gondar Everyday Kemis", category: "women", garment: "kemis",
    fabric: "Shemma cotton", craft: "shemma", occasions: ["everyday", "church"], price: 98, compareAt: 140,
    badges: ["Sale"], colours: [C.ivory, C.sand, C.sky], sizes: ADULT, stock: 40,
    description: "A lighter-weight kemis with a narrow tibeb trim, cut for everyday wear and Sunday church.",
    fit: "Easy fit, ankle length.", care, rating: 4.7,
    reviews: [{ name: "Tigist", country: "Germany", stars: 5, text: "Comfortable enough to wear all day." }],
  },
  {
    id: "p4", slug: "meskel-daisy-dress", name: "Meskel Daisy Embroidered Dress", category: "women", garment: "dress",
    fabric: "Shemma cotton", craft: "embroidery", occasions: ["holiday", "gift"], price: 165,
    badges: ["New"], colours: [C.saffron, C.ivory], sizes: ADULT, stock: 18,
    description: "Embroidered with the yellow adey abeba daisies that bloom for Meskel and Enkutatash. A cheerful holiday dress.",
    fit: "Gathered waist, midi length.", care, rating: 4.8, reviews: [],
  },
  {
    id: "p5", slug: "harar-colour-kemis", name: "Harar Colour Kemis", category: "women", garment: "kemis",
    fabric: "Shemma cotton", craft: "tibeb", occasions: ["holiday", "wedding"], price: 210,
    badges: ["Handwoven"], colours: [C.maroon, C.forest, C.indigo], sizes: ADULT, stock: 12,
    description: "Rich dyed cotton with a contrasting gold tibeb. A bold take on the classic kemis.",
    fit: "Relaxed, full length.", care, rating: 4.6, reviews: [],
  },
  {
    id: "p6", slug: "netela-gauze-shawl", name: "Netela Gauze Shawl", category: "accessories", garment: "shawl",
    fabric: "Cotton gauze", craft: "netela", occasions: ["church", "holiday", "gift", "wedding"], price: 45,
    badges: ["Bestseller"], colours: [C.white, C.ivoryGreen, C.ivoryRed], sizes: ONE, stock: 60,
    description: "Two layers of fine handspun gauze with a woven border. Worn over the shoulders or head for church and celebrations.",
    fit: "Approx. 230 × 110 cm.", care, rating: 4.9,
    reviews: [{ name: "Ruth", country: "Sweden", stars: 5, text: "Bought three as gifts for my aunts." }],
  },
  {
    id: "p7", slug: "abbay-tibeb-shirt", name: "Abbay Men's Tibeb Shirt", category: "men", garment: "shirt",
    fabric: "Shemma cotton", craft: "tibeb", occasions: ["holiday", "wedding", "church"], price: 85,
    badges: ["Bestseller"], colours: [C.white, C.sand, C.charcoal], sizes: ADULT, stock: 30,
    description: "A long, collarless shirt with a tibeb placket and cuffs. Pair with matching trousers or jeans.",
    fit: "Regular fit, hip length.", care, rating: 4.7,
    reviews: [{ name: "Dawit", country: "United States", stars: 4, text: "Great fabric. Sleeves a touch long." }],
  },
  {
    id: "p8", slug: "simien-habesha-suit", name: "Simien Habesha Suit", category: "men", garment: "suit",
    fabric: "Shemma cotton", craft: "tibeb", occasions: ["wedding", "holiday"], price: 220,
    badges: ["Handwoven"], colours: [C.ivory, C.indigo], sizes: ADULT, stock: 9,
    description: "Long shirt and trousers in heavy handloom cotton, tibeb at the placket, cuffs and hem. The groom's choice.",
    fit: "Tailored shirt, straight-leg trousers.", care, rating: 5,
    reviews: [{ name: "Yonas", country: "Netherlands", stars: 5, text: "Wore it at my wedding. Everyone asked where it was from." }],
  },
  {
    id: "p9", slug: "entoto-linen-shirt", name: "Entoto Linen Shirt", category: "men", garment: "shirt",
    fabric: "Linen", craft: "embroidery", occasions: ["everyday"], price: 65, compareAt: 90,
    badges: ["Sale"], colours: [C.sky, C.sand, C.forest], sizes: ADULT, stock: 26,
    description: "Breathable linen with a small embroidered cross at the neck. Smart enough for dinner, easy enough for travel.",
    fit: "Relaxed fit.", care, rating: 4.5, reviews: [],
  },
  {
    id: "p10", slug: "gabi-wrap", name: "Gabi Wrap", category: "accessories", garment: "shawl",
    fabric: "Gabi cotton", craft: "shemma", occasions: ["church", "everyday", "gift"], price: 70,
    badges: ["Handwoven"], colours: [C.white, C.ivory], sizes: ONE, stock: 20,
    description: "A thick, four-layer handwoven gabi. Warm for highland mornings, soft enough to use as a throw.",
    fit: "Approx. 260 × 150 cm.", care, rating: 4.8, reviews: [],
  },
  {
    id: "p11", slug: "little-tsehay-kids-kemis", name: "Little Tsehay Kids Kemis", category: "kids", garment: "kids-dress",
    fabric: "Shemma cotton", craft: "tibeb", occasions: ["holiday", "wedding", "gift"], price: 55,
    badges: ["New"], colours: [C.ivory, C.ivoryRed], sizes: KIDS, stock: 22,
    description: "A child-size kemis with a soft lining and tibeb hem, made for twirling at holidays.",
    fit: "Roomy. Order the age shown.", care, rating: 4.9, reviews: [],
  },
  {
    id: "p12", slug: "kids-habesha-shirt", name: "Kids Habesha Shirt", category: "kids", garment: "kids-shirt",
    fabric: "Shemma cotton", craft: "tibeb", occasions: ["holiday", "wedding", "gift"], price: 45, compareAt: 60,
    badges: ["Sale"], colours: [C.white, C.sand], sizes: KIDS, stock: 30,
    description: "A mini version of our men's tibeb shirt with a soft placket and easy buttons.",
    fit: "Regular fit.", care, rating: 4.7, reviews: [],
  },
  {
    id: "p13", slug: "tana-tibeb-scarf", name: "Tana Tibeb Scarf", category: "accessories", garment: "shawl",
    fabric: "Cotton gauze", craft: "tibeb", occasions: ["gift", "everyday"], price: 38,
    badges: [], colours: [C.ivoryGreen, C.maroon, C.indigo], sizes: ONE, stock: 50,
    description: "A narrow scarf with a full tibeb pattern. Our most popular gift under $50.",
    fit: "Approx. 180 × 45 cm.", care, rating: 4.6, reviews: [],
  },
  {
    id: "p14", slug: "awash-wrap-dress", name: "Awash Wrap Dress", category: "women", garment: "dress",
    fabric: "Linen", craft: "embroidery", occasions: ["everyday"], price: 120,
    badges: ["New"], colours: [C.forest, C.sand, C.blush], sizes: ADULT, stock: 15,
    description: "A linen wrap dress with tibeb-inspired embroidery at the waist tie. Modern, light, and easy to pack.",
    fit: "Adjustable wrap. True to size.", care, rating: 4.6, reviews: [],
  },
];

export interface Look {
  slug: string;
  title: string;
  subtitle: string;
  occasion: Occasion;
  backdrop: [string, string];
  /** product slugs in this outfit; the first is the hero piece */
  items: string[];
  bundleDiscount: number; // fraction off when buying all
}

export const looks: Look[] = [
  {
    slug: "the-wedding-pair", title: "The Wedding Pair", subtitle: "Matching tibeb for the couple", occasion: "wedding",
    backdrop: ["#E8D9C0", "#C9A97A"], bundleDiscount: 0.1,
    items: ["axum-tibeb-kemis", "simien-habesha-suit", "netela-gauze-shawl"],
  },
  {
    slug: "timkat-morning", title: "Timkat Morning", subtitle: "White and gold for the Epiphany procession", occasion: "holiday",
    backdrop: ["#DCE5EA", "#A9BFCB"], bundleDiscount: 0.1,
    items: ["gondar-everyday-kemis", "abbay-tibeb-shirt", "gabi-wrap"],
  },
  {
    slug: "meskel-family", title: "Meskel Family", subtitle: "Daisies for the whole family", occasion: "holiday",
    backdrop: ["#F1DFAF", "#D8A84A"], bundleDiscount: 0.08,
    items: ["meskel-daisy-dress", "little-tsehay-kids-kemis", "kids-habesha-shirt"],
  },
];

export interface Craft { slug: string; title: string; tagline: string; body: string[]; colour: string; band: string }

export const crafts: Craft[] = [
  {
    slug: "tibeb", title: "Tibeb", tagline: "Stories woven into the border", colour: "#F3EADB", band: "#B8862E",
    body: [
      "Tibeb is the patterned band woven into the edge of Ethiopian cloth. Each weaver carries a library of motifs: crosses, diamonds, and stepped lines.",
      "On a Sewasew kemis the band runs along the hem, the cuffs and the neckline, and is woven at the same time as the cloth rather than sewn on afterwards.",
    ],
  },
  {
    slug: "shemma", title: "Shemma weaving", tagline: "Handloom cotton, thread by thread", colour: "#EDE4D3", band: "#2F6B4F",
    body: [
      "Shemma is hand-spun cotton woven on a pit loom. The weaver sits at ground level and works the treadles with their feet.",
      "The result is a soft, breathable cloth that drapes well and lasts for generations.",
    ],
  },
  {
    slug: "embroidery", title: "Hand embroidery", tagline: "Crosses and daisies by hand", colour: "#F5E2B5", band: "#7A2E2A",
    body: [
      "Our embroidery draws on the cross motifs of Orthodox church art and the adey abeba daisy that flowers at Meskel.",
      "Every stitch is done by hand, so no two pieces are exactly alike.",
    ],
  },
  {
    slug: "netela", title: "Netela", tagline: "Two layers of fine gauze", colour: "#FBF8F2", band: "#C59A3D",
    body: [
      "The netela is a light shawl of two layers of gauze, worn for church, holidays and mourning.",
      "We weave ours with a fine tibeb border so it can be dressed up for weddings.",
    ],
  },
];

export interface CollectionDef { slug: string; title: string; blurb: string; filter: (p: Product) => boolean }

export const collections: CollectionDef[] = [
  { slug: "women", title: "Women", blurb: "Kemis, gowns and everyday dresses woven by hand.", filter: (p) => p.category === "women" },
  { slug: "men", title: "Men", blurb: "Tibeb shirts, Habesha suits and linen for every day.", filter: (p) => p.category === "men" },
  { slug: "kids", title: "Kids", blurb: "Holiday outfits made small.", filter: (p) => p.category === "kids" },
  { slug: "accessories", title: "Netela & accessories", blurb: "Shawls, gabi and scarves.", filter: (p) => p.category === "accessories" },
  { slug: "new", title: "New in", blurb: "The latest from our weavers.", filter: (p) => p.badges.includes("New") },
  { slug: "sale", title: "Sale", blurb: "Limited pieces at lower prices.", filter: (p) => p.compareAt !== undefined },
  { slug: "wedding", title: "Wedding season", blurb: "For the couple, the family and every guest.", filter: (p) => p.occasions.includes("wedding") },
  { slug: "holiday", title: "Holidays", blurb: "Enkutatash, Meskel, Genna, Timkat and Fasika.", filter: (p) => p.occasions.includes("holiday") },
  { slug: "everyday", title: "Everyday", blurb: "Easy pieces to wear any day.", filter: (p) => p.occasions.includes("everyday") },
  { slug: "all", title: "Shop all", blurb: "Everything Sewasew makes.", filter: () => true },
];

export const occasionLabels: Record<Occasion, string> = {
  wedding: "Wedding", holiday: "Holiday", everyday: "Everyday", church: "Church", gift: "Gifting",
};

// ---- accessors (swap these for commerce-engine calls in Phase 3) ----
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getProductById = (id: string) => products.find((p) => p.id === id);
export const getCollection = (slug: string) => collections.find((c) => c.slug === slug);
export const getLook = (slug: string) => looks.find((l) => l.slug === slug);
export const getCraft = (slug: string) => crafts.find((c) => c.slug === slug);
export const productsInCollection = (slug: string) => {
  const c = getCollection(slug);
  return c ? products.filter(c.filter) : [];
};
export const lookProducts = (look: Look) =>
  look.items.map((slug) => getProduct(slug)).filter((p): p is Product => Boolean(p));
export const relatedProducts = (p: Product, n = 4) =>
  products
    .filter((o) => o.id !== p.id && (o.occasions.some((x) => p.occasions.includes(x)) || o.craft === p.craft))
    .slice(0, n);
// Within one edit (insert, delete, substitute) — tolerates small typos.
function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

export const searchProducts = (q: string) => {
  const terms = q.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
  if (!terms.length) return [];
  return products.filter((p) => {
    const hay = [p.name, p.category, p.fabric, p.craft, p.garment, p.description, ...p.occasions, ...p.colours.map((c) => c.name)]
      .join(" ")
      .toLowerCase();
    const words = hay.split(/[^a-z0-9]+/);
    return terms.every((t) => hay.includes(t) || hay.includes(t.replace(/e?s$/, "")) || (t.length > 3 && words.some((w) => near(w, t))));
  });
};
