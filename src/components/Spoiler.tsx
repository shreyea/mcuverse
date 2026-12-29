"use client";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { getFilm } from "@/lib/films";
import { useReducedMotion } from "@/lib/motion";
import { useProfile } from "@/lib/profile";
import { markWatched, useSafe } from "@/lib/watched";
import s from "./spoiler.module.css";

/**
 * Sue Storm is holding a field over this one. Its contents stay invisible (they aren't in the page at all)
 * until the reader has seen the film, asks to see them, or turns the shield off.
 * `about` says what is under the field without giving it away.
 */
export function Spoiler({ film, about, children }: { film?: string; about?: string; children: ReactNode }) {
  const [state, setState] = useState<"hidden" | "shown" | "fading">("hidden"), [from, setFrom] = useState({ x: 50, y: 50 });
  const safe = useSafe(), { shield } = useProfile(), still = useReducedMotion(), box = useRef<HTMLDivElement>(null), timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  if (!film || !shield || (safe(film) && state === "hidden")) return <>{children}</>;
  const f = getFilm(film);
  // It becomes visible outwards from wherever you touched it.
  const show = (e: MouseEvent) => {
    const b = box.current!.getBoundingClientRect();
    if (e.detail) setFrom({ x: ((e.clientX - b.left) / b.width) * 100, y: ((e.clientY - b.top) / b.height) * 100 });
    setState("shown");
  };
  const hide = () => { if (still) return setState("hidden"); setState("fading"); timer.current = window.setTimeout(() => setState("hidden"), 420); };
  if (state !== "hidden") return <div className={s.shown} data-fading={state === "fading" || undefined} style={{ "--x": `${from.x}%`, "--y": `${from.y}%` } as CSSProperties}><div>{children}</div><button type="button" onClick={hide}>Make it invisible again</button></div>;
  return (
    <div ref={box} className={s.field} role="group" aria-label={`Invisible: a spoiler for ${f.title}`}>
      <div className={s.inside}>
        <p className={s.lines} aria-hidden="true"><i /><i /></p>
        <p className={s.gives}>{about ? <>Sue is hiding <b>{about}</b> in <cite>{f.title}</cite>.</> : <>Sue is hiding part of <cite>{f.title}</cite>.</>}</p>
        <div className={s.buttons}>
          <button type="button" onClick={show}>Make it visible</button>
          <button type="button" onClick={() => markWatched(film)} title={`Uncovers everything about ${f.title}, on every page`}>I’ve seen this film</button>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn at the size it is shown */}
      <img src="/ink/sue-cast-calm-c.webp" alt="" loading="lazy" decoding="async" />
    </div>
  );
}
