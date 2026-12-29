import type { Metadata } from "next";
import { FilmStrip } from "@/components/FilmStrip";
import { People } from "@/components/ironman/People";
import { Snap } from "@/components/ironman/Snap";
import { Splash } from "@/components/ironman/Splash";
import { Life } from "@/components/ironman/StarkFile";
import { Workshop } from "@/components/ironman/Workshop";
import s from "@/components/ironman/ironman.module.css";
import { SiteFooter } from "@/components/SiteFooter";
import { ironMan as c, listenUrl } from "@/lib/characters";

export const metadata: Metadata = { title: "Iron Man", description: "Tony Stark, up close: his life in nine panels, the workshop and every suit worth knowing, friends, enemies, and the snap." };

export default function IronManPage() {
  return (
    <>
      <main id="main" data-world="iron-man">
        <Splash intro={c.intro} />
        <Life />
        <Workshop forms={c.forms} powers={c.powers} />
        <People />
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
