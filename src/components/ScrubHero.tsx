"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type ReactNode, type RefObject } from "react";
import type { SceneView } from "@/lib/three/stage";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** A tall section that plays a scene as you scroll through it. Build the rest of the animation in `score`, on a 0 to 1 timeline. */
export function ScrubHero({ view, score, className, labelledBy, children }: { view: RefObject<SceneView | null>; score: (t: gsap.core.Timeline) => void; className: string; labelledBy: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      const t = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.5 },
        onUpdate() { view.current?.progress?.(this.progress()); },
      });
      score(t);
      t.to({}, { duration: 0.001 }, 0.999);
    });
  }, { scope: root });
  return <section ref={root} className={className} aria-labelledby={labelledBy}>{children}</section>;
}
