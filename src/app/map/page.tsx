import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { AirmailMap, airmailCaption } from "@/components/airmail-map";
import { getAirmail } from "@/lib/airmail";
import world from "@/data/world.json";
import { btn } from "@/lib/styles";
import { CenterOn } from "@/components/center-on";

export const metadata: Metadata = {
  title: "the airmail map · unsent",
  description: "where unsent letters were written, and where strangers read them.",
};

const points = world.points as unknown as Record<string, [number, number]>;

export default async function MapPage() {
  const [data, h] = await Promise.all([getAirmail(), headers()]);
  const here = h.get("x-vercel-ip-country");

  return (
    <div className="flex flex-col gap-5 pb-6 pt-2">
      <div>
        <h1 className="font-hand text-3xl font-bold leading-tight text-ink">the airmail map.</h1>
        <p className="mt-1 text-sm leading-relaxed text-pencil">
          every red postmark is a country someone wrote from. every striped line is a letter that flew to a
          stranger somewhere else.
        </p>
      </div>

      {/* wider than the phone on purpose: drag sideways to explore */}
      {/* breaks out of the narrow column on big screens */}
      <div className="relative left-1/2 w-[calc(100%+1rem)] -translate-x-1/2 sm:w-[min(1100px,calc(100vw-3rem))]">
        <CenterOn
          fraction={here && points[here] ? points[here][0] / 1000 : 0.55}
          className="sheet tape overflow-x-auto p-2 [scrollbar-width:thin]"
        >
          <div className="min-w-[640px] sm:min-w-0">
            <AirmailMap data={data} here={here} id="full-map" />
          </div>
        </CenterOn>
      </div>
      <p className="-mt-2 text-center text-xs text-faint sm:hidden">drag the map sideways →</p>

      <p className="text-center font-hand text-xl text-ink">{airmailCaption(data)}</p>

      <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-pencil">
        <li className="flex items-center gap-1.5">
          <svg width="16" height="16" viewBox="-8 -8 16 16" aria-hidden>
            <circle r="6" fill="none" stroke="#cf4a3c" strokeWidth="1.6" />
            <circle r="2.6" fill="#cf4a3c" />
          </svg>
          written here
        </li>
        <li className="flex items-center gap-1.5">
          <svg width="26" height="8" viewBox="0 0 26 8" aria-hidden>
            <path d="M1 4 H25" stroke="#cf4a3c" strokeWidth="2.4" strokeDasharray="5 5" />
            <path d="M1 4 H25" stroke="#3d5a80" strokeWidth="2.4" strokeDasharray="5 5" strokeDashoffset="5" />
          </svg>
          flew to a stranger
        </li>
        <li className="flex items-center gap-1.5">
          <svg width="16" height="16" viewBox="-8 -8 16 16" aria-hidden>
            <circle r="6" fill="none" stroke="#3d5a80" strokeWidth="1.3" strokeDasharray="2 2" />
          </svg>
          read close to home
        </li>
      </ul>

      <p className="text-center text-xs text-faint">countries only. never cities, never people.</p>

      <div className="mt-2 flex justify-center">
        <Link href="/write" className={btn}>
          send yours flying
        </Link>
      </div>
    </div>
  );
}
