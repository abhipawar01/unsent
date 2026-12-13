import { sql } from "@/db";

// small public counters for the header. cached briefly at the edge.
export async function GET() {
  const [row] = (await sql`
    select
      (select count(*) from messages where hidden = false)::int as unsent,
      (select count(*) from messages where hidden = false and status = 'open')::int as waiting,
      (select count(*) from replies where hidden = false)::int as kind,
      (select count(distinct country) from messages where country is not null)::int as countries
  `) as { unsent: number; waiting: number; kind: number; countries: number }[];
  return Response.json(row, { headers: { "cache-control": "public, s-maxage=30, stale-while-revalidate=120" } });
}
