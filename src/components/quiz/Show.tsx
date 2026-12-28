"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { site } from "@/lib/site";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Spoiler } from "@/components/Spoiler";
import { Clock, type Face } from "@/components/host/Clock";
import { heroLook } from "@/components/profile/heroLook";
import { Cover } from "@/components/stories/Issue";
import { roster } from "@/lib/characters";
import { getFilm } from "@/lib/films";
import { useReducedMotion } from "@/lib/motion";
import { updateProfile, useProfile } from "@/lib/profile";
import { deal, fanRank, fanRanks, nature, natures, PERFECT, updateFan, useFan } from "@/lib/quiz";
import { useSafe } from "@/lib/watched";
import s from "./quiz.module.css";

type Deck = ReturnType<typeof deal>;
type Scene = { at: "door" } | { at: "play"; deck: Deck; n: number; picked: string | null; points: number; late: boolean; right: number; loop: number } | { at: "end"; points: number; right: number; loop: number; before: number } | { at: "nature"; n: number; votes: Record<string, number> } | { at: "you"; hero: string };
const SECONDS = 20, FREE = 9;
const quips = { right: ["Ooh, he felt that one.", "Look, he’s cracking!", "He did not expect that.", "Again! Do it again!"], wrong: ["And… back we go.", "Ouch. From the top, dear.", "He got you. I’ve wound it back.", "That looked painful. Again!"], late: ["You hesitated. He didn’t.", "Too slow, dear. Rewinding."] };

