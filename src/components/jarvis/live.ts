import { useEffect, useState } from "react";
import type { Event, Turn } from "@/lib/agent/agent";

export type { Event, Source } from "@/lib/agent/agent";
export type { Card } from "@/lib/agent/tools";

/** The AI services this site is connected to. Empty means none, and undefined means not known yet. */
export function useServices() {
  const [names, setNames] = useState<string[]>();
  useEffect(() => { let here = true; fetch("/api/jarvis").then((r) => r.json()).then((r) => { if (here) setNames(r.services ?? []); }).catch(() => { if (here) setNames([]); }); return () => { here = false; }; }, []);
  return names;
}

/** Sends a question and passes on each event as it arrives. False means nobody answered. */
export async function askLive(ask: { question: string; history: Turn[]; seen: readonly string[]; shield: boolean }, signal: AbortSignal, hear: (e: Event) => void) {
  const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  try {
    const res = await fetch("/api/jarvis", { method: "POST", signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...ask, history: ask.history.slice(-4).map((t) => ({ q: t.q, a: t.a.slice(0, 900) })), today }) });
    if (!res.ok || !res.body) return false;
    const reader = res.body.getReader(), pen = new TextDecoder();
    let rest = "", done = false;
    for (;;) {
      const { value, done: end } = await reader.read();
      const rows = (rest + pen.decode(value, { stream: !end })).split("\n");
      rest = rows.pop()!;
      for (const row of rows) if (row) { const e: Event = JSON.parse(row); done ||= e.type === "done" || e.type === "offline"; hear(e); }
      if (end) return done;
    }
  } catch { return false; }
}
