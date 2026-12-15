import type { MetadataRoute } from "next";
import { collections, crafts, looks, products } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = SITE_URL;
  const paths = [
    "", "/about", "/story", "/design", "/track", "/looks", "/gifts", "/size-guide", "/shipping-returns", "/faq", "/contact", "/appointments",
    ...collections.map((c) => `/collections/${c.slug}`),
    ...products.map((p) => `/products/${p.slug}`),
    ...looks.map((l) => `/looks/${l.slug}`),
    ...crafts.map((c) => `/craft/${c.slug}`),
  ];
  return paths.map((p) => ({ url: site + p, changeFrequency: "weekly", priority: p === "" ? 1 : p.startsWith("/products") ? 0.8 : 0.6 }));
}
