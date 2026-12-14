import type { Metadata } from "next";
import { Suspense } from "react";
import Account from "./Account";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default function Page() {
  return <Suspense fallback={<div className="container empty">Loading…</div>}><Account /></Suspense>;
}
