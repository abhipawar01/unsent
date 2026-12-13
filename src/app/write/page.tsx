"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { addToHistory, api } from "@/lib/client";
import { LIMITS } from "@/lib/moderation";
import { btn, Counter } from "@/components/ui";

export default function WritePage() {
  return (
    <Suspense>
      <Write />
    </Suspense>
  );
}

const PROMPTS = ["mom", "dad", "my ex", "my younger self", "an old friend", "someone i lost", "my crush", "future me"];

function Write() {
  const router = useRouter();
  const afterReply = useSearchParams().get("after") === "reply";
  const [body, setBody] = useState("");
  const [to, setTo] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tooLong = [...body].length > LIMITS.message;

  async function send() {
    setSending(true);
    setError(null);
    try {
      const res = await api<{ id: string; body: string; to: string | null; createdAt: string }>("/api/messages", {
        body: { body, to },
      });
      addToHistory({ ...res, status: "open", reply: null });
      router.push("/sent");
    } catch (e) {
      setError((e as Error).message);
      setSending(false);
    }
  }

  return (
    <form
      className="rise mx-auto flex w-full max-w-md flex-col gap-5 pb-8 pt-2 lg:grid lg:max-w-5xl lg:grid-cols-[1fr_1.25fr] lg:items-start lg:gap-x-16 lg:gap-y-5 lg:pt-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!sending && body.trim() && !tooLong) send();
      }}
    >
      <div className="lg:row-span-3 lg:pt-10">
        {afterReply ? <p className="mb-1 font-hand text-lg text-post">your kind line is on its way ♥</p> : null}
        <h1 className="font-hand text-3xl font-bold leading-tight text-ink lg:text-5xl">
          {afterReply ? "now, yours." : "the message you never sent."}
        </h1>
        <p className="mt-1 text-sm text-pencil lg:mt-3 lg:text-base">say it here. one stranger will read it, once.</p>

        <div className="mt-4 lg:mt-10">
          <p className="mb-2 font-hand text-lg text-pencil">need a start? who is it for…</p>
          <div className="flex flex-wrap gap-2">
            {PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setTo(p)}
                className={`rounded-full border px-3 py-1 font-hand text-base transition ${
                  to === p ? "border-post bg-post/10 text-ink" : "border-line bg-sheet/70 text-pencil hover:border-faint hover:text-ink"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-10 hidden space-y-2 text-sm text-pencil lg:block">
          <li>✉ one stranger reads it, exactly once. then it&apos;s gone from the pile.</li>
          <li>♥ they can send back one kind line. you&apos;ll find it under &ldquo;yours&rdquo;.</li>
          <li>✕ no names, links, handles or numbers. only your country is shown.</li>
        </ul>
      </div>

      <div
        className="sheet tape tilt-l py-5 pl-12 pr-5 transition focus-within:border-faint"
        style={{ ["--rule-offset" as string]: "1.25rem" }}
      >
        <label className="flex h-[var(--rule)] items-center gap-2 font-hand text-xl text-pencil">
          to:
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            maxLength={LIMITS.to}
            placeholder="mom, my ex, my old friend…"
            aria-label="to (optional)"
            className="w-full bg-transparent font-hand text-xl text-ink outline-none placeholder:text-faint"
          />
        </label>
        <textarea
          rows={7}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="i never told you…"
          aria-label="your unsent message"
          autoFocus
          className="letter block w-full resize-none bg-transparent outline-none placeholder:font-hand placeholder:text-faint"
        />
        <div className="flex h-[var(--rule)] items-center justify-between gap-3 text-xs text-faint">
          <span>no names, links, handles or numbers.</span>
          <Counter value={body} max={LIMITS.message} />
        </div>
      </div>

      {error ? <p className="font-hand text-lg text-post lg:col-start-2">{error}</p> : null}

      <div className="flex justify-end lg:col-start-2">
        <button className={btn} disabled={sending || !body.trim() || tooLong}>
          {sending ? "sealing…" : "seal it & let it go"}
        </button>
      </div>
    </form>
  );
}
