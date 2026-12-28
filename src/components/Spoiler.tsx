"use client";
import { useState, type ReactNode } from "react";
import { getFilm } from "@/lib/films";
import { useProfile } from "@/lib/profile";
import { markWatched, useSafe } from "@/lib/watched";
import s from "./frame.module.css";

/**
 * Hides its contents until the reader has seen the film, asks to see them, or turns the shield off.
 * `about` says what is under the cover without giving it away.
 */
export function Spoiler({ film, about, children }: { film?: string; about?: string; children: ReactNode }) {
  const [shown, setShown] = useState(false), safe = useSafe(), { shield } = useProfile();
  if (!film || !shield || (safe(film) && !shown)) return <>{children}</>;
  const f = getFilm(film);
  if (shown) return <div className={s.shown}>{children}<button type="button" onClick={() => setShown(false)}>Cover it again</button></div>;
  return (
    <div className={s.spoiler} role="group" aria-label={`Hidden: a spoiler for ${f.title}`}>
      <p className={s.flag}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12Q12 1 22 12 12 23 2 12Z" fill="none" stroke="currentColor" strokeWidth="2.500" /><circle cx="12" cy="12" r="3.500" fill="currentColor" /><path d="M3 21L21 3" stroke="currentColor" strokeWidth="3" /></svg>Spoiler</p>
      <p className={s.gives}>{about ? <>This gives away <b>{about}</b> in <cite>{f.title}</cite>.</> : <>This gives away part of <cite>{f.title}</cite> ({f.release.slice(0, 4)}).</>}</p>
      <div>
        <button type="button" onClick={() => setShown(true)}>Show me</button>
        <button type="button" onClick={() => markWatched(film)} title={`Uncovers everything about ${f.title}, on every page`}>I’ve seen this film</button>
      </div>
    </div>
  );
}
