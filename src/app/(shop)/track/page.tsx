import type { Metadata } from "next";
import { Suspense } from "react";
import Tracker from "./Tracker";

export const metadata: Metadata = { title: "Track your order", description: "Follow your Sewasew order or custom design from our studio in Addis Ababa to your door." };

export default function Page() {
  return <Suspense fallback={<div className="container empty">Loading…</div>}><Tracker /></Suspense>;
}
