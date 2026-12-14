import { NextResponse } from "next/server";

// Which optional services are switched on. Booleans only, never key values.
export function GET() {
  return NextResponse.json({
    payments: process.env.CHAPA_SECRET_KEY ? "chapa" : "demo",
    assistant: process.env.GEMINI_API_KEY ? "gemini" : "faq",
    siteUrl: Boolean(process.env.NEXT_PUBLIC_SITE_URL),
  });
}
