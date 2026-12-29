import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { roster } from "@/lib/characters";
import { rooms as known } from "@/lib/rooms";
import { cleanName, cleanText, isCode, KEEP, newCode, type Line, type Person } from "./types";

/**
 * Rooms held in this server's memory. Nothing is written to disk: a public room forgets a line after a day,
 * a private room forgets everything soon after the last person leaves. Works for one running server;
 * with several, connect Supabase instead (see README).
 */
type Send = (message: object) => void;
type Seat = { person: Person; sends: Set<Send> };
type Room = { lines: Line[]; seats: Map<string, Seat>; reports: Map<string, Set<string>>; closing?: ReturnType<typeof setTimeout> };
type State = { rooms: Map<string, Room>; waiting: Map<string, Send>; hits: Map<string, number[]>; open: Map<string, number>; total: number };

const LIMIT = { rooms: 400, seats: 150, streams: 800, streamsEach: 30, tabs: 4 }, DAY = 86_400_000;
const holder = globalThis as unknown as { assembleChat?: State };
const state: State = (holder.assembleChat ??= { rooms: new Map(), waiting: new Map(), hits: new Map(), open: new Map(), total: 0 });
const slugs = new Set(known.map((r) => r.slug)), heroes = new Set<string>(roster.map((h) => h.id));

/** Everyone holds a secret; other people only ever see this fingerprint of it. */
const idOf = (key: string) => createHash("sha256").update(`assemble:${key}`).digest("base64url").slice(0, 16);

/** Has `who` done this more than `max` times in the last `ms`? */
function tooMany(who: string, max: number, ms: number) {
  const now = Date.now(), recent = (state.hits.get(who) ?? []).filter((t) => now - t < ms);
  if (state.hits.size > 5000) for (const [k, v] of state.hits) if (now - v[v.length - 1] > 60_000) state.hits.delete(k);
  if (recent.length >= max) return true;
  state.hits.set(who, [...recent, now]);
  return false;
}

const tell = (room: Room, message: object) => room.seats.forEach((s) => s.sends.forEach((send) => send(message)));
const people = (room: Room) => [...room.seats.values()].map((s) => s.person);
const refuse = (status: number, say: string) => Response.json({ say }, { status });

/** A reply that stays open, one line of JSON per message. */
function stream(from: string, signal: AbortSignal, start: (send: Send, close: () => void) => () => void) {
  const each = state.open.get(from) ?? 0;
  if (state.total >= LIMIT.streams || each >= LIMIT.streamsEach) return refuse(503, "The shop is full. Try again in a minute.");
  state.total++; state.open.set(from, each + 1);
  let end = () => {};
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      const text = new TextEncoder();
      let done = false, leave = () => {};
      const send: Send = (m) => { if (!done) try { c.enqueue(text.encode(`${JSON.stringify(m)}\n`)); } catch { end(); } };
      const beat = setInterval(() => send({ t: "beat" }), 15_000);
      end = () => {
        if (done) return;
        done = true; clearInterval(beat); leave();
        state.total--; const n = (state.open.get(from) ?? 1) - 1; if (n > 0) state.open.set(from, n); else state.open.delete(from);
        try { c.close(); } catch { /* the reader has already gone */ }
      };
      leave = start(send, () => end());
      signal.addEventListener("abort", () => end());
      if (signal.aborted) end();
    },
    cancel() { end(); },
  });
  return new Response(body, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } });
}

export const counts = () => Object.fromEntries([...state.rooms].filter(([slug, r]) => slugs.has(slug) && r.seats.size).map(([slug, r]) => [slug, r.seats.size]));

