import { sql } from "@/db";
import { country, deviceHash, fail, iso, json, rateLimit, SLOW_DOWN } from "@/lib/server";

type Row = { id: string; body: string; to_label: string | null; country: string | null; created_at: string };

// hand this reader one unsent message. each message can only ever be claimed once.
export async function POST(req: Request) {
  const me = deviceHash(req);
  if (!me) return fail("missing device", 401);

  // already holding one you haven't answered? give it back instead of burning a new one.
  const held = (await sql`
    select id, body, to_label, country, created_at from messages
    where reader_hash = ${me} and status = 'claimed' and hidden = false
    order by claimed_at desc limit 1
  `) as Row[];
  if (held[0]) return json({ message: shape(held[0]) });

  if (!(await rateLimit(req, "claim"))) return fail(SLOW_DOWN, 429);

  // atomic: the subselect locks one open row and skips rows another reader is locking,
  // and the update flips it to claimed in the same statement.
  const claimed = (await sql`
    update messages set status = 'claimed', reader_hash = ${me}, reader_country = ${country(req)}, claimed_at = now()
    where id = (
      select id from messages
      where status = 'open' and hidden = false and writer_hash <> ${me}
      order by created_at asc
      limit 1
      for update skip locked
    )
    and status = 'open'
    returning id, body, to_label, country, created_at
  `) as Row[];

  return json({ message: claimed[0] ? shape(claimed[0]) : null });
}

function shape(r: Row) {
  return { id: r.id, body: r.body, to: r.to_label, country: r.country, createdAt: iso(r.created_at) };
}
