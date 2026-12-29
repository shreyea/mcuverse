import type { RealtimeChannel, SupabaseClient } from "@supabase/supabase-js";
import { cleanName, cleanText, isCode, KEEP, newCode, type Line, type Person, type Wire } from "./types";

/**
 * Conversations carried by Supabase Realtime: messages are broadcast between browsers and never stored,
 * so someone who arrives late asks whoever has been there longest for the last few lines.
 * Needs no tables. Nothing here is trusted: every message is checked again on arrival.
 */
type Here = { name?: unknown; hero?: unknown; since?: unknown; room?: unknown };
const heroOf = (h: unknown) => (typeof h === "string" && /^[a-z-]{2,30}$/.test(h) ? h : "iron-man");
const idOk = (x: unknown): x is string => typeof x === "string" && x.length > 0 && x.length < 64;
const person = (id: string, p: Here | undefined): Person => ({ id, name: cleanName(p?.name) || "Someone", hero: heroOf(p?.hero) });
function lineOf(x: unknown): Line | null {
  const l = x as Partial<Line> | null, text = cleanText(l?.text);
  return l && idOk(l.id) && idOk(l.from?.id) && text ? { id: l.id, from: person(l.from.id, l.from), text, at: Math.min(Number(l.at) || Date.now(), Date.now()) } : null;
}
const present = (c: RealtimeChannel) => Object.entries(c.presenceState<Here>()).map(([id, all]) => ({ id, ...(all[0] as Here) })).sort((a, b) => Number(a.since) - Number(b.since) || (a.id < b.id ? -1 : 1));

