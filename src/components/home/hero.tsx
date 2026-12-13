"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Envelope, PaperPlane, Scribble } from "@/components/art";
import { KindCount } from "@/components/stats";
import { btn, btnGhost } from "@/lib/styles";

export function Hero() {
  const router = useRouter();
  const [opening, setOpening] = useState(false);

  function open() {
    if (opening) return;
    setOpening(true);
    router.prefetch("/read");
    setTimeout(() => router.push("/read"), 750);
  }

  return (
    <div className="relative flex flex-1 flex-col items-center pb-6 pt-4 lg:grid lg:min-h-[calc(100dvh-14rem)] lg:grid-cols-2 lg:items-center lg:gap-16 lg:pb-16 lg:pt-0">
      {/* left on desktop: the envelope */}
      <div className="relative flex w-full flex-col items-center">
        <PaperPlane className="pointer-events-none absolute -top-4 left-0 hidden w-36 lg:block xl:-left-4 xl:w-44" />
        <button
          onClick={open}
          aria-label="open the unsent message"
          className="group relative mt-2 w-full max-w-[290px] cursor-pointer outline-none lg:mt-0 lg:max-w-[480px]"
        >
          <div className={opening ? "" : "float"}>
            <Envelope opening={opening} className="w-full drop-shadow-[0_2px_0_rgba(31,29,26,0.04)]" />
          </div>
          <div className="float-shadow mx-auto -mt-1 h-3 w-3/5 rounded-[50%] bg-[radial-gradient(closest-side,rgba(60,45,25,0.22),transparent)] lg:h-5" />
        </button>
        <p className="mt-4 hidden font-hand text-lg text-pencil lg:block">
          ↑ click the envelope. it&apos;s for you.
        </p>
      </div>

      {/* right on desktop: the words */}
      <div className="relative flex w-full flex-col items-center lg:items-start">

        <h1 className="rise mt-6 text-center font-hand text-[1.95rem] font-bold leading-tight text-ink lg:mt-0 lg:whitespace-nowrap lg:text-left lg:text-[2.3rem] lg:leading-[1.15] xl:text-[2.85rem]">
          someone left a message
          <br />
          they{" "}
          <span className="relative inline-block">
            never sent
            <Scribble className="absolute -bottom-1.5 left-0 h-3 w-full lg:-bottom-2 lg:h-4" />
          </span>
          .
        </h1>
        <button onClick={open} className="breathe mt-3 text-sm text-pencil hover:text-ink lg:hidden">
          tap to open · read by exactly one stranger
        </button>
        <div className="mt-6 hidden items-center gap-5 lg:flex">
          <button onClick={open} className={btn}>
            open it
          </button>
          <span className="text-sm text-pencil">read by exactly one stranger. only once.</span>
        </div>

        <div className="mt-6 lg:mt-5">
          <KindCount />
        </div>

        <section className="rise mt-12 w-full lg:mt-10 lg:max-w-[460px]" style={{ animationDelay: "0.2s" }}>
          <div className="sheet tape tilt-r px-6 py-7 text-center lg:pl-14 lg:text-left">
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
    </div>
  );
}