export function Show() {
  const [scene, setScene] = useState<Scene>({ at: "door" }), [left, setLeft] = useState(SECONDS), [timed, setTimed] = useState(true), [copied, setCopied] = useState("");
  const next = useRef<HTMLButtonElement>(null), head = useRef<HTMLHeadingElement>(null), fan = useFan(), safe = useSafe(), { hero: mine } = useProfile(), still = useReducedMotion();
  const play = scene.at === "play" ? scene : null, q = play?.deck[play.n], open = !!play && play.picked === null && !play.late;

  const answer = (text: string | null) => {
    if (!play || !q || !open) return; const ok = text === q.answers[0];
    setScene({ ...play, picked: text, late: text === null, points: play.points + (ok ? q.level : 0), right: play.right + (ok ? 1 : 0), loop: play.loop + (ok ? 0 : 1) });
  };
  const send = useRef(answer); useEffect(() => { send.current = answer; });
  const n = play?.n;
  useEffect(() => { if (n === undefined || !open || !timed) return; const end = performance.now() + SECONDS * 1000, id = setInterval(() => { const t = Math.max(0, (end - performance.now()) / 1000); setLeft(t); if (!t) { clearInterval(id); send.current(null); } }, 100); return () => clearInterval(id); }, [n, open, timed]);
  useEffect(() => { if (play && !open) next.current?.focus({ preventScroll: true }); else if (scene.at !== "door") head.current?.focus({ preventScroll: true }); }, [scene.at, n, open, play, scene.at === "nature" ? scene.n : 0]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!open) return; const key = (e: KeyboardEvent) => { const i = "1234".indexOf(e.key); if (e.key.length === 1 && i >= 0 && q) send.current(q.shown[i]); }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, [open, q]);

  const start = () => { setCopied(""); setLeft(SECONDS); setScene({ at: "play", deck: deal(safe, fan.used), n: 0, picked: null, points: 0, late: false, right: 0, loop: 1 }); };
  const go = () => {
    if (!play) return;
    if (play.n < play.deck.length - 1) { setLeft(SECONDS); setScene({ ...play, n: play.n + 1, picked: null, late: false }); return; }
    const before = fan.best, ids = play.deck.map((x) => x.id); updateFan((f) => ({ best: Math.max(f.best, play.points), rounds: f.rounds + 1, used: [...f.used.filter((id) => !ids.includes(id)), ...ids].slice(-40) }));
    setScene({ at: "end", points: play.points, right: play.right, loop: play.loop, before });
  };
  const vote = (to: string[]) => {
    if (scene.at !== "nature") return; const votes = { ...scene.votes }; to.forEach((id, i) => { votes[id] = (votes[id] ?? 0) + (i ? 1.5 : 2); });
    if (scene.n < nature.length - 1) { setScene({ at: "nature", n: scene.n + 1, votes }); return; }
    const hero = Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0]; updateFan(() => ({ hero })); setScene({ at: "you", hero });
  };

  const good = !!play && !!q && play.picked === q.answers[0], line = play && !open ? (play.late ? quips.late : good ? quips.right : quips.wrong)[play.n % (play.late ? 2 : 4)] : "";
  const free = scene.at === "end" && scene.points >= FREE;
  const face: Face = scene.at === "door" ? "sly" : scene.at === "nature" ? "think" : scene.at === "you" ? "love" : scene.at === "end" ? (free ? "laugh" : "proud") : open ? (timed && left < 6 ? "wow" : "happy") : good ? "laugh" : "dizzy";
  const ring = !still && !!play && open && timed && left < 4, hits = scene.at === "play" || scene.at === "end" ? scene.right : 0;
  const pick = `${play ? (open ? "ask" : good ? "right" : "wrong") : free ? "gone" : "wait"}|${hits}`;

  return (
    <section className={s.stage} data-at={scene.at} data-hit={play && !open ? (good ? "right" : "wrong") : undefined} data-free={free || undefined} aria-label="The time loop">
      <i className={s.poster} aria-hidden="true" />
      <SceneCanvas scene="dark" pick={pick} className={s.sky} />
      <i className={s.shade} aria-hidden="true" />
      <div className={s.host}>
        <svg viewBox="0 0 200 200" className={s.ring} aria-hidden="true"><circle cx="100" cy="100" r="92" /><circle cx="100" cy="100" r="92" pathLength="1" className={s.left} style={{ strokeDashoffset: play && timed ? 1 - (open ? left / SECONDS : 0) : 0 }} /><path className={s.seal} d="M100 18L171 141H29zM100 182L29 59h142z" /></svg>
        <Clock face={face} ring={ring} />{(scene.at === "door" || line) && <p className={s.bubble} aria-hidden={line ? true : undefined}>{line || "I’ll hold the loop. You do the talking."}</p>}
      </div>

      {scene.at === "door" && <div className={s.door}>
        <h1>I’ve come to bargain</h1>
        <p>Something the size of a planet wants the Earth. You can’t beat it. But you can trap it in a time loop with you: ten questions, and each wrong answer ends you and starts the loop again. Crack it and it might just leave.</p>
        <div className={s.doors}><button type="button" onClick={start}>Enter the loop</button><button type="button" onClick={() => setScene({ at: "nature", n: 0, votes: {} })}>Which hero am I?<span>No knowledge needed</span></button></div>
        <label className={s.timer}><input type="checkbox" checked={!timed} onChange={(e) => setTimed(!e.target.checked)} />No timer, please</label>
        {fan.best >= 0 && <p className={s.record}>Your best bargain: {fan.best} of {PERFECT}, <b>{fanRank(fan.best).name}</b>.</p>}
      </div>}

      {play && q && <div className={s.play}>
        <div className={s.board}><span>Question {play.n + 1} of {play.deck.length}</span><span>Loop <b>{play.loop}</b></span><span>Worth {q.level}</span><span>Points <b>{play.points}</b></span></div>
        {timed && <div className={s.fuse} data-low={left < 6 || undefined}><i style={{ scale: `${open ? left / SECONDS : 0} 1` }} /></div>}
        <h2 ref={head} tabIndex={-1} key={q.id}>{q.ask}</h2>
        <ol className={s.answers}>{q.shown.map((a, i) => <li key={a}><button type="button" disabled={!open} data-is={open ? undefined : a === q.answers[0] ? "right" : a === play.picked ? "wrong" : "rest"} onClick={() => answer(a)}><b aria-hidden="true">{i + 1}</b>{a}</button></li>)}</ol>
        <div className={s.after} aria-live="polite">{!open && <><p><strong>{good ? `Right. ${q.level === 1 ? "One point." : `${q.level} points.`}` : play.late ? `Out of time. It’s “${q.answers[0]}”.` : `It’s “${q.answers[0]}”.`}</strong> {q.why}</p><button ref={next} type="button" onClick={go}>{play.n === play.deck.length - 1 ? "Hear his answer" : good ? "Next question" : "Walk back in"}</button></>}</div>
      </div>}

      {scene.at === "end" && (() => { const r = fanRank(scene.points), up = [...fanRanks].reverse().find((x) => x.from > scene.points), f = getFilm(r.who); return (
        <div className={s.end}>
          <p className={s.got}>{free ? "He lets go of the Earth." : "He’s still here. Unluckily for him, so are you."} {scene.right} of 10 right, {scene.points} of {PERFECT} points, {scene.loop} {scene.loop === 1 ? "loop" : "loops"}.</p>
          <h2 ref={head} tabIndex={-1}><span>Your rank is</span>{r.name}</h2>
          <i className={s.medal} style={{ background: f.colors[0], color: f.colors[1], "--glyph-accent": f.colors[2], "--glyph-ground": f.colors[0] } as CSSProperties} aria-hidden="true"><FilmGlyph slug={r.who} /></i>
          <p className={s.verdict}>{r.line}{scene.before >= 0 && scene.points > scene.before ? " That’s your best yet." : ""}</p>
          <ol className={s.ladder} aria-label="All ranks">{[...fanRanks].reverse().map((x) => <li key={x.name} data-on={scene.points >= x.from || undefined} aria-current={x.name === r.name ? "true" : undefined}>{x.name}</li>)}</ol>
          {up && <p>{up.from - scene.points} more {up.from - scene.points === 1 ? "point" : "points"} would make you {up.name === "Avenger" || up.name === "Agent" ? "an" : up.name === "Worthy" ? "" : "a"} {up.name === "Worthy" ? "worthy" : up.name}.</p>}
          <div className={s.acts}><button type="button" onClick={start}>Bargain again</button><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(`I’m ${r.name === "Worthy" ? "worthy" : `${/^A/.test(r.name) ? "an" : "a"} ${r.name}`}: ${scene.points} of ${PERFECT} on ${site.name}’s Marvel quiz. ${location.origin}/quiz`); setCopied("Copied. Go and be unbearable."); } catch { setCopied("This browser wouldn’t let me copy it."); } }}>Copy my result</button><Link href="/profile">See it on my card</Link></div><p role="status">{copied}</p>
          <div className={s.source}><Spoiler film="doctor-strange" about="which scene this is, and how it really went"><p>This is the end of <Link href="/stories/doctor-strange">Doctor Strange</Link>. Strange can’t beat Dormammu, so he traps them both in the same few minutes, and is killed again and again until Dormammu begs him to stop.</p></Spoiler></div>
        </div>); })()}

      {scene.at === "nature" && <div className={s.play}>
        <div className={s.board}><span>Question {scene.n + 1} of {nature.length}</span><span>No wrong answers</span></div>
        <h2 ref={head} tabIndex={-1} key={scene.n}>{nature[scene.n].ask}</h2>
        <ol className={s.answers} key={`a${scene.n}`}>{nature[scene.n].answers.map((a) => <li key={a.text}><button type="button" onClick={() => vote(a.to)}>{a.text}</button></li>)}</ol>
      </div>}

      {scene.at === "you" && (() => { const h = roster.find((x) => x.id === scene.hero)!, l = heroLook[h.id], m = natures[h.id], f = getFilm(m.film); return (
        <div className={s.you} style={{ "--g": l.ground, "--i": l.ink, "--glyph-accent": l.accent, "--glyph-ground": l.ground } as CSSProperties}>
          <div className={s.card}><i aria-hidden="true"><FilmGlyph slug={l.glyph} /></i><h2 ref={head} tabIndex={-1}><span>You are</span><b style={{ fontFamily: l.font }}>{h.name}</b></h2><p>{m.line}</p>
            <div className={s.acts}><Link href={`/stories/heroes/${h.id}`}>Read their story</Link><button type="button" aria-pressed={mine === h.id} onClick={() => updateProfile({ hero: h.id })}>{mine === h.id ? "On your card" : "Put them on my card"}</button><button type="button" onClick={() => setScene({ at: "nature", n: 0, votes: {} })}>Ask me again</button></div></div>
          <Link href={`/stories/${f.slug}`} className={s.watch}><span>Meet them in</span><Cover film={f} /></Link>
        </div>); })()}
    </section>
  );
}
