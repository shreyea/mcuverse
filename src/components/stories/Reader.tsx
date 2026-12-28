"use client";
import { useState, type ReactNode } from "react";
import { getFilm } from "@/lib/films";
import { toggleWatched, useSafe, useWatched } from "@/lib/watched";
import s from "./stories.module.css";

export function SeenIt({ film }: { film: string }) {
  const seen = useWatched().includes(film);
  return <button type="button" className={s.seen} aria-pressed={seen} onClick={() => toggleWatched(film)}>{seen ? "Seen it. Undo" : "I’ve seen this one"}</button>;
}

type Chapter = { film?: string; show?: string; text: string };
/** A life in chapters. Each one covers itself until its film has been seen, and one button opens the lot. */
export function Life({ name, chapters, art }: { name: string; chapters: Chapter[]; art: ReactNode[] }) {
  const safe = useSafe(), [all, setAll] = useState(false), [open, setOpen] = useState<number[]>([]);
  const clear = (c: Chapter, i: number) => all || open.includes(i) || (c.film ? safe(c.film) : safe("a-series"));
  const hidden = chapters.filter((c, i) => !clear(c, i)).length;
  return (
    <>
      <div className={s.lifeBar}>
        <p aria-live="polite">{hidden ? <><b>{hidden} of {chapters.length} chapters are covered</b> because you haven’t marked those films as seen.</> : <b>All {chapters.length} chapters are open.</b>}</p>
        {(hidden > 0 || all) && <button type="button" onClick={() => { setAll(!all); setOpen([]); }}>{all ? "Cover them again" : `Tell me all of ${name}’s story`}</button>}
      </div>
      <ol className={s.life}>
        {chapters.map((c, i) => {
          const f = c.film ? getFilm(c.film) : null, title = f?.title ?? c.show ?? "", on = clear(c, i);
          return (
            <li key={i} data-open={on || undefined}>
              <i aria-hidden="true">{art[i]}</i>
              <div><h3>{title}{f ? <span>{f.release.slice(0, 4)}</span> : <span>Series</span>}</h3>
                {on ? <p>{c.text}</p> : <button type="button" onClick={() => setOpen([...open, i])}>Read this chapter<span> (spoils {title})</span></button>}</div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
