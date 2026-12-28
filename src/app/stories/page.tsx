import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { FilmGlyph } from "@/components/FilmGlyph";
import { heroLook } from "@/components/profile/heroLook";
import { SiteFooter } from "@/components/SiteFooter";
import { Spoiler } from "@/components/Spoiler";
import { Issue } from "@/components/stories/Issue";
import s from "@/components/stories/stories.module.css";
import { roster } from "@/lib/characters";
import { films, getFilm } from "@/lib/films";
import { doors, lives, primer, stories } from "@/lib/stories";

export const metadata: Metadata = { title: "The newsstand", description: "The whole Marvel story in two minutes, then every film and every hero, told simply with the endings covered." };
const phases = [1, 2, 3, 4, 5, 6] as const, words = ["One", "Two", "Three", "Four", "Five", "Six"], strip = ["avengers", "iron-man", "winter-soldier", "infinity-war", "age-of-ultron", "endgame", "multiverse-of-madness", "doomsday"];
const eras = ["They meet", "Things get complicated", "Everything leads to Thanos", "After the snap", "The multiverse opens", "The worlds collide"];

/** Columns left over on the last row, for the era card to fill. */
const rest = (n: number, columns: number) => columns - (n % columns);

export default function StoriesPage() {
  return (
    <>
      <main id="main" data-world="stories" className={s.stand}>
        <header className={s.top}>
          <h1>Never seen one? Start here. Seen them all? Prove it.</h1>
          <div className={s.fan} aria-hidden="true">{["ragnarok", "no-way-home", "black-panther", "guardians", "iron-man"].map((f, i) => <span key={f} style={{ "--n": i - 2 } as CSSProperties}><Issue film={getFilm(f)} /></span>)}</div>
          <p>Every film and every hero, told in plain words. Endings stay covered until you lift the cover yourself.</p>
        </header>

        <section className={s.primer} aria-labelledby="primer">
          <h2 id="primer">The whole thing in two minutes</h2>
          <ol>{primer.map((p, i) => { const f = getFilm(strip[i]); return (
            <li key={p.title} style={{ "--g": f.colors[0], "--i": f.colors[1], "--glyph-accent": f.colors[2], "--glyph-ground": f.colors[0] } as CSSProperties}>
              <i aria-hidden="true"><FilmGlyph slug={strip[i]} /></i><div><h3>{p.title}</h3><Spoiler film={p.spoils} about="where the big story goes"><p>{p.text}</p></Spoiler></div>
            </li>); })}</ol>
        </section>

        <section className={s.doors} aria-labelledby="doors">
          <h2 id="doors">What sort of evening is it?</h2>
          <ul>{doors.map((d) => <li key={d.name}><h3>{d.name}</h3><p>{d.line}</p><div className={s.bundle}>{d.films.map((f) => <Issue key={f} film={getFilm(f)} />)}</div></li>)}</ul>
        </section>

        <section className={s.heroes} aria-labelledby="heroes">
          <h2 id="heroes">Follow one person</h2>
          <ul>{roster.map((h) => { const l = heroLook[h.id]; return (
            <li key={h.id}><Link href={`/stories/heroes/${h.id}`} style={{ "--g": l.ground, "--i": l.ink, "--glyph-accent": l.accent, "--glyph-ground": l.ground } as CSSProperties}>
              <i aria-hidden="true"><FilmGlyph slug={l.glyph} /></i><strong style={{ fontFamily: l.font }}>{h.name}</strong><span>{lives.find((x) => x.id === h.id)?.line}</span></Link></li>); })}</ul>
        </section>

        <section className={s.rack} aria-labelledby="rack">
          <h2 id="rack">Every film</h2>
          {phases.map((n) => { const list = films.filter((f) => f.phase === n); return <div key={n} className={s.shelf}><ul><li className={s.era} data-full={list.length % 6 === 0 || undefined} style={{ "--c6": rest(list.length, 6), "--c4": rest(list.length, 4), "--c2": rest(list.length, 2) } as CSSProperties}><h3>{eras[n - 1]}</h3><span>Phase {words[n - 1]}, {list.length}{"\u00a0"}films</span></li>{list.map((f) => <li key={f.slug}><Issue film={f} line={stories[f.slug].pitch} /></li>)}</ul></div>; })}
        </section>
      </main>
      <SiteFooter next={{ href: "/quiz", label: "The time loop", line: "Read enough? See what stuck" }} />
    </>
  );
}
