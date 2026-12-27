import { createStore } from "@/lib/store";
import { BoardError, choicesFor, pageSize, type Board, type Kind, type Post, type Seat } from "./types";

/** Used until a database is connected. Holds only what this visitor writes, in this browser. */
type Saved = Omit<Post, "author" | "mine" | "replies" | "tally" | "hidden">;
type Shelf = { seat: Seat | null; next: number; posts: Saved[] };
const empty: Shelf = { seat: null, next: 1, posts: [] };
const kinds: Kind[] = ["talk", "theory", "vote", "rewatch"];

const store = createStore<Shelf>("splash-page:tickets", empty, (raw) => {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<Shelf>;
  const seat = r.seat && typeof r.seat.name === "string" && typeof r.seat.hero === "string" ? { id: "me", name: r.seat.name, hero: r.seat.hero } : null;
  const posts = (Array.isArray(r.posts) ? r.posts : []).filter((p) => p && typeof p.id === "number" && typeof p.body === "string" && typeof p.room === "string" && kinds.includes(p.kind));
  return { seat, posts, next: Math.max(0, ...posts.map((p) => p.id)) + 1 };
});

const listeners = new Set<() => void>();
const change = (fn: (now: Shelf) => Shelf) => {
  const saved = store.update(fn);
  listeners.forEach((l) => l());
  if (!saved) throw new BoardError("This browser has no room left to save that.");
};
const dress = (p: Saved): Post => ({
  ...p, hidden: false, mine: true, author: store.read().seat ?? { id: "me", name: "You", hero: "iron-man" },
  replies: store.read().posts.filter((r) => r.parent === p.id).length,
  tally: choicesFor(p).map((_, i) => (p.choice === i ? 1 : 0)),
});

export const localBoard: Board = {
  live: false,
  who: async () => ({ signedIn: true, seat: store.read().seat }),
  onChange(fn) { listeners.add(fn); return () => { listeners.delete(fn); }; },
  invite: async () => {},
  sit: async (name, hero) => change((s) => ({ ...s, seat: { id: "me", name, hero } })),
  signOut: async () => change((s) => ({ ...s, seat: null })),
  leave: async () => change(() => empty),
  list: async (room, before) => store.read().posts.filter((p) => p.parent === null && (!room || p.room === room) && (!before || p.id < before)).sort((a, b) => b.id - a.id).slice(0, pageSize).map(dress),
  replies: async (id) => store.read().posts.filter((p) => p.parent === id).sort((a, b) => a.id - b.id).map(dress),
  add: async (d) => change((s) => ({ ...s, next: s.next + 1, posts: [...s.posts, { id: s.next, room: d.room, parent: d.parent ?? null, kind: d.kind, body: d.body, options: d.options ?? null, spoils: d.spoils ?? null, startsAt: d.startsAt ?? null, createdAt: new Date().toISOString(), choice: null }] })),
  remove: async (id) => change((s) => ({ ...s, posts: s.posts.filter((p) => p.id !== id && p.parent !== id) })),
  vote: async (post, choice) => change((s) => ({ ...s, posts: s.posts.map((p) => (p.id === post.id ? { ...p, choice: p.choice === choice ? null : choice } : p)) })),
  report: async () => {},
  counts: async () => store.read().posts.reduce<Record<string, number>>((n, p) => (p.parent === null ? { ...n, [p.room]: (n[p.room] ?? 0) + 1 } : n), {}),
};
