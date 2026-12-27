"use client";
import { getSong } from "./songs";
import { createStore } from "./store";

/** The visitor's own tape. It lives in their browser, and travels only inside a link they copy. */
export type Tape = { name: string; songs: readonly number[] };
export const tapeLimit = 24, nameLimit = 32;
export const tapeColors = ["#1d4fa3", "#ffffff", "#ff7a1a"] as const;

const clean = (name: unknown, songs: unknown): Tape => ({
  name: typeof name === "string" ? name.replace(/\s+/g, " ").slice(0, nameLimit) : "",
  songs: Array.isArray(songs) ? [...new Set(songs)].filter((n): n is number => typeof n === "number" && !!getSong(n)).slice(0, tapeLimit) : [],
});

const store = createStore<Tape>("splash-page:tape", { name: "", songs: [] }, (raw) => { const r = (raw ?? {}) as Partial<Tape>; return clean(r.name, r.songs); });
export const useTape = store.use;
export const nameTape = (name: string) => store.update((t) => ({ ...t, name: name.slice(0, nameLimit) }));
export const toggleSong = (id: number) => store.update((t) => ({ ...t, songs: t.songs.includes(id) ? t.songs.filter((s) => s !== id) : [...t.songs, id].slice(0, tapeLimit) }));
export const addSongs = (ids: readonly number[]) => store.update((t) => clean(t.name, [...t.songs, ...ids]));
export const clearTape = () => store.update(() => ({ name: "", songs: [] }));
export const moveSong = (id: number, by: -1 | 1) => store.update((t) => {
  const from = t.songs.indexOf(id), to = from + by;
  if (from < 0 || to < 0 || to >= t.songs.length) return t;
  const songs = [...t.songs];
  [songs[from], songs[to]] = [songs[to], songs[from]];
  return { ...t, songs };
});

/** `#tape=1.36.72~Friday%20night`. Everything after # stays in the browser and never reaches a server. */
export const tapeHash = (t: Tape) => `#tape=${t.songs.join(".")}~${encodeURIComponent(t.name)}`;
export function readTape(hash: string): Tape | null {
  const m = hash.match(/^#tape=([\d.]+)~(.*)$/);
  if (!m) return null;
  let name = "";
  try { name = decodeURIComponent(m[2]); } catch { /* a cut-off link still plays */ }
  const tape = clean(name, m[1].split(".").map(Number));
  return tape.songs.length ? tape : null;
}
