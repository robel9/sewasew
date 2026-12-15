// The site's public address, for links in metadata, the sitemap and structured data.
// NEXT_PUBLIC_SITE_URL wins; on Vercel the production domain is used until it is set.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
