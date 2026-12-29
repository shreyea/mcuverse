"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { heroLook } from "@/components/profile/heroLook";
import { roster } from "@/lib/characters";
import { getFilm } from "@/lib/films";
import { ask } from "@/lib/jarvis";
import { useProfile } from "@/lib/profile";
import { heroes, homeStop, rooms, whereTo } from "@/lib/travel";
import { useWatched } from "@/lib/watched";
import { askLive, useServices, type Card, type Event } from "./live";
import { teleport } from "./Teleport";
import { isMuted } from "./mute";
import { createVoice, spoken, type Line } from "./voice";
import s from "./float.module.css";

/** His reactor, light enough to sit on every page. */
export function Reactor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`${s.reactor} ${className ?? ""}`} aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="#04182bf2" stroke="#5fd3ff" strokeWidth="1.500" />
      <g className={s.slow} fill="none" stroke="#5fd3ff"><circle cx="50" cy="50" r="42" strokeWidth="4" strokeDasharray="3 5.800" opacity=".75" /></g>
      <g className={s.fast} fill="none" stroke="#a9ecff"><circle cx="50" cy="50" r="35" strokeWidth="2.500" strokeDasharray="48 25.300" /></g>
      <g fill="none" stroke="#5fd3ff"><circle cx="50" cy="50" r="26" strokeWidth="9" strokeDasharray="13.300 3" /></g>
      <circle className={s.core} cx="50" cy="50" r="15" fill="#eafaff" />
    </svg>
  );
}
/** Buttons that send you places: the ten heroes, then the rooms. */
export function Stops({ here }: { here?: string }) {
  return (
    <div className={s.stops}>
      <ul className={s.faces}>{heroes.map((h, i) => { const l = heroLook[roster[i].id]; return <li key={h.href}><button type="button" onClick={() => teleport(h)} aria-label={`Teleport to ${h.name}`} title={h.name} style={{ "--g": l.ground, "--i": l.ink, "--glyph-accent": l.accent, "--glyph-ground": l.ground } as CSSProperties}><FilmGlyph slug={l.glyph} /></button></li>; })}</ul>
      <ul className={s.rooms}>{[...(here && here !== "/" ? [homeStop] : []), ...rooms].map((r) => <li key={r.href}><button type="button" disabled={r.href === here} onClick={() => teleport(r)}>{r.name}</button></li>)}</ul>
    </div>
  );
}

/** J.A.R.V.I.S. in the corner of your eye, on every page. */
export function Float() {
  const path = usePathname(), [open, setOpen] = useState(false), [was, setWas] = useState(path), box = useRef<HTMLDivElement>(null), orb = useRef<HTMLButtonElement>(null);
  if (was !== path) { setWas(path); setOpen(false); }
  useEffect(() => { const move = () => box.current?.toggleAttribute("data-small", window.scrollY > 120); move(); window.addEventListener("scroll", move, { passive: true }); return () => window.removeEventListener("scroll", move); }, [path]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); orb.current?.focus(); } }, out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("keydown", key); window.addEventListener("pointerdown", out); return () => { window.removeEventListener("keydown", key); window.removeEventListener("pointerdown", out); };
  }, [open]);
  // He has a whole page of his own, and the thing in the time loop would rather nobody helped.
  if (path === "/jarvis" || path === "/quiz") return null;
  return (
    <div ref={box} className={s.float} data-companion data-open={open || undefined}>
      <button ref={orb} type="button" className={s.orb} aria-expanded={open} aria-label={open ? "Close J.A.R.V.I.S." : "J.A.R.V.I.S.: ask anything, or teleport somewhere"} onClick={() => setOpen(!open)}><Reactor /><span><b>J.A.R.V.I.S.</b>Where to?</span></button>
      {open && <Panel path={path} />}
    </div>
  );
}

type Answer = { text: string; doing?: string; cards: Card[]; sealed?: string; link?: { href: string; label: string }; done?: boolean };
function Panel({ path }: { path: string }) {
  const [text, setText] = useState(""), [answer, setAnswer] = useState<Answer>(), services = useServices(), watched = useWatched(), { name, shield } = useProfile();
  const field = useRef<HTMLInputElement>(null), stop = useRef<AbortController | null>(null), past = useRef<{ q: string; a: string }[]>([]), voice = useRef<ReturnType<typeof createVoice> | null>(null);
  useEffect(() => { if (matchMedia("(pointer: fine)").matches) field.current?.focus(); voice.current = createVoice(() => {}, () => {}); return () => { stop.current?.abort(); voice.current?.dispose(); }; }, []);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim(); if (!q) return;
    const to = whereTo(q); if (to) { teleport(to); return; }
    voice.current?.wake(); voice.current?.quiet(); stop.current?.abort(); const mine = (stop.current = new AbortController());
    setText(""); setAnswer({ text: "", cards: [], doing: "One moment." });
    let words = "", offline = !services?.length, line: Line = { line: "" };
    const hear = (e: Event) => {
      if (mine.signal.aborted) return;
      if (e.type === "text") { words += e.text; setAnswer((a) => ({ ...a!, text: words, doing: undefined })); }
      else if (e.type === "restart") { words = ""; setAnswer((a) => ({ ...a!, text: "" })); }
      else if (e.type === "doing") setAnswer((a) => ({ ...a!, doing: e.text }));
      else if (e.type === "card") setAnswer((a) => ({ ...a!, cards: [...a!.cards, e.card] }));
      else if (e.type === "sealed") setAnswer((a) => ({ ...a!, sealed: e.film }));
      else if (e.type === "done") { line = e.voice ?? { line: spoken(words) }; setAnswer((a) => ({ ...a!, done: true, doing: undefined })); }
      else offline = true;
    };
    const ok = !offline && (await askLive({ question: q, history: past.current, seen: watched, shield }, mine.signal, hear));
    if (mine.signal.aborted) return;
    if (!ok || offline) { const a = ask(q, watched, {}); words = a.say; line = { line: spoken(a.say) }; setAnswer({ text: a.say, cards: [], link: a.link, done: true }); }
    past.current.push({ q, a: words });
    if (!isMuted()) voice.current?.say(line);
  };
  return (
    <div className={s.panel} role="dialog" aria-label="J.A.R.V.I.S.">
      <div className={s.words} aria-live="polite">
        {!answer ? <p>{name ? `At your service, ${name}.` : "At your service."} Say where you’d like to go, or ask me anything.</p> : <>
          {answer.text && <p>{answer.text.replace(/\s*\[\d+\]/g, "")}</p>}
          {answer.sealed && <p>The rest belongs to <cite>{getFilm(answer.sealed).title}</cite>, so I’ll keep it covered until you’ve seen it.</p>}
          {answer.doing && !answer.text && <p className={s.doing}>{answer.doing}</p>}
          {answer.cards.map((c, i) => (c.kind === "plan" ? <Link key={i} href="/jarvis">Your marathon is ready. See the plan</Link> : <Link key={i} href={c.href}>{c.label}</Link>))}
          {answer.link && <Link href={answer.link.href}>{answer.link.label}</Link>}
        </>}
      </div>
      <form onSubmit={submit}><label className="vh" htmlFor="float-ask">Where to, or what would you like to know?</label><input ref={field} id="float-ask" value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder="Take me to Spider-Man" autoComplete="off" enterKeyHint="send" /><button type="submit">Go</button></form>
      <h2>Teleport</h2>
      <Stops here={path} />
      <Link href="/jarvis" className={s.full}>Open his full display</Link>
    </div>
  );
}
