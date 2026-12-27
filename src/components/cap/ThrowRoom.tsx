"use client";
import gsap from "gsap";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { Character } from "@/lib/characters";
import { useReducedMotion } from "@/lib/motion";
import { from, hits, room, route, targets } from "./ricochet";
import s from "./cap.module.css";

const star = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 3.6 : 9; return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`; }).join(" ");

export function ThrowRoom({ powers }: { powers: Character["powers"] }) {
  const [angle, setAngle] = useState(27);
  const [down, setDown] = useState<number[]>([]);
  const [flying, setFlying] = useState(false);
  const [throws, setThrows] = useState(0);
  const [said, setSaid] = useState("");
  const disc = useRef<SVGGElement>(null);
  const run = useRef<gsap.core.Timeline | null>(null);
  const still = useReducedMotion();
  const path = useMemo(() => route(angle), [angle]);
  const guide = path.slice(0, 3).map((p) => `${p.x},${p.y}`).join(" ");
  useEffect(() => () => { run.current?.kill(); }, []);

  const aim = (e: PointerEvent<SVGSVGElement>) => {
    if (flying || (e.pointerType === "mouse" ? e.buttons !== 1 : false)) return;
    const b = e.currentTarget.getBoundingClientRect(), k = room.w / b.width;
    const a = (Math.atan2(from.y - (e.clientY - b.top) * k, (e.clientX - b.left) * k - from.x) * 180) / Math.PI;
    setAngle(Math.round(Math.min(82, Math.max(6, a))));
  };
  const land = (list: number[]) => setDown((d) => [...new Set([...d, ...list])]);
  const toss = () => {
    if (flying) return;
    const struck = hits(path), fresh = struck.filter((i) => !down.includes(i));
    setThrows((n) => n + 1);
    const words = () => setSaid(fresh.length ? `Hit: ${fresh.map((i) => powers[i].name).join(", ")}.` : "Nothing new that time. Try another angle.");
    if (still || !disc.current) { land(struck); words(); return; }
    setFlying(true);
    gsap.set(disc.current, { transformOrigin: "50% 50%" });
    const t = gsap.timeline({ onComplete: () => { setFlying(false); words(); } });
    run.current = t;
    path.slice(1).forEach((p, i) => {
      const d = Math.hypot(p.x - path[i].x, p.y - path[i].y) / 1500;
      t.to(disc.current, { x: p.x, y: p.y, rotation: "+=260", duration: d, ease: "none", onComplete: () => land(hits(path.slice(0, i + 2))) });
    });
    t.to(disc.current, { x: from.x, y: from.y, rotation: "+=400", duration: 0.45, ease: "power2.inOut" });
  };

  return (
    <section className={s.range} aria-labelledby="powers">
      <div className={s.rangeHead}>
        <h2 id="powers">It comes back</h2>
        <p>Set the angle and throw. Six targets, any number of walls.</p>
      </div>
      <div className={s.room}>
        <svg viewBox={`0 0 ${room.w} ${room.h}`} onPointerDown={aim} onPointerMove={aim} aria-hidden="true">
          <polyline points={guide} className={s.guide} />
          {targets.map((t, i) => (
            <g key={i} transform={`translate(${t.x} ${t.y})`} className={s.target} data-down={down.includes(i) || undefined}>
              <circle r="33" fill="#efe0b8" stroke="#1a1512" strokeWidth="4" /><circle r="22" fill="#b3261e" /><circle r="11" fill="#efe0b8" />
              <text y="9" textAnchor="middle">{i + 1}</text>
            </g>
          ))}
          <g ref={disc} transform={`translate(${from.x} ${from.y})`}>
            <circle r="30" fill="#a3151c" stroke="#1a1512" strokeWidth="3" /><circle r="23" fill="#dfe2e6" /><circle r="16.500" fill="#a3151c" /><circle r="10.500" fill="#173a86" /><polygon points={star} fill="#fff" />
          </g>
        </svg>
      </div>
      <div className={s.controls}>
        <label htmlFor="angle">Angle <output>{angle}°</output></label>
        <input id="angle" type="range" min={6} max={82} value={angle} disabled={flying} onChange={(e) => setAngle(Number(e.target.value))} />
        <button type="button" onClick={toss} disabled={flying}>Throw</button>
        <button type="button" className={s.plain} onClick={() => { setDown(powers.map((_, i) => i)); setSaid("All six shown."); }} disabled={flying || down.length === powers.length}>Show all six</button>
        <p role="status">{said || (throws ? "" : "Drag in the room, or use the slider.")}</p>
      </div>
      <ol className={s.skills}>
        {powers.map((p, i) => <li key={p.name} data-down={down.includes(i) || undefined}><span aria-hidden="true">{i + 1}</span>{down.includes(i) ? <div><h3>{p.name}</h3><p>{p.text}</p></div> : <p>Target {i + 1} is still standing.</p>}</li>)}
      </ol>
    </section>
  );
}
