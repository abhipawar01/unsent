"use client";

import Link from "next/link";
import { Envelope, Scribble } from "@/components/art";
import { shareOnX } from "@/components/ui";
import { btn, btnGhost } from "@/lib/styles";

export default function SentPage() {
  return (
    <div className="m-auto flex w-full flex-col items-center pb-10 text-center">
      <div className="flex h-36 w-full items-start justify-center pt-4">
        <Envelope className="flyaway w-44 lg:w-60" />
      </div>

      <p className="rise relative font-hand text-6xl font-bold text-ink lg:text-8xl" style={{ animationDelay: "0.5s" }}>
        sent.
        <Scribble className="absolute -bottom-1 left-0 h-3 w-full" />
      </p>
      <p className="rise mt-5 text-sm leading-relaxed text-pencil" style={{ animationDelay: "0.7s" }}>
        somewhere, a stranger will read it.
        <br />
        come back later for their kind line.
      </p>

      <div className="rise mt-9 flex flex-col items-center gap-3" style={{ animationDelay: "0.9s" }}>
        <Link href="/mine" className={btn}>
          see yours
        </Link>
        <Link href="/read" className={btnGhost}>
          read another
        </Link>
        <button
          className="mt-3 font-hand text-lg text-pencil underline decoration-rule decoration-2 underline-offset-4 hover:text-ink hover:decoration-post"
          onClick={() =>
            shareOnX("i finally wrote the message i never sent. a stranger will read it.", window.location.origin)
          }
        >
          share on x
        </button>
      </div>
    </div>
  );
}
