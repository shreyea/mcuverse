"use client";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { films } from "@/lib/films";
import { calendar, length, runtime, schedule } from "@/lib/marathon";
import { useWatched } from "@/lib/watched";
import { moods, Stubs, type Mood } from "./Stubs";
import s from "./stubs.module.css";

const week = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pokes: Record<Mood, string> = {
  happy: "Evening! One seat, was it? I saved you the good one.", wink: "I put you down for extra popcorn. Say nothing.", starry: "Thirty-nine films! In a row! With you!", thinking: "Hm. Does Tuesday count as the weekend?", shocked: "You poked me. In the barcode.",
  smug: "I have seen every ending. I am telling you none of them.", sad: "People tear me in half for a living, you know.", cross: "That is the eighth poke. I am a ticket, not a doorbell.", asleep: "Zzz… row F… mind the step…", sinister: "The doors are locked. The film has already started. It is about you.",
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const never = () => () => {};
const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export function BoxOffice() {
  const today = useSyncExternalStore(never, () => iso(new Date()), () => "");
  const watched = useWatched();
  const [picked, setPicked] = useState(""), [days, setDays] = useState<number[]>([5, 6]), [hours, setHours] = useState(5);
  const [order, setOrder] = useState<"release" | "story">("release"), [skipSeen, setSkipSeen] = useState(true), [dark, setDark] = useState(false);
  const [poked, setPoked] = useState<Mood | null>(null), [nap, setNap] = useState(false);
  const from = picked || today;
  const plan = useMemo(() => (from ? schedule({ from, days, hours, order, skip: skipSeen ? watched : [] }) : []), [from, days, hours, order, skipSeen, watched]);
  const count = plan.reduce((n, x) => n + x.films.length, 0), total = plan.reduce((n, x) => n + x.minutes, 0), last = plan[plan.length - 1];
  const left = films.length - (skipSeen ? watched.length : 0);

  // Left alone for a while, he nods off.
  useEffect(() => {
    let timer = 0;
    const wake = () => { setNap(false); clearTimeout(timer); timer = window.setTimeout(() => setNap(true), 25000); };
    wake();
    const on = ["pointerdown", "keydown", "scroll"] as const;
    on.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    return () => { clearTimeout(timer); on.forEach((e) => window.removeEventListener(e, wake)); };
  }, []);

  const [mood, line]: [Mood, string] = dark ? ["sinister", pokes.sinister] : nap ? ["asleep", pokes.asleep] : poked ? [poked, pokes[poked]]
    : !left ? ["starry", "You have seen all of them. I would salute, but my arms are short."]
    : !days.length ? ["sad", "No free days? Not even a little one?"]
    : hours >= 10 ? ["shocked", `${hours} hours in one sitting? Stand up now and then. Please.`]
    : days.length === 7 ? ["starry", "Every single day! I have waited my whole roll for you."]
    : hours <= 2 ? ["smug", "Two hours? Most of these run longer. I will give each one its own night."]
    : order === "story" ? ["thinking", "Story order. So we start in the 1940s and see how it goes."]
    : ["happy", `${left} films to go. Tell me when you are free and I will tear the tickets.`];
  const touch = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPoked(null); };
  const poke = () => { setDark(false); const all: Mood[] = moods.filter((m) => m !== "asleep" && m !== "sinister"); setPoked(all[(all.indexOf(poked ?? mood) + 1) % all.length]); };
  const save = () => {
    const url = URL.createObjectURL(new Blob([calendar(plan)], { type: "text/calendar" })), a = document.createElement("a");
    a.href = url; a.download = "marvel-marathon.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setPoked("wink");
  };

  return (
    <>
      <section className={s.foyer} data-dark={dark} aria-labelledby="box">
        <div className={s.host}>
          <p className={s.say} aria-live="polite">{line}</p>
          <button type="button" className={s.poke} onClick={poke} aria-label="Poke Stubs, the usher"><Stubs mood={mood} /></button>
        </div>
        <div className={s.booth}>
          <div className={s.sign}><h1 id="box">The box office</h1><p>Stubs plans your marathon, one evening at a time.</p></div>
          <div className={s.form}>
            <fieldset><legend>Which days are you free?</legend><div className={s.chips}>{[1, 2, 3, 4, 5, 6, 0].map((d) => <label key={d}><input type="checkbox" checked={days.includes(d)} onChange={() => touch(setDays)(days.includes(d) ? days.filter((x) => x !== d) : [...days, d])} /><span>{week[d]}</span></label>)}</div></fieldset>
            <label><span>Up to {hours} hours at a time</span><input type="range" min={2} max={14} value={hours} onChange={(e) => touch(setHours)(Number(e.target.value))} aria-valuetext={`${hours} hours`} /></label>
            <fieldset><legend>In which order?</legend><div className={s.chips}>{(["release", "story"] as const).map((o) => <label key={o}><input type="radio" name="order" checked={order === o} onChange={() => touch(setOrder)(o)} /><span>{o === "release" ? "As released" : "As it happened"}</span></label>)}<label><input type="checkbox" checked={skipSeen} onChange={() => touch(setSkipSeen)(!skipSeen)} /><span>Skip films I’ve seen</span></label></div></fieldset>
            <label><span>Starting on</span><input type="date" value={from} min={today} onChange={(e) => touch(setPicked)(e.target.value)} /></label>
            <button type="button" className={s.lights} aria-pressed={dark} onClick={() => { setDark(!dark); setPoked(null); }}>{dark ? "Turn the lights back on" : "Turn the lights off"}</button>
          </div>
        </div>
      </section>
      <section className={s.programme} aria-labelledby="programme">
        <div className={s.total}>
          <div><h2 id="programme">{last ? `You finish on ${day(last.date)}` : left ? "Pick a day to begin" : "Nothing left to book"}</h2>{last && <p>{count} films, {length(total)}, {plan.length} {plan.length === 1 ? "sitting" : "sittings"}. Mark films as seen on <Link href="/timeline">the timeline</Link>.</p>}</div>
          {last && <button type="button" onClick={save}>Save to my calendar</button>}
        </div>
        <ol className={s.roll}>{plan.map((x) => <li key={x.date.getTime()} className={s.ticket}><time dateTime={iso(x.date)}>{week[x.date.getDay()]}<b>{x.date.getDate()}</b>{x.date.toLocaleDateString("en-GB", { month: "short" })}</time><div><ul>{x.films.map((f) => <li key={f.slug}>{f.title}</li>)}</ul><p>{length(x.minutes)}{x.films.length > 1 && `, starting with ${length(runtime(x.films[0]))}`}</p></div></li>)}</ol>
      </section>
    </>
  );
}
