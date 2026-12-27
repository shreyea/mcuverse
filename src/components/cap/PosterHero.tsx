"use client";
import { useRef } from "react";
import { SceneCanvas } from "@/components/SceneCanvas";
import { ScrubHero } from "@/components/ScrubHero";
import type { SceneView } from "@/lib/three/stage";
import s from "./cap.module.css";

/** The shield clips each poster in turn, which then hangs from its last pin. */
const score = (t: gsap.core.Timeline) => {
  t.to("[data-go]", { opacity: 0, duration: 0.04 }, 0.02)
    .to("[data-p='1']", { rotation: 17, y: 26, transformOrigin: "4% 2%", duration: 0.12, ease: "elastic.out(1.4, .3)" }, 0.13)
    .to("[data-p='2']", { rotation: -21, y: 30, transformOrigin: "96% 2%", duration: 0.12, ease: "elastic.out(1.4, .3)" }, 0.26)
    .to("[data-p='3']", { rotation: 13, y: 18, transformOrigin: "4% 2%", duration: 0.12, ease: "elastic.out(1.4, .3)" }, 0.48)
    .to("[data-wanted]", { opacity: 0, duration: 0.05 }, 0.55)
    .fromTo("[data-title]", { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.05, ease: "power3.in" }, 0.7)
    .to("[data-main]", { keyframes: [{ x: 7, rotation: 0.6 }, { x: -5, rotation: -0.5 }, { x: 0, rotation: 0 }], duration: 0.05 }, 0.74)
    .fromTo("[data-intro]", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.06 }, 0.82);
};

export function PosterHero({ intro }: { intro: string }) {
  const view = useRef<SceneView | null>(null);
  return (
    <ScrubHero view={view} score={score} className={s.hero} labelledBy="hero">
      <div className={s.stage}>
        <div className={s.wall} aria-hidden="true">
          <div className={`${s.poster} ${s.p1}`} data-p="1">
            <svg viewBox="0 0 300 420"><path fill="#17294d" d="M0 0h300v420H0z" /><path fill="#e8d8ac" opacity=".9" d="M60 420L6 0h70zM230 420L170 0h84z" /><path fill="#c22c22" d="M40 150h70l34-40 14 40h60l24-20-6 34 34 10-34 12 6 32-24-20h-60l-14 60-34-60H40l-16-24z" /><path fill="#0c1730" d="M0 330h30v-40h34v26h30v-60h26v70h40v-36h44v40h30v-24h36v24h30v90H0z" /></svg>
            <p>Watch the skies</p>
          </div>
          <div className={`${s.poster} ${s.p2}`} data-p="2">
            <svg viewBox="0 0 300 420"><path fill="#d9a441" d="M0 0h300v420H0z" /><path fill="#eac77a" d="M150 210L0 60V0h50zM150 210L120 0h70zM150 210L300 0v80zM150 210l150 20v90zM150 210L0 240v90z" /><path fill="#23395f" d="M96 420V270l-24-66 22-40 34 20 44-6 38 22-6 60-20 30v130z" /><path fill="#b6432c" d="M60 128l30-28 150 150-28 28z" /><path fill="#b6432c" d="M34 70l44-18-8 40 24 24-42 8-34 10zM262 300l-46 4 12-40-14-14 40-10 34 8z" /></svg>
            <p>Every shift counts</p>
          </div>
          <div className={`${s.poster} ${s.p3}`} data-p="3">
            <svg viewBox="0 0 300 420"><path fill="#2f5d57" d="M0 0h300v420H0z" /><circle cx="150" cy="140" r="92" fill="#ead9ad" /><path fill="#1d2b28" d="M20 250h54l10-60h26v-44h20v44h40v-70h22v70h30l12 60h50l-40 66H52z" /><path fill="#b8362a" d="M42 290h222l-18 26H58z" /><path fill="none" stroke="#ead9ad" strokeWidth="9" d="M0 340q38-22 76 0t76 0 76 0 76 0M0 372q38-22 76 0t76 0 76 0 76 0" /></svg>
            <p>Bring them home</p>
          </div>
          <div className={`${s.poster} ${s.p4}`}>
            <svg viewBox="0 0 300 420"><path fill="#b3261e" d="M0 0h300v420H0z" /><path fill="#efe0b8" d="M150 40l24 74h78l-63 46 24 74-63-46-63 46 24-74-63-46h78z" /><path fill="#efe0b8" d="M34 270h232v14H34zM34 300h232v14H34zM34 330h170v14H34z" /></svg>
            <p>Buy bonds tonight</p>
          </div>
        </div>
        <div className={s.main} data-main>
          <div className={s.sun} />
          <p className={s.wanted} data-wanted aria-hidden="true">Wanted: one good man</p>
          <h1 id="hero" className={s.title} data-title><span>Captain</span> <span>America</span></h1>
        </div>
        <SceneCanvas scene="shield" mode="throw" pick="vibranium" view={view} className={s.scene} label="The shield ricochets off a wall of wartime posters and lands on the middle one" />
        <p className={s.go} data-go>Scroll to throw it</p>
        <p className={s.intro} data-intro>{intro}</p>
      </div>
    </ScrubHero>
  );
}
