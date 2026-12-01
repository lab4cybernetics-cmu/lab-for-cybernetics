/**
 * Small in-memory rate limiter. It protects the shared AI key from casual abuse.
 * Limits are per server instance, so on Vercel they are best-effort, not exact.
 * For a hard guarantee, use a shared store (Upstash Redis / Vercel KV) instead.
 */
interface Bucket {
  hits: number[];
}

const buckets = new Map<string, Bucket>();
let dayStart = Date.now();
let dayCount = 0;

export interface Limits {
  perVisitor: number; // requests allowed per window
  windowMs: number;
  perDay: number; // all visitors, per instance
}

export const DEFAULT_LIMITS: Limits = { perVisitor: 8, windowMs: 10 * 60 * 1000, perDay: 400 };

export function checkRate(
  key: string,
  now = Date.now(),
  limits: Limits = DEFAULT_LIMITS
): { ok: true } | { ok: false; retryAfterSec: number; reason: "visitor" | "daily" } {
  if (now - dayStart > 24 * 60 * 60 * 1000) {
    dayStart = now;
    dayCount = 0;
  }
  if (dayCount >= limits.perDay) {
    return { ok: false, retryAfterSec: Math.ceil((dayStart + 24 * 60 * 60 * 1000 - now) / 1000), reason: "daily" };
  }

  const b = buckets.get(key) ?? { hits: [] };
  b.hits = b.hits.filter((t) => now - t < limits.windowMs);
  if (b.hits.length >= limits.perVisitor) {
    buckets.set(key, b);
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((b.hits[0] + limits.windowMs - now) / 1000)), reason: "visitor" };
  }
  b.hits.push(now);
  buckets.set(key, b);
  dayCount++;

  if (buckets.size > 5000) for (const [k, v] of buckets) if (!v.hits.some((t) => now - t < limits.windowMs)) buckets.delete(k);
  return { ok: true };
}

export function visitorKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip") || "unknown";
}

/** test helper */
export function _reset() {
  buckets.clear();
  dayStart = Date.now();
  dayCount = 0;
}
