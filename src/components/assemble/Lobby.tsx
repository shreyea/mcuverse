"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { films } from "@/lib/films";
import { getWire, isCode, newCode } from "@/lib/chat";
import { useProfile } from "@/lib/profile";
import { bigTable } from "@/lib/rooms";
import { SitDown } from "./SitDown";
import s from "./assemble.module.css";

const phases = [1, 2, 3, 4, 5, 6] as const;

/** The front door: meet someone, join the big table, open a private room, or find a film's own room. */
export function Lobby() {
  const router = useRouter(), me = useProfile(), seated = Boolean(me.name.trim());
  const [counts, setCounts] = useState<Record<string, number>>({}), [editing, setEditing] = useState(false), [note, setNote] = useState(""), [waiting, setWaiting] = useState(false), [code, setCode] = useState("");
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => {
    let end = () => {}, gone = false;
    getWire().then((w) => { if (!gone) end = w.watch(setCounts); });
    return () => { gone = true; end(); stop.current?.(); };
  }, []);

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const busy = films.filter((f) => counts[f.slug]).sort((a, b) => counts[b.slug] - counts[a.slug]);
  const needsName = () => { if (seated) return false; setEditing(true); setNote("Pick a face and a name first."); document.getElementById("chat-name")?.focus(); return true; };

  const find = async () => {
    if (needsName()) return;
    setWaiting(true); setNote("");
    const w = await getWire();
    stop.current = w.pair({ name: me.name.trim(), hero: me.hero }, (c) => router.push(`/assemble/private#${c}`), () => { setWaiting(false); setNote("That didn’t work. Try again in a moment."); });
  };
  const cancel = () => { stop.current?.(); stop.current = null; setWaiting(false); };
  const enter = (e: FormEvent) => {
    e.preventDefault();
    const c = (code.trim().split("#").pop() ?? "").toLowerCase();
    if (isCode(c)) router.push(`/assemble/private#${c}`); else setNote("That code doesn’t look right. It has ten letters and numbers.");
  };

  return (
    <main id="main" data-world="assemble" className={s.shop}>
      <section className={s.front} data-seated={(seated && !editing) || undefined} aria-labelledby="hall">
        <div className={s.sign}><h1 id="hall">Assemble</h1><p>The fight’s over and everyone’s hungry. Sit down and talk about the films, with the whole table or with one stranger.</p></div>
        <div className={s.seats}>
          {seated && !editing
            ? <p className={s.hi}>You’re sitting down as <strong>{me.name}</strong>. <button type="button" onClick={() => setEditing(true)}>Change</button></p>
            : <SitDown key={String(seated)} go={seated ? "Save" : "Sit down"} onReady={() => { setEditing(false); setNote(""); }} />}
          <p className={s.note} role="status">{note}</p>
        </div>
      </section>

      <section className={s.doors} aria-label="Start talking">
        <div className={s.meet} data-waiting={waiting || undefined}>
          <h2>Meet someone</h2>
          {waiting
            ? <><p role="status">Looking for one other fan. Leave this open, it could take a minute.</p><i className={s.dots} aria-hidden="true"><b /><b /><b /></i><button type="button" onClick={cancel}>Stop looking</button></>
            : <><p>We’ll put you in a room with one other person who’s also looking. Nobody else can walk in.</p><button type="button" onClick={find}>Find someone to talk to</button></>}
        </div>
        <div className={s.big}>
          <h2>{bigTable.title}</h2>
          <p>Any film, any hero, everyone at once. {counts[bigTable.slug] ? <strong>{counts[bigTable.slug]} here now.</strong> : "Be the first to sit down."}</p>
          <Link href={`/assemble/${bigTable.slug}`}>Pull up a chair</Link>
        </div>
        <div className={s.own}>
          <h2>Your own room</h2>
          <p>Bring one friend or ten. Only people with the link get in.</p>
          <button type="button" onClick={() => { if (!needsName()) router.push(`/assemble/private#${newCode()}`); }}>Open a private room</button>
          <form onSubmit={enter}><label htmlFor="code">Got a code?</label><div className={s.row}><input id="code" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} /><button type="submit">Go in</button></div></form>
        </div>
      </section>

      <section className={s.rooms} aria-labelledby="rooms">
        <header><h2 id="rooms">A room for every film</h2><p role="status">{total ? `${total} ${total === 1 ? "person" : "people"} talking right now` : "All quiet. Somebody has to go first."}</p></header>
        {busy.length > 0 && <><h3>Talking now</h3><ul>{busy.map((f) => <Room key={f.slug} slug={f.slug} title={f.title} here={counts[f.slug]} />)}</ul></>}
        {phases.map((p) => <div key={p}><h3>Phase {p}</h3><ul>{films.filter((f) => f.phase === p).map((f) => <Room key={f.slug} slug={f.slug} title={f.title} here={counts[f.slug]} />)}</ul></div>)}
      </section>
    </main>
  );
}

function Room({ slug, title, here }: { slug: string; title: string; here?: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- already sized
  return <li><Link href={`/assemble/${slug}`} prefetch={false}><img src={`/covers/${slug}.webp`} alt="" width={420} height={462} loading="lazy" decoding="async" /><span>{title}</span>{here ? <b>{here} here</b> : null}</Link></li>;
}
