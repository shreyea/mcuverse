"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/motion";
import s from "./hulk.module.css";

const lines = ["He’s still in there. Hold out your hand, and keep still.", "Slowly. He’s looking at your hand.", "The sun’s getting low.", "Nearly. Don’t say anything clever.", "There he is. Somebody find him a blanket."];
/** An open hand, palm up. */
const Palm = ({ skin, line, cuff }: { skin: string; line: string; cuff: string }) => (
  <svg viewBox="0 0 200 330" aria-hidden="true"><g fill={skin} stroke={line} strokeWidth="7" strokeLinejoin="round">
    <path d="M52 330V214Q8 176 6 138 6 118 22 122 40 128 56 158L50 56Q50 36 64 36T80 56L84 124 86 28Q86 8 101 8T116 28L116 124 124 44Q126 26 140 28T153 48L146 136 158 88Q164 72 176 77T185 98L164 200 152 226V330Z" /></g>
    <path d="M58 172Q96 190 118 150M70 208Q112 206 142 166" fill="none" stroke={line} strokeWidth="5" strokeLinecap="round" /><path d="M42 286H162V330H42Z" fill={cuff} stroke={line} strokeWidth="7" /></svg>
);

/** Natasha's job. Hold steady and he comes down; let go early and he doesn't. */
export function Lullaby() {
  const root = useRef<HTMLElement>(null), hold = useRef(false), fresh = useRef(false), rate = useRef(200), still = useReducedMotion(), [bpm, setBpm] = useState(200), [done, setDone] = useState(false);
  useEffect(() => {
    if (still) return; let id = 0, last = 0, seen = false;
    const tick = (t: number) => { const dt = Math.min(0.25, (t - last) / 1000 || 0); last = t; if (rate.current > 60) { rate.current = Math.max(60, Math.min(200, rate.current + (hold.current ? -29 : 38) * dt)); if (rate.current === 60) { fresh.current = hold.current; setDone(true); } setBpm(Math.round(rate.current)); } root.current?.style.setProperty("--calm", ((200 - rate.current) / 140).toFixed(3)); if (seen) id = requestAnimationFrame(tick); };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; cancelAnimationFrame(id); hold.current = false; if (seen) id = requestAnimationFrame(tick); }); eye.observe(root.current!);
    const off = () => { hold.current = false; }; window.addEventListener("blur", off); return () => { cancelAnimationFrame(id); eye.disconnect(); window.removeEventListener("blur", off); };
  }, [still]);
  // The button changes under the hand that is holding it, so letting go must not count as pressing the new one.
  useEffect(() => {
    let id = 0; const up = () => { hold.current = false; clearTimeout(id); id = window.setTimeout(() => { fresh.current = false; }, 60); }, on = ["pointerup", "pointercancel", "keyup"];
    on.forEach((n) => window.addEventListener(n, up)); return () => { clearTimeout(id); on.forEach((n) => window.removeEventListener(n, up)); };
  }, []);
  const set = (v: number) => { rate.current = v; setBpm(v); setDone(v === 60); root.current?.style.setProperty("--calm", String((200 - v) / 140)); };
  const press = (on: boolean) => { if (!still) hold.current = on; };
  const stage = done ? 4 : bpm > 185 ? 0 : bpm > 150 ? 1 : bpm > 110 ? 2 : 3;
  return (
    <section ref={root} className={s.dusk} aria-labelledby="calm" data-done={done || undefined}>
      <i className={s.sun} aria-hidden="true" /><i className={s.ridge} aria-hidden="true" />
      <div className={s.hush}><h2 id="calm">Now bring him back</h2><p aria-live="polite">{lines[stage]}</p><p className={s.bpm}><b>{bpm}</b> beats a minute</p>
        {done ? <button type="button" onKeyDown={(e) => { if (e.repeat) e.preventDefault(); }} onClick={() => { if (!fresh.current) set(200); }}>Make him angry again</button>
          : <button type="button" className={s.still} onClick={() => { if (still) set(Math.max(60, bpm - 47 < 70 ? 60 : bpm - 47)); }} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); press(true); }} onPointerUp={() => press(false)} onPointerCancel={() => press(false)} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (still && !e.repeat) set(bpm - 47 < 70 ? 60 : bpm - 47); press(true); } }} onKeyUp={() => press(false)} onBlur={() => press(false)} onContextMenu={(e) => e.preventDefault()}>{still ? "Hold out your hand (three times)" : "Press and hold still"}</button>}</div>
      <div className={s.palms} aria-hidden="true"><div className={s.big}><Palm skin="#5cab38" line="#12300a" cuff="#4b2a7c" /></div><div className={s.small}><Palm skin="#f0c6a4" line="#3a1b12" cuff="#17171d" /></div></div>
    </section>
  );
}
