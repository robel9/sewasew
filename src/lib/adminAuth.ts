import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

// Staging admin gate: one shared password (ADMIN_PASSWORD) and a signed cookie.
// Replaced by per-user, role-based accounts with the commerce engine.
const secret = () => process.env.ADMIN_PASSWORD ?? "";
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("hex");
export const COOKIE = "sw_admin";

export function passwordOk(pw: string) {
  const a = Buffer.from(sign(pw)), b = Buffer.from(sign(secret()));
  return secret().length >= 8 && a.length === b.length && timingSafeEqual(a, b);
}
export const sessionValue = () => { const t = Date.now().toString(); return `${t}.${sign("session:" + t)}`; };
export async function isAdmin() {
  if (!secret()) return false;
  const v = (await cookies()).get(COOKIE)?.value ?? "";
  const [t, sig] = v.split(".");
  if (!t || !sig || Date.now() - Number(t) > 8 * 3600_000) return false;
  const exp = sign("session:" + t);
  return sig.length === exp.length && timingSafeEqual(Buffer.from(sig), Buffer.from(exp));
}
