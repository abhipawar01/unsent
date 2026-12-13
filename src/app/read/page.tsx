"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, countryName } from "@/lib/client";
import { LIMITS } from "@/lib/moderation";
import { btn, btnGhost, Counter, Letter, ReportButton } from "@/components/ui";
import { Envelope } from "@/components/art";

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
    return <p className="breathe m-auto pb-16 font-hand text-2xl text-pencil">unfolding…</p>;

  if (state.kind === "error")
    return (
      <div className="m-auto pb-16 text-center">
        <p className="font-hand text-2xl text-ink">{state.error}</p>
        <button className={`${btnGhost} mt-6`} onClick={claim}>
          try again
        </button>
      </div>
    );

  if (state.kind === "empty")
    return (
      <div className="rise m-auto pb-10 text-center">
        <Envelope stamped={false} className="mx-auto w-40 opacity-50" />
        <p className="mt-6 font-hand text-3xl font-bold text-ink">it&apos;s quiet right now.</p>
        <p className="breathe mt-2 text-sm text-pencil">waiting for the next stranger.</p>
        <div className="mt-10 flex flex-col items-center gap-3">
          <Link href="/write" className={btn}>
            leave one while you wait
          </Link>
          <button className="font-hand text-lg text-pencil hover:text-ink" onClick={claim}>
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
    <div className="mx-auto flex w-full max-w-md flex-col gap-8 pb-8 pt-2 lg:grid lg:max-w-5xl lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-16 lg:pt-6">
      <div className="flex flex-col gap-8 lg:gap-6">
      <p className="text-center font-hand text-lg text-pencil lg:text-left lg:text-xl">only you will ever read this.</p>
      <Letter
        to={m.to}
        body={m.body}
        meta={where ? `from somewhere in ${where}` : "from somewhere"}
        footer={<ReportButton type="message" id={m.id} onDone={() => setTimeout(claim, 900)} />}
      />
      </div>

      <form
        className="rise flex flex-col gap-3 lg:sticky lg:top-8 lg:mt-14"
        style={{ animationDelay: "0.25s" }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!sending && reply.trim() && !tooLong) send();
        }}
      >
        <label htmlFor="reply" className="font-hand text-2xl font-bold text-ink lg:text-3xl">
          leave them one kind line.
        </label>
        <p className="-mt-2 hidden text-sm text-pencil lg:block">
          they&apos;ll see it on their page. it might be the only reply this message ever gets.
        </p>
        <div className="sheet pb-1 pl-12 pr-5 pt-4 transition focus-within:border-faint" style={{ ["--rule-offset" as string]: "1rem" }}>
          <textarea
            id="reply"
            rows={3}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="i hope…"
            className="letter block w-full resize-none bg-transparent outline-none placeholder:font-hand placeholder:text-faint"
          />
          <div className="flex h-[var(--rule)] items-center justify-end">
            <Counter value={reply} max={LIMITS.reply} />
          </div>
        </div>
        {error ? <p className="font-hand text-lg text-post">{error}</p> : null}
        <div className="flex items-center justify-between">
          <Link href="/write" className="font-hand text-lg text-pencil hover:text-ink">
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
