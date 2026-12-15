import type { StaticImageData } from "next/image";
import taupe from "@/assets/photos/taupe-tibeb-dress.webp";
import charcoal from "@/assets/photos/charcoal-tibeb-dress.webp";
import whiteKemis from "@/assets/photos/white-embroidered-kemis.webp";
import whiteGabi from "@/assets/photos/white-gabi-crosses.webp";
import waterJar from "@/assets/photos/cotton-gabi-water-jar.webp";
import herder from "@/assets/photos/cotton-gabi-herder.webp";
import spinning from "@/assets/photos/hand-spinning-cotton.webp";
import elder from "@/assets/photos/elder-shemma-gabi.webp";
import wedding from "@/assets/photos/wedding-couple.webp";
import family from "@/assets/photos/tibeb-jacket-family.webp";
import hoodies from "@/assets/photos/tibeb-hoodies.webp";
import bomber from "@/assets/photos/tibeb-bomber-sewasew.webp";

// Photography supplied by Sewasew. `focus` is the point to keep in frame when a
// photo is cropped (CSS object-position). Before launch, confirm the right to use
// each photo; see README, "Photos".
export interface PhotoDef { src: StaticImageData; alt: string; focus: string }

export const PHOTOS = {
  taupe: { src: taupe, focus: "50% 28%", alt: "A woman in a taupe cotton dress with purple and green tibeb and an embroidered cross, holding a fringed netela in a garden" },
  charcoal: { src: charcoal, focus: "50% 30%", alt: "A woman in a charcoal dress with red, yellow and blue tibeb and a striped sash, seated in a field" },
  whiteKemis: { src: whiteKemis, focus: "50% 30%", alt: "A woman in a white gauze kemis with colourful embroidered borders, resting her chin on her hand" },
  whiteGabi: { src: whiteGabi, focus: "50% 30%", alt: "A woman wrapped in a white gabi embroidered with crosses, wearing silver jewellery and holding a striped woven cloth" },
  waterJar: { src: waterJar, focus: "45% 30%", alt: "A man in a white cotton wrap carrying a clay jar and a gourd across dry ground" },
  herder: { src: herder, focus: "50% 40%", alt: "A man in a white cotton gabi with a stick across his shoulders under a cloudy sky" },
  spinning: { src: spinning, focus: "50% 40%", alt: "A woman spinning raw cotton by hand outside a wooden house" },
  elder: { src: elder, focus: "50% 35%", alt: "An elderly man in a white shemma gabi with an embroidered red border" },
  wedding: { src: wedding, focus: "50% 25%", alt: "A bride and groom in embroidered cream and gold wedding clothes" },
  family: { src: family, focus: "50% 25%", alt: "A young man in a tibeb-trimmed bomber jacket hugging a woman in a black dress with tibeb" },
  hoodies: { src: hoodies, focus: "50% 50%", alt: "Two people in navy hoodies with bright tibeb sleeves beneath a metal sculpture" },
  bomber: { src: bomber, focus: "50% 45%", alt: "A smiling man in a yellow bomber jacket with tibeb bands, framed like a social post against a ሰዋሰው pattern" },
} satisfies Record<string, PhotoDef>;

export type PhotoKey = keyof typeof PHOTOS;

// Close-ups cut from the photos above: the woven or embroidered detail, not the person.
export const DETAILS = {
  tibeb: { name: "charcoal", focus: "50% 72%", zoom: 2.4, alt: "Close-up of a tibeb panel in red, yellow, blue and green" },
  cross: { name: "taupe", focus: "45% 90%", zoom: 2.4, alt: "Close-up of a green cross at the hem of a cotton dress" },
  neckline: { name: "whiteKemis", focus: "46% 76%", zoom: 2.2, alt: "Close-up of colourful embroidery along the neckline of a white kemis" },
  crosses: { name: "whiteGabi", focus: "70% 48%", zoom: 2.2, alt: "Close-up of crosses embroidered on a white gabi" },
} satisfies Record<string, { name: PhotoKey; focus: string; zoom: number; alt: string }>;

export type DetailKey = keyof typeof DETAILS;

// Collections (catalog `collections`) that open with a photo.
export const COLLECTION_PHOTO: Record<string, { name: PhotoKey; focus?: string }> = {
  women: { name: "taupe", focus: "50% 24%" },
  men: { name: "family", focus: "50% 22%" },
  wedding: { name: "wedding", focus: "50% 22%" },
  holiday: { name: "charcoal", focus: "50% 28%" },
  accessories: { name: "whiteGabi", focus: "50% 34%" },
  new: { name: "whiteKemis", focus: "50% 30%" },
  everyday: { name: "hoodies", focus: "50% 45%" },
};

// Craft techniques (catalog `crafts`) to the photo that shows them: a close-up for
// the small carousel card, the wider photo for the craft's own page.
type Shot = { name?: PhotoKey; detail?: DetailKey; focus?: string };
export const CRAFT_PHOTO: Record<string, { card: Shot; page: Shot }> = {
  tibeb: { card: { detail: "tibeb" }, page: { name: "charcoal", focus: "50% 30%" } },
  shemma: { card: { name: "herder" }, page: { name: "herder" } },
  embroidery: { card: { detail: "cross" }, page: { name: "taupe", focus: "50% 85%" } },
  netela: { card: { name: "whiteKemis" }, page: { name: "whiteKemis" } },
};
