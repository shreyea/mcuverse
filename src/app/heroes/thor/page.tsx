import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { FilmStrip } from "@/components/FilmStrip";
import { SiteFooter } from "@/components/SiteFooter";
import { Spoiler } from "@/components/Spoiler";
import { Bridge } from "@/components/thor/Bridge";
import { Forge } from "@/components/thor/Forge";
import { boss, picture, Runes, weave } from "@/components/thor/Pictures";
import { Stones } from "@/components/thor/Stones";
import { ThorHero } from "@/components/thor/ThorHero";
import s from "@/components/thor/thor.module.css";
import { foes, life, lifts } from "@/lib/asgard";
import { listenUrl, thor as c } from "@/lib/characters";
import { getFilm } from "@/lib/films";

export const metadata: Metadata = { title: "Thor", description: "Call the hammer out of the rock and bring down the storm. Thor's fifteen hundred years, his weapons, his family and everyone who tried to lift it." };
const paints = [["#2f5a3a", "#e3c04c"], ["#8a6a1f", "#f1e6c8"], ["#e6d9b4", "#2c5c86"], ["#1f4468", "#f1e6c8"], ["#e9e4d6", "#1f4468"], ["#4c7a35", "#221d3f"], ["#c4622b", "#241c1a"], ["#c79a2e", "#3a1d12"], ["#a5301f", "#f3dfa8"]];

