"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/motion";
import s from "./stubs.module.css";

/** Stubs, the usher: a cinema ticket in a pillbox cap. An original character, drawn for this site. */
export const moods = ["happy", "wink", "starry", "thinking", "shocked", "smug", "sad", "cross", "asleep", "sinister"] as const;
export type Mood = (typeof moods)[number];

const P = "#3a1238", ink = { fill: "none", stroke: P, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const star = (x: number, y: number) => <path key={x} fill="#ffc93d" stroke={P} strokeWidth="4" strokeLinejoin="round" d={`M${x} ${y - 20}l6 12 13 2-10 9 3 13-12-6-12 6 3-13-10-9 13-2z`} />;
const lids: Partial<Record<Mood, [number, number]>> = { smug: [15, 0], cross: [11, 13], sinister: [13, 11], sad: [9, -12] };
const brows: Record<Mood, [string, string]> = {
  happy: ["M72 92q12-9 24 0", "M124 92q12-9 24 0"], wink: ["M72 88q12-10 24-1", "M124 97q12-5 24 1"], starry: ["M70 82q13-11 26-1", "M124 81q13-10 26 1"],
  thinking: ["M72 96h24", "M124 84q12-9 24-2"], shocked: ["M70 78q13-12 26-2", "M124 76q13-10 26 2"], smug: ["M72 98q12-3 24 1", "M124 86q13-10 25 2"],
  sad: ["M70 98q12-4 24-13", "M126 85q12 9 24 13"], cross: ["M70 86l27 13", "M150 86l-27 13"], asleep: ["M72 98q12-5 24 0", "M124 98q12-5 24 0"], sinister: ["M66 80l31 16", "M154 80l-31 16"],
};
const mouths: Record<Mood, ReactNode> = {
  happy: <><path fill={P} d="M82 148h56q-3 32-28 32t-28-32z" /><path fill="#ff7f6b" d="M94 172q16-12 32 0-7 8-16 8t-16-8z" /></>,
  wink: <><path {...ink} d="M82 154q24 24 54-4" /><path {...ink} d="M130 146l10 3" /></>,
  starry: <><path fill={P} d="M78 144h64q-2 40-32 40t-32-40z" /><path fill="#fff" d="M84 144h52v8H84z" /><path fill="#ff7f6b" d="M92 174q18-13 36 0-7 10-18 10t-18-10z" /></>,
  thinking: <path {...ink} d="M96 162q10-9 18-2t18-3" />, shocked: <ellipse cx="110" cy="164" rx="13" ry="18" fill={P} />, smug: <path {...ink} d="M88 162q28 8 46-12" />,
  sad: <path {...ink} d="M88 170q22-20 44 0" />, cross: <path fill="#fff" stroke={P} strokeWidth="5" strokeLinejoin="round" d="M88 154h44v16H88zM103 154v16M117 154v16" />,
  asleep: <ellipse cx="110" cy="162" rx="8" ry="6" fill={P} />, sinister: <path fill="#eafff2" stroke={P} strokeWidth="4" strokeLinejoin="round" d="M72 142q38 20 76 0-8 38-38 38t-38-38zM88 149l5 26M104 152l2 28M120 152l-3 28M134 148l-6 26" />,
};
/** Left arm, right arm. The right hand always holds the torch. */
const arms: Record<Mood, [number, number]> = { happy: [-18, -26], wink: [8, -48], starry: [-138, -128], thinking: [-112, 6], shocked: [-96, -92], smug: [34, 4], sad: [12, 16], cross: [44, 38], asleep: [6, 22], sinister: [18, -34] };

export function Stubs({ mood, className, label }: { mood: Mood; className?: string; label?: string }) {
  const svg = useRef<SVGSVGElement>(null), look = useRef<SVGGElement>(null);
  const still = useReducedMotion();
  // His pupils follow the pointer.
  useEffect(() => {
    if (still) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = svg.current?.getBoundingClientRect();
        if (!r?.width) return;
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height * 0.42, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 160);
        look.current?.setAttribute("transform", `translate(${((x / d) * 6 * k).toFixed(1)} ${((y / d) * 7 * k).toFixed(1)})`);
      });
    };
    window.addEventListener("pointermove", move);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", move); };
  }, [still]);
  const lid = lids[mood], open = mood !== "starry" && mood !== "asleep", dark = mood === "sinister";
  return (
    <svg ref={svg} viewBox="0 0 220 300" className={`${s.stubs} ${className ?? ""}`} data-mood={mood} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
      <g className={s.legs}><path {...ink} strokeWidth="8" d="M88 200v70M132 200v70" /><path fill="#ff7f6b" stroke={P} strokeWidth="5" strokeLinejoin="round" d="M96 268v18H62q0-16 26-18zM124 268v18h34q0-16-26-18z" /></g>
      <g className={s.body}>
        <g className={s.arm} style={{ rotate: `${arms[mood][0]}deg`, transformOrigin: "46px 160px" }}><path {...ink} strokeWidth="8" d="M46 160q-24 14-18 42" /><circle cx="28" cy="206" r="12" fill="#fff" stroke={P} strokeWidth="5" /></g>
        {/* The ticket: a bite out of each side, and a torn, perforated foot. */}
        <path fill={dark ? "#4fa386" : "#8fe3c4"} stroke={P} strokeWidth="6" strokeLinejoin="round" d="M52 58h116q8 0 8 8v56a15 15 0 0 0 0 30v72l-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-8-8v-72a15 15 0 0 0 0-30V66q0-8 8-8z" />
        <path fill="none" stroke={P} strokeWidth="3" strokeDasharray="3 8" strokeLinecap="round" d="M56 198h108" />
        <g fill={P}><path d="M62 208h4v12h-4zM70 208h2v12h-2zM76 208h6v12h-6zM86 208h2v12h-2zM92 208h4v12h-4z" /><path d="M126 208h3v12h-3zM133 208h6v12h-6zM143 208h2v12h-2zM149 208h4v12h-4zM156 208h2v12h-2z" /></g>
        <g opacity={dark ? 0 : 0.85} fill="#ff9d8a"><ellipse cx="67" cy="146" rx="10" ry="6" /><ellipse cx="153" cy="146" rx="10" ry="6" /></g>
        <g className={s.eyes}>
          {open && [84, 136].map((x, i) => mood === "wink" && i === 1 ? <path key={x} {...ink} d="M122 122q14-14 28 0" /> : <ellipse key={x} cx={x} cy="120" rx={mood === "shocked" ? 18 : 16} ry={mood === "shocked" ? 23 : 19} fill={dark ? "#eafff2" : "#fff"} stroke={P} strokeWidth="5" />)}
          {open && <g ref={look}>{[84, 136].map((x, i) => mood === "wink" && i === 1 ? null : <g key={x}><circle cx={x} cy={mood === "thinking" ? 114 : 121} r={mood === "shocked" || dark ? 5 : 9} fill={dark ? "#e2261c" : P} />{!dark && <circle cx={x + 3} cy={mood === "thinking" ? 110 : 117} r="3" fill="#fff" />}</g>)}</g>}
          {lid && [84, 136].map((x, i) => <path key={x} fill={dark ? "#4fa386" : "#8fe3c4"} stroke={P} strokeWidth="5" strokeLinejoin="round" d={`M${x - 19} 98h38V${101 + lid[0] + (i ? -lid[1] : lid[1])}L${x - 19} ${101 + lid[0] + (i ? lid[1] : -lid[1])}z`} />)}
          {mood === "starry" && [84, 136].map((x) => star(x, 122))}
          {mood === "asleep" && <path {...ink} d="M70 122q14 12 28 0M122 122q14 12 28 0" />}
        </g>
        <g className={s.brows}>{brows[mood].map((d) => <path key={d} {...ink} strokeWidth="6" d={d} />)}</g>
        <g className={s.mouth}>{mouths[mood]}</g>
        {mood === "sad" && <path className={s.tear} fill="#58b8f0" stroke={P} strokeWidth="3" d="M70 140q-9 13 0 18 9-5 0-18z" />}
        <g className={s.cap}><path fill="#ff7f6b" stroke={P} strokeWidth="6" strokeLinejoin="round" d="M74 58l7-34q29-10 58 0l7 34q-36 10-72 0z" /><path fill="none" stroke="#ffc93d" strokeWidth="6" d="M76 50q34 9 68 0" /><circle cx="110" cy="35" r="6" fill="#ffc93d" stroke={P} strokeWidth="3" /></g>
        <g className={s.arm} style={{ rotate: `${arms[mood][1]}deg`, transformOrigin: "174px 160px" }}>
          <path {...ink} strokeWidth="8" d="M174 160q24 14 18 42" />
          <g stroke={P} strokeWidth="5" strokeLinejoin="round"><path className={s.beam} stroke="none" fill="#fff3b0" d="M184 232h22l26 74h-74z" /><path fill="#ffc93d" d="M189 194h12v26h-12z" /><path fill="#fff3b0" d="M184 220h22l4 14h-30z" /><circle cx="194" cy="205" r="12" fill="#fff" /></g>
        </g>
      </g>
      {mood === "asleep" && <g className={s.zed} fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round"><path d="M172 48h16l-16 18h16" /><path d="M194 18h20l-20 22h20" /></g>}
    </svg>
  );
}
