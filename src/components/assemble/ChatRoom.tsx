"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { heroCast } from "@/components/comic/cast";
import { Portrait } from "@/components/comic/Portrait";
import { heroLook } from "@/components/profile/heroLook";
import { getWire, MAX_TEXT, type Chair, type Line, type Person, type Status } from "@/lib/chat";
import { useProfile } from "@/lib/profile";
import { createStore } from "@/lib/store";
import { SitDown } from "./SitDown";
import s from "./assemble.module.css";

/** People you've muted, by their id. Kept in this browser. */
const muted = createStore<string[]>("splash-page:chat-muted", [], (r) => (Array.isArray(r) ? r.filter((x): x is string => typeof x === "string").slice(-200) : []));
const clock = (t: number) => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
/** Shout and the balloon shouts too. (Brackets make it a whisper.) */
const voice = (t: string) => { const letters = t.replace(/[^\p{L}]/gu, ""); return letters.length > 3 && letters.length < 60 && letters === letters.toUpperCase() && letters !== letters.toLowerCase() ? "loud" : /^\([^]+\)$/.test(t) ? "quiet" : undefined; };
const Face = ({ hero }: { hero: string }) => <span className={s.face} style={{ background: (heroLook[hero] ?? heroLook["iron-man"]).ground }} aria-hidden="true"><Portrait who={heroCast[hero] ?? "ironman"} /></span>;

type Props = { room: string; title: string; question: string; /** The inked place behind the conversation. */ place: string; invite?: ReactNode };

