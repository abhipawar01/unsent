"use client";

import { useState } from "react";
import { api } from "@/lib/client";
export { btn, btnGhost } from "@/lib/styles";


export function Counter({ value, max }: { value: string; max: number }) {
  const left = max - [...value].length;
  return (
    <span
      aria-live="polite"
      className={`tabular-nums text-xs ${left < 0 ? "text-warm font-medium" : left <= 20 ? "text-warm" : "text-faint"}`}
    >
      {left}
    </span>
  );
}

export function ReportButton({
  type,
  id,
  onDone,
}: {
  type: "message" | "reply";
  id: string;
  onDone?: () => void;
}) {
  const [stage, setStage] = useState<"idle" | "confirm" | "sending" | "done" | "error">("idle");

  if (stage === "done") return <span className="text-xs text-faint">hidden. thank you.</span>;

  if (stage === "confirm" || stage === "sending" || stage === "error")
    return (
      <span className="flex items-center gap-3 text-xs text-soft">
        {stage === "error" ? "couldn't report. again?" : "hide this for everyone?"}
        <button
          className="text-warm underline-offset-4 hover:underline"
          disabled={stage === "sending"}
          onClick={async () => {
            setStage("sending");
            try {
              await api("/api/report", { body: { type, id } });
              setStage("done");
              onDone?.();
            } catch {
              setStage("error");
            }
          }}
        >
          {stage === "sending" ? "reporting…" : "yes, report"}
        </button>
        <button className="hover:text-ink" onClick={() => setStage("idle")}>
          no
        </button>
      </span>
    );

  return (
    <button
      className="text-xs text-faint underline-offset-4 hover:text-soft hover:underline"
      onClick={() => setStage("confirm")}
    >
      report
    </button>
  );
}

export function Letter({
  to,
  body,
  meta,
  footer,
}: {
  to?: string | null;
  body: string;
  meta?: string | null;
  footer?: React.ReactNode;
}) {
  return (
    <article className="rise rounded-2xl border border-line bg-card px-6 py-7 shadow-[0_1px_0_#ebe6dd,0_12px_32px_-20px_rgba(45,42,38,0.25)]">
      {to ? <p className="mb-3 font-serif text-base italic text-soft">to: {to}</p> : null}
      <p className="letter text-ink">{body}</p>
      {meta || footer ? (
        <div className="mt-6 flex items-center justify-between gap-3 text-xs text-faint">
          <span>{meta}</span>
          {footer}
        </div>
      ) : null}
    </article>
  );
}

export function shareOnX(text: string, url: string) {
  const u = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  window.open(u, "_blank", "noopener,noreferrer");
}
