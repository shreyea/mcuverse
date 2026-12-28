import type { CSSProperties } from "react";
import Link from "next/link";
import { FilmGlyph } from "@/components/FilmGlyph";
import { films, type Film } from "@/lib/films";
import s from "./stories.module.css";

export const inks = ([ground, ink, accent]: [string, string, string]) => ({ "--g": ground, "--i": ink, "--a": accent, "--glyph-accent": accent, "--glyph-ground": ground }) as CSSProperties;

/** Four cover layouts, dealt in turn, so no two neighbours on the rack are composed alike. */
export function Cover({ film, className }: { film: Film; className?: string }) {
  const n = films.indexOf(film);
  return (
    <span className={`${s.cover} ${className ?? ""}`} data-cut={n % 4} style={inks(film.colors)}>
      <i className={s.art} aria-hidden="true"><FilmGlyph slug={film.slug} /></i>
      <strong>{film.title}</strong><small>{film.release.slice(0, 4)}</small>
    </span>
  );
}
export function Issue({ film, line }: { film: Film; line?: string }) {
  return <Link href={`/stories/${film.slug}`} className={s.issue}><Cover film={film} />{line && <span className={s.blurb}>{line}</span>}</Link>;
}
