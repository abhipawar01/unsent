import { sql } from "@/db";
import { checkText, checkTo, LIMITS } from "@/lib/moderation";
import { country, deviceHash, fail, iso, json, rateLimit, SLOW_DOWN } from "@/lib/server";

// leave your own unsent message in the queue.
export async function POST(req: Request) {
  const me = deviceHash(req);
  if (!me) return fail("missing device", 401);

  const body = await req.json().catch(() => null);
  const text = checkText(body?.body, LIMITS.message);
  if (!text.ok) return fail(text.error);
  const to = checkTo(body?.to);
  if (!to.ok) return fail(to.error);

  if (!(await rateLimit(req, "write"))) return fail(SLOW_DOWN, 429);

  const rows = (await sql`
    insert into messages (body, to_label, country, writer_hash)
    values (${text.value}, ${to.value || null}, ${country(req)}, ${me})
    returning id, body, to_label, created_at
  `) as { id: string; body: string; to_label: string | null; created_at: string }[];

  const r = rows[0];
  return json({ id: r.id, body: r.body, to: r.to_label, createdAt: iso(r.created_at) });
}
