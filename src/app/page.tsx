"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Envelope, Scribble } from "@/components/art";
import { KindCount } from "@/components/stats";
import { btnGhost } from "@/lib/styles";

export default function Home() {
  const router = useRouter();
  const [opening, setOpening] = useState(false);

  function open() {
    if (opening) return;
    setOpening(true);
    router.prefetch("/read");
    setTimeout(() => router.push("/read"), 750);
  }

  return (
    <div className="flex flex-1 flex-col items-center pb-6 pt-4">
      <button
        onClick={open}
        aria-label="open the unsent message"
        className="group relative mt-2 w-full max-w-[290px] cursor-pointer outline-none"
      >
        <div className={opening ? "" : "float"}>
          <Envelope opening={opening} className="w-full drop-shadow-[0_2px_0_rgba(31,29,26,0.04)]" />
        </div>
        <div className="float-shadow mx-auto -mt-1 h-3 w-3/5 rounded-[50%] bg-[radial-gradient(closest-side,rgba(60,45,25,0.22),transparent)]" />
      </button>

      <h1 className="rise mt-6 text-center font-hand text-[1.95rem] font-bold leading-tight text-ink">
        someone left a message
        <br />
        they{" "}
        <span className="relative inline-block">
          never sent
          <Scribble className="absolute -bottom-1.5 left-0 h-3 w-full" />
        </span>
        .
      </h1>
      <button
        onClick={open}
        className="breathe mt-3 text-sm text-pencil hover:text-ink"
      >
        tap to open · read by exactly one stranger
      </button>

      <div className="mt-6">
        <KindCount />
      </div>

      <section className="rise mt-12 w-full" style={{ animationDelay: "0.2s" }}>
        <div className="sheet tape tilt-r px-6 py-7 text-center">
          <h2 className="font-hand text-2xl font-bold text-ink">and the one you never sent?</h2>
          <p className="mt-1 text-sm leading-relaxed text-pencil">
            to your mom, your ex, an old friend, yourself.
            <br />
            write it here. a stranger will read it once, and write back kindly.
          </p>
          <Link href="/write" className={`${btnGhost} mt-6`}>
            write yours
          </Link>
        </div>
      </section>
    </div>
  );
}