export function handle(ask: Record<string, unknown>, from: string, signal: AbortSignal): Response {
  const key = typeof ask.key === "string" && /^[\w-]{20,64}$/.test(ask.key) ? ask.key : "", slug = typeof ask.room === "string" ? ask.room : "";
  if (!key) return refuse(400, "Something is off with this tab. Reload the page.");
  const id = idOf(key), room = state.rooms.get(slug), seat = room?.seats.get(id);

  if (ask.do === "join") {
    if (!slugs.has(slug) && !isCode(slug)) return refuse(404, "There’s no room by that name.");
    const name = cleanName(ask.name), hero = heroes.has(ask.hero as string) ? (ask.hero as string) : "iron-man";
    if (!name) return refuse(400, "Tell us what to call you first.");
    if (tooMany(`join:${from}`, 40, 60_000)) return refuse(429, "That’s a lot of doors. Wait a minute.");
    if (!room && state.rooms.size >= LIMIT.rooms) return refuse(503, "The shop is full. Try again in a minute.");
    if (room && !seat && room.seats.size >= LIMIT.seats) return refuse(503, "This room is full.");
    if (seat && seat.sends.size >= LIMIT.tabs) return refuse(429, "You already have this room open in a few tabs.");
    return stream(from, signal, (send) => {
      const r: Room = state.rooms.get(slug) ?? { lines: [], seats: new Map(), reports: new Map() }, old = r.seats.get(id), person = { id, name, hero };
      state.rooms.set(slug, r); clearTimeout(r.closing);
      if (slugs.has(slug)) r.lines = r.lines.filter((l) => Date.now() - l.at < DAY);
      if (old) { old.person = person; old.sends.add(send); } else r.seats.set(id, { person, sends: new Set([send]) });
      send({ t: "hello", you: id, lines: r.lines });
      tell(r, { t: "people", people: people(r) });
      return () => {
        const s = r.seats.get(id);
        s?.sends.delete(send);
        if (s && !s.sends.size) { r.seats.delete(id); tell(r, { t: "people", people: people(r) }); }
        // Long enough to reload the page without losing the conversation.
        if (!r.seats.size) r.closing = setTimeout(() => { if (!r.seats.size) state.rooms.delete(slug); }, slugs.has(slug) && r.lines.length ? DAY : 60_000);
        r.closing?.unref?.();
      };
    });
  }

  if (ask.do === "pair") {
    if (tooMany(`pair:${from}`, 20, 60_000)) return refuse(429, "Give it a minute, then look again.");
    return stream(from, signal, (send, close) => {
      const other = [...state.waiting].find(([who]) => who !== id);
      if (other) {
        const code = newCode();
        state.waiting.delete(other[0]); state.waiting.delete(id);
        other[1]({ t: "found", code }); send({ t: "found", code });
        setTimeout(close, 0);
      } else state.waiting.set(id, (m) => { send(m); setTimeout(close, 0); });
      return () => { state.waiting.delete(id); };
    });
  }

  if (!room || !seat) return refuse(409, "You’re not in this room any more. Reload to come back in.");
  if (ask.do === "typing") { if (!tooMany(`type:${id}`, 10, 10_000)) tell(room, { t: "typing", id }); return Response.json({ ok: true }); }
  if (ask.do === "say") {
    const text = cleanText(ask.text);
    if (!text) return refuse(400, "That was empty.");
    if (tooMany(`say:${id}`, 6, 10_000) || tooMany(`say:${from}`, 40, 10_000)) return refuse(429, "Breathe. A few seconds, then go on.");
    if (room.lines.slice(-6).filter((l) => l.from.id === id && l.text === text).length > 1) return refuse(429, "They heard you the first time.");
    const line: Line = { id: randomUUID(), from: seat.person, text, at: Date.now() };
    room.lines = [...room.lines, line].slice(-KEEP);
    tell(room, { t: "line", line });
    return Response.json({ ok: true });
  }
  if (ask.do === "report") {
    const line = room.lines.find((l) => l.id === ask.line);
    if (!line || line.from.id === id || tooMany(`report:${id}`, 10, 60_000)) return Response.json({ ok: true });
    const by = room.reports.get(line.id) ?? new Set<string>();
    by.add(id); room.reports.set(line.id, by);
    // Three different people take a line down. In a room of two or three, one is enough.
    if (by.size >= (room.seats.size < 4 ? 1 : 3)) { room.lines = room.lines.filter((l) => l !== line); room.reports.delete(line.id); tell(room, { t: "gone", line: line.id }); }
    return Response.json({ ok: true });
  }
  return refuse(400, "This room doesn’t know how to do that.");
}
