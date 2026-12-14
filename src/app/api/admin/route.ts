import { NextResponse } from "next/server";
import { COOKIE, passwordOk, sessionValue } from "@/lib/adminAuth";
import { clientIp, limited } from "@/lib/ratelimit";

export async function POST(req: Request) {
  const form = await req.formData();
  const url = new URL("/admin", req.url);
  if (form.get("logout")) {
    const res = NextResponse.redirect(url, 303);
    res.cookies.delete(COOKIE);
    return res;
  }
  if (limited(`admin:${clientIp(req)}`, 5, 15 * 60_000) || !passwordOk(String(form.get("password") ?? ""))) {
    url.searchParams.set("error", "1");
    return NextResponse.redirect(url, 303);
  }
  const res = NextResponse.redirect(url, 303);
  res.cookies.set(COOKIE, sessionValue(), { httpOnly: true, sameSite: "strict", secure: url.protocol === "https:", path: "/", maxAge: 8 * 3600 });
  return res;
}
