import type { Metadata } from "next";
import { PosterHero } from "@/components/cap/PosterHero";
import { ShieldRack } from "@/components/cap/ShieldRack";
import { ThrowRoom } from "@/components/cap/ThrowRoom";
import s from "@/components/cap/cap.module.css";
import { FilmStrip } from "@/components/FilmStrip";
import { SiteFooter } from "@/components/SiteFooter";
import { Spoiler } from "@/components/Spoiler";
import { captainAmerica as c, listenUrl } from "@/lib/characters";
import { getFilm } from "@/lib/films";

export const metadata: Metadata = { title: "Captain America", description: "A wall of 1940s posters and a shield that comes back. Steve Rogers' shields, people and music." };

const posters = [
  // a height chart, a boot and a rejection stamp
  <g key="4f"><path fill="#e7d3a0" d="M0 0h360v300H0z" /><path stroke="#3a2a1c" strokeWidth="4" d="M60 30v250M60 50h40M60 90h24M60 130h40M60 170h24M60 210h40M60 250h24" /><path fill="#23395f" d="M150 284v-84l-10-6 4-50 24-12h24l24 12 4 50-10 6v84h-26v-56h-8v56z" /><circle cx="180" cy="108" r="21" fill="#c98f63" /><path fill="#6b4425" d="M158 104c0-26 44-26 44 0-10-10-30-10-44 0z" /><g transform="rotate(-14 260 150)" fill="none" stroke="#b3261e"><path strokeWidth="8" d="M206 102h112v92H206z" /><path strokeWidth="13" d="M224 122v28h34M250 118v60M280 178v-56h28M280 148h22" /></g></g>,
  // the chamber, vita-rays and dials
  <g key="rebirth"><path fill="#14284e" d="M0 0h360v300H0z" /><path fill="#efd98f" d="M180 150L0 40V0h60zM180 150L120 0h50zM180 150L230 0h60zM180 150L360 30v70zM180 150l180 40v70zM180 150L0 130v70z" opacity=".85" /><rect x="120" y="36" width="120" height="240" rx="58" fill="#8e99a6" /><rect x="138" y="58" width="84" height="196" rx="42" fill="#fff6cf" /><path fill="#b9632b" d="M158 254v-70l-12-8 6-54 28-14 28 14 6 54-12 8v70z" /><circle cx="180" cy="92" r="17" fill="#b9632b" /><g fill="#efe0b8" stroke="#0c1730" strokeWidth="5"><circle cx="58" cy="236" r="28" /><circle cx="304" cy="236" r="28" /></g><path stroke="#b3261e" strokeWidth="6" d="M58 236l14-18M304 236l-18-10" /></g>,
  // the bond show
  <g key="show"><path fill="#b3261e" d="M0 0h360v300H0z" /><path fill="#efe0b8" d="M180 300L60 0h50zM180 300L150 0h60zM180 300L250 0h50zM180 300L360 60v70zM180 300L0 130V60z" /><path fill="#5e1210" d="M0 0h70c0 90-20 190-70 240zM360 0h-70c0 90 20 190 70 240z" /><path fill="#1c3158" d="M0 256h360v44H0z" /><g fill="#efe0b8"><circle cx="30" cy="256" r="9" /><circle cx="80" cy="256" r="9" /><circle cx="130" cy="256" r="9" /><circle cx="180" cy="256" r="9" /><circle cx="230" cy="256" r="9" /><circle cx="280" cy="256" r="9" /><circle cx="330" cy="256" r="9" /></g><path fill="#1c3158" d="M152 246v-70l-34-46 12-12 38 30h24l44-44 12 12-40 60v70h-22v-44h-12v44z" /><circle cx="180" cy="124" r="19" fill="#c98f63" /><path fill="#1c3158" d="M160 122c0-28 40-28 40 0z" /><path fill="#a81c20" stroke="#efe0b8" strokeWidth="5" d="M86 66q26-6 52 0c6 34-6 56-26 68-20-12-32-34-26-68z" /></g>,
];
const frames = [
  <path key="g" fill="currentColor" d="M88 40h44v14H88zM132 44l44-10 6 12-50 16zM74 62h72c26 22 34 48 34 72 0 40-30 62-70 62s-70-22-70-62c0-24 8-50 34-72zM52 104h116v8H52zM42 140h136v8H42zM86 62h8v134h-8zM126 62h8v134h-8z" />,
  <path key="p" fill="currentColor" d="M20 60l150 62 26-34 14 6-10 46-60 24-26 40-14-2 6-34-62-18 8-14 44-2L16 74zM10 196q20-14 40 0t40 0 40 0 40 0 40 0v14H10z" />,
  <path key="e" fill="currentColor" d="M30 20h160v190H30zM44 34v176h62V34zM114 34v176h62V34zM52 52h46v10H52zM122 52h46v10h-46zM200 90l12 18h-24zM200 146l12-18h-24z" fillRule="evenodd" />,
  <path key="h" fill="currentColor" d="M14 70l36-26h120l36 26-30 24H44zM32 26h44v8H32zM144 26h44v8h-44zM96 94h28l-6 34h-16zM60 130l20 14-14 22 24-6 4 30 16-24 20 26-4-32 30 6-22-18 24-18-32 4-8-18-16 18z" />,
  <path key="w" fill="currentColor" d="M50 34h120v62H50zM98 96h24v84H98zM92 180h36v14H92zM10 24l26 30-12 4 20 34-34-30 12-4zM210 24l-26 30 12 4-20 34 34-30-12-4z" />,
  <path key="d" fill="currentColor" d="M46 128h128v66H46zM98 40h24v88H98zM92 28h36v14H92zM18 204h184v8H18zM30 110l-14-26 22 14zM190 110l14-26-22 14z" />,
];

