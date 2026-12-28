import type { Metadata } from "next";
import { FilmStrip } from "@/components/FilmStrip";
import { Armory } from "@/components/ironman/Armory";
import { Assembly } from "@/components/ironman/Assembly";
import { ReactorLab } from "@/components/ironman/ReactorLab";
import { Snap } from "@/components/ironman/Snap";
import { Debts, Life, Workshop } from "@/components/ironman/StarkFile";
import s from "@/components/ironman/ironman.module.css";
import { Spoiler } from "@/components/Spoiler";
import { SiteFooter } from "@/components/SiteFooter";
import { ironMan as c, listenUrl } from "@/lib/characters";
import { getFilm } from "@/lib/films";

export const metadata: Metadata = { title: "Iron Man", description: "Scroll the blueprint until it suits up. Tony Stark's whole file: his life, 85 suits, AIs, inventions, enemies, and the snap." };

const sketches = [
  // the shell that lands beside him
  <g key="shell"><path d="M60 96h150c40 0 66-20 78-36-12-16-38-36-78-36H60z" /><path d="M60 24L22 6v108l38-18M96 24v72M112 24v72M210 24c-12 22-12 50 0 72M22 60H6" /><path d="M130 66h58" strokeDasharray="6 6" /></g>,
  // the electromagnet and its car battery
  <g key="magnet"><path d="M16 40h110v74H16zM30 40V26h20v14M92 40V26h20v14M16 60h110M34 84h18M43 75v18M90 84h18" /><circle cx="236" cy="62" r="48" /><circle cx="236" cy="62" r="30" /><circle cx="236" cy="62" r="11" /><path d="M40 26C50-4 150-6 196 36M102 26c20-10 60 0 88 24M236 14v18M236 92v18M188 62h18M266 62h18" /></g>,
  // the bank of microphones
  <g key="mics"><path d="M40 118L84 62M128 118l8-60M214 118l-26-60M282 118l-48-52" /><path d="M76 66L62 38c-4-16 18-28 30-14l14 24zM122 58V26c0-18 28-18 28 0v32zM174 62l-10-32c-4-18 22-26 28-8l10 32zM222 70l-6-30c0-18 26-20 30-2l4 26z" /><path d="M66 46l28-14M122 38h28M168 40l28-10M216 50l32-4" /></g>,
];

export default function IronManPage() {
  return (
    <>
      <main id="main" data-world="iron-man">
        <Assembly intro={c.intro} />

        <section className={s.origin} aria-labelledby="origin">
          <h2 id="origin">First draft: a cave, a box of scraps</h2>
          <ol>
            {c.origin.map((o, i) => (
              <li key={o.title}>
                <svg viewBox="0 0 300 124" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{sketches[i]}</svg>
                <h3>{o.title}</h3>
                <p>{o.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <Life />
        <Armory forms={c.forms} />
        <ReactorLab powers={c.powers} />
        <Workshop />

        <section className={s.moments} aria-labelledby="moments">
          <h2 id="moments" className="vh">Key moments</h2>
          <ol>
            {c.moments.map((m) => <li key={m.title}><h3>{m.title}</h3><div><Spoiler film={m.film} about="how this scene goes"><p>{m.text}</p></Spoiler><p className={s.where}>{m.place}, <cite>{getFilm(m.film).title}</cite></p></div></li>)}
          </ol>
        </section>

        <section className={s.circuit} aria-labelledby="people">
          <h2 id="people">Wired to Tony</h2>
          <ul>{c.relationships.map((r) => <li key={r.name}><div><h3>{r.name}</h3><p className={s.role}>{r.role}</p><Spoiler film={r.spoils} about={`how things go with ${r.name}`}><p>{r.text}</p></Spoiler></div></li>)}</ul>
        </section>

        <Debts />
        <Snap />

        <section className={s.garage} aria-labelledby="music">
          <div>
            <h2 id="music">Garage stereo</h2>
            <ol className={s.songs}>
              {c.music.map((m) => (
                <li key={m.title}><a href={listenUrl(m.title, m.artist)} target="_blank" rel="noreferrer"><strong>{m.title}</strong><span>{m.artist}</span><span>{m.text}</span><em>Find on Spotify<span className="vh"> (opens in a new tab)</span></em></a></li>
              ))}
            </ol>
          </div>
          <div>
            <h2>On screen</h2>
            <FilmStrip slugs={c.films} className={s.films} />
          </div>
        </section>
      </main>
      <SiteFooter next={{ href: "/heroes/doctor-strange", label: "Doctor Strange", line: "Next world" }} />
    </>
  );
}
