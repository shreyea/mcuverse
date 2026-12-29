"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type PointerEvent } from "react";
import s from "./splash.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** A splash page you're standing in front of. The suit wakes, the palm comes up, and scrolling charges it until it fires. */
export function Splash({ intro }: { intro: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.4 } })
        .to("[data-hand]", { scale: 1.45, duration: 0.6, ease: "power1.in" }, 0)
        .to("[data-man]", { scale: 1.07, duration: 0.6 }, 0)
        .to("[data-city]", { scale: 1.12, duration: 1 }, 0)
        .to("[data-title]", { yPercent: -34, duration: 0.6 }, 0)
        .to("[data-words]", { opacity: 0, y: -30, duration: 0.14 }, 0.12)
        .fromTo("[data-rays]", { opacity: 0, rotate: 0 }, { opacity: 1, rotate: 40, duration: 0.5 }, 0.1)
        .fromTo("[data-charge]", { scale: 0.3, opacity: 0 }, { scale: 1.5, opacity: 1, duration: 0.5, ease: "power2.in" }, 0.08)
        .fromTo("[data-ring]", { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: 0.05 }, 0.56)
        .fromTo("[data-ring]", { scale: 0.4 }, { scale: 9, duration: 0.24, ease: "power2.in", stagger: 0.05 }, 0.56)
        .fromTo("[data-blast]", { scale: 0 }, { scale: 1, duration: 0.22, ease: "power3.in" }, 0.6)
        .fromTo("[data-after]", { opacity: 0, scale: 0.82 }, { opacity: 1, scale: 1, duration: 0.08, ease: "back.out(2)" }, 0.84)
        .to({}, { duration: 0.08 }, 0.92);
    });
  }, { scope: root });

  // The three layers lean a little apart as the mouse moves.
  const lean = (e: PointerEvent<HTMLElement>) => { if (e.pointerType !== "mouse") return; const b = e.currentTarget.style; b.setProperty("--mx", String(e.clientX / window.innerWidth - 0.5)); b.setProperty("--my", String(e.clientY / window.innerHeight - 0.5)); };

  /* eslint-disable @next/next/no-img-element -- drawn at the size they are shown */
  return (
    <section ref={root} className={s.splash} aria-labelledby="hero" onPointerMove={lean}>
      <div className={s.stage}>
        <div className={s.city} data-city />
        <div className={s.rays} data-rays aria-hidden="true" />
        <h1 id="hero" className={s.title} data-title><span>Iron</span> <span>Man</span></h1>
        <div className={s.art}>
          <div className={s.man} data-man><div className={s.lean}>
            <img src="/ink/iron-man.webp" alt="Iron Man looks straight at you, one palm raised" width={1440} height={1000} fetchPriority="high" />
            <i className={s.eye} /><i className={`${s.eye} ${s.eye2}`} /><i className={s.core} />
          </div></div>
          <div className={s.hand} data-hand><div className={s.lean}>
            <img src="/ink/iron-hand.webp" alt="" width={1440} height={1000} fetchPriority="high" />
            <i className={s.palm} /><i className={s.charge} data-charge /><i className={s.ring} data-ring /><i className={s.ring} data-ring />
          </div></div>
        </div>
        <div className={s.words} data-words><p>{intro}</p></div>
        <div className={s.blast} aria-hidden="true"><i data-blast /></div>
        <p className={s.after} data-after>He calls that <em>a warning shot.</em></p>
      </div>
    </section>
  );
}
