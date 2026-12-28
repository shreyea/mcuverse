"use client";
import { useRef } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { SceneCanvas } from "@/components/SceneCanvas";
import { ScrubHero } from "@/components/ScrubHero";
import type { SceneView } from "@/lib/three/stage";
import s from "./thor.module.css";

const score = (t: gsap.core.Timeline) => {
  t.to("[data-go]", { opacity: 0, duration: 0.05 }, 0.04)
    .fromTo("[data-flash]", { opacity: 0 }, { opacity: 0.85, duration: 0.004 }, 0.797).to("[data-flash]", { opacity: 0, duration: 0.05 }, 0.803)
    .fromTo("[data-intro]", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.06 }, 0.87);
};

export function ThorHero({ intro }: { intro: string }) {
  const view = useRef<SceneView | null>(null);
  return (
    <ScrubHero view={view} score={score} className={s.hero} labelledBy="hero">
      <div className={s.stage}>
        <h1 id="hero" className="vh">Thor</h1>
        <SceneCanvas scene="call" view={view} className={s.scene} label="Mjolnir tears out of the rock, flies up through a storm and brings lightning down on Thor's name" fallback={<FilmGlyph slug="thor" />} />
        <div className={s.flash} data-flash aria-hidden="true" />
        <p className={s.go} data-go>Scroll to call it</p>
        <p className={s.intro} data-intro>{intro}</p>
      </div>
    </ScrubHero>
  );
}
