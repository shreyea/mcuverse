"use client";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { formatRelease, getFilm } from "@/lib/films";
import { useProfile } from "@/lib/profile";
import type { Room } from "@/lib/rooms";
import { markWatched, useWatched } from "@/lib/watched";
import { Composer } from "./Composer";
import { Rail } from "./Rail";
import { SeatForm } from "./SeatForm";
import { useBoard } from "./useBoard";
import s from "./assemble.module.css";

export function RoomFloor({ room }: { room: Room }) {
  const board = useBoard(room.slug);
  const [inside, setInside] = useState(false);
  const watched = useWatched();
  const { shield } = useProfile();
  const film = room.film ? getFilm(room.film) : null;
  const gate = film && shield && !inside && !watched.includes(film.slug);
  const [ground, ink, accent] = film?.colors ?? ["#0d5c5a", "#ffffff", "#f2b01e"];

  return (
    <main id="main" data-world="assemble" className={s.shop}>
      <header className={s.booth} style={{ "--ground": ground, "--ink": ink, "--accent": accent, "--glyph-accent": accent, "--glyph-ground": ground } as CSSProperties}>
        <div className={s.boothArt} aria-hidden="true"><FilmGlyph slug={film?.slug ?? "avengers"} /></div>
        <div>
          <Link href="/assemble">Back to the shop</Link>
          <h1>{room.title}</h1>
          <p>{film ? `${formatRelease(film.release)}. This booth talks about the whole film, ending included.` : "Any film, any hero. Cover what you’d hate to have spoiled."}</p>
          {film && <Link href={`/timeline#film-${film.slug}`}>Open its file on the timeline</Link>}
        </div>
      </header>
      {gate ? (
        <section className={s.doorway} aria-label="Spoiler warning">
          <h2>Seen it yet?</h2>
          <p>People in here talk freely about <cite>{film.title}</cite>.</p>
          <div className={s.row}><button type="button" onClick={() => markWatched(film.slug)}>I’ve seen it</button><button type="button" className={s.quiet} onClick={() => setInside(true)}>Go in anyway</button><Link href="/assemble">Not yet, take me back</Link></div>
        </section>
      ) : (
        <>
          <p className={s.note} role="status">{board.note}</p>
          <div className={s.counter} data-seated={!!board.who?.seat}>
            {board.who?.seat ? <Composer room={room} act={board.act} /> : <SeatForm who={board.who} act={board.act} />}
            <aside className={s.rules}><h2>On the table</h2><ul>{room.prompts.map((p) => <li key={p}>{p}</li>)}</ul></aside>
          </div>
          <Rail board={board} title="On the rail" />
        </>
      )}
    </main>
  );
}
