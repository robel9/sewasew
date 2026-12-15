import type { Metadata, Viewport } from "next";
import { StoreProvider } from "@/lib/store";
import { AuthProvider } from "@/lib/auth";
import { SITE_URL as site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Sewasew Design — Ethiopian clothing, handwoven", template: "%s · Sewasew Design" },
  description: "Habesha kemis, tibeb shirts, netela and gifts, handwoven in Ethiopia and shipped worldwide.",
  openGraph: { type: "website", siteName: "Sewasew Design" },
};
export const viewport: Viewport = { themeColor: "#fbfaf8", width: "device-width", initialScale: 1 };

// Tells search engines which logo and name belong to the site.
const ORG = { "@context": "https://schema.org", "@type": "Organization", name: "Sewasew Design", url: site, logo: `${site}/brand/sewasew-logo.png` };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@400;500;600;700&family=Noto+Sans+Ethiopic:wght@400;600&display=swap" />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG) }} />
        <AuthProvider><StoreProvider>{children}</StoreProvider></AuthProvider>
      </body>
    </html>
  );
}
