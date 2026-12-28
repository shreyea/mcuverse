"use client";
import { useRef } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { SceneCanvas } from "@/components/SceneCanvas";
import { ScrubHero } from "@/components/ScrubHero";
import type { SceneView } from "@/lib/three/stage";
import s from "./hulk.module.css";

const score = (t: gsap.core.Timeline) => {
  t.fromTo("[data-rate]", { textContent: 60 }, { textContent: 200, duration: 0.42, ease: "power1.in", snap: { textContent: 1 } }, 0.04)
    .to("[data-watch]", { "--heat": 1, duration: 0.42 }, 0.04).to("[data-go]", { opacity: 0, duration: 0.05 }, 0.05).to("[data-watch]", { y: -240, opacity: 0, rotation: -24, duration: 0.05 }, 0.48)
    .fromTo("[data-flash]", { opacity: 0 }, { opacity: 0.9, duration: 0.004 }, 0.478).to("[data-flash]", { opacity: 0, duration: 0.05 }, 0.484)
    .fromTo("[data-zero]", { opacity: 0, y: -160, rotation: 14 }, { opacity: 1, y: 0, rotation: -4, duration: 0.05, ease: "bounce.out" }, 0.76)
    .fromTo("[data-intro]", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.06 }, 0.82);
};

export function HulkHero({ intro }: { intro: string }) {
  const view = useRef<SceneView | null>(null);
  return (
    <ScrubHero view={view} score={score} className={s.hero} labelledBy="hero">
      <div className={s.stage}>
        <h1 id="hero" className="vh">Hulk</h1>
        <SceneCanvas scene="wall" view={view} className={s.scene} label="A factory wall with a sign: 158 days without incident. It cracks, bursts, and the word Hulk comes through it" fallback={<FilmGlyph slug="incredible-hulk" />} />
        <div className={s.flash} data-flash aria-hidden="true" />
        <div className={s.watch} data-watch aria-hidden="true"><svg viewBox="0 0 200 40"><path d="M0 24h34l6-6 6 6h10l6-20 8 34 7-22 5 8h22l6-6 6 6h10l6-20 8 34 7-22 5 8h28" pathLength="100" /></svg><p><b data-rate>60</b><span>beats a minute</span></p></div>
        <p className={s.go} data-go>Scroll, but stay calm</p>
        <p className={s.zero} data-zero aria-hidden="true"><b>0</b>days without incident</p>
        <p className={s.intro} data-intro>{intro}</p>
      </div>
    </ScrubHero>
  );
}
