import "server-only";
import { sql } from "@/db";

export type AirmailData = {
  origins: { country: string; count: number }[];
  routes: { from: string; to: string; count: number }[];
  letters: number;
  crossed: number;
};

/** aggregated, country-level only: where letters were written, and where strangers read them. */
export async function getAirmail(): Promise<AirmailData> {
  const [origins, routes, totals] = await Promise.all([
    sql`
      select country, count(*)::int as count from messages
      where hidden = false and country is not null
      group by country order by count desc limit 200
    ` as unknown as Promise<{ country: string; count: number }[]>,
    sql`
      select country as "from", reader_country as "to", count(*)::int as count from messages
      where hidden = false and country is not null and reader_country is not null
      group by 1, 2 order by count desc limit 60
    ` as unknown as Promise<{ from: string; to: string; count: number }[]>,
    sql`
      select count(*)::int as letters,
             count(*) filter (where reader_country is not null and country is not null and reader_country <> country)::int as crossed
      from messages where hidden = false
    ` as unknown as Promise<{ letters: number; crossed: number }[]>,
  ]);
  return { origins, routes, letters: totals[0]?.letters ?? 0, crossed: totals[0]?.crossed ?? 0 };
}
