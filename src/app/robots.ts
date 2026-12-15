import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
export default function robots(): MetadataRoute.Robots {
  const site = SITE_URL;
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/checkout", "/account", "/sign-in"] }], sitemap: `${site}/sitemap.xml` };
}
