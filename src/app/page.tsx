import Link from "next/link";
import { headers } from "next/headers";
import { Hero } from "@/components/home/hero";
import { AirmailMap, airmailCaption } from "@/components/airmail-map";
import { getAirmail } from "@/lib/airmail";

export default async function Home() {
  const [data, h] = await Promise.all([getAirmail().catch(() => null), headers()]);
  const here = h.get("x-vercel-ip-country");

  return (
    <>
      <Hero />
      {data ? (
        <section className="rise mb-6 mt-4" style={{ animationDelay: "0.35s" }}>
          <div className="mb-3 flex items-end justify-between">
            <h2 className="font-hand text-2xl font-bold text-ink">where unsent letters fly</h2>
            <Link
              href="/map"
              className="font-hand text-lg text-pencil underline decoration-rule decoration-2 underline-offset-4 hover:text-ink hover:decoration-post"
            >
              open map
            </Link>
          </div>
          <Link href="/map" aria-label="open the airmail map" className="sheet tilt-l block overflow-hidden p-2">
            <AirmailMap data={data} here={here} id="home-map" />
          </Link>
          <p className="mt-3 text-center font-hand text-lg text-pencil">{airmailCaption(data)}</p>
        </section>
      ) : null}
    </>
  );
}
