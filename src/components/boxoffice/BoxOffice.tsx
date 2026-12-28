"use client";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { films } from "@/lib/films";
import { calendar, length, runtime, schedule } from "@/lib/marathon";
import { useWatched } from "@/lib/watched";
import { Clock, type Face } from "@/components/host/Clock";
import s from "./boxoffice.module.css";

const week = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pokes: [Face, string][] = [
  ["wink", "I put you down for extra popcorn. Not a word."], ["laugh", "That tickles! Mind the bells, dear."], ["think", "Now, does Tuesday count as the weekend?"], ["sly", "I’ve seen every ending. I’m telling you none of them."],
  ["love", "Thirty-nine films, and you’re spending them with me."], ["proud", "Never started a film late. Not once."], ["dizzy", "Ooh. That one went right round the dial."], ["stern", "I’m a clock, dear, not a doorbell."],
];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const never = () => () => {};
const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export function BoxOffice() {
  const today = useSyncExternalStore(never, () => iso(new Date()), () => "");
  const watched = useWatched();
  const [picked, setPicked] = useState(""), [days, setDays] = useState<number[]>([5, 6]), [hours, setHours] = useState(5);
  const [order, setOrder] = useState<"release" | "story">("release"), [skipSeen, setSkipSeen] = useState(true), [dark, setDark] = useState(false);
  const [poked, setPoked] = useState(-1), [nap, setNap] = useState(false);
  const from = picked || today;
  const plan = useMemo(() => (from ? schedule({ from, days, hours, order, skip: skipSeen ? watched : [] }) : []), [from, days, hours, order, skipSeen, watched]);
  const count = plan.reduce((n, x) => n + x.films.length, 0), total = plan.reduce((n, x) => n + x.minutes, 0), last = plan[plan.length - 1];
  const left = films.length - (skipSeen ? watched.length : 0);

  // Left alone for a while, she nods off.
  useEffect(() => {
    let timer = 0;
    const wake = () => { setNap(false); clearTimeout(timer); timer = window.setTimeout(() => setNap(true), 25000); };
    wake();
    const on = ["pointerdown", "keydown", "scroll"] as const;
    on.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    return () => { clearTimeout(timer); on.forEach((e) => window.removeEventListener(e, wake)); };
  }, []);

  const [face, line]: [Face, string] = dark ? ["wow", "Who turned the lights off? Nobody move. I know where everything is."] : nap ? ["asleep", "Zzz… row F… mind the step…"] : poked >= 0 ? pokes[poked]
    : !left ? ["love", "You’ve seen every one of them. I’m so proud I could ring."]
    : !days.length ? ["oops", "No free days at all? Not even a little one?"]
    : hours >= 10 ? ["wow", `${hours} hours in one sitting? Get up and stretch now and then, dear.`]
    : days.length === 7 ? ["laugh", "Every single day! Oh, I do like you."]
    : hours <= 2 ? ["sly", "Two hours? Most of these run longer. I’ll give each one its own night."]
    : order === "story" ? ["think", "Story order. Then we begin in the 1940s. I remember it well."]
    : ["happy", `${left} films to go. Tell me when you’re free and I’ll find the time. I’m good at that.`];
  const touch = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPoked(-1); };
  const poke = () => { setDark(false); setPoked((poked + 1) % pokes.length); };
  const save = () => {
    const url = URL.createObjectURL(new Blob([calendar(plan)], { type: "text/calendar" })), a = document.createElement("a");
    a.href = url; a.download = "marvel-marathon.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setPoked(0);
  };

  return (
    <>
      <section className={s.foyer} data-dark={dark} aria-labelledby="box">
        <div className={s.host}>
          <p className={s.say} aria-live="polite">{line}</p>
          <button type="button" className={s.poke} onClick={poke} aria-label="Poke Auntie Meridiem, the clock"><Clock face={face} /></button>
        </div>
        <div className={s.booth}>
          <div className={s.sign}><h1 id="box">The box office</h1><p>Auntie Meridiem plans your marathon, one evening at a time.</p></div>
          <div className={s.form}>
            <fieldset><legend>Which days are you free?</legend><div className={s.chips}>{[1, 2, 3, 4, 5, 6, 0].map((d) => <label key={d}><input type="checkbox" checked={days.includes(d)} onChange={() => touch(setDays)(days.includes(d) ? days.filter((x) => x !== d) : [...days, d])} /><span>{week[d]}</span></label>)}</div></fieldset>
            <label><span>Up to {hours} hours at a time</span><input type="range" min={2} max={14} value={hours} onChange={(e) => touch(setHours)(Number(e.target.value))} aria-valuetext={`${hours} hours`} /></label>
            <fieldset><legend>In which order?</legend><div className={s.chips}>{(["release", "story"] as const).map((o) => <label key={o}><input type="radio" name="order" checked={order === o} onChange={() => touch(setOrder)(o)} /><span>{o === "release" ? "As released" : "As it happened"}</span></label>)}<label><input type="checkbox" checked={skipSeen} onChange={() => touch(setSkipSeen)(!skipSeen)} /><span>Skip films I’ve seen</span></label></div></fieldset>
            <label><span>Starting on</span><input type="date" value={from} min={today} onChange={(e) => touch(setPicked)(e.target.value)} /></label>
            <button type="button" className={s.lights} aria-pressed={dark} onClick={() => { setDark(!dark); setPoked(-1); }}>{dark ? "Turn the lights back on" : "Turn the lights off"}</button>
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