export default function CaptainAmericaPage() {
  return (
    <>
      <main id="main" data-world="captain-america">
        <PosterHero intro={c.intro} />

        <section className={s.origin} aria-labelledby="origin">
          <h2 id="origin">Not a perfect soldier</h2>
          <ol>{c.origin.map((o, i) => <li key={o.title}><svg viewBox="0 0 360 300" aria-hidden="true">{posters[i]}</svg><h3>{o.title}</h3><p>{o.text}</p></li>)}</ol>
        </section>

        <ShieldRack forms={c.forms} />
        <ThrowRoom powers={c.powers} />

        <section className={s.newsreel} aria-labelledby="moments">
          <h2 id="moments">The newsreel</h2>
          <ol>{c.moments.map((m, i) => <li key={m.title}><svg viewBox="0 0 220 220" aria-hidden="true">{frames[i]}</svg><div><h3>{m.title}</h3><Spoiler film={m.film} about="how this scene goes"><p>{m.text}</p></Spoiler><p className={s.where}>{m.place}, <cite>{getFilm(m.film).title}</cite></p></div></li>)}</ol>
        </section>

        <section className={s.tags} aria-labelledby="people">
          <h2 id="people">The ones he carries</h2>
          <ul>{c.relationships.map((r) => <li key={r.name}><h3>{r.name}</h3><p className={s.role}>{r.role}</p><Spoiler film={r.spoils} about={`how things go with ${r.name}`}><p>{r.text}</p></Spoiler></li>)}</ul>
        </section>

        <section className={s.notes} aria-labelledby="music">
          <div className={s.notebook}>
            <h2 id="music">Things to catch up on</h2>
            <ol>{c.music.map((m) => <li key={m.title}><a href={listenUrl(m.title, m.artist)} target="_blank" rel="noreferrer"><strong>{m.title}</strong><span>{m.artist}. {m.text}</span><em>Find on Spotify<span className="vh"> (opens in a new tab)</span></em></a></li>)}</ol>
          </div>
          <div>
            <h2>On screen</h2>
            <FilmStrip slugs={c.films} className={s.films} />
          </div>
        </section>
      </main>
      <SiteFooter next={{ href: "/heroes/thor", label: "Thor", line: "Next world" }} />
    </>
  );
}
