"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { heroLook } from "@/components/profile/heroLook";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Spoiler } from "@/components/Spoiler";
import { ask, type Memory, type Reply } from "@/lib/jarvis";
import { useProfile } from "@/lib/profile";
import type { SceneView } from "@/lib/three/stage";
import { useWatched } from "@/lib/watched";
import s from "./jarvis.module.css";

/** Orb colour while a hero is being discussed. */
const tints: Record<string, string> = { "iron-man": "#ff8a3a", "doctor-strange": "#4fe0b4", "spider-man": "#ff5668", "captain-america": "#7fb2ff" };
const openers = ["What should I watch next?", "Tell me about Mark 50", "Iron Man’s villains", "Spider-Man’s music", "Which films came out in 2026?", "Who are you?"];
type Turn = { id: number; q: string; a?: Reply };

export function Console() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [aloud, setAloud] = useState(false);
  const memory = useRef<Memory>({});
  const orb = useRef<SceneView | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const watched = useWatched();
  const { name, shield } = useProfile();
  const last = turns[turns.length - 1];
  const busy = !!last && !last.a;
  const topic = last?.a?.film ?? (last?.a?.hero && heroLook[last.a.hero].glyph);

  useEffect(() => () => { timers.current.forEach(clearTimeout); window.speechSynthesis?.cancel(); }, []);
  // Bring the newest question to the top of the log, so long answers are read from the start.
  useEffect(() => { const box = log.current, turn = box?.lastElementChild as HTMLElement | null; if (box && turn && turns.length) box.scrollTop = turn.offsetTop - 12; }, [turns]);

  const send = (question: string) => {
    const q = question.trim().slice(0, 200);
    if (!q || busy) return;
    const id = turns.length, a = ask(q, watched, memory.current);
    memory.current = { hero: a.hero ?? (a.film ? undefined : memory.current.hero), film: a.film ?? (a.hero ? undefined : memory.current.film) };
    setText("");
    setTurns((t) => [...t, { id, q }]);
    orb.current?.set?.("think");
    window.speechSynthesis?.cancel();
    timers.current.push(setTimeout(() => {
      setTurns((t) => t.map((x) => (x.id === id ? { ...x, a } : x)));
      orb.current?.set?.((a.hero && tints[a.hero]) || "#ffb44a");
      orb.current?.set?.("speak");
      const quiet = () => orb.current?.set?.("idle");
      if (aloud && window.speechSynthesis) {
        // The device's own voice. Anything under a spoiler cover stays unread.
        const open = (a.lines ?? []).filter((l) => !l.spoils || !shield || watched.includes(l.spoils)).slice(0, 3).map((l) => `${l.head ? `${l.head}. ` : ""}${l.text}`);
        const speech = new SpeechSynthesisUtterance([a.say, ...open].join(" "));
        speech.lang = "en-GB";
        speech.onend = speech.onerror = quiet;
        window.speechSynthesis.speak(speech);
      } else timers.current.push(setTimeout(quiet, Math.min(5000, 1200 + a.say.length * 28)));
    }, 650));
  };
  const submit = (e: FormEvent) => { e.preventDefault(); send(text); };

  return (
    <main id="main" data-world="jarvis" className={s.room}>
      <div className={s.orbit}>
        <SceneCanvas scene="orb" view={orb} className={s.orb} label="J.A.R.V.I.S., a slowly turning ball of golden light" fallback={<i className={s.spark} />} />
        {topic && !busy && <span key={`${last.id}-${topic}`} className={s.topic} style={{ "--glyph-accent": "#fff", "--glyph-ground": "#1a0d04" } as CSSProperties}><FilmGlyph slug={topic} /></span>}
      </div>
      <div className={s.talk}>
        <h1>J.A.R.V.I.S.</h1>
        <div ref={log} className={s.log} role="log" aria-label="Conversation" tabIndex={0}>
          <div className={s.turn}>
            <p className={s.say}>{name ? `Welcome back, ${name}.` : "Good to see you."} What can I look up for you?</p>
            <p className={s.note}>I search this site’s own archive, here in your browser. I’m a careful librarian, not a chatbot, so short questions work best.</p>
          </div>
          {turns.map((t) => (
            <div key={t.id} className={s.turn}>
              <p className={s.you}><span className="vh">You asked: </span>{t.q}</p>
              {t.a ? (
                <div className={s.reply}>
                  <p className={s.say}>{t.a.say}</p>
                  {t.a.lines && <ul>{t.a.lines.map((l, i) => <li key={i}>{l.head && <h2>{l.head}</h2>}<Spoiler film={l.spoils} about="the answer to this"><p>{l.text}</p></Spoiler></li>)}</ul>}
                  {t.a.link && <Link href={t.a.link.href} className={s.go}>{t.a.link.label}</Link>}
                </div>
              ) : <p className={s.wait}>One moment.</p>}
            </div>
          ))}
        </div>
        {turns.length === 0 && <ul className={s.openers} aria-label="Questions to try">{openers.map((o) => <li key={o}><button type="button" onClick={() => send(o)}>{o}</button></li>)}</ul>}
        <form onSubmit={submit} className={s.ask}>
          <label htmlFor="ask" className="vh">Ask J.A.R.V.I.S.</label>
          <input id="ask" value={text} maxLength={200} onChange={(e) => setText(e.target.value)} placeholder="Ask about a film, a suit, a song" autoComplete="off" enterKeyHint="send" />
          <button type="submit">Ask</button>
        </form>
        <label className={s.aloud}><input type="checkbox" checked={aloud} onChange={(e) => { setAloud(e.target.checked); if (!e.target.checked) window.speechSynthesis?.cancel(); }} /> Read answers aloud, in your device’s own voice</label>
      </div>
    </main>
  );
}
