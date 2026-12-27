export type Kind = "talk" | "theory" | "vote" | "rewatch";
export type Reason = "spoiler" | "abuse" | "spam";
export type Seat = { id: string; name: string; hero: string };
export type Draft = { room: string; parent?: number; kind: Kind; body: string; options?: string[]; spoils?: string; startsAt?: string };
export type Post = {
  id: number; room: string; parent: number | null; kind: Kind; body: string;
  options: string[] | null; spoils: string | null; startsAt: string | null; createdAt: string;
  tally: number[]; replies: number; hidden: boolean;
  author: Seat; mine: boolean;
  /** Which option this visitor picked, if any. */
  choice: number | null;
};
export type Who = { signedIn: boolean; seat: Seat | null };

/** Everything the pages may ask of a board. Problems are thrown as BoardError, worded for the visitor. */
export type Board = {
  /** False when posts are only kept in this browser. */
  live: boolean;
  who: () => Promise<Who>;
  onChange: (fn: () => void) => () => void;
  invite: (email: string) => Promise<void>;
  sit: (name: string, hero: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Gives up the seat and removes everything written from it. */
  leave: () => Promise<void>;
  /** Newest first. Without a room, from every room. `before` is the id to continue from. */
  list: (room?: string, before?: number) => Promise<Post[]>;
  replies: (post: number) => Promise<Post[]>;
  add: (draft: Draft) => Promise<void>;
  remove: (post: number) => Promise<void>;
  vote: (post: Post, choice: number) => Promise<void>;
  report: (post: number, reason: Reason) => Promise<void>;
  counts: () => Promise<Record<string, number>>;
};
export class BoardError extends Error {}
export const pageSize = 24;

/** The buttons under a ticket. Votes bring their own. */
export const choicesFor = (p: Pick<Post, "kind" | "options">) => p.options ?? { talk: ["Second that"], theory: ["I buy it", "Not a chance"], rewatch: ["I’m in", "Can’t make it"], vote: [] }[p.kind];
