import { sql } from "@/db";
import { normalize } from "@/lib/moderation";
import { deviceHash, fail, json, rateLimit, SLOW_DOWN } from "@/lib/server";

// report a message or a reply. reported items are hidden right away.
export async function POST(req: Request) {
  const me = deviceHash(req);
  if (!me) return fail("missing device", 401);

  const body = await req.json().catch(() => null);
  const type = body?.type;
  const id = body?.id;
  if (type !== "message" && type !== "reply") return fail("unknown item");
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return fail("unknown item");
  const reason = typeof body?.reason === "string" ? normalize(body.reason).slice(0, 200) : null;

  if (!(await rateLimit(req, "report"))) return fail(SLOW_DOWN, 429);

  const hidden =
    type === "message"
      ? ((await sql`update messages set hidden = true where id = ${id} returning id`) as unknown[])
      : ((await sql`update replies set hidden = true where id = ${id} returning id`) as unknown[]);
  if (!hidden.length) return fail("unknown item", 404);

  await sql`
    insert into reports (target_type, target_id, reporter_hash, reason)
    values (${type}, ${id}, ${me}, ${reason})
    on conflict do nothing
  `;
  return json({ ok: true });
}
