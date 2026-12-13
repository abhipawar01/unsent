import { sql } from "@/db";
import { checkText, LIMITS } from "@/lib/moderation";
import { deviceHash, fail, json, rateLimit, SLOW_DOWN } from "@/lib/server";

// one kind line back to the writer. only the stranger who read it can reply, once.
export async function POST(req: Request) {
  const me = deviceHash(req);
  if (!me) return fail("missing device", 401);

  const body = await req.json().catch(() => null);
  const messageId = body?.messageId;
  if (typeof messageId !== "string" || !/^[0-9a-f-]{36}$/i.test(messageId)) return fail("unknown message");

  const text = checkText(body?.body, LIMITS.reply);
  if (!text.ok) return fail(text.error);

  if (!(await rateLimit(req, "reply"))) return fail(SLOW_DOWN, 429);

  const rows = (await sql`
    with m as (
      update messages set status = 'replied'
      where id = ${messageId} and reader_hash = ${me} and status = 'claimed' and hidden = false
      returning id
    )
    insert into replies (message_id, body, reader_hash)
    select id, ${text.value}, ${me} from m
    returning id
  `) as { id: string }[];

  if (!rows[0]) return fail("this one can't be answered anymore", 409);
  return json({ ok: true, id: rows[0].id });
}
