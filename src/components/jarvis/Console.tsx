"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { heroLook } from "@/components/profile/heroLook";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Spoiler } from "@/components/Spoiler";
import { films, getFilm } from "@/lib/films";
import { ask, type Memory, type Reply } from "@/lib/jarvis";
import { useProfile } from "@/lib/profile";
import type { SceneView } from "@/lib/three/stage";
import { whereTo } from "@/lib/travel";
import { markWatched, useWatched } from "@/lib/watched";
import { askLive, useServices, type Card, type Event, type Source } from "./live";
import { Marathon } from "./Marathon";
import { teleport } from "./Teleport";
import { voiceStore } from "./mute";
import { createVoice, spoken, type Line } from "./voice";
import s from "./jarvis.module.css";

const openers = ["What should I watch next?", "Tell me about Mark 50", "Iron Man’s villains", "Spider-Man’s music", "Which films came out in 2026?", "Who are you?"];
const liveOpeners = ["Take me to Spider-Man", "Plan me a marathon for my weekends", "Why did Tony stop making weapons?", "Which film is funniest to start with?", "Show me Knowhere on the map", "What’s that song when Thor fights Hela?", "Who has tried to lift the hammer?"];
/** `live` is an answer from the AI, arriving in pieces. `a` is one from the archive look-up. */
type Live = { text: string; doing?: string; cards: Card[]; sources: Source[]; sealed?: string; after?: boolean; by?: string; done?: boolean; voice?: Line };
type Turn = { id: number; q: string; a?: Reply; live?: Live; plain?: boolean };
const blank: Live = { text: "", cards: [], sources: [] };

