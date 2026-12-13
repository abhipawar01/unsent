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
      className="rise flex flex-col gap-5 pb-8 pt-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!sending && body.trim() && !tooLong) send();
      }}
    >
      <div>
        {afterReply ? <p className="mb-2 text-sm text-soft">your kind line is on its way.</p> : null}
        <h1 className="font-serif text-2xl text-ink">
          {afterReply ? "now, yours." : "the message you never sent."}
        </h1>
        <p className="mt-2 text-sm text-soft">one stranger will read it, once.</p>
      </div>

      <div className="rounded-2xl border border-line bg-card px-5 py-4 focus-within:border-faint">
        <label className="flex items-baseline gap-2 border-b border-line pb-3 font-serif italic text-soft">
          to:
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            maxLength={LIMITS.to}
            placeholder="mom, my ex, my old friend…"
            aria-label="to (optional)"
            className="w-full bg-transparent font-serif text-lg not-italic text-ink outline-none placeholder:italic placeholder:text-faint"
          />
        </label>
        <textarea
          rows={7}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="i never told you…"
          aria-label="your unsent message"
          autoFocus
          className="letter mt-3 w-full resize-none bg-transparent outline-none placeholder:text-faint"
        />
        <div className="flex items-center justify-between text-xs text-faint">
          <span>no full names, links or handles.</span>
          <Counter value={body} max={LIMITS.message} />
        </div>
      </div>

      {error ? <p className="text-sm text-warm">{error}</p> : null}

      <div className="flex justify-end">
        <button className={btn} disabled={sending || !body.trim() || tooLong}>
          {sending ? "letting go…" : "let it go"}
        </button>
      </div>
    </form>
  );
}
