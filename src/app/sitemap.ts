import type { MetadataRoute } from "next";
import { collections, crafts, looks, products } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const paths = [
    "", "/about", "/story", "/design", "/track", "/looks", "/gifts", "/size-guide", "/shipping-returns", "/faq", "/contact", "/appointments",
    ...collections.map((c) => `/collections/${c.slug}`),
    ...products.map((p) => `/products/${p.slug}`),
    ...looks.map((l) => `/looks/${l.slug}`),
    ...crafts.map((c) => `/craft/${c.slug}`),
  ];
  return paths.map((p) => ({ url: site + p, changeFrequency: "weekly", priority: p === "" ? 1 : p.startsWith("/products") ? 0.8 : 0.6 }));
}
