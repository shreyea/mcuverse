"use client";
import { useState, type ReactNode } from "react";
import { getFilm } from "@/lib/films";
import { useProfile } from "@/lib/profile";
import { markWatched, useWatched } from "@/lib/watched";
import s from "./frame.module.css";

/** Hides its contents until the reader has seen the film, asks to see them, or turns the shield off. */
export function Spoiler({ film, children }: { film?: string; children: ReactNode }) {
  const [shown, setShown] = useState(false);
  const watched = useWatched();
  const { shield } = useProfile();
  if (!film || !shield || shown || watched.includes(film)) return <>{children}</>;
  return (
    <div className={s.spoiler}>
      <p>Spoiler for <cite>{getFilm(film).title}</cite></p>
      <div>
        <button type="button" onClick={() => setShown(true)}>Show it</button>
        <button type="button" onClick={() => markWatched(film)}>I’ve seen it</button>
      </div>
    </div>
  );
}
