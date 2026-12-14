import type { Metadata } from "next";
import { Suspense } from "react";
import SignIn from "./SignIn";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function Page() {
  return <Suspense fallback={<div className="container empty">Loading…</div>}><SignIn /></Suspense>;
}
