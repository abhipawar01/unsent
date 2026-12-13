import "server-only";
import { createHash } from "node:crypto";
import { sql } from "@/db";

// the repo is public, so a real deployment must bring its own secret salt
if (process.env.VERCEL_ENV && !process.env.HASH_SALT) throw new Error("HASH_SALT is not set");
const SALT = process.env.HASH_SALT ?? "unsent-dev-salt";

export function hash(value: string): string {
  return createHash("sha256").update(`${SALT}:${value}`).digest("hex");
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "cache-control": "no-store" } });
}

export function fail(error: string, status = 400) {
  return json({ error }, status);
}

/** the anonymous device token from localStorage, hashed. null if missing/invalid. */
export function deviceHash(req: Request): string | null {
  const token = req.headers.get("x-unsent-device") ?? "";
  if (!/^[a-zA-Z0-9-]{20,64}$/.test(token)) return null;
  return hash(`device:${token}`);
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}

export function country(req: Request): string | null {
  const c = req.headers.get("x-vercel-ip-country");
  return c && /^[A-Z]{2}$/.test(c) ? c : null;
}

const BUCKETS = {
  write: { limit: 6, windowMs: 60 * 60 * 1000 },
  claim: { limit: 60, windowMs: 60 * 60 * 1000 },
  reply: { limit: 20, windowMs: 60 * 60 * 1000 },
  report: { limit: 20, windowMs: 60 * 60 * 1000 },
  mine: { limit: 120, windowMs: 60 * 60 * 1000 },
} as const;

/** fixed-window per-ip limit, counted in postgres. returns true if allowed. */
export async function rateLimit(req: Request, bucket: keyof typeof BUCKETS): Promise<boolean> {
  const { limit, windowMs } = BUCKETS[bucket];
  const key = `${bucket}:${hash(`ip:${clientIp(req)}`)}`;
  const windowStart = new Date(Math.floor(Date.now() / windowMs) * windowMs).toISOString();
  const rows = (await sql`
    insert into rate_limits (key, window_start, count)
    values (${key}, ${windowStart}, 1)
    on conflict (key, window_start) do update set count = rate_limits.count + 1
    returning count
  `) as { count: number }[];
  if (Math.random() < 0.02) {
    await sql`delete from rate_limits where window_start < now() - interval '1 day'`;
  }
  return (rows[0]?.count ?? 0) <= limit;
}

export const SLOW_DOWN = "slow down a little. try again in a while.";

/** postgres gives "2026-01-01 10:00:00.123+00", which safari can't parse. */
export function iso(ts: string | Date | null): string | null {
  return ts ? new Date(ts).toISOString() : null;
}
