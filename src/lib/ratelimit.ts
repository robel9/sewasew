import "server-only";
// Fixed-window limiter per key. In-memory: fine for one server; use Redis when scaled out.
const g = globalThis as unknown as { __rl?: Map<string, { n: number; reset: number }> };
const hits = (g.__rl ??= new Map());

export function limited(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) {
    hits.set(key, { n: 1, reset: now + windowMs });
    return false;
  }
  h.n++;
  return h.n > max;
}

export const clientIp = (req: Request) =>
  req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
