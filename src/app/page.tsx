import type { CSSProperties } from "react";
import Link from "next/link";
import { FilmGlyph } from "@/components/FilmGlyph";
import { Butler } from "@/components/home/Butler";
import { TimePanel } from "@/components/home/TimePanel";
import { Start } from "@/components/home/Start";
import { PatternDefs } from "@/components/home/PatternDefs";
import { CoverTear } from "@/components/home/CoverTear";
import { heroLook } from "@/components/profile/heroLook";
import { SiteFooter } from "@/components/SiteFooter";
import { KaleidoRing } from "@/components/strange/KaleidoRing";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Supper } from "@/components/assemble/Supper";
import { roster } from "@/lib/characters";
import { songs } from "@/lib/songs";
import s from "@/components/home/home.module.css";

export default function Home() {
  return (
    <>
      <main id="main" data-world="cover">
        <PatternDefs />
        <CoverTear>
          <div className={s.statement}>
            <p>It started with a man in a cave and <em>a box of scraps.</em></p>
            <p className={s.why}>Then came the midnight showings, the friend who shushed you, the cinema that lost its mind when a hammer flew into the wrong hand. This archive is for whoever still feels that. Every film retold as a comic, every hero in a world of their own, and a table where somebody is always up for one more theory.</p>
          </div>
        </CoverTear>
        <Butler />
        <Start />

        <section className={`${s.contents} ${s.films}`} aria-labelledby="films">
          <h2 id="films">First, get them in order</h2>
          <div className={s.panels}>
            <TimePanel />
            <Link href="/star-map" className={`${s.panel} ${s.cosmos}`}>
              <SceneCanvas scene="map" mode="card" pick="|infinity-war|7" className={s.model} label="A comic book cosmos of inked planets" fallback={<FilmGlyph slug="guardians" />} />
              <div className={s.caption}><h3>The star map</h3><p>From Queens to Knowhere. Pick a film and fly everywhere it went.</p></div>
            </Link>
          </div>
        </section>

        <section className={`${s.contents} ${s.heroes}`} aria-labelledby="heroes">
          <h2 id="heroes">Then pick a hero</h2>
          <div className={s.panels}>
            <Link href="/heroes/iron-man" className={`${s.panel} ${s.iron}`}>
              {/* eslint-disable @next/next/no-img-element -- drawn at the size they are shown */}
              <span className={s.bust}><img src="/ink/iron-man.webp" alt="" loading="lazy" /><img src="/ink/iron-hand.webp" alt="" loading="lazy" /></span>
              {/* eslint-enable @next/next/no-img-element */}
              <div className={s.caption}><h3>Iron Man</h3><p>Stand in front of a repulsor. Stay for the snap.</p></div>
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
            <Link href="/heroes/hulk" className={`${s.panel} ${s.hulk}`}>
              <SceneCanvas scene="wall" mode="card" className={s.model} label="Hulk, in cracked green stone, with pieces of a wall in the air around it" fallback={<FilmGlyph slug="incredible-hulk" />} />
              <div className={s.caption}><h3>Hulk</h3><p>158 days without incident. Try not to scroll.</p></div>
            </Link>
          </div>
          <div className={s.roster}>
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
          </div>
        </section>

        <section className={`${s.contents} ${s.extras}`} aria-labelledby="extras">
          <h2 id="extras">While you wait for the credits scene</h2>
          <div className={s.panels}>
            <Link href="/assemble" className={`${s.panel} ${s.assemble}`}>
              <strong className={s.neon} aria-hidden="true">Assemble</strong>
              <div className={s.supper} aria-hidden="true">{roster.slice(0, 6).map((h, i) => <span key={h.id}><i style={{ color: heroLook[h.id].ink, background: heroLook[h.id].ground, "--glyph-accent": heroLook[h.id].accent, "--glyph-ground": heroLook[h.id].ground } as CSSProperties}><FilmGlyph slug={heroLook[h.id].glyph} /></i><Supper kind={i} eaten={i === 2} /></span>)}</div>
              <div className={s.caption}><h3>Assemble</h3><p>Live chat rooms for every film. Join the big table, or meet one other fan.</p></div>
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

      </main>
      <SiteFooter next={{ href: "/stories", label: "The newsstand", line: "Not sure? Start with a story" }} />
    </>
  );
}
