"use client";

const DEVICE_KEY = "unsent:device";
const HISTORY_KEY = "unsent:mine";

export type MineEntry = {
  id: string;
  body: string;
  to: string | null;
  createdAt: string;
  status?: "open" | "claimed" | "replied" | "hidden";
  reply?: { id: string; body: string; createdAt: string } | null;
};

/** anonymous device token. lives only in this browser's localStorage. */
export function deviceToken(): string {
  let t = localStorage.getItem(DEVICE_KEY);
  if (!t) {
    t = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, t);
  }
  return t;
}

export function readHistory(): MineEntry[] {
  try {
    const v = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function writeHistory(list: MineEntry[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 200)));
}

export function addToHistory(e: MineEntry) {
  writeHistory([e, ...readHistory().filter((x) => x.id !== e.id)]);
}

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(path, {
    method: init.method ?? (init.body ? "POST" : "GET"),
    headers: { "content-type": "application/json", "x-unsent-device": deviceToken() },
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error ?? "something went quiet. try again.");
  return data as T;
}

const regionNames =
  typeof Intl !== "undefined" && "DisplayNames" in Intl
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

export function countryName(code: string | null | undefined): string | null {
  if (!code) return null;
  try {
    return regionNames?.of(code)?.toLowerCase() ?? null;
  } catch {
    return null;
  }
}