export function throughSupabase(db: SupabaseClient, self: string = crypto.randomUUID()): Wire {
  const open = (name: string) => db.channel(`assemble:${name}`, { config: { presence: { key: self }, broadcast: { self: false } } });
  /** One shared channel says who is in which public room, for the counts in the lobby. */
  let lobby: RealtimeChannel | null = null, ready = false, holders = 0, inRoom: string | null = null;
  const watchers = new Set<(c: Record<string, number>) => void>();
  const tally = () => { const c: Record<string, number> = {}; if (lobby) present(lobby).forEach((p) => { if (typeof p.room === "string") c[p.room] = (c[p.room] ?? 0) + 1; }); watchers.forEach((w) => w(c)); };
  const mark = () => { if (lobby && ready) void (inRoom ? lobby.track({ room: inRoom }) : lobby.untrack()); };
  const hold = () => {
    if (!holders++) { lobby = open("lobby").on("presence", { event: "sync" }, tally); lobby.subscribe((s) => { ready = s === "SUBSCRIBED"; mark(); }); }
    return () => { if (!--holders && lobby) { void db.removeChannel(lobby); lobby = null; ready = false; } };
  };

  return {
    join(room, me, on) {
      const since = Date.now(), letGo = hold(), c = open(room), said: number[] = [], heard = new Map<string, number[]>(), reports = new Map<string, Set<string>>();
      let lines: Line[] = [], typed = 0, asked = false, left = false;
      const send = (event: string, payload: object) => c.send({ type: "broadcast", event, payload });
      const flood = (id: string) => { const now = Date.now(), t = (heard.get(id) ?? []).filter((x) => now - x < 10_000); heard.set(id, [...t, now]); return t.length >= 8; };
      const count = (id: string, by: string) => { const s = reports.get(id) ?? new Set<string>(); s.add(by); reports.set(id, s); if (s.size >= (present(c).length < 4 ? 1 : 3)) { lines = lines.filter((l) => l.id !== id); on.gone(id); } };
      if (!isCode(room)) { inRoom = room; mark(); }
      on.status("joining");
      c.on("presence", { event: "sync" }, () => {
        const all = present(c);
        on.people(all.map((p) => person(p.id, p)));
        const eldest = all.find((p) => p.id !== self);
        if (!asked && eldest && all.some((p) => p.id === self)) { asked = true; void send("ask", { from: self, to: eldest.id }); }
      })
        .on("broadcast", { event: "line" }, ({ payload }) => { const l = lineOf(payload); if (!l || l.from.id === self || flood(l.from.id) || lines.some((x) => x.id === l.id)) return; lines = [...lines, l].slice(-KEEP); on.line(l); })
        .on("broadcast", { event: "typing" }, ({ payload }) => { if (idOk(payload?.id)) on.typing(payload.id); })
        .on("broadcast", { event: "report" }, ({ payload }) => { if (idOk(payload?.line) && idOk(payload?.by)) count(payload.line, payload.by); })
        .on("broadcast", { event: "ask" }, ({ payload }) => { if (payload?.to === self && idOk(payload?.from)) void send("told", { to: payload.from, lines: lines.slice(-40) }); })
        .on("broadcast", { event: "told" }, ({ payload }) => {
          if (payload?.to !== self || !Array.isArray(payload.lines)) return;
          const old = (payload.lines as unknown[]).slice(-40).map(lineOf).filter((l): l is Line => !!l && !lines.some((x) => x.id === l.id));
          lines = [...old, ...lines].sort((a, b) => a.at - b.at); on.hello(self, lines);
        });
      c.subscribe((s) => {
        if (left) return;
        if (s === "SUBSCRIBED") { void c.track({ ...me, since }); on.hello(self, lines); on.status("open"); }
        else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") on.status("lost");
      });
      return {
        async say(raw) {
          const text = cleanText(raw), now = Date.now();
          if (!text) return "That was empty.";
          if (said.filter((t) => now - t < 10_000).length >= 6) return "Breathe. A few seconds, then go on.";
          const line: Line = { id: crypto.randomUUID(), from: { id: self, ...me }, text, at: now };
          if ((await send("line", line)) !== "ok") return "That didn’t go through. Check your connection.";
          said.push(now); lines = [...lines, line].slice(-KEEP); on.line(line);
          return null;
        },
        typing() { if (Date.now() - typed > 2500) { typed = Date.now(); void send("typing", { id: self }); } },
        report(line) { count(line, self); void send("report", { line, by: self }); },
        leave() { left = true; inRoom = null; mark(); letGo(); void db.removeChannel(c); },
      };
    },

    /** The person who has waited longest invites the next one, and both go once the invitation is accepted. */
    pair(me, found, failed) {
      const since = Date.now(), c = open("waiting");
      let code = "", done = false;
      const finish = (k: string) => { if (done) return; done = true; clearInterval(t); void db.removeChannel(c); found(k); };
      const invite = () => {
        const all = present(c), at = all.findIndex((p) => p.id === self);
        if (done || at < 0 || at % 2 || !all[at + 1]) return;
        code ||= newCode();
        void c.send({ type: "broadcast", event: "invite", payload: { to: all[at + 1].id, from: self, code } });
      };
      const t = setInterval(invite, 2500);
      c.on("presence", { event: "sync" }, invite)
        .on("broadcast", { event: "invite" }, async ({ payload }) => { if (done || payload?.to !== self || !idOk(payload?.from) || typeof payload.code !== "string" || !isCode(payload.code)) return; await c.send({ type: "broadcast", event: "accept", payload: { to: payload.from, code: payload.code } }); finish(payload.code); })
        .on("broadcast", { event: "accept" }, ({ payload }) => { if (payload?.to === self && payload?.code === code && code) finish(code); });
      c.subscribe((s) => { if (s === "SUBSCRIBED") void c.track({ ...me, since }); else if (!done && (s === "CHANNEL_ERROR" || s === "TIMED_OUT")) { done = true; clearInterval(t); void db.removeChannel(c); failed(); } });
      return () => { if (!done) { done = true; clearInterval(t); void db.removeChannel(c); } };
    },

    watch(on) { const letGo = hold(); watchers.add(on); tally(); return () => { watchers.delete(on); letGo(); }; },
  };
}
