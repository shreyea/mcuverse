"use client";
import Link from "next/link";
import type { CSSProperties } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { heroLook } from "@/components/profile/heroLook";
import { roster } from "@/lib/characters";
import { films } from "@/lib/films";
import { updateProfile, useProfile } from "@/lib/profile";
import { bigTable } from "@/lib/rooms";
import { Composer } from "./Composer";
import { Rail } from "./Rail";
import { SeatForm } from "./SeatForm";
import { ShopFront, Supper } from "./ShopFront";
import { useBoard } from "./useBoard";
import s from "./assemble.module.css";

const phases = [1, 2, 3, 4, 5, 6] as const;

export function Hall() {
  const board = useBoard();
  const me = useProfile();
  const seat = board.who?.seat;
  return (
    <main id="main" data-world="assemble" className={s.shop}>
      <section className={s.front} aria-labelledby="hall">
        <ShopFront />
        <div className={s.sign}><h1 id="hall">Assemble</h1><p>The fight’s over. Everyone’s hungry. Sit down and talk about it.</p></div>
        <fieldset className={s.table}>
          <legend>Whose side of the table are you on?</legend>
          {roster.map((h, i) => {
            const e = heroLook[h.id], here = me.hero === h.id;
            return (
              <label key={h.id} style={{ "--ink": e.ink, "--ground": e.ground, "--glyph-accent": e.accent, "--glyph-ground": e.ground } as CSSProperties}>
                <input type="radio" name="side" checked={here} onChange={() => updateProfile({ hero: h.id })} />
                <span className={s.chair}><FilmGlyph slug={e.glyph} /></span>
                <span className={s.setting}><Supper kind={i} eaten={here} /></span>
                <span className={s.place}>{h.name}{here && <em>{seat ? seat.name : "You"}</em>}</span>
              </label>
            );
          })}
        </fieldset>
      </section>

      <p className={s.note} role="status">{board.note}</p>
      <div className={s.counter}>
        <SeatForm who={board.who} act={board.act} />
        {seat ? <Composer room={bigTable} act={board.act} /> : <aside className={s.rules}><h2>House rules</h2><ul><li>Argue with the theory, not the person.</li><li>Cover your spoilers. The film came out last week for somebody.</li><li>Ten chairs, one table. Every hero has a fan here.</li><li>Three reports take a ticket down until it’s checked.</li></ul></aside>}
      </div>

      <Rail board={board} title="Fresh on the rail" away />

      <section className={s.menuBoard} aria-labelledby="menu">
        <div className={s.felt}>
          <h2 id="menu">Tonight’s menu</h2>
          <Link href={`/assemble/${bigTable.slug}`} className={s.special}><span>{bigTable.title}</span><em>Anything goes, spoilers covered</em><b>{board.counts[bigTable.slug] ?? 0}<span className="vh"> tickets</span></b></Link>
          <div className={s.courses}>
            {phases.map((p) => (
              <div key={p}>
                <h3>Phase {p}</h3>
                <ul>{films.filter((f) => f.phase === p).map((f) => <li key={f.slug}><Link href={`/assemble/${f.slug}`}><span>{f.title}</span><i /><b>{board.counts[f.slug] ?? 0}<span className="vh"> tickets</span></b></Link></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
