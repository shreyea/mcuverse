"use client";
import { useRef } from "react";
import { SceneCanvas } from "@/components/SceneCanvas";
import { ScrubHero } from "@/components/ScrubHero";
import type { SceneView } from "@/lib/three/stage";
import s from "./spider.module.css";

const score = (t: gsap.core.Timeline) => {
  t.to("[data-title]", { yPercent: -60, opacity: 0, duration: 0.1 }, 0.04)
    .to("[data-go]", { opacity: 0, duration: 0.05 }, 0.03)
    .fromTo("[data-a]", { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.04 }, 0.22).to("[data-a]", { opacity: 0, duration: 0.04 }, 0.38)
    .fromTo("[data-b]", { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.04 }, 0.46).to("[data-b]", { opacity: 0, duration: 0.04 }, 0.62)
    .fromTo("[data-hey]", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.04, ease: "back.out(2)" }, 0.93);
};

export function SwingHero({ intro }: { intro: string }) {
  const view = useRef<SceneView | null>(null);
  return (
    <ScrubHero view={view} score={score} className={s.swing} labelledBy="hero">
      <div className={s.stage}>
        <SceneCanvas scene="swing" view={view} className={s.scene} label="Spider-Man swinging down a New York avenue at sunset, then hanging upside down in front of you" />
        <h1 id="hero" className={s.title} data-title><span>Spider-</span><span>Man</span></h1>
        <p className={`${s.box} ${s.boxA}`} data-a>Somewhere over Queens Boulevard.</p>
        <p className={`${s.box} ${s.boxB}`} data-b>Homework due: tomorrow, 8 am.</p>
        <p className={s.go} data-go>Scroll to swing</p>
        <p className={s.hey} data-hey>{intro}</p>
      </div>
    </ScrubHero>
  );
}
