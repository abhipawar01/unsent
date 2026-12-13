import { sql } from "@/db";
import { deviceHash, fail, iso, json, rateLimit, SLOW_DOWN } from "@/lib/server";

type Row = {
  id: string;
  body: string;
  to_label: string | null;
  status: string;
  hidden: boolean;
  created_at: string;
  reply_id: string | null;
  reply_body: string | null;
  reply_at: string | null;
};

// what happened to the messages this device wrote.
export async function GET(req: Request) {
  const me = deviceHash(req);
  if (!me) return fail("missing device", 401);
  if (!(await rateLimit(req, "mine"))) return fail(SLOW_DOWN, 429);

  const rows = (await sql`
    select m.id, m.body, m.to_label, m.status, m.hidden, m.created_at,
           r.id as reply_id, r.body as reply_body, r.created_at as reply_at
    from messages m
    left join replies r on r.message_id = m.id and r.hidden = false
    where m.writer_hash = ${me}
    order by m.created_at desc
    limit 100
  `) as Row[];

  return json({
    messages: rows.map((r) => ({
      id: r.id,
      body: r.body,
      to: r.to_label,
      status: r.hidden ? "hidden" : r.status,
      createdAt: iso(r.created_at)!,
      reply: r.reply_id && !r.hidden ? { id: r.reply_id, body: r.reply_body, createdAt: iso(r.reply_at) } : null,
    })),
  });
}
