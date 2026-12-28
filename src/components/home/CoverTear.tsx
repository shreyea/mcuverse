"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { CoverArt } from "./CoverArt";
import { roster } from "@/lib/characters";
import { site } from "@/lib/site";
import s from "./cover.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STEPS = 26;
const jitter = (i: number, seed: number) => {
  const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return v - Math.floor(v) - 0.5;
};
/** A torn line from top to bottom, as clip-path points. */
const edge = (shift: number, rough: number, seed: number) =>
  Array.from({ length: STEPS + 1 }, (_, i) => {
    const y = (i / STEPS) * 100;
    const x = 57 - y * 0.13 + jitter(i, 1) * 3.4 + shift + jitter(i, seed) * rough;
    return `${x.toFixed(2)}% ${y.toFixed(2)}%`;
  });
const left = (line: string[]) => `polygon(0% 0%, ${line.join(", ")}, 0% 100%)`;
const right = (line: string[]) => `polygon(100% 0%, ${line.join(", ")}, 100% 100%)`;

const open = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][roster.filter((h) => "href" in h).length];

const halves = [
  { id: "l", art: left(edge(0.12, 0, 0)), paper: left(edge(1.3, 1.1, 5)) },
  { id: "r", art: right(edge(0, 0, 0)), paper: right(edge(-1.1, 1.3, 9)) },
];

function Cover({ copy }: { copy: boolean }) {
  return (
    <div className={s.cover} aria-hidden={copy || undefined}>
      <CoverArt className={s.art} />
      {copy ? <p className={s.masthead}><span>{site.words[0]}</span> <span>{site.words[1]}</span></p> : <h1 className={s.masthead}><span>{site.words[0]}</span> <span>{site.words[1]}</span></h1>}
      <p className={s.lineLeft}><strong>All 39 films, in order.</strong> Your order or theirs.</p>
      <p className={s.lineRight}><strong>Every hero gets a world.</strong> {open} are open now.</p>
      <div className={s.print} />
      <p className={s.hint}>Scroll to tear it open</p>
    </div>
  );
}

export function CoverTear({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.5 },
      })
        .to("[data-paper]", { opacity: 1, duration: 0.02 }, 0)
        // Uncut until the tear begins, so the closed cover has no seam.
        .set("[data-half=l] [data-clip]", { clipPath: halves[0].art }, 0.001)
        .set("[data-half=r] [data-clip]", { clipPath: halves[1].art }, 0.001)
        .to("[data-half=l]", { xPercent: -72, yPercent: 6, rotation: -13, duration: 1, ease: "power1.in" }, 0)
        .to("[data-half=r]", { xPercent: 66, yPercent: 9, rotation: 11, duration: 1, ease: "power1.in" }, 0)
        .from("[data-inside]", { scale: 0.86, duration: 0.8, ease: "power2.out" }, 0.1)
        .to("[data-half]", { autoAlpha: 0, duration: 0.05 }, 0.97);
    });
  }, { scope: root });

  return (
    <div ref={root} className={s.scroll}>
      <div className={s.stage}>
        <div className={s.inside}><div data-inside>{children}</div></div>
        {halves.map((h, i) => (
          <div key={h.id} data-half={h.id} className={s.half}>
            <div className={s.edge}><div data-paper className={s.paper} style={{ clipPath: h.paper }} /></div>
            <div data-clip className={s.clip}><Cover copy={i === 1} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
