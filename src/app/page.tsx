import type { CSSProperties } from "react";
import Link from "next/link";
import { FilmGlyph } from "@/components/FilmGlyph";
import { Start } from "@/components/home/Start";
import { PatternDefs } from "@/components/home/PatternDefs";
import { CoverTear } from "@/components/home/CoverTear";
import { heroLook } from "@/components/profile/heroLook";
import { SiteFooter } from "@/components/SiteFooter";
import { KaleidoRing } from "@/components/strange/KaleidoRing";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Supper } from "@/components/assemble/ShopFront";
import { SuitCanvas } from "@/components/ironman/SuitCanvas";
import { Peek } from "@/components/stubs/Peek";
import { roster } from "@/lib/characters";
import { songs } from "@/lib/songs";
import { chronologicalOrder } from "@/lib/films";
import s from "@/components/home/home.module.css";

export default function Home() {
  return (
    <>
      <main id="main" data-world="cover">
        <PatternDefs />
        <CoverTear>
          <p className={s.statement}>Every film. Every hero. No two pages drawn the same way.</p>
        </CoverTear>
        <Start />

        <section className={s.contents} aria-labelledby="contents">
          <h2 id="contents">Then go anywhere</h2>
          <div className={s.panels}>
            <Link href="/timeline" className={`${s.panel} ${s.time}`}>
              <div className={s.strand} aria-hidden="true">
                <svg viewBox="0 0 1200 220" preserveAspectRatio="none"><path d="M0 120C200 80 300 160 520 112S900 150 1200 96" /><path d="M0 128C220 150 320 70 540 118S880 90 1200 110" /><path d="M640 118C760 110 800 40 960 34" className={s.branch} /></svg>
                <div>{chronologicalOrder.filter((_, i) => i % 4 === 0).map((f) => <span key={f.slug} style={{ color: f.colors[1], background: f.colors[0], "--glyph-accent": f.colors[2], "--glyph-ground": f.colors[0] } as CSSProperties}><FilmGlyph slug={f.slug} /></span>)}</div>
              </div>
              <div className={s.caption}><h3>The Sacred Timeline</h3><p>Pull 39 films along one glowing thread, then flip it from release order to story order.</p></div>
            </Link>
            <Link href="/star-map" className={`${s.panel} ${s.cosmos}`}>
              <SceneCanvas scene="map" mode="card" pick="|infinity-war|7" className={s.model} label="A comic book cosmos of inked planets" fallback={<FilmGlyph slug="guardians" />} />
              <div className={s.caption}><h3>The star map</h3><p>From Queens to Knowhere. Pick a film and fly everywhere it went.</p></div>
            </Link>
            <Link href="/heroes/iron-man" className={`${s.panel} ${s.iron}`}>
              <SuitCanvas mode="bust" className={s.bust} label="Iron Man's armour from the chest up" />
              <div className={s.caption}><h3>Iron Man</h3><p>Scroll until it suits up. Stay for the snap.</p></div>
            </Link>
            <Link href="/heroes/doctor-strange" className={`${s.panel} ${s.strange}`}>
              <KaleidoRing kind="city" className={s.k1} /><KaleidoRing kind="seal" className={s.k2} />
              <div className={s.caption}><h3>Doctor Strange</h3><p>Fold New York. Then draw a circle and step through.</p></div>
            </Link>
            <Link href="/heroes/captain-america" className={`${s.panel} ${s.cap}`}>
              <i className={s.rays} /><SceneCanvas scene="shield" mode="card" pick="vibranium" className={s.model} label="Captain America's shield" fallback={<FilmGlyph slug="first-avenger" />} />
              <div className={s.caption}><h3>Captain America</h3><p>Throw the shield. See how many walls it finds.</p></div>
            </Link>
            <Link href="/heroes/spider-man" className={`${s.panel} ${s.spider}`}>
              <SceneCanvas scene="mask" mode="card" pick="swing" className={s.model} label="Spider-Man's mask" fallback={<FilmGlyph slug="homecoming" />} />
              <div className={s.caption}><h3>Spider-Man</h3><p>Swing down the avenue, then pull on the web.</p></div>
            </Link>
            <Link href="/heroes/thor" className={`${s.panel} ${s.thor}`}>
              <SceneCanvas scene="call" mode="card" className={s.model} label="Thor's name in hammered metal, under a storm" fallback={<FilmGlyph slug="thor" />} />
              <div className={s.caption}><h3>Thor</h3><p>Call the hammer out of the rock. Then answer his father.</p></div>
            </Link>
            <Link href="/jarvis" className={`${s.panel} ${s.jarvis}`}>
              <SceneCanvas scene="orb" className={s.orb} label="J.A.R.V.I.S. as a ball of golden light" />
              <p className={s.hail}>“What can I look up for you?”</p>
              <div className={s.caption}><h3>J.A.R.V.I.S.</h3><p>Ask about any film, suit or song. He covers the spoilers.</p></div>
            </Link>
            <Link href="/assemble" className={`${s.panel} ${s.assemble}`}>
              <strong className={s.neon} aria-hidden="true">Assemble</strong>
              <div className={s.supper} aria-hidden="true">{roster.slice(0, 6).map((h, i) => <span key={h.id}><i style={{ color: heroLook[h.id].ink, background: heroLook[h.id].ground, "--glyph-accent": heroLook[h.id].accent, "--glyph-ground": heroLook[h.id].ground } as CSSProperties}><FilmGlyph slug={heroLook[h.id].glyph} /></i><Supper kind={i} eaten={i === 2} /></span>)}</div>
              <div className={s.caption}><h3>Assemble</h3><p>Pull up a chair. A booth for every film, with theories, votes and rewatch nights.</p></div>
            </Link>
            <Link href="/mixtape" className={`${s.panel} ${s.mixtape}`}>
              <SceneCanvas scene="tape" mode="card" pick="guardians" className={s.cassette} label="A cassette with its reels turning" fallback={<FilmGlyph slug="guardians" />} />
              <p className={s.side} aria-hidden="true">{["Immigrant Song", "Mr. Blue Sky", "Back in Black", "Portals"].map((t) => <span key={t}>{t}</span>)}</p>
              <div className={s.caption}><h3>The mixtape</h3><p>{songs.length} songs on a cassette you wind by hand. Then make one for a friend.</p></div>
            </Link>
            <Link href="/vault" className={`${s.panel} ${s.vault}`}>
              <SceneCanvas scene="lots" mode="card" pick="tesseract|right" className={s.relic} label="The Tesseract, glowing on a stone plinth" fallback={<FilmGlyph slug="avengers" />} />
              <p className={s.lot} aria-hidden="true">Lot 3<span>One planet, or part exchange</span></p>
              <div className={s.caption}><h3>The vault</h3><p>Crack the safe door. Then pick up everything you were told not to touch.</p></div>
            </Link>
          </div>
        </section>

        <div className={s.usher}><Peek /></div>

        <section className={s.roster} aria-labelledby="roster">
          <h2 id="roster">Same size cover for everyone</h2>
          <p className={s.lede}>Each hero gets the same chapters: origin, gear, powers, key moments, people, films and music. What changes is everything you see.</p>
          <ul>
            {roster.map((h) => {
              const e = heroLook[h.id];
              const card = (
                <>
                  <svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" className={s.texture} aria-hidden="true"><path fill={`url(#p-${h.id})`} d="M0 0h300v300H0z" /></svg>
                  <span className={s.badge}><FilmGlyph slug={e.glyph} /></span>
                  <span className={s.plate}><strong style={{ fontFamily: e.font }}>{h.name}</strong><span>{h.world}</span><em>{"href" in h ? "Enter their world" : "Read their story"}</em></span>
                </>
              );
              const style = { "--ink": e.ink, "--ground": e.ground, "--glyph-accent": e.accent, "--glyph-ground": e.ground } as CSSProperties;
              return <li key={h.id} style={style}><Link href={"href" in h ? h.href : `/stories/heroes/${h.id}`} className={s.card}>{card}</Link></li>;
            })}
          </ul>
        </section>

      </main>
      <SiteFooter next={{ href: "/stories", label: "The newsstand", line: "Not sure? Start with a story" }} />
    </>
  );
}
