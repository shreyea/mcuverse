"use client";
import Link from "next/link";
import { useState } from "react";
import { getFilm } from "@/lib/films";
import { useProfile } from "@/lib/profile";
import type { Room } from "@/lib/rooms";
import { markWatched, useWatched } from "@/lib/watched";
import { ChatRoom } from "./ChatRoom";
import s from "./assemble.module.css";

/** A film's room. People in it talk about the ending, so anyone who hasn't seen it is stopped at the door. */
export function FilmRoom({ room, place }: { room: Room; place: string }) {
  const [inside, setInside] = useState(false), watched = useWatched(), { shield } = useProfile(), film = room.film ? getFilm(room.film) : null;
  if (film && shield && !inside && !watched.includes(film.slug)) return (
    <section className={s.lone} aria-labelledby="door">
      <h1 id="door">{film.title}</h1>
      <p>Have you seen it? People in here talk about the whole film, ending included.</p>
      <div className={s.row}><button type="button" onClick={() => markWatched(film.slug)}>I’ve seen it</button><button type="button" className={s.quiet} onClick={() => setInside(true)}>Go in anyway</button><Link href="/assemble">Not yet, take me back</Link></div>
    </section>
  );
  return <ChatRoom room={room.slug} title={room.title} question={room.prompts[0]} place={place} />;
}
