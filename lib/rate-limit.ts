// Best-effort, per-instance rate limiting for public form endpoints.
//
// State lives in module memory, so each warm serverless instance keeps its own
// counters and a cold start resets them. It only blunts casual abuse.

import type { NextRequest } from "next/server";

export function clientIp(req: Pick<NextRequest, "headers">): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export function createRateLimiter({
  limit,
  windowMs,
}: {
  limit: number;
  windowMs: number;
}) {
  const hits = new Map<string, number[]>();
  return {
    windowMs,
    /** Records a hit for `key` and returns true when it is over the limit. */
    limited(key: string, now = Date.now()): boolean {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return true;
      }
      recent.push(now);
      hits.set(key, recent);
      if (hits.size > 5000) {
        for (const [k, times] of hits) {
          if (times.every((t) => now - t >= windowMs)) hits.delete(k);
        }
      }
      return false;
    },
  };
}
