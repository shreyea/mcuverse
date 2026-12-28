"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { facts } from "@/lib/facts";
import { useReducedMotion } from "@/lib/motion";
import { updateProfile, useProfile } from "@/lib/profile";
import { fanRank, useFan } from "@/lib/quiz";
import { createStore } from "@/lib/store";
import { useSafe } from "@/lib/watched";
import { Clock, type Face } from "./Clock";
import { usePlay } from "./usePlay";
import s from "./host.module.css";

const here: [string, Face, string][] = [
  ["/stories/heroes", "think", "A whole life on one page. Later chapters stay covered until you ask."],
  ["/stories/", "happy", "The ending has its own cover, dear. You can’t trip over it."],
  ["/stories", "happy", "New to all this? Start with the two-minute version, at the top."],
  ["/quiz", "stern", "Phones away. I shall know."],
  ["/facts", "wink", "Turn the handle. I filled it myself."],
  ["/timeline", "think", "Release order for a first visit. Story order when you want to show off."],
  ["/star-map", "wow", "Mind the gap between planets."],
  ["/heroes/thor", "wow", "Do strike the stones. That’s what they are for."],
  ["/heroes/hulk", "oops", "Do keep your voice down in there, dear."],
  ["/heroes/iron-man", "wink", "Stay to the end. He’s about to say it."],
  ["/heroes/doctor-strange", "sly", "A man who loops time. I have opinions about him."],
  ["/heroes/captain-america", "proud", "Seventy years late, and still good manners."],
  ["/heroes/spider-man", "laugh", "Give the web a tug. He won’t mind."],
  ["/assemble", "happy", "Say something kind to a stranger. Then argue about Ultron."],
  ["/mixtape", "happy", "Wind it with a pencil. We all did."],
  ["/vault", "stern", "Look with your eyes, dear, not with your hands."],
  ["/jarvis", "proud", "Very clever, that one. Never on time to tea."],
  ["/profile", "proud", "Your card. Do put your name on it."],
  ["/", "happy", "Welcome in. I’m Auntie Meridiem, and I keep this place on time."],
];
const antics: Face[] = ["wink", "think", "laugh", "sly", "proud", "love"], told: Face[] = ["laugh", "wow", "sly", "wink", "proud"];
const away = createStore<boolean>("splash-page:auntie-away", false, (raw) => raw === true);

/** Auntie waits in the corner of every page: a word about where you are, a fact, the quiz, and the spoiler switch. */
export function Host() {
  const path = usePathname(), [open, setOpen] = useState(false), [fact, setFact] = useState(-1), box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  const { shield } = useProfile(), safe = useSafe(), fan = useFan(), gone = away.use(), still = useReducedMotion(), [mood, setMood] = useState<Face>("happy"), [was, setWas] = useState(path), play = usePlay(button, box, still);
  if (was !== path) { setWas(path); setOpen(false); setFact(-1); }
  useEffect(() => {
    if (!open) return; const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } }, out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("keydown", key); window.addEventListener("pointerdown", out); return () => { window.removeEventListener("keydown", key); window.removeEventListener("pointerdown", out); };
  }, [open]);
  // On a phone she ducks out of the way while you read downwards, and pops back when you scroll up.
  useEffect(() => { let last = window.scrollY; const move = () => { const y = window.scrollY; if (Math.abs(y - last) > 8) { box.current?.toggleAttribute("data-duck", y > last && y > 80); last = y; } }; window.addEventListener("scroll", move, { passive: true }); return () => window.removeEventListener("scroll", move); }, []);
  // Left alone she fidgets, and after a while she nods off. Any movement wakes her.
  useEffect(() => {
    if (still || open || gone) return; let back = 0, seen = Date.now(), napping = false;
    const id = setInterval(() => { if (document.hidden) return; if (Date.now() - seen > 45_000) { napping = true; setMood("asleep"); return; } setMood(antics[Math.floor(Math.random() * antics.length)]); clearTimeout(back); back = window.setTimeout(() => setMood("happy"), 1900); }, 6500);
    const stir = () => { seen = Date.now(); if (napping) { napping = false; setMood("wow"); clearTimeout(back); back = window.setTimeout(() => setMood("happy"), 1100); } };
    window.addEventListener("pointermove", stir); window.addEventListener("scroll", stir, { passive: true }); window.addEventListener("keydown", stir);
    return () => { clearInterval(id); clearTimeout(back); setMood("happy"); window.removeEventListener("pointermove", stir); window.removeEventListener("scroll", stir); window.removeEventListener("keydown", stir); };
  }, [still, open, gone]);
  const [, face, line] = here.find(([p]) => (p === "/" ? path === "/" : path.startsWith(p))) ?? here[here.length - 1];
  const tell = () => { const ok = facts.map((f, i) => (safe(f.spoils) && i !== fact ? i : -1)).filter((i) => i >= 0); setFact(ok[Math.floor(Math.random() * ok.length)] ?? -1); };
  if (gone || path === "/quiz" || path === "/box-office") return null;
  return (
    <div ref={box} className={s.host} data-open={open || undefined}>
      {open && <div className={s.panel} role="dialog" aria-label="Auntie Meridiem">
        <p className={s.says} aria-live="polite">{fact >= 0 ? facts[fact].text : line}</p>
        <div className={s.row}><button type="button" onClick={tell}>{fact >= 0 ? "Another one" : "Tell me something"}</button><Link href="/quiz">{fan.best >= 0 ? "Quiz me again" : "Test me"}</Link></div>
        {path.startsWith("/heroes/") && <Link className={s.life} href={`/stories${path}`}>Read this hero’s whole story</Link>}
        {fan.best >= 0 && <p className={s.rank}>Your rank: <b>{fanRank(fan.best).name}</b></p>}
        <label className={s.switch}><input type="checkbox" role="switch" checked={shield} onChange={(e) => updateProfile({ shield: e.target.checked })} /><i /><span><b>Spoilers are {shield ? "covered" : "showing"}</b>{shield ? "Films you’ve marked as seen are never covered." : "Every ending on the site is in the open."}</span></label>
        <p className={s.hint}>Go on, pick me up. I bounce.</p>
        {play.moved && <button type="button" className={s.shoo} onClick={play.home}>Back to your corner</button>}
        <button type="button" className={s.shoo} onClick={() => away.update(() => true)}>Send her off for tea</button>
      </div>}
      <button ref={button} type="button" className={s.dock} aria-expanded={open} aria-label={open ? "Close Auntie Meridiem" : "Ask Auntie Meridiem, the clock"} title={open ? undefined : "Click to talk, drag to pick her up"} {...play.on} onClick={() => { if (play.thrown()) return; if (!open && innerWidth < 700) play.home(); setOpen(!open); }}><Clock face={play.face ? play.face : open ? (fact >= 0 ? told[fact % told.length] : face) : mood} /></button>
    </div>
  );
}
export const useAuntieAway = away.use;
export const callAuntie = () => away.update(() => false);
