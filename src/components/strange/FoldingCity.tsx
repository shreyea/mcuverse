"use client";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/motion";
import { KaleidoRing } from "./KaleidoRing";
import s from "./strange.module.css";

/** Three pre-drawn rings that the browser only has to rotate, so the fold stays smooth. */
export function FoldingCity({ intro, realName }: { intro: string; realName: string }) {
  const root = useRef<HTMLElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const el = root.current;
    if (!el || still) return;
    let frame = 0, visible = true, spin = 0, drift = 0, want = 0, last = 0;
    const tick = (ms: number) => {
      const dt = Math.min(0.05, (ms - last) / 1000 || 0.016);
      last = ms;
      drift += dt * 2.2;
      const target = window.scrollY * 0.11 + want;
      spin += (target - spin) * (1 - Math.exp(-dt * 5));
      el.style.setProperty("--spin", `${(spin + drift).toFixed(3)}deg`);
      el.style.setProperty("--open", Math.min(1, window.scrollY / Math.max(1, el.offsetHeight - window.innerHeight)).toFixed(4));
      if (visible) frame = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => { want = (e.clientX / window.innerWidth - 0.5) * 44; };
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(tick);
    });
    seen.observe(el);
    el.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      el.removeEventListener("pointermove", move);
    };
  }, [still]);

  return (
    <section ref={root} className={s.fold} aria-labelledby="hero">
      <div className={s.sky}>
        <div className={`${s.ring} ${s.r1}`}><KaleidoRing kind="city" /></div>
        <div className={`${s.ring} ${s.r2}`}><KaleidoRing kind="windows" /></div>
        <div className={`${s.ring} ${s.r3}`}><KaleidoRing kind="seal" /></div>
        <div className={s.heart}>
          <h1 id="hero">Doctor Strange</h1>
          <p>{realName}</p>
        </div>
        <p className={s.intro}>{intro}</p>
      </div>
    </section>
  );
}
