import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { FilmStrip } from "@/components/FilmStrip";
import { Clap } from "@/components/hulk/Clap";
import { HulkHero } from "@/components/hulk/HulkHero";
import { Lullaby } from "@/components/hulk/Lullaby";
import { Flask, origin, washing } from "@/components/hulk/Pictures";
import { PunyGod } from "@/components/hulk/PunyGod";
import s from "@/components/hulk/hulk.module.css";
import { SiteFooter } from "@/components/SiteFooter";
import { Spoiler } from "@/components/Spoiler";
import { hulk as c, listenUrl } from "@/lib/characters";
import { getFilm } from "@/lib/films";
import { bouts, damages, life } from "@/lib/gamma";

export const metadata: Metadata = { title: "Hulk", description: "158 days without incident, until you scroll. Bruce Banner's whole story, everything the Hulk has broken, and one very puny god." };
const noise = ["KRAK!", "THOOM!", "KLANG!", "SPLAT.", "no.", "SNAP!"], calm = [96, 2, 92, 40, 30, 58, 74, 48, 84];
/** One stretch of the printout: flat, then a beat as tall as the day was bad. */
const trace = (bpm: number) => { const k = (bpm - 40) / 180; return `M0 60H${70 - k * 20}l8-${8 + k * 6} 8 ${8 + k * 6}h10l8-${14 + k * 40} 10 ${22 + k * 72} 9-${10 + k * 38} 6 ${2 + k * 6}h12l9-${8 + k * 8} 9 ${8 + k * 8}H240`; };

export default function HulkPage() {
  return (
    <>
      <main id="main" data-world="hulk">
        <HulkHero intro={c.intro} />

        <section className={s.origin} aria-labelledby="origin">
          <h2 id="origin">How it got out</h2>
          <ol>{c.origin.map((o, i) => <li key={o.title}><div className={s.panel}><svg viewBox="0 0 420 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{origin[i]}</svg></div><h3>{o.title}</h3><p>{o.text}</p></li>)}</ol>
        </section>

        <section className={s.slam} aria-labelledby="slam">
          <div className={s.slamHead}><h2 id="slam">Stark Tower, 2012</h2><p>Loki has just explained that he is a god. You are holding his ankle.</p></div>
          <Spoiler film="avengers" about="how Loki’s speech is received"><PunyGod /></Spoiler>
        </section>

        <section className={s.pulse} aria-labelledby="pulse">
          <div className={s.pulseHead}><h2 id="pulse">Two lives, one heartbeat</h2><p>Over 200, and it’s somebody else’s story.</p></div>
          <ol>{life.map((l) => <li key={l.title} data-hot={l.bpm >= 190 || undefined}><svg viewBox="0 0 240 120" preserveAspectRatio="none" aria-hidden="true"><path d={trace(l.bpm)} /></svg><p className={s.rate}><b>{l.bpm}</b><span className="vh"> beats a minute</span></p><div><p className={s.year}>{l.year}</p><h3>{l.title}</h3><Spoiler film={l.spoils} about="this chapter of his life"><p>{l.text}</p></Spoiler></div></li>)}</ol>
        </section>

        <section className={s.line} aria-labelledby="gear">
          <h2 id="gear">What was left of the outfit</h2>
          <div className={s.rope} role="region" aria-label="His clothes, on a washing line that scrolls sideways" tabIndex={0}>
            <ul>{c.forms.map((f, i) => <li key={f.id} style={{ "--late": `${-i * 0.7}s` } as CSSProperties}><div className={s.hung}><i /><i /><svg viewBox="0 -8 240 264" aria-hidden="true">{washing[f.id]}</svg></div><h3>{f.name}</h3><Spoiler film={f.spoils} about="when he wore this"><p>{f.text}</p></Spoiler><p className={s.where}><cite>{getFilm(f.film).title}</cite></p></li>)}</ul>
          </div>
        </section>

        <Clap powers={c.powers} />

        <section className={s.loud} aria-labelledby="moments">
          <h2 id="moments">Six noises he has made</h2>
          <ol>{c.moments.map((m, i) => <li key={m.title}><p className={s.noise} aria-hidden="true">{noise[i]}</p><div><h3>{m.title}</h3><Spoiler film={m.film} about="how this scene goes"><p>{m.text}</p></Spoiler><p className={s.where}>{m.place}, <cite>{getFilm(m.film).title}</cite></p></div></li>)}</ol>
        </section>

        <Lullaby />

        <section className={s.lab} aria-labelledby="people">
          <div className={s.labHead}><h2 id="people">Effect on the subject</h2><p>Nine people, tested. A full flask means a calmer Hulk.</p></div>
          <ul>{c.relationships.map((r, i) => <li key={r.name}><Flask calm={calm[i]} id={`flask-${i}`} /><div><h3>{r.name}</h3><p className={s.role}>{r.role}</p><Spoiler film={r.spoils} about={`how things go with ${r.name}`}><p>{r.text}</p></Spoiler></div></li>)}</ul>
        </section>

        <section className={s.arena} aria-labelledby="bouts">
          <div className={s.board}><h2 id="bouts">Tonight’s champion</h2><p>His full record, kept by someone in Sakaar who was very fond of him.</p>
            <ol>{bouts.map((b) => <li key={b.who}><h3>{b.who}</h3><p className={s.place}>{b.where}, <cite>{getFilm(b.film).title}</cite></p><Spoiler film={b.spoils ? b.film : undefined} about={`who won against ${b.who}`}><p className={s.score} data-score={b.score}>{b.score}</p><p>{b.text}</p></Spoiler></li>)}</ol></div>
        </section>

        <section className={s.bill} aria-labelledby="bill">
          <div className={s.sheet}>
            <h2 id="bill">Invoice</h2><p>For the attention of Dr B. Banner. Please read before breaking anything else.</p>
            <ul>{damages.map((d) => <li key={d.item}><Spoiler film={d.spoils ? d.film : undefined} about="something else he broke"><p><b>{d.item}</b><span>{d.excuse}</span></p></Spoiler></li>)}</ul>
            <p className={s.due}>Total due<b>Sorry</b></p>
          </div>
        </section>

        <section className={s.road} aria-labelledby="music">
          <i className={s.tarmac} aria-hidden="true" />
          <div><h2 id="music">Songs for walking away to</h2><ol>{c.music.map((m) => <li key={m.title}><a href={listenUrl(m.title, m.artist)} target="_blank" rel="noreferrer"><strong>{m.title}</strong><span>{m.artist}. {m.text}</span><em>Find on Spotify<span className="vh"> (opens in a new tab)</span></em></a></li>)}</ol></div>
          <div><h2>On screen</h2><FilmStrip slugs={c.films} className={s.films} /></div>
        </section>
      </main>
      <SiteFooter next={{ href: "/heroes/iron-man", label: "Iron Man", line: "Next world" }} />
    </>
  );
}
