"use client";

import { useEffect, useState } from "react";

type Stats = { unsent: number; waiting: number; kind: number; countries: number };

export function useStats() {
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => {
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then(setS)
      .catch(() => {});
  }, []);
  return s;
}

export function HeaderCount() {
  const s = useStats();
  if (!s || s.unsent === 0) return null;
  return (
    <span className="flex items-center gap-1.5 text-xs text-pencil" title={`${s.waiting} waiting to be read`}>
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-post opacity-50" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-post" />
      </span>
      <span className="tabular-nums text-ink">{s.unsent.toLocaleString()}</span> unsent
    </span>
  );
}

export function KindCount() {
  const s = useStats();
  if (!s || s.kind === 0) return null;
  return (
    <p className="rise text-center font-hand text-lg text-pencil">
      {s.kind.toLocaleString()} kind {s.kind === 1 ? "line" : "lines"} sent back
      {s.countries > 1 ? ` · from ${s.countries} countries` : ""}
    </p>
  );
}
