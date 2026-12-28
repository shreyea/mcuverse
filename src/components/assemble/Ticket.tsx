"use client";
import Link from "next/link";
import { useState, type CSSProperties, type FormEvent } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { Spoiler } from "@/components/Spoiler";
import { choicesFor, getBoard, toggleMuted, useMuted, type Post, type Reason } from "@/lib/board";
import { getFilm } from "@/lib/films";
import { getRoom } from "@/lib/rooms";
import { Badge } from "./Badge";
import type { Act } from "./useBoard";
import s from "./assemble.module.css";

const names = { talk: "Talk", theory: "Theory", vote: "Table vote", rewatch: "Rewatch night" };
const reasons: { id: Reason; label: string }[] = [{ id: "spoiler", label: "Unmarked spoiler" }, { id: "abuse", label: "Cruel or hateful" }, { id: "spam", label: "Spam" }];

function ago(iso: string, now: number) {
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.floor(m / 60)} h ago`;
  if (m < 43200) return `${Math.floor(m / 1440)} d ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

type Props = { post: Post; now: number; seated: boolean; live: boolean; act: Act; /** Show which room it hangs in. */ away?: boolean };

export function Ticket({ post, now, seated, live, act, away }: Props) {
  const [open, setOpen] = useState(false);
  const [replies, setReplies] = useState<Post[] | null>(null);
  const [text, setText] = useState("");
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const muted = useMuted();
  const film = getRoom(post.room)?.film;
  const choices = choicesFor(post), total = post.tally.reduce((a, b) => a + b, 0), voted = post.choice !== null;
  const cover = post.spoils ?? (away ? film : undefined);

  const fetchReplies = async () => { try { setReplies(await (await getBoard()).replies(post.id)); } catch { setReplies([]); } };
  const toggle = () => { setOpen(!open); if (!open) fetchReplies(); };
  const run = async (job: Parameters<Act>[0], done?: string) => { setBusy(true); const fine = await act(job, done); setBusy(false); return fine; };
  const reply = async (e: FormEvent) => {
    e.preventDefault();
    const body = text.trim();
    if (body.length < 2) return;
    if (await run((b) => b.add({ room: post.room, parent: post.id, kind: "talk", body }))) { setText(""); await fetchReplies(); }
  };
  const colours = film ? getFilm(film).colors : null;

  return (
    <li className={s.ticket} data-kind={post.kind}>
      <article aria-label={`${names[post.kind]} from ${post.author.name}`}>
        <header>
          <strong>{names[post.kind]}</strong><span>No. {post.id}</span>
          {away && <Link href={`/assemble/${post.room}`} className={s.from}>{colours && <span style={{ color: colours[1], background: colours[0], "--glyph-accent": colours[2], "--glyph-ground": colours[0] } as CSSProperties}><FilmGlyph slug={film!} /></span>}{getRoom(post.room)?.title ?? "A closed room"}</Link>}
        </header>
        <p className={s.by}><Badge hero={post.author.hero} /><span><b>{post.author.name}</b> {ago(post.createdAt, now)}</span></p>
        {post.hidden && <p className={s.wrong}>Several people reported this, so only you can see it until it has been checked.</p>}
        <Spoiler film={cover} about="what this fan wrote">
          {post.startsAt && <p className={s.when}>{new Date(post.startsAt).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}<span> your time</span></p>}
          <p className={s.body}>{post.body}</p>
          <div className={s.choices} role="group" aria-label="Your answer">
            {choices.map((c, i) => (
              <button key={i} type="button" aria-pressed={post.choice === i} disabled={!seated || busy} onClick={() => run((b) => b.vote(post, i))} style={{ "--share": voted && total && choices.length > 1 ? `${((post.tally[i] ?? 0) / total) * 100}%` : "0%" } as CSSProperties}>
                <span>{c}</span>{(voted || choices.length === 1 || post.kind === "rewatch") && <b>{post.tally[i] ?? 0}</b>}
              </button>
            ))}
          </div>
          {choices.length > 1 && !voted && post.kind !== "rewatch" && <p className={s.hint}>{total ? `${total} ${total === 1 ? "vote" : "votes"} in. ` : ""}{seated ? "Pick one to see how it stands." : "Take a seat to vote."}</p>}
        </Spoiler>
        <footer>
          <button type="button" aria-expanded={open} onClick={toggle}>{post.replies ? `${post.replies} ${post.replies === 1 ? "reply" : "replies"}` : "Reply"}</button>
          <button type="button" aria-expanded={menu} onClick={() => setMenu(!menu)}>More</button>
        </footer>
        {menu && (
          <div className={s.menu}>
            {post.mine ? <button type="button" disabled={busy} onClick={() => run((b) => b.remove(post.id), "Ticket taken down.")}>Take it down</button> : (
              <>
                {live && seated && reasons.map((r) => <button key={r.id} type="button" disabled={busy} onClick={async () => { await run((b) => b.report(post.id, r.id), "Thank you. If two more people agree, it comes down until it’s checked."); setMenu(false); }}>Report: {r.label.toLowerCase()}</button>)}
                <button type="button" onClick={() => toggleMuted(post.author.id)}>Stop showing me {post.author.name}</button>
              </>
            )}
          </div>
        )}
        {open && (
          <div className={s.thread}>
            {replies === null ? <p>Reading the back of the ticket.</p> : (
              <Spoiler film={cover} about="what people replied"><ol>{replies.filter((r) => !muted.includes(r.author.id)).map((r) => <li key={r.id}><p className={s.by}><Badge hero={r.author.hero} /><span><b>{r.author.name}</b> {ago(r.createdAt, now)}</span></p><p className={s.body}>{r.body}</p>{r.mine && <button type="button" disabled={busy} onClick={async () => { if (await run((b) => b.remove(r.id), "Reply removed.")) fetchReplies(); }}>Remove</button>}</li>)}</ol></Spoiler>
            )}
            {seated ? <form onSubmit={reply}><label htmlFor={`r-${post.id}`}>Your reply</label><textarea id={`r-${post.id}`} rows={2} maxLength={1200} value={text} onChange={(e) => setText(e.target.value)} /><button type="submit" disabled={busy || text.trim().length < 2}>Reply</button></form> : <p>Take a seat to reply.</p>}
          </div>
        )}
      </article>
    </li>
  );
}
