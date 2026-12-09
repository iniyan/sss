import "server-only";

/**
 * Per-IP rate limit: 5 submissions per hour. In-memory (per serverless instance),
 * backed by the shared check in Code.gs (CacheService), which gets the same salted
 * hash as `ip_hash`. Turnstile and the honeypot are the main spam defence. Only a salted SHA-256 of the IP is kept; raw IPs are never stored.
 */
import { createHash } from "node:crypto";

export const RATE_LIMIT = 5;
const WINDOW_MS = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

export function hashIp(ip: string): string {
  const salt = process.env.APPS_SCRIPT_SECRET || "sss-local-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

function recent(key: string, now: number): number[] {
  const list = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);
  if (list.length) hits.set(key, list);
  else hits.delete(key);
  return list;
}

export function isRateLimited(key: string, now = Date.now()): boolean {
  return recent(key, now).length >= RATE_LIMIT;
}

export function recordHit(key: string, now = Date.now()): void {
  const list = recent(key, now);
  list.push(now);
  hits.set(key, list);
  // Keep memory bounded on long-lived instances.
  if (hits.size > 5000) for (const k of hits.keys()) if (!recent(k, now).length) hits.delete(k);
}

export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return headers.get("x-real-ip") || "unknown";
}
