import type { Metadata, Viewport } from "next";
import { StoreProvider } from "@/lib/store";
import { AuthProvider } from "@/lib/auth";
import "./globals.css";


const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Sewasew Design — Ethiopian clothing, handwoven", template: "%s · Sewasew Design" },
  description: "Habesha kemis, tibeb shirts, netela and gifts, handwoven in Ethiopia and shipped worldwide.",
  openGraph: { type: "website", siteName: "Sewasew Design" },
};
export const viewport: Viewport = { themeColor: "#fbfaf8", width: "device-width", initialScale: 1 };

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
        <AuthProvider><StoreProvider>{children}</StoreProvider></AuthProvider>
      </body>
    </html>
  );
}
