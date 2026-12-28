"use client";
import { useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/motion";
import s from "./host.module.css";

/** Auntie Meridiem, who runs this place: an original character in the bendy style of 1930s cartoons. Her hands tell the real time. */
export type Face = "happy" | "wink" | "wow" | "think" | "proud" | "oops" | "asleep" | "stern" | "laugh" | "love" | "dizzy" | "sly";
type Hand = "open" | "point" | "thumb" | "fist";
/** One arm: elbow, hand, how far the glove turns, and what it is doing. */
type Arm = [ex: number, ey: number, hx: number, hy: number, turn: number, hand: Hand];
type Pose = { l: Arm; r: Arm; lids: number; brow: [y: number, tilt: number]; squash: [x: number, y: number]; lean: number };
const poses: Record<Face, Pose> = {
  happy: { l: [2, 176, 30, 216, 205, "fist"], r: [238, 150, 226, 84, 14, "open"], lids: 0, brow: [0, 0], squash: [1, 1], lean: 0 },
  wink: { l: [2, 176, 30, 216, 205, "fist"], r: [256, 166, 238, 92, -34, "point"], lids: 0, brow: [-3, 4], squash: [1.02, 0.98], lean: 6 },
  wow: { l: [2, 104, 8, 52, -24, "open"], r: [238, 104, 232, 52, 24, "open"], lids: 0, brow: [-16, 0], squash: [0.93, 1.09], lean: 0 },
  think: { l: [-4, 190, 58, 204, 78, "fist"], r: [240, 214, 162, 204, -28, "point"], lids: 0.28, brow: [-4, 12], squash: [1, 1], lean: -5 },
  proud: { l: [-8, 164, 32, 200, 118, "fist"], r: [248, 164, 208, 200, -118, "fist"], lids: 0.18, brow: [-7, -4], squash: [1.05, 0.97], lean: 0 },
  oops: { l: [-14, 176, 34, 150, 24, "open"], r: [254, 176, 206, 150, -24, "open"], lids: 0, brow: [-6, -20], squash: [0.97, 1.02], lean: 3 },
  asleep: { l: [18, 196, 26, 240, 190, "open"], r: [222, 196, 214, 240, 170, "open"], lids: 1, brow: [4, -6], squash: [1.06, 0.94], lean: 9 },
  stern: { l: [-8, 164, 32, 200, 118, "fist"], r: [246, 112, 224, 62, 0, "point"], lids: 0.34, brow: [7, 22], squash: [1.03, 0.98], lean: -3 },
  laugh: { l: [4, 200, 82, 210, 60, "open"], r: [252, 140, 216, 196, -140, "open"], lids: 0, brow: [-10, -4], squash: [1.07, 0.94], lean: -9 },
  love: { l: [-4, 214, 100, 240, 22, "open"], r: [244, 214, 140, 240, -22, "open"], lids: 0, brow: [-9, -10], squash: [0.98, 1.03], lean: 5 },
  dizzy: { l: [-6, 150, 14, 206, 214, "open"], r: [250, 128, 236, 178, 130, "open"], lids: 0, brow: [-4, -14], squash: [1.03, 0.97], lean: 13 },
  sly: { l: [-2, 206, 98, 234, 62, "fist"], r: [242, 206, 142, 230, -62, "fist"], lids: 0.46, brow: [2, 16], squash: [1.02, 0.98], lean: 7 },
};
const L = "#20102b", LIP = "#d3264f", CREAM = "#fff4d6", BRASS = "#f0b52e", line = { fill: "none", stroke: L, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const mouth: Record<Face, ReactNode> = {
  happy: <><path fill={L} d="M84 160q36 14 72 0-4 40-36 40t-36-40z" /><path fill={LIP} d="M98 186q22-16 44 0-9 14-22 14t-22-14z" /><path fill="#fff" d="M90 163q30 11 60 0l-2 9q-28 9-56 0z" /></>,
  wink: <><path fill={L} d="M96 170q32 12 58-14-2 36-28 38-20 0-30-24z" /><path fill={LIP} d="M112 188q14-14 32-8-8 14-18 14-8 0-14-6z" /></>,
  wow: <><ellipse cx="120" cy="182" rx="17" ry="23" fill={L} /><ellipse cx="120" cy="195" rx="11" ry="8" fill={LIP} /></>,
  think: <path {...line} stroke={LIP} strokeWidth="8" d="M100 180q8-12 18-3t22-6" />,
  proud: <><path fill="#fff" stroke={L} strokeWidth="5" strokeLinejoin="round" d="M80 160q40 16 80 0-4 38-40 38t-40-38z" /><path {...line} strokeWidth="3" d="M84 176q36 12 72 0M104 167v28M120 169v28M136 167v28" /></>,
  oops: <><path fill={L} d="M88 184q8-16 16-6t16 0 16 0 16 6q-6 16-32 16t-32-16z" /><path fill="#fff" d="M98 181l8 0 6 7 8-7 8 7 7-7 8 0-3 8H102z" /></>,
  asleep: <ellipse cx="124" cy="180" rx="9" ry="7" fill={L} stroke={LIP} strokeWidth="4" />,
  stern: <path {...line} stroke={LIP} strokeWidth="8" d="M94 186q26-18 52 0" />,
  laugh: <><path fill={L} d="M72 154q48 14 96 0-2 56-48 56t-48-56z" /><path fill={LIP} d="M90 190q30-20 60 0-12 20-30 20t-30-20z" /><path fill="#fff" d="M78 158q42 12 84 0l-3 12q-39 11-78 0z" /></>,
  love: <><path fill={L} d="M94 166q26 14 52 0-3 28-26 28t-26-28z" /><path fill={LIP} d="M104 184q16-10 32 0-6 10-16 10t-16-10z" /></>,
  dizzy: <><path {...line} strokeWidth="7" stroke={LIP} d="M88 178q8-12 16 0t16 0 16 0 16 0" /><path fill="#ff7d92" stroke={L} strokeWidth="4" d="M124 184q12-4 14 6 0 12-9 12t-9-10z" /></>,
  sly: <><path fill="#fff" stroke={L} strokeWidth="5" strokeLinejoin="round" d="M90 176q34 10 66-20-2 34-30 36-22 0-36-16z" /><path {...line} strokeWidth="3" d="M98 182q30 4 54-14" /></>,
};
const glove: Record<Hand, ReactNode> = {
  open: <><rect x="-17" y="-37" width="11" height="28" rx="5.500" transform="rotate(-20)" /><rect x="-6" y="-42" width="12" height="32" rx="6" /><rect x="6" y="-37" width="11" height="28" rx="5.500" transform="rotate(20)" /><rect x="10" y="-18" width="11" height="24" rx="5.500" transform="rotate(66)" /></>,
  point: <><rect x="-12" y="-46" width="12" height="38" rx="6" /><rect x="-1" y="-20" width="11" height="16" rx="5.500" /><rect x="8" y="-17" width="10" height="16" rx="5" /></>,
  thumb: <rect x="-15" y="-40" width="13" height="32" rx="6.500" />,
  fist: <><rect x="-17" y="-20" width="11" height="17" rx="5.500" /><rect x="-6" y="-22" width="11" height="17" rx="5.500" /><rect x="5" y="-19" width="11" height="17" rx="5.500" /></>,
};
const tick = (fn: () => void) => { const id = setInterval(fn, 10_000); return () => clearInterval(id); };

export function Clock({ face, className, ring }: { face: Face; className?: string; ring?: boolean }) {
  const svg = useRef<SVGSVGElement>(null), look = useRef<SVGGElement>(null), still = useReducedMotion(), p = poses[face];
  const now = useSyncExternalStore(tick, () => Math.floor(Date.now() / 60_000), () => 0), at = new Date(now * 60_000), min = now ? at.getMinutes() : 10, hour = now ? at.getHours() % 12 : 10;
  useEffect(() => {
    if (still) return; let id = 0;
    const move = (e: PointerEvent) => { cancelAnimationFrame(id); id = requestAnimationFrame(() => { const r = svg.current?.getBoundingClientRect(); if (!r?.width) return; const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height * 0.4, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 160); look.current?.setAttribute("transform", `translate(${((x / d) * 7 * k).toFixed(1)} ${((y / d) * 9 * k).toFixed(1)})`); }); };
    window.addEventListener("pointermove", move); return () => { cancelAnimationFrame(id); window.removeEventListener("pointermove", move); };
  }, [still]);

  const arm = (a: Arm, x: number, flip: number) => {
    const d = `M${x} 158Q${a[0]} ${a[1]} ${a[2]} ${a[3]}`;
    return <g><path className={s.hose} {...line} strokeWidth="9" d={d} style={{ d: `path("${d}")` } as CSSProperties} /><g className={s.glove} style={{ transform: `translate(${a[2]}px, ${a[3]}px) rotate(${a[4]}deg) scaleX(${flip})` }} fill="#fff" stroke={L} strokeWidth="4"><circle r="17" />{glove[a[5]]}<circle r="13" stroke="none" /><rect x="-15" y="10" width="30" height="11" rx="5.500" fill="#ff5d8f" /></g></g>;
  };
  // Which arms pass in front of her, and which behind.
  const front = (a: Arm) => a[2] > 33 && a[2] < 207;
  const eye = (x: number, side: 0 | 1) => {
    if (face === "asleep") return <path key={x} {...line} d={`M${x - 18} 116q18 14 36 0`} />;
    if (face === "wink" && side) return <path key={x} {...line} strokeWidth="6" d={`M${x - 17} 118q17-20 35-2`} />;
    if (face === "laugh") return <path key={x} {...line} strokeWidth="6" d={`M${x - 18} 120q18-28 36 0`} />;
    return <ellipse key={x} cx={x} cy="112" rx="21" ry={face === "wow" ? 29 : 25} fill="#fff" stroke={L} strokeWidth="4" />;
  };
  const pupil = (x: number, side: 0 | 1) => {
    if (face === "asleep" || face === "laugh" || (face === "wink" && side)) return null;
    if (face === "love") return <path key={x} className={s.beat} fill="#ff2f63" stroke={L} strokeWidth="3" style={{ transformOrigin: `${x}px 112px` }} d={`M${x} 128q-19-14-15-25 7-9 15 1 8-10 15-1 4 11-15 25z`} />;
    if (face === "dizzy") return <path key={x} className={s.spin} {...line} strokeWidth="4" style={{ transformOrigin: `${x}px 112px` }} d={`M${x} 112a4 4 0 0 1 8 0 8 8 0 0 1-16 0 12 12 0 0 1 24 0 16 16 0 0 1-30 6`} />;
    const r = face === "wow" ? 7 : 13;
    return <g key={x}><ellipse cx={x + (side ? -3 : 3)} cy="114" rx={r} ry={r * 1.25} fill={L} />{face !== "wow" && <path fill="#fff" d={`M${x + (side ? -3 : 3)} 114l${r * 1.1}-${r * 1.2}v${r * 1.5}z`} />}</g>;
  };
  return (
    <svg ref={svg} viewBox="-12 0 264 312" className={`${s.clock} ${className ?? ""}`} data-face={face} data-ring={ring || undefined} aria-hidden="true">
      <g className={s.legs}><path {...line} strokeWidth="9" d="M94 214Q86 246 92 284M146 214Q156 246 148 284" /><g fill="#ff5d8f" stroke={L} strokeWidth="5" strokeLinejoin="round"><path d="M102 276q0 26-4 26H56q-6-18 20-20 10-1 12-8zM138 276q0 26 4 26h42q6-18-20-20-10-1-12-8z" /></g></g>
      <g className={s.lean} style={{ transform: `rotate(${p.lean}deg) scale(${p.squash[0]}, ${p.squash[1]})` }}><g className={s.torso}>
        {!front(p.l) && arm(p.l, 38, -1)}{!front(p.r) && arm(p.r, 202, 1)}
        <g className={s.bells} stroke={L} strokeWidth="5" strokeLinejoin="round"><path fill={BRASS} d="M36 72A32 32 0 0 1 92 34zM204 72A32 32 0 0 0 148 34z" /><circle cx="54" cy="36" r="7" fill="#fff1c0" /><circle cx="186" cy="36" r="7" fill="#fff1c0" /><path className={s.striker} fill="#ff5d8f" d="M116 42V24h-11V10h30v14h-11v18z" /></g>
        <circle cx="120" cy="134" r="93" fill="#12909a" stroke={L} strokeWidth="6" /><path fill="none" stroke="#8ff0ea" strokeWidth="5" strokeLinecap="round" d="M40 118a82 82 0 0 1 34-52" />
        <circle cx="120" cy="134" r="78" fill={CREAM} stroke={L} strokeWidth="5" />
        <g stroke={L} strokeWidth="5" strokeLinecap="round">{Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 3 ? "M120 63v2" : "M120 62v8"} transform={`rotate(${i * 30} 120 134)`} />)}</g>
        <g stroke={BRASS} strokeLinecap="round"><path strokeWidth="8" d="M120 134V98" transform={`rotate(${hour * 30 + min / 2} 120 134)`} /><path strokeWidth="5" d="M120 134V74" transform={`rotate(${min * 6} 120 134)`} /></g>
        <g fill="#ff8f8a" opacity=".8"><circle cx="66" cy="152" r="11" /><circle cx="174" cy="152" r="11" /></g>
        <g className={s.eyes}>{eye(93, 0)}{eye(147, 1)}<g ref={look}>{pupil(93, 0)}{pupil(147, 1)}</g>
          {p.lids > 0 && p.lids < 1 && <g fill="#ffc7ae" stroke={L} strokeWidth="4">{[93, 147].map((x) => <path key={x} d={`M${x - 21} ${88 + p.lids * 50}V84h42v${4 + p.lids * 50}z`} style={{ clipPath: `ellipse(23px 27px at ${x}px 112px)` }} />)}</g>}</g>
        {/* Her cat-eye glasses. */}
        <g fill="none" stroke="#c2185f" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"><path d="M68 104L50 82l32 5q34-4 35 22 1 32-25 33-25-1-24-38zM172 104l18-22-32 5q-34-4-35 22-1 32 25 33 25-1 24-38zM116 106q4-5 8 0" /><path stroke="#ff8fb8" strokeWidth="2.500" d="M59 87l24 5M181 87l-24 5" /></g>
        <g className={s.brows} style={{ transform: `translateY(${p.brow[0]}px)` }}>{[90, 150].map((x, i) => <path key={x} {...line} strokeWidth="6" d={`M${x - 14} 76q14-10 28 0`} transform={`rotate(${(i ? -1 : 1) * p.brow[1]} ${x} 74)`} />)}</g>
        <circle cx="120" cy="140" r="6" fill={BRASS} stroke={L} strokeWidth="3" /><g className={s.mouth} key={face}>{mouth[face]}</g>
        <g fill="#fff" stroke={L} strokeWidth="3.500">{Array.from({ length: 9 }, (_, i) => { const a = 0.62 + (i / 8) * 1.9; return <circle key={i} cx={(120 + Math.cos(a) * 89).toFixed(1)} cy={(134 + Math.sin(a) * 89).toFixed(1)} r="7.500" />; })}</g>
        {face === "oops" && <path className={s.sweat} fill="#7fd8ff" stroke={L} strokeWidth="3" d="M188 92q13 17 0 21-13-4 0-21z" />}
        {face === "dizzy" && <g className={s.stars} fill="#ffd84a" stroke={L} strokeWidth="3" strokeLinejoin="round">{[0, 1, 2].map((i) => <path key={i} transform={`translate(${60 + i * 60} ${i === 1 ? 2 : 16})`} d="M0-11l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" />)}</g>}
        {face === "asleep" && <g className={s.zzz} {...line} stroke="#fff" strokeWidth="6"><path d="M196 58h16l-16 18h16" /><path d="M222 24h22l-22 24h22" /></g>}
        {front(p.l) && arm(p.l, 38, -1)}{front(p.r) && arm(p.r, 202, 1)}
      </g></g>
    </svg>
  );
}
