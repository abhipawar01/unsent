"use client";

import Link from "next/link";
import { btn, btnGhost, shareOnX } from "@/components/ui";

export default function SentPage() {
  return (
    <div className="rise m-auto flex flex-col items-center pb-16 text-center">
      <p className="font-serif text-5xl italic text-ink">sent.</p>
      <p className="mt-6 text-sm leading-relaxed text-soft">
        somewhere, a stranger will read it.
        <br />
        come back later for their kind line.
      </p>
      <div className="mt-10 flex flex-col items-center gap-3">
        <Link href="/mine" className={btn}>
          your unsent
        </Link>
        <Link href="/read" className={btnGhost}>
          read another
        </Link>
        <button
          className="mt-4 text-xs text-faint underline-offset-4 hover:text-soft hover:underline"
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
