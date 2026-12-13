"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, countryName } from "@/lib/client";
import { LIMITS } from "@/lib/moderation";
import { btn, btnGhost, Counter, Letter, ReportButton } from "@/components/ui";

type Msg = { id: string; body: string; to: string | null; country: string | null };
type State =
  | { kind: "loading" }
  | { kind: "message"; message: Msg }
  | { kind: "empty" }
  | { kind: "error"; error: string };

export default function ReadPage() {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const claim = useCallback(async () => {
    setState({ kind: "loading" });
    try {
      const { message } = await api<{ message: Msg | null }>("/api/claim", { method: "POST" });
      setState(message ? { kind: "message", message } : { kind: "empty" });
    } catch (e) {
      setState({ kind: "error", error: (e as Error).message });
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount
    claim();
  }, [claim]);

  if (state.kind === "loading")
    return <p className="breathe m-auto pb-16 font-serif text-lg italic text-soft">unfolding…</p>;

  if (state.kind === "error")
    return (
      <div className="m-auto pb-16 text-center">
        <p className="font-serif text-lg text-ink">{state.error}</p>
        <button className={`${btnGhost} mt-6`} onClick={claim}>
          try again
        </button>
      </div>
    );

  if (state.kind === "empty")
    return (
      <div className="rise m-auto pb-16 text-center">
        <p className="font-serif text-2xl text-ink">it&apos;s quiet right now.</p>
        <p className="breathe mt-4 text-sm text-soft">waiting for the next stranger.</p>
        <div className="mt-10 flex flex-col items-center gap-3">
          <Link href="/write" className={btn}>
            leave one while you wait
          </Link>
          <button className="text-xs text-faint hover:text-soft" onClick={claim}>
            check again
          </button>
        </div>
      </div>
    );

  const m = state.message;
  const where = countryName(m.country);
  const tooLong = [...reply].length > LIMITS.reply;

  async function send() {
    setSending(true);
    setError(null);
    try {
      await api("/api/reply", { body: { messageId: m.id, body: reply } });
      router.push("/write?after=reply");
    } catch (e) {
      setError((e as Error).message);
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col gap-8 pb-8 pt-2">
      <p className="text-center text-xs text-faint">only you will ever read this.</p>
      <Letter
        to={m.to}
        body={m.body}
        meta={where ? `from somewhere in ${where}` : "from somewhere"}
        footer={<ReportButton type="message" id={m.id} onDone={() => setTimeout(claim, 900)} />}
      />

      <form
        className="rise flex flex-col gap-3"
        style={{ animationDelay: "0.25s" }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!sending && reply.trim() && !tooLong) send();
        }}
      >
        <label htmlFor="reply" className="font-serif text-lg italic text-ink">
          leave them one kind line.
        </label>
        <div className="rounded-2xl border border-line bg-card px-4 py-3 focus-within:border-faint">
          <textarea
            id="reply"
            rows={3}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="i hope…"
            className="letter w-full resize-none bg-transparent text-lg outline-none placeholder:text-faint"
          />
          <div className="flex justify-end">
            <Counter value={reply} max={LIMITS.reply} />
          </div>
        </div>
        {error ? <p className="text-sm text-warm">{error}</p> : null}
        <div className="flex items-center justify-between">
          <Link href="/write" className="text-xs text-faint hover:text-soft">
            let it be
          </Link>
          <button className={btn} disabled={sending || !reply.trim() || tooLong}>
            {sending ? "sending…" : "send kindly"}
          </button>
        </div>
      </form>
    </div>
  );
}
