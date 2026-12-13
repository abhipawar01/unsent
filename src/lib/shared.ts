import "server-only";
import { sql } from "@/db";

export type SharedReply = { reply: string; to: string | null };

/** a reply the writer chose to share. only the kind line + "to" — never the message itself. */
export async function getSharedReply(id: string): Promise<SharedReply | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = (await sql`
    select r.body as reply, m.to_label as to
    from replies r join messages m on m.id = r.message_id
    where r.id = ${id} and r.hidden = false and m.hidden = false
    limit 1
  `) as SharedReply[];
  return rows[0] ?? null;
}
