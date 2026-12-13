"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, MineEntry, readHistory, writeHistory } from "@/lib/client";
import { btn, Letter, ReportButton, shareOnX } from "@/components/ui";

const STATUS: Record<string, string> = {
  open: "waiting for a stranger",
  claimed: "read by a stranger",
  replied: "a stranger wrote back",
  hidden: "hidden after a report",
};

export default function MinePage() {
  const [list, setList] = useState<MineEntry[] | null>(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage
    setList(readHistory());
    api<{ messages: MineEntry[] }>("/api/mine")
      .then(({ messages }) => {
        // the server knows status + replies; localStorage keeps your history on this device
        const byId = new Map(readHistory().map((m) => [m.id, m]));
        for (const m of messages) byId.set(m.id, { ...byId.get(m.id), ...m });
        const merged = [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        writeHistory(merged);
        setList(merged);
      })
      .catch(() => setOffline(true));
  }, []);

  if (list === null) return <p className="breathe m-auto pb-16 font-hand text-2xl text-pencil">opening…</p>;

  if (list.length === 0)
    return (
      <div className="rise m-auto pb-16 text-center">
        <p className="font-hand text-3xl font-bold text-ink">nothing here yet.</p>
        <p className="mt-3 text-sm text-soft">the messages you leave stay on this device.</p>
        <Link href="/write" className={`${btn} mt-8`}>
          write your first unsent
        </Link>
      </div>
    );

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 pb-8 pt-2 lg:max-w-5xl lg:pt-6">
      <div>
        <h1 className="font-hand text-3xl font-bold text-ink lg:text-5xl">your unsent.</h1>
        <p className="mt-1 text-xs text-faint">
          kept only on this device. no account.{offline ? " couldn't refresh right now." : ""}
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:block lg:columns-2 lg:gap-12">
      {list.map((m) => (
        <section key={m.id} className="flex flex-col gap-3 lg:mb-12 lg:break-inside-avoid lg:pt-3">
          <Letter
            tilt={list.indexOf(m) % 2 ? "r" : "l"}
            to={m.to}
            body={m.body}
            meta={`${new Date(m.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }).toLowerCase()} · ${STATUS[m.status ?? "open"]}`}
          />
          {m.reply ? (
            <div className="rise relative ml-8 -mt-1 rotate-[0.8deg] rounded-[3px] border border-[#eadfc4] bg-[#fbf3dc] px-5 py-4 shadow-[0_12px_26px_-18px_rgba(60,45,25,0.45)]">
              <p className="font-hand text-base text-post">a stranger wrote back ♥</p>
              <p className="mt-1 font-hand text-[1.45rem] leading-snug text-ink">{m.reply.body}</p>
              <div className="mt-4 flex items-center justify-between">
                <button
                  className="text-xs text-soft underline-offset-4 hover:text-ink hover:underline"
                  onClick={() =>
                    shareOnX("i left a message i never sent. a stranger wrote back:", `${location.origin}/s/${m.reply!.id}`)
                  }
                >
                  share on x
                </button>
                <ReportButton
                  type="reply"
                  id={m.reply.id}
                  onDone={() => {
                    const next = list.map((x) => (x.id === m.id ? { ...x, reply: null } : x));
                    writeHistory(next);
                    setTimeout(() => setList(next), 900);
                  }}
                />
              </div>
            </div>
          ) : null}
        </section>
      ))}

      </div>

      <Link href="/write" className={`${btn} self-center lg:mt-4`}>
        write another
      </Link>
    </div>
  );
}
