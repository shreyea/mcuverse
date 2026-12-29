"use client";
import Link from "next/link";
import { useState } from "react";
import { Lever, orders, Thread, type Order } from "@/components/timeline/Thread";
import { formatRelease, getFilm } from "@/lib/films";
import { useWatched } from "@/lib/watched";
import s from "./time.module.css";

/** The Sacred Timeline in one band: run along it, pull it into story order, open a film. */
export function TimePanel() {
  const [order, setOrder] = useState<Order>("release"), [touched, setTouched] = useState(""), watched = useWatched();
  const list = orders[order], open = touched || (list.find((f) => !watched.includes(f.slug)) ?? list[0]).slug, film = getFilm(open), at = list.indexOf(film);
  return (
    <section className={s.time} aria-labelledby="time">
      <header><h3 id="time">The Sacred Timeline</h3><Lever order={order} onChange={setOrder} name="home-order" /></header>
      <Thread order={order} open={open} onOpen={setTouched} />
      <footer>
        <div className={s.steps}>
          <button type="button" aria-label="Previous film" disabled={!at} onClick={() => setTouched(list[at - 1].slug)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 4L7 12l9 8" /></svg></button>
          <button type="button" aria-label="Next film" disabled={at === list.length - 1} onClick={() => setTouched(list[at + 1].slug)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l9 8-9 8" /></svg></button>
        </div>
        <p><strong>{film.title}</strong>{order === "release" ? formatRelease(film.release) : film.branch ? "Off the main timeline" : `Set in ${film.setIn}`}</p>
        <Link href={`/stories/${open}`}>Read the comic</Link>
        <Link href={`/timeline#film-${open}`}>Open its case file</Link>
      </footer>
    </section>
  );
}