export function Console() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const { mute } = useVoiceSetting();
  const [speaking, setSpeaking] = useState<"quiet" | "waiting" | "speaking">("quiet");
  const voice = useRef<ReturnType<typeof createVoice> | null>(null);
  const memory = useRef<Memory>({});
  const orb = useRef<SceneView | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const watched = useWatched();
  const { name, shield } = useProfile();
  const services = useServices(), smart = !!services?.length;
  const stop = useRef<AbortController | null>(null);
  const last = turns[turns.length - 1];
  const busy = !!last && !last.a && !last.live?.done;
  const topic = last?.a?.film ?? (last?.a?.hero && heroLook[last.a.hero].glyph);

  // The wide ring holds every film. He lights the ones you have seen, and lifts the ones he is quoting.
  const quoted = [...new Set([...(last?.live?.sources.map((x) => x.film) ?? []), last?.a?.film])], guarding = !!last?.live?.sealed;
  const dial = `${films.map((f) => (watched.includes(f.slug) ? 1 : 0)).join("")}|${films.flatMap((f, i) => (quoted.includes(f.slug) ? [i] : [])).join()}|${guarding ? "alert" : ""}`;
  const mood = busy ? "Searching the archive" : speaking === "waiting" ? "Clearing his throat" : speaking === "speaking" ? "Speaking" : guarding ? "Guarding a spoiler" : "Listening";

  useEffect(() => {
    voice.current = createVoice((n) => orb.current?.set?.(`loud ${n.toFixed(2)}`), setSpeaking);
    const waiting = timers.current;
    return () => { stop.current?.abort(); waiting.forEach(clearTimeout); voice.current?.dispose(); };
  }, []);
  // Bring the newest question to the top of the log, so long answers are read from the start.
  useEffect(() => { const box = log.current, turn = box?.lastElementChild as HTMLElement | null; if (box && turn && turns.length) box.scrollTop = turn.offsetTop - 12; }, [turns.length]);

  const change = (id: number, fn: (l: Live) => Live) => setTurns((t) => t.map((x) => (x.id === id ? { ...x, live: fn(x.live ?? blank) } : x)));
  const send = async (question: string, seen: readonly string[] = watched) => {
    const q = question.trim().slice(0, 300);
    if (!q || busy) return;
    // "Take me to Spider-Man" is an order, not a question.
    const to = whereTo(q); if (to) { setText(""); teleport(to); return; }
    voice.current?.wake(); voice.current?.quiet();
    if (!smart) return lookUp(q, turns.length);
    const id = turns.length, history = turns.flatMap((t) => (t.live?.text ? [{ q: t.q, a: t.live.text }] : t.a ? [{ q: t.q, a: t.a.say }] : []));
    setText("");
    setTurns((t) => [...t, { id, q, live: blank }]);
    orb.current?.set?.("think");
    stop.current = new AbortController();
    let words = "", offline = false, line: Line = { line: "" };
    const hear = (e: Event) => {
      if (e.type === "text") { if (!words) orb.current?.set?.("speak"); words += e.text; change(id, (l) => ({ ...l, text: l.text + e.text, doing: undefined })); }
      else if (e.type === "restart") { words = ""; change(id, (l) => ({ ...l, text: "" })); }
      else if (e.type === "doing") change(id, (l) => ({ ...l, doing: e.text }));
      else if (e.type === "card") change(id, (l) => ({ ...l, cards: [...l.cards, e.card] }));
      else if (e.type === "sealed") change(id, (l) => ({ ...l, sealed: e.film, after: e.after }));
      else if (e.type === "done") { line = e.voice ?? { line: spoken(words) }; change(id, (l) => ({ ...l, sources: e.sources, by: e.by, voice: e.voice, done: true, doing: undefined })); }
      else offline = true;
    };
    const ok = await askLive({ question: q, history, seen, shield }, stop.current.signal, hear);
    if (stop.current?.signal.aborted) return;
    // Out of free questions, or offline: the archive look-up still works, so use that.
    if (!ok || offline) { setTurns((t) => t.slice(0, id)); return lookUp(q, id, true); }
    speak(line);
  };
  const speak = (line: Line, asked = false) => {
    if ((mute && !asked) || !line.line) { timers.current.push(setTimeout(() => orb.current?.set?.("idle"), 1200)); return; }
    voice.current?.say(line);
  };
  const lookUp = (q: string, id: number, plain = false) => {
    const a = ask(q, watched, memory.current);
    memory.current = { hero: a.hero ?? (a.film ? undefined : memory.current.hero), film: a.film ?? (a.hero ? undefined : memory.current.film) };
    setText("");
    setTurns((t) => [...t, { id, q, plain }]);
    orb.current?.set?.("think");
    timers.current.push(setTimeout(() => {
      setTurns((t) => t.map((x) => (x.id === id ? { ...x, a } : x)));
      orb.current?.set?.("speak");
      speak({ line: readable(a, (film) => !shield || watched.includes(film)) });
    }, 650));
  };
  const submit = (e: FormEvent) => { e.preventDefault(); send(text); };

  return (
    <main id="main" data-world="jarvis" data-alert={guarding || undefined} className={s.room}>
      <svg className={s.visor} viewBox="0 0 1440 860" preserveAspectRatio="none" aria-hidden="true">
        <path className={s.shell} fillRule="evenodd" d="M0 0H1440V860H0ZM24 96Q720 58 1416 96Q1438 470 1372 860H68Q2 470 24 96Z" />
        <path className={s.edge} d="M68 860Q2 470 24 96Q720 58 1416 96Q1438 470 1372 860" />
        <path className={s.edge} d="M52 640Q22 460 36 210M1388 640Q1418 460 1404 210" />
      </svg>
      <div className={s.orbit}>
        <SceneCanvas scene="core" view={orb} pick={dial} className={s.orb} label="J.A.R.V.I.S., a blue arc reactor inside turning rings of light" fallback={<i className={s.spark} />} />
        {topic && !busy && <span key={`${last.id}-${topic}`} className={s.topic} style={{ "--glyph-accent": "#fff", "--glyph-ground": "#04182b" } as CSSProperties}><FilmGlyph slug={topic} /></span>}
        <p className={s.seen}><strong>{films.filter((f) => watched.includes(f.slug)).length}<span> of {films.length}</span></strong> films seen, lit in the ring</p>
        <p className={s.guard}><strong>{shield ? "On" : "Off"}</strong> spoiler shield</p>
        <p className={s.mood}>{mood}</p>
      </div>
      <div className={s.talk}>
        <h1>J.A.R.V.I.S.</h1>
        <div ref={log} className={s.log} role="log" aria-label="Conversation" tabIndex={0}>
          <div className={s.turn}>
            <p className={s.say}>{name ? `Welcome back, ${name}.` : "Good to see you."} What can I look up for you?</p>
            <p className={s.note}>{smart ? `Ask me anything about the films. I answer from this site’s own archive, show you where I found it, and keep quiet about films you haven’t marked as seen. Your questions are sent to ${services!.join(" or ")}, which may keep them, so leave out anything private.` : "I search this site’s own archive, here in your browser. I’m a careful librarian, not a chatbot, so short questions work best."}</p>
          </div>
          {turns.map((t) => (
            <div key={t.id} className={s.turn}>
              <p className={s.you}><span className="vh">You asked: </span>{t.q}</p>
              {t.live ? (
                <div className={s.reply}>
                  {t.live.text && <p className={s.say}><Cited text={t.live.text} sources={t.live.sources} /></p>}
                  {t.live.sealed && <div className={s.sealed}>
                    <p className={s.say}>{t.live.after ? "I had better stop there. The rest belongs to " : "I’ll keep that one covered, whatever the answer is. It belongs to "}<cite>{getFilm(t.live.sealed).title}</cite>.</p>
                    {t.id === last.id && t.live.done && <button type="button" className={s.go} onClick={() => { const film = t.live!.sealed!; markWatched(film); send(t.q, [...watched, film]); }}>I’ve seen it. Tell me</button>}
                  </div>}
                  {t.live.cards.map((c, i) => (c.kind === "plan" ? <Marathon key={i} plan={c.plan} /> : <Link key={i} href={c.href} className={s.card}><strong>{c.label}</strong> {c.line}</Link>))}
                  {!t.live.done && (!t.live.text || t.live.doing) && <p className={s.wait}>{t.live.doing ?? "One moment."}</p>}
                  {t.live.done && t.live.voice && <button type="button" className={s.hear} onClick={() => { voice.current?.wake(); speak(t.live!.voice!, true); }}>Say it again</button>}
                  {t.live.done && t.live.sources.length > 0 && <div className={s.found}><h2>Where I found it</h2><ol>{t.live.sources.map((x) => <li key={x.n}><span>{x.n}</span><Link href={x.href}>{x.title}</Link></li>)}</ol></div>}
                </div>
              ) : t.a ? (
                <div className={s.reply}>
                  {t.plain && <p className={s.note}>My better half is resting, so this is straight from the index.</p>}
                  <p className={s.say}>{t.a.say}</p>
                  {t.a.lines && <ul>{t.a.lines.map((l, i) => <li key={i}>{l.head && <h2>{l.head}</h2>}<Spoiler film={l.spoils} about="the answer to this"><p>{l.text}</p></Spoiler></li>)}</ul>}
                  {t.a.link && <Link href={t.a.link.href} className={s.go}>{t.a.link.label}</Link>}
                </div>
              ) : <p className={s.wait}>One moment.</p>}
            </div>
          ))}
        </div>
        {turns.length === 0 && <ul className={s.openers} aria-label="Questions to try">{(smart ? liveOpeners : openers).map((o) => <li key={o}><button type="button" onClick={() => send(o)}>{o}</button></li>)}</ul>}
        <form onSubmit={submit} className={s.ask}>
          <label htmlFor="ask" className="vh">Ask J.A.R.V.I.S.</label>
          <input id="ask" value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder={smart ? "Ask, or give him a job" : "Ask about a film, a suit, a song"} autoComplete="off" enterKeyHint="send" />
          <button type="submit">Ask</button>
        </form>
        <div className={s.aloud}>
          <button type="button" role="switch" aria-checked={!mute} onClick={() => { if (!mute) voice.current?.quiet(); setMute(!mute); }}><i aria-hidden="true" />{mute ? "His voice is off" : "His voice is on"}</button>
          {speaking === "speaking" && <button type="button" onClick={() => voice.current?.quiet()}>Stop talking</button>}
        </div>
      </div>
    </main>
  );
}

/** The archive look-up's answer, as a line to read out. Anything under a spoiler cover stays unread. */
const readable = (a: Reply, may: (film: string) => boolean) => spoken([a.say, ...(a.lines ?? []).filter((l) => !l.spoils || may(l.spoils)).slice(0, 3).map((l) => `${l.head ? `${l.head}. ` : ""}${l.text}`)].join(" "));

const useVoiceSetting = voiceStore.use;
const setMute = (mute: boolean) => voiceStore.update(() => ({ mute }));

/** The answer, with each [n] turned into a link to the entry it came from. */
function Cited({ text, sources }: { text: string; sources: Source[] }) {
  return text.trim().split(/(\s*\[\d+\])/).map((part, i) => {
    const n = Number(part.match(/\[(\d+)\]/)?.[1]), from = sources.find((x) => x.n === n);
    return !n ? part : from ? <sup key={i}><Link href={from.href} aria-label={`Source: ${from.title}`}>{n}</Link></sup> : null;
  });
}
