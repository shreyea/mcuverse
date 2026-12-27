"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { SuitCanvas } from "./SuitCanvas";
import type { SuitView } from "./suitScene";
import s from "./ironman.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function Assembly({ intro }: { intro: string }) {
  const root = useRef<HTMLElement>(null);
  const suit = useRef<SuitView | null>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.5 },
        // Read every frame, so the suit catches up even if it loads after the first scroll.
        onUpdate() { suit.current?.progress(this.progress()); },
      })
        .to("[data-callout]", { opacity: 0, duration: 0.08 }, 0.4)
        .fromTo("[data-title]", { color: "rgba(255,255,255,0)" }, { color: "rgba(255,255,255,1)", duration: 0.12 }, 0.74)
        .fromTo("[data-hot]", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.66)
        .fromTo("[data-line]", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.06 }, 0.88)
        .to({}, { duration: 0.06 }, 0.94);
    });
  }, { scope: root });

  return (
    <section ref={root} className={s.assembly} aria-labelledby="hero">
      <div className={s.stage} data-stage>
        <div className={s.hot} data-hot />
        <h1 id="hero" className={s.title} data-title><span>Iron</span> <span>Man</span></h1>
        <SuitCanvas mode="hero" view={suit} className={s.suit} label="The Mark III armour, assembling plate by plate" />
        <ul className={s.callouts} aria-hidden="true">
          <li data-callout style={{ left: "9%", top: "26%" }}>shoulder flares, hinged</li>
          <li data-callout style={{ right: "10%", top: "24%" }}>faceplate goes on last</li>
          <li data-callout style={{ right: "7%", top: "66%" }}>palm repulsor, mind the ceiling</li>
          <li data-callout style={{ left: "12%", top: "70%" }}>boots first</li>
        </ul>
        <div className={s.intro}><p>{intro}</p><p className={s.go} data-callout>Scroll to suit up</p></div>
        <p className={s.online} data-line>All systems online.</p>
      </div>
    </section>
  );
}
