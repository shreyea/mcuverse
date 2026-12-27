import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { BoardError, pageSize, type Board, type Kind, type Post, type Seat } from "./types";

const columns = "id, room, parent, kind, body, options, spoils, starts_at, created_at, tally, replies, hidden, author:seats!posts_author_fkey (id, name, hero)";
type Row = { id: number; room: string; parent: number | null; kind: Kind; body: string; options: string[] | null; spoils: string | null; starts_at: string | null; created_at: string; tally: number[]; replies: number; hidden: boolean; author: Seat };

/** The database answers in short codes; people get sentences. */
const words: [string, string][] = [
  ["too_fast", "That’s a lot of tickets at once. Give the kitchen a minute."],
  ["banned", "This seat has been closed by the site’s owner."],
  ["no_such_ticket", "That ticket is no longer on the rail."],
  ["bad_time", "Pick a time between now and a year from now."],
  ["bad_options", "A vote needs two to four choices, each under 60 characters."],
  ["duplicate key", "You’ve already done that."],
  ["posts_author_fkey", "Take a seat first, then you can post."],
  ["row-level security", "You need a seat to do that. Try signing in again."],
  ["not authorized", "Sign-in email isn’t fully set up on this site yet, so it can’t write to that address."],
  ["rate limit", "Too many sign-in emails just now. Wait a few minutes and try again."],
  ["security purposes", "We just sent one. Wait a minute before asking for another."],
  ["invalid", "That email address doesn’t look right."],
];
type Answer = { error: { message: string } | null };
function ok<T extends Answer>(answer: T): T {
  if (!answer.error) return answer;
  const said = answer.error.message, known = words.find(([code]) => said.toLowerCase().includes(code));
  throw new BoardError(known?.[1] ?? "The kitchen isn’t answering. Check your connection and try again.");
}

export function remoteBoard(url: string, key: string): Board {
  const db: SupabaseClient = createClient(url, key);
  const uid = async () => (await db.auth.getSession()).data.session?.user.id ?? null;

  const dress = async (rows: Row[]): Promise<Post[]> => {
    const me = await uid(), mine = new Map<number, number>();
    if (me && rows.length) {
      const { data } = ok(await db.from("ballots").select("post, choice").in("post", rows.map((r) => r.id)));
      (data as { post: number; choice: number }[]).forEach((b) => mine.set(b.post, b.choice));
    }
    return rows.map(({ starts_at, created_at, ...r }) => ({ ...r, startsAt: starts_at, createdAt: created_at, mine: r.author.id === me, choice: mine.get(r.id) ?? null }));
  };

  return {
    live: true,
    async who() {
      const me = await uid();
      if (!me) return { signedIn: false, seat: null };
      const { data } = ok(await db.from("seats").select("id, name, hero").eq("id", me).maybeSingle());
      return { signedIn: true, seat: data as Seat | null };
    },
    onChange(fn) {
      // Supabase asks that nothing is awaited inside this callback.
      const { data } = db.auth.onAuthStateChange((event) => { if (event === "SIGNED_IN" || event === "SIGNED_OUT") setTimeout(fn); });
      return () => data.subscription.unsubscribe();
    },
    async invite(email) { ok(await db.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin + window.location.pathname } })); },
    async sit(name, hero) {
      const me = await uid();
      if (!me) throw new BoardError("Sign in first, then take a seat.");
      const { data } = ok(await db.from("seats").update({ name, hero }).eq("id", me).select("id"));
      if (!data?.length) ok(await db.from("seats").insert({ name, hero }));
    },
    async signOut() { ok(await db.auth.signOut({ scope: "local" })); },
    async leave() {
      const me = await uid();
      if (me) ok(await db.from("seats").delete().eq("id", me));
      ok(await db.auth.signOut({ scope: "local" }));
    },
    async list(room, before) {
      let q = db.from("posts").select(columns).is("parent", null).order("id", { ascending: false }).limit(pageSize);
      if (room) q = q.eq("room", room);
      if (before) q = q.lt("id", before);
      return dress(ok(await q).data as unknown as Row[]);
    },
    async replies(post) { return dress(ok(await db.from("posts").select(columns).eq("parent", post).order("id").limit(200)).data as unknown as Row[]); },
    async add(d) { ok(await db.from("posts").insert({ room: d.room, parent: d.parent ?? null, kind: d.kind, body: d.body, options: d.options ?? null, spoils: d.spoils ?? null, starts_at: d.startsAt ?? null })); },
    async remove(post) { ok(await db.from("posts").delete().eq("id", post)); },
    async vote(post, choice) {
      const me = await uid();
      if (!me) throw new BoardError("Take a seat first, then you can vote.");
      if (post.choice !== null) ok(await db.from("ballots").delete().eq("post", post.id).eq("voter", me));
      if (post.choice !== choice) ok(await db.from("ballots").insert({ post: post.id, choice }));
    },
    async report(post, reason) { ok(await db.from("reports").insert({ post, reason })); },
    async counts() {
      const { data } = ok(await db.from("room_counts").select("room, tickets"));
      return Object.fromEntries((data as { room: string; tickets: number }[]).map((r) => [r.room, r.tickets]));
    },
  };
}
