"use client";
import Link from "next/link";
import { useSyncExternalStore, type CSSProperties } from "react";
import { Clock } from "@/components/host/Clock";
import { Cover } from "@/components/stories/Issue";
import { facts } from "@/lib/facts";
import { getFilm } from "@/lib/films";
import { fanRank, useFan } from "@/lib/quiz";
import s from "./start.module.css";

const open = facts.filter((f) => !f.spoils), never = () => () => {};
/** Two front doors, one for each kind of visitor, and a different fact every day. */
export function Start() {
  const day = useSyncExternalStore(never, () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000), () => 0), fan = useFan(), fact = open[(day * 7) % open.length], film = getFilm(fact.film);
  return (
    <section className={s.start} aria-label="Start here">
      <Link href="/stories#primer" className={s.fresh}>
        <span className={s.covers} aria-hidden="true">{["guardians", "black-panther", "iron-man"].map((f, i) => <i key={f} style={{ "--n": i - 1 } as CSSProperties}><Cover film={getFilm(f)} /></i>)}</span>
        <strong>Never seen one?</strong><span>The whole Marvel story, in plain words, in two minutes.</span>
      </Link>
      <Link href="/quiz" className={s.fan}>
        <span className={s.host} aria-hidden="true"><Clock face="wink" /></span>
        <strong>Seen them all?</strong><span>{fan.best >= 0 ? `You’re ranked ${fanRank(fan.best).name}. He remembers you.` : "Trap yourself in a time loop with him. Ten questions decide it."}</span>
      </Link>
      <div className={s.daily}><h2>Today’s fact</h2><p>{fact.text}</p><nav aria-label="More like this"><Link href={`/stories/${film.slug}`}>Read about {film.title}</Link><Link href="/facts">Turn the handle for another</Link></nav></div>
    </section>
  );
}
