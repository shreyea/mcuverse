import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { FilmStrip } from "@/components/FilmStrip";
import { Spoiler } from "@/components/Spoiler";
import { SiteFooter } from "@/components/SiteFooter";
import { FoldingCity } from "@/components/strange/FoldingCity";
import { Futures } from "@/components/strange/Futures";
import { PortalRoom } from "@/components/strange/PortalRoom";
import { SpellWheel } from "@/components/strange/SpellWheel";
import s from "@/components/strange/strange.module.css";
import { doctorStrange as c, listenUrl } from "@/lib/characters";
import { getFilm } from "@/lib/films";

export const metadata: Metadata = { title: "Doctor Strange", description: "Fold New York, draw a circle and step through. Stephen Strange's relics, spells, people and music." };

const relics = [
  // Cloak of Levitation
  <g key="cloak"><path fill="#a3242a" d="M62 44c-14 40-40 150-46 196 30-18 44 14 66-6 14 20 34 20 48 0 22 20 36-12 66 6-6-46-32-156-46-196-26 22-62 22-88 0z" /><path fill="#6d1219" d="M100 60c4 60 0 130-18 174 14 20 34 20 48 0 -14-44-22-114-30-174z" /><path fill="#c8353a" d="M62 44C52 26 44 18 32 14c6 26 16 48 34 58 20 10 48 10 68 0 18-10 28-32 34-58-12 4-20 12-30 30-26 22-50 22-76 0z" /><path d="M40 210l20-120M160 210L140 90" stroke="#ffb04f" strokeWidth="4" fill="none" /><circle cx="70" cy="62" r="8" fill="#ffb04f" /><circle cx="130" cy="62" r="8" fill="#ffb04f" /></g>,
  // Eye of Agamotto
  <g key="eye"><path d="M20 20C40 60 60 78 74 88M180 20c-20 40-40 58-54 68" stroke="#b9853a" strokeWidth="7" fill="none" /><circle cx="100" cy="146" r="80" fill="#c9963f" /><circle cx="100" cy="146" r="80" fill="none" stroke="#6b4512" strokeWidth="5" /><path fill="#6b4512" d="M28 146c34-52 110-52 144 0-34 52-110 52-144 0z" /><path fill="#e4bd68" d="M40 146c28-40 92-40 120 0-28 40-92 40-120 0z" /><circle cx="100" cy="146" r="27" fill="#0c4a34" /><circle cx="100" cy="146" r="18" fill="#4df09a" /><circle cx="94" cy="139" r="6" fill="#eafff2" /></g>,
  // Sling ring
  <g key="ring"><rect x="16" y="120" width="168" height="62" rx="31" fill="#c9963f" stroke="#6b4512" strokeWidth="5" /><circle cx="62" cy="151" r="22" fill="#e8d8b4" stroke="#6b4512" strokeWidth="5" /><circle cx="138" cy="151" r="22" fill="#e8d8b4" stroke="#6b4512" strokeWidth="5" /><path fill="#e4bd68" stroke="#6b4512" strokeWidth="5" d="M46 120c4-24 26-34 54-34s50 10 54 34z" /><path d="M66 108c20-10 48-10 68 0" stroke="#6b4512" strokeWidth="4" fill="none" /></g>,
  // Darkhold
  <g key="book"><path fill="#17110f" d="M26 30h134l18 14v186H40l-14-12z" /><path fill="#d8c7a0" d="M40 218h132v10H42z" /><path fill="#2d211d" d="M26 30h134v188H26z" /><path d="M42 46h102v156H42z" fill="none" stroke="#8a6a52" strokeWidth="4" /><path d="M93 66l32 58-32 58-32-58z" fill="none" stroke="#b7433a" strokeWidth="5" /><circle cx="93" cy="124" r="11" fill="#b7433a" /><path fill="#8a6a52" d="M152 70h26v18h-26zM152 160h26v18h-26z" /></g>,
];

export default function DoctorStrangePage() {
  return (
    <>
      <main id="main" data-world="doctor-strange">
        <FoldingCity intro={c.intro} realName={c.realName} />

        <section className={s.origin} aria-labelledby="origin">
          <h2 id="origin" className="vh">Origin</h2>
          {/* A steady line, a crash, a tremor, and at last a circle. */}
          <svg viewBox="0 0 1440 240" preserveAspectRatio="xMidYMid meet" className={s.tremor} aria-hidden="true">
            <path pathLength="1" d="M0 120H410l10-14 8 26 12-94 16 178 14-120 10 48 8-24H560l8-12 9 24 9-28 10 32 9-26 9 20 9-30 10 34 9-26 9 22 9-26 10 26 9-20 9 16 10-22 9 24 9-18 9 12 10-14 9 14 9-10 10 10 9-8 40 0 100 0C1000 120 1040 220 1160 220a100 100 0 10-100-100" />
          </svg>
          <ol>{c.origin.map((o) => <li key={o.title}><h3>{o.title}</h3><p>{o.text}</p></li>)}</ol>
        </section>

        <PortalRoom moments={c.moments} />
        <SpellWheel powers={c.powers} />

        <section className={s.relics} aria-labelledby="relics">
          <h2 id="relics">Handle with care</h2>
          <ul>
            {c.forms.map((f, i) => (
              <li key={f.id}><svg viewBox="0 0 200 250" aria-hidden="true">{relics[i]}</svg><h3>{f.name}</h3><Spoiler film={f.spoils} about="what becomes of it"><p>{f.text}</p></Spoiler><p className={s.where}>First seen in <cite>{getFilm(f.film).title}</cite></p></li>
            ))}
          </ul>
        </section>

        <Futures />

        <section className={s.orbit} aria-labelledby="people">
          <h2 id="people">In his orbit</h2>
          <ul>{c.relationships.map((r, i) => <li key={r.name} style={{ "--i": i } as CSSProperties}><h3>{r.name}</h3><p className={s.role}>{r.role}</p><Spoiler film={r.spoils} about={`how things go with ${r.name}`}><p>{r.text}</p></Spoiler></li>)}</ul>
        </section>

        <section className={s.music} aria-labelledby="music">
          <div className={s.record} aria-hidden="true"><i /></div>
          <div>
            <h2 id="music">He knows the year of every one</h2>
            <ol>
              {c.music.map((m) => (
                <li key={m.title}><a href={listenUrl(m.title, m.artist)} target="_blank" rel="noreferrer"><strong>{m.title}</strong><span>{m.artist}</span><span>{m.text}</span><em>Find on Spotify<span className="vh"> (opens in a new tab)</span></em></a></li>
              ))}
            </ol>
          </div>
        </section>

        <section className={s.screen} aria-labelledby="films">
          <h2 id="films">On screen</h2>
          <FilmStrip slugs={c.films} className={s.films} />
        </section>
      </main>
      <SiteFooter next={{ href: "/heroes/spider-man", label: "Spider-Man", line: "Next world" }} />
    </>
  );
}
