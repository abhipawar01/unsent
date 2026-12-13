"use client";

import { useState } from "react";
import { api } from "@/lib/client";
export { btn, btnGhost } from "@/lib/styles";


export function Counter({ value, max }: { value: string; max: number }) {
  const left = max - [...value].length;
  return (
    <span
      aria-live="polite"
      className={`tabular-nums text-xs ${left < 0 ? "text-post font-medium" : left <= 20 ? "text-post" : "text-faint"}`}
    >
      {[...value].length}/{max}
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
  tilt = "l",
}: {
  to?: string | null;
  body: string;
  meta?: string | null;
  footer?: React.ReactNode;
  tilt?: "l" | "r" | "none";
}) {
  return (
    <div className="rise">
      <article
        className={`sheet tape py-6 pl-12 pr-6 ${tilt === "l" ? "tilt-l" : tilt === "r" ? "tilt-r" : ""}`}
        style={{ ["--rule-offset" as string]: "1.5rem" }}
      >
        {to ? <p className="font-hand text-xl leading-[var(--rule)] text-pencil">to: {to},</p> : null}
        <p className="letter text-ink">{body}</p>
        {meta || footer ? (
          <div className="mt-4 flex items-center justify-between gap-3 text-xs text-faint">
            <span className="font-hand text-base text-pencil">{meta}</span>
            {footer}
          </div>
        ) : null}
      </article>
    </div>
  );
}

export function shareOnX(text: string, url: string) {
  const u = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  window.open(u, "_blank", "noopener,noreferrer");
}