/** One conversation, drawn as a comic: faces, balloons, and a caption box with something to start on. */
export function ChatRoom({ room, title, question, place, invite }: Props) {
  const me = useProfile(), name = me.name.trim(), hidden = muted.use();
  const [lines, setLines] = useState<Line[]>([]), [people, setPeople] = useState<Person[]>([]), [you, setYou] = useState(""), [status, setStatus] = useState<Status>("joining"), [typing, setTyping] = useState<Record<string, number>>({});
  const [text, setText] = useState(""), [wrong, setWrong] = useState(""), [menu, setMenu] = useState(""), [unseen, setUnseen] = useState(0), [side, setSide] = useState(false);
  const chair = useRef<Chair | null>(null), log = useRef<HTMLDivElement>(null), low = useRef(true), field = useRef<HTMLTextAreaElement>(null), sending = useRef(false);

  useEffect(() => {
    if (!name) return;
    let gone = false, self = "";
    getWire().then((w) => {
      if (gone) return;
      chair.current = w.join(room, { name, hero: me.hero }, {
        status: setStatus,
        hello(id, old) { self = id; setYou(id); setLines(old); },
        line(l) { setLines((now) => [...now, l].slice(-300)); setTyping((t) => ({ ...t, [l.from.id]: 0 })); if (!low.current && l.from.id !== self) setUnseen((n) => n + 1); },
        people: setPeople,
        typing(id) { if (id !== self) setTyping((t) => ({ ...t, [id]: Date.now() })); },
        gone(id) { setLines((now) => now.filter((l) => l.id !== id)); },
      });
    });
    const tidy = setInterval(() => setTyping((t) => (Object.values(t).some(Boolean) ? Object.fromEntries(Object.entries(t).filter(([, at]) => Date.now() - at < 4000)) : t)), 1000);
    return () => { gone = true; clearInterval(tidy); chair.current?.leave(); chair.current = null; };
  }, [room, name, me.hero]);

  const shown = lines.filter((l) => !hidden.includes(l.from.id)), writing = people.filter((p) => typing[p.id] && p.id !== you && !hidden.includes(p.id));
  // Follow the conversation, unless they've scrolled up to read.
  useEffect(() => { const b = log.current; if (b && low.current) b.scrollTop = b.scrollHeight; }, [shown.length, writing.length]);
  const toEnd = () => { const b = log.current; if (b) b.scrollTop = b.scrollHeight; low.current = true; setUnseen(0); };

  const send = async () => {
    const t = text.trim();
    if (!t || sending.current || !chair.current) return;
    sending.current = true; low.current = true;
    const problem = await chair.current.say(t);
    sending.current = false; setWrong(problem ?? "");
    if (!problem) { setText((now) => (now.trim() === t ? "" : now)); setUnseen(0); }
    field.current?.focus();
  };
  const key = (e: KeyboardEvent) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(); } };

  if (!name) return <div className={s.lone}><h1>{title}</h1><p>One thing before you go in.</p><SitDown go="Go in" /></div>;

  return (
    <div className={s.chat} data-chat style={{ "--place": `url(/ink/place-${place}.webp)` } as CSSProperties}>
      <div className={s.talk}>
        <header className={s.bar}>
          <Link href="/assemble">All rooms</Link>
          <h1>{title}</h1>
          <button type="button" aria-expanded={side} aria-controls="here" onClick={() => setSide(!side)}><b>{people.length || 1}</b> here</button>
        </header>
        <div ref={log} className={s.log} role="log" aria-label="Conversation" tabIndex={0} onScroll={(e) => { const b = e.currentTarget; low.current = b.scrollHeight - b.scrollTop - b.clientHeight < 80; if (low.current && unseen) setUnseen(0); }}>
          <p className={s.question}><b>To start you off</b>{question}</p>
          {shown.map((l, i) => {
            const mine = l.from.id === you, before = shown[i - 1], same = before?.from.id === l.from.id && l.at - before.at < 180_000;
            return (
              <div key={l.id} className={s.said} data-mine={mine || undefined} data-same={same || undefined}>
                {!same && <Face hero={l.from.hero} />}
                <div>
                  {!same && <p className={s.who}><b>{mine ? "You" : l.from.name}</b> <time dateTime={new Date(l.at).toISOString()}>{clock(l.at)}</time></p>}
                  <p className={s.balloon} data-voice={voice(l.text)}><span>{l.text}</span></p>
                  {!mine && <div className={s.more}>
                    <button type="button" aria-expanded={menu === l.id} aria-label={`Options for ${l.from.name}’s message`} onClick={() => setMenu(menu === l.id ? "" : l.id)}><svg viewBox="0 0 20 6" aria-hidden="true"><circle cx="3" cy="3" r="2.500" /><circle cx="10" cy="3" r="2.500" /><circle cx="17" cy="3" r="2.500" /></svg></button>
                    {menu === l.id && <span><button type="button" onClick={() => { muted.update((m) => [...m, l.from.id]); setMenu(""); }}>Mute {l.from.name}</button><button type="button" onClick={() => { chair.current?.report(l.id); setLines((now) => now.filter((x) => x.id !== l.id)); setMenu(""); setWrong("Reported. You won’t see that one again."); }}>Report</button></span>}
                  </div>}
                </div>
              </div>
            );
          })}
          {writing.length > 0 && <div className={s.said}><Face hero={writing[0].hero} /><p className={s.balloon}><span className="vh">{writing.map((p) => p.name).join(" and ")} typing</span><i className={s.dots} aria-hidden="true"><b /><b /><b /></i></p></div>}
        </div>
        {unseen > 0 && <button type="button" className={s.newer} onClick={toEnd}>{unseen} new {unseen === 1 ? "message" : "messages"}</button>}
        <div className={s.write}>
          <p role="status" className={s.wrong}>{status === "lost" ? "Lost the connection. Trying again." : wrong}</p>
          <div>
            <Face hero={me.hero} />
            <label htmlFor="say" className="vh">Your message</label>
            <textarea id="say" ref={field} rows={1} maxLength={MAX_TEXT} value={text} placeholder={status === "open" ? "Say something" : "Opening the door"} onChange={(e) => { setText(e.target.value); setWrong(""); if (e.target.value) chair.current?.typing(); }} onKeyDown={key} />
            <button type="button" onClick={send} disabled={!text.trim() || status !== "open"}>Send</button>
          </div>
        </div>
      </div>
      <aside id="here" className={s.here} data-open={side || undefined} aria-label="Who is here">
        {invite}
        <h2>Here now</h2>
        <ul>{people.map((p) => <li key={p.id}><Face hero={p.hero} /><span>{p.name}{p.id === you && " (you)"}</span>{hidden.includes(p.id) && <button type="button" onClick={() => muted.update((m) => m.filter((x) => x !== p.id))}>Unmute</button>}</li>)}</ul>
        <p>Argue with the theory, not the person. Don’t share your real name, address, school or passwords. Mute or report anyone from the dots beside their message.</p>
      </aside>
    </div>
  );
}