export default function ThorPage() {
  return (
    <>
      <main id="main" data-world="thor">
        <ThorHero intro={c.intro} />

        <section className={s.origin} aria-labelledby="origin">
          <h2 id="origin">How to lose a hammer</h2>
          <ol>{c.origin.map((o, i) => <li key={o.title}><div className={s.slab}><svg viewBox="0 0 360 310" aria-hidden="true">{picture[i]}</svg><Runes text={o.title} className={s.runes} /></div><h3>{o.title}</h3><p>{o.text}</p></li>)}</ol>
        </section>

        <section className={s.saga} aria-labelledby="saga">
          <div className={s.sagaHead}><h2 id="saga">Fifteen hundred years, abridged</h2><p>Norse stones told a life along the back of a serpent. This is his.</p></div>
          <div className={s.serpent}>
            <svg viewBox="0 0 200 190" className={s.jaw} aria-hidden="true"><path d="M70 190C70 150 40 130 40 88C40 44 70 14 112 14C150 14 176 36 186 66L150 70L184 92C168 112 140 116 120 108C126 132 130 158 130 190Z" /><circle cx="112" cy="56" r="13" /><path d="M150 70L112 84M60 40C40 26 24 30 10 14M52 56C32 48 18 56 4 46" fill="none" strokeWidth="8" /></svg>
            <ol>{life.map((l) => <li key={l.title}><div><Runes text={l.title} className={s.runes} /><p className={s.year}>{l.year}</p><h3>{l.title}</h3><Spoiler film={l.spoils} about="this chapter of his life"><p>{l.text}</p></Spoiler></div></li>)}</ol>
            <svg viewBox="0 0 200 120" className={s.tail} aria-hidden="true"><path d="M70 0C70 50 100 60 96 86C94 100 80 104 74 96C70 90 76 84 82 88C80 70 60 60 60 0ZM70 0H130C130 60 112 70 100 112C88 118 74 112 74 96C92 80 70 40 70 0Z" /></svg>
          </div>
        </section>

        <Forge forms={c.forms} />
        <Stones powers={c.powers} />

        <section className={s.lifts} aria-labelledby="lifts">
          <div className={s.liftsHead}><h2 id="lifts">How far did it move?</h2><p>A full record of people other than Thor picking up Mjolnir, or saying they were about to.</p></div>
          <ol>{lifts.map((l) => <li key={l.who} style={{ "--lift": l.lift / 100 } as CSSProperties}><Spoiler film={l.spoils ? l.film : undefined} about="who tries next, and whether it moves"><div className={s.try}><i aria-hidden="true"><svg viewBox="0 0 60 90"><path d="M4 56L11 48H49L56 56V80L49 88H11L4 80ZM26 48V10H34V48ZM22 4H38V11H22Z" /></svg></i><h3>{l.who}</h3><p className={s.how}>{l.how}</p><p>{l.text}</p><p className={s.where}><cite>{getFilm(l.film).title}</cite></p></div></Spoiler></li>)}</ol>
        </section>

        <section className={s.cloth} aria-labelledby="moments">
          <h2 id="moments">The long tapestry</h2>
          <div className={s.loom} role="region" aria-label="Key moments, a strip that scrolls sideways" tabIndex={0}>
            <ol>{c.moments.map((m, i) => <li key={m.title}><div className={s.wool}><svg viewBox="0 0 440 300" aria-hidden="true">{weave[i]}</svg></div><div className={s.hem}><h3>{m.title}</h3><Spoiler film={m.film} about="how this scene goes"><p>{m.text}</p></Spoiler><p className={s.where}>{m.place}, <cite>{getFilm(m.film).title}</cite></p></div></li>)}</ol>
          </div>
        </section>

        <section className={s.ship} aria-labelledby="people">
          <h2 id="people">Everyone in the boat</h2>
          <div className={s.sail} aria-hidden="true"><svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax meet"><path d="M592 0H608V300H592Z" fill="#3a2415" /><path d="M330 26H870V34H330Z" fill="#3a2415" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${340 + i * 58} 34H${398 + i * 58}Q${402 + i * 60} 150 ${392 + i * 58 + (i - 4) * 5} 262H${334 + i * 58 + (i - 4) * 5}Q${344 + i * 60} 150 ${340 + i * 58} 34Z`} fill={i % 2 ? "#ece0c2" : "#a5301f"} />)}</svg></div>
          <ul>{c.relationships.map((r, i) => <li key={r.name}><svg viewBox="0 0 120 120" className={s.shield} aria-hidden="true"><circle cx="60" cy="60" r="57" fill={paints[i][0]} stroke="#2b2420" strokeWidth="6" /><path d="M42 6V114M60 3V117M78 6V114" stroke="#0003" strokeWidth="2" /><g transform="translate(18 18) scale(.84)" fill={paints[i][1]}>{boss[i]}</g></svg><h3>{r.name}</h3><p className={s.role}>{r.role}</p><Spoiler film={r.spoils} about={`how things go with ${r.name}`}><p>{r.text}</p></Spoiler></li>)}</ul>
        </section>

        <section className={s.foes} aria-labelledby="foes">
          <h2 id="foes">Picked a fight with a god</h2>
          <ol>{foes.map((f) => <li key={f.name}><Runes text={f.name} className={s.runes} /><h3>{f.name}</h3><p><span>Wanted</span> {f.wants}.</p><Spoiler film={f.spoils ? f.film : undefined} about={`what became of ${f.name}`}><p><span>Got</span> {f.end}</p></Spoiler><p className={s.where}><cite>{getFilm(f.film).title}</cite></p></li>)}</ol>
        </section>

        <Bridge />

        <section className={s.stone} aria-labelledby="stone">
          <div className={s.embers} aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-(i * 1.7) % 12}s`, "--drift": `${((i * 53) % 90) - 45}px` } as CSSProperties} />)}</div>
          <h2 id="stone">The newest stone</h2>
          <Spoiler film="doomsday" about="where Thor is now">
            <div className={s.memorial}><Runes text="thor odinson" className={s.runes} /><p>This stone is for Thor, son of Odin and Frigga, brother of Loki, friend of the rabbit.</p><p>He spent a long time asking whether he was worthy. He had the answer at the end, and he still stopped, because he thought he saw a friend.</p><p>Heimdall keeps the gate where he is now.</p><Runes text="worthy" className={s.runes} /></div>
          </Spoiler>
        </section>

        <section className={s.hall} aria-labelledby="music">
          <div><h2 id="music">Songs for the mead hall</h2><ol>{c.music.map((m) => <li key={m.title}><a href={listenUrl(m.title, m.artist)} target="_blank" rel="noreferrer"><strong>{m.title}</strong><span>{m.artist}. {m.text}</span><em>Find on Spotify<span className="vh"> (opens in a new tab)</span></em></a></li>)}</ol></div>
          <div><h2>On screen</h2><FilmStrip slugs={c.films} className={s.films} /></div>
        </section>
      </main>
      <SiteFooter next={{ href: "/heroes/iron-man", label: "Iron Man", line: "Next world" }} />
    </>
  );
}
