export type Person = { id: string; name: string; hero: string };
export type Line = { id: string; from: Person; text: string; at: number };
export type Me = { name: string; hero: string };
export type Status = "joining" | "open" | "lost";

/** What a room tells the screen. */
export type Listener = {
  status(s: Status): void;
  /** Sent on arrival: who you are in here, and the last lines said. */
  hello(you: string, lines: Line[]): void;
  line(l: Line): void;
  people(p: Person[]): void;
  typing(id: string): void;
  gone(line: string): void;
};
/** `say` answers with a sentence to show when the line was refused. */
export type Chair = { say(text: string): Promise<string | null>; typing(): void; report(line: string): void; leave(): void };

/** Two ways to carry a conversation share this shape: this site's own server, and Supabase. */
export type Wire = {
  join(room: string, me: Me, on: Listener): Chair;
  /** Waits for one other person, then hands both the same private room. Call the result to stop waiting. */
  pair(me: Me, found: (code: string) => void, failed: () => void): () => void;
  /** Keeps reporting how many people are in each room. Call the result to stop. */
  watch(on: (counts: Record<string, number>) => void): () => void;
};

export const MAX_TEXT = 500, MAX_NAME = 24, KEEP = 100;
const strip = (t: string) => t.replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/g, "");
export const cleanText = (t: unknown) => (typeof t === "string" ? strip(t.replace(/\r\n?/g, "\n")).replace(/\n{3,}/g, "\n\n").trim().slice(0, MAX_TEXT) : "");
export const cleanName = (t: unknown) => (typeof t === "string" ? strip(t).replace(/\s+/g, " ").trim().slice(0, MAX_NAME) : "");

/** Private rooms are named by a code nobody could guess. */
export const isCode = (c: string) => /^[a-z2-9]{10}$/.test(c);
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (n) => "abcdefghjkmnpqrstuvwxyz23456789"[n % 31]).join("");
