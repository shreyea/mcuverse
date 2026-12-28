import type { Metadata } from "next";
import { FilmStrip } from "@/components/FilmStrip";
import { SiteFooter } from "@/components/SiteFooter";
import { Spoiler } from "@/components/Spoiler";
import { SwingHero } from "@/components/spider/SwingHero";
import { Wardrobe } from "@/components/spider/Wardrobe";
import { WebWall } from "@/components/spider/WebWall";
import s from "@/components/spider/spider.module.css";
import { listenUrl, spiderMan as c } from "@/lib/characters";
import { getFilm } from "@/lib/films";

export const metadata: Metadata = { title: "Spider-Man", description: "Swing down an avenue at sunset. Peter Parker's suits, powers, people and music." };

const panels = [
  // the sofa in Queens: a window, a lamp and a visitor's sunglasses on the table
  <g key="queens"><path fill="#2b1a55" d="M0 0h400v300H0z" /><path fill="#ff9a56" d="M40 24h140v150H40z" /><path fill="#c8304e" d="M40 124l30-34v20h26V74h30v46h20V96h34v78H40z" /><path stroke="#0b0820" strokeWidth="8" fill="none" d="M40 24h140v150H40zM110 24v150M40 98h140" /><path fill="#ffe14a" d="M286 40h62l22 62H264z" /><path fill="#0b0820" d="M312 102h10v80h-10z" /><path fill="#ffe14a55" d="M264 102h106l40 198H214z" /><path fill="#c8141f" d="M20 214c0-20 16-30 36-30h190c22 0 36 12 36 30v86H20z" /><path fill="#8d0d17" d="M20 246h262v54H20z" /><path fill="none" stroke="#0b0820" strokeWidth="7" d="M306 262h28m20 0h28M334 262q10-8 20 0" /><ellipse cx="320" cy="266" rx="17" ry="12" fill="#0b0820" /><ellipse cx="368" cy="266" rx="17" ry="12" fill="#0b0820" /></g>,
  // the airport: a control tower, a jet and a stolen shield
  <g key="airport"><path fill="#7fc4ff" d="M0 0h400v300H0z" /><path fill="#dff1ff" d="M0 190c60-30 90-10 130-24s70-34 120-14 90 0 150-14v80H0z" /><path fill="#6d7686" d="M0 216h400v84H0z" /><path stroke="#fff" strokeWidth="6" strokeDasharray="40 26" d="M0 262h400" /><path fill="#0b0820" d="M52 74h70l-12 40H64zM74 114h26v104H74z" /><path fill="#ffe14a" d="M60 82h54l-6 22H66z" /><path fill="#fff" stroke="#0b0820" strokeWidth="6" d="M176 206c60-26 130-30 206-26l14-46 22 2-8 66-30 18H190z" /><path fill="#c8141f" stroke="#0b0820" strokeWidth="6" d="M268 200l-40 40h34l54-42z" /><g transform="translate(196 96) rotate(-18)"><ellipse rx="62" ry="50" fill="#c8141f" stroke="#0b0820" strokeWidth="6" /><ellipse rx="46" ry="37" fill="#fff" /><ellipse rx="31" ry="25" fill="#c8141f" /><ellipse rx="17" ry="14" fill="#1450c4" /></g><path stroke="#fff" strokeWidth="5" fill="none" d="M196 96C250 40 320 20 400 6" /></g>,
  // the fire escape, a churro and the elevated train
  <g key="street"><path fill="#ffb45e" d="M0 0h400v300H0z" /><path fill="#c8304e" d="M230 0h170v300H230z" /><path fill="#8d1f3c" d="M250 20h44v60h-44zM326 20h44v60h-44zM250 120h44v60h-44zM326 120h44v60h-44zM250 220h44v60h-44zM326 220h44v60h-44z" /><path stroke="#0b0820" strokeWidth="7" fill="none" d="M222 96h178M222 196h178M222 72h178M222 172h178M232 72v24M262 72v24M292 72v24M322 72v24M352 72v24M382 72v24M232 172v24M262 172v24M292 172v24M322 172v24M352 172v24M382 172v24M370 196L292 96" /><path fill="#2b1a55" d="M0 176h222v18H0zM24 194h16v106H24zM150 194h16v106h-16z" /><path fill="#dfe4ec" stroke="#0b0820" strokeWidth="6" d="M-10 118h196v56H-10z" /><path fill="#1450c4" d="M8 130h34v22H8zM54 130h34v22H54zM100 130h34v22h-34zM146 130h28v22h-28z" /><path stroke="#8a4a18" strokeWidth="26" strokeLinecap="round" d="M70 268l96-42" /><path stroke="#e9a24c" strokeWidth="17" strokeLinecap="round" d="M70 268l96-42" /><path stroke="#fff" strokeWidth="4" strokeDasharray="2 11" strokeLinecap="round" d="M70 264l96-42" /></g>,
];

export default function SpiderManPage() {
  return (
    <>
      <main id="main" data-world="spider-man">
        <SwingHero intro={c.intro} />

        <section className={s.origin} aria-labelledby="origin">
          <h2 id="origin">Friendly. Neighbourhood.</h2>
          <ol>{c.origin.map((o, i) => <li key={o.title}><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{panels[i]}</svg><div><h3>{o.title}</h3><p>{o.text}</p></div></li>)}</ol>
        </section>

        <Wardrobe forms={c.forms} />
        <WebWall powers={c.powers} />

        <section className={s.tower} aria-labelledby="moments">
          <h2 id="moments">Every window has a story</h2>
          <ol>{c.moments.map((m) => <li key={m.title}><h3>{m.title}</h3><Spoiler film={m.film} about="how this scene goes"><p>{m.text}</p></Spoiler><p className={s.where}>{m.place}, <cite>{getFilm(m.film).title}</cite></p></li>)}</ol>
        </section>

        <section className={s.phone} aria-labelledby="people">
          <h2 id="people">Missed calls</h2>
          <div className={s.handset}>
            <ul>{c.relationships.map((r) => <li key={r.name}><span aria-hidden="true">{r.name[0]}</span><div><h3>{r.name}</h3><p className={s.role}>{r.role}</p><Spoiler film={r.spoils} about={`how things go with ${r.name}`}><p>{r.text}</p></Spoiler></div></li>)}</ul>
          </div>
        </section>

        <section className={s.sound} aria-labelledby="music">
          <h2 id="music">In one ear</h2>
          <ol>{c.music.map((m) => <li key={m.title}><a href={listenUrl(m.title, m.artist)} target="_blank" rel="noreferrer"><strong>{m.title}</strong><span>{m.artist}</span><span>{m.text}</span><em>Find on Spotify<span className="vh"> (opens in a new tab)</span></em></a></li>)}</ol>
          <h2>On screen</h2>
          <FilmStrip slugs={c.films} className={s.films} />
        </section>
      </main>
      <SiteFooter next={{ href: "/heroes/captain-america", label: "Captain America", line: "Next world" }} />
    </>
  );
}
