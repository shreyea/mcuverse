"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/motion";
import { thud } from "./sounds";
import s from "./hulk.module.css";

type Dot = { x: number; y: number; px: number; py: number };
type Mark = { x: number; r: number; seed: number };
type Pop = { x: number; y: number; age: number; word: string; turn: number };
const words = ["WHAM!", "THUD!", "BAM!", "KRAK!", "DOOF!", "WHUMP!"], ENOUGH = 5;
// Ankle in the fist, then up through him: knee, hip, chest, neck, head. After that the loose limbs and the cape.
const rest = [[0, 0], [4, 52], [0, 104], [0, 162], [0, 184], [0, 214], [-20, 60], [-34, 14], [-44, 176], [-70, 214], [44, 176], [70, 214], [-34, 120], [34, 120], [-52, 60], [52, 60]] as const;
const sticks = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [3, 8], [8, 9], [3, 10], [10, 11], [3, 12], [3, 13], [12, 14], [13, 15], [12, 13], [14, 15], [2, 12], [2, 13], [3, 5]] as const;
const lengths = sticks.map(([a, b]) => Math.hypot(rest[a][0] - rest[b][0], rest[a][1] - rest[b][1]));
const said = ["He was in the middle of a speech. Something about being a god.", "Once is an accident.", "The other side now.", "He has stopped talking. That’s new.", "Mr Stark will want that floor looked at.", "“Puny god.”"];

/** Stark Tower, 2012. Pick him up by the ankle and swing: he is a chain of points on sticks, and the floor keeps every dent. */
export function PunyGod() {
  const canvas = useRef<HTMLCanvasElement>(null), act = useRef({ slam: () => {}, reset: () => {} }), still = useReducedMotion(), [hits, setHits] = useState(0);
  useEffect(() => {
    const c = canvas.current!, g = c.getContext("2d")!; let w = 0, h = 0, u = 1, floor = 0, id = 0, seen = false, held = false, last = 0, shake = 0, swing = 0, side = 1, quiet = 0, n = 0;
    const hand = { x: 0, y: 0, tx: 0, ty: 0 }; let dots: Dot[] = [], marks: Mark[] = [], pops: Pop[] = [], chips: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
    const lay = (x: number, y: number, flat = 0) => { dots = rest.map(([a, b]) => { const p = flat ? { x: x + b * u * flat, y: y - Math.abs(a) * u * 0.25 } : { x: x + a * u, y: y + b * u }; return { ...p, px: p.x, py: p.y }; }); };
    const wham = (x: number, power: number) => {
      quiet = 0.28; n++; setHits(n); shake = still ? 0 : Math.min(1, power / 22); marks.push({ x, r: (54 + Math.min(70, power * 2.4)) * u, seed: n * 7.3 }); if (marks.length > 14) marks.shift();
      pops.push({ x, y: floor - 190 * u, age: 0, word: words[n % words.length], turn: (n % 2 ? -1 : 1) * 0.12 }); if (pops.length > 3) pops.shift(); thud(Math.min(1, power / 26));
      if (!still) for (let i = 0; i < 16; i++) chips.push({ x: x + (Math.random() - 0.5) * 90 * u, y: floor, vx: (Math.random() - 0.5) * 13 * u, vy: -(4 + Math.random() * 13) * u, r: (3 + Math.random() * 9) * u });
    };
    const rand = (i: number) => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };
    const limb = (list: number[], wide: number, colour: string) => { for (const [a, b] of [[wide + 7, "#0d140b"], [wide, colour]] as const) { g.strokeStyle = b; g.lineWidth = a * u; g.lineCap = g.lineJoin = "round"; g.beginPath(); list.forEach((i, k) => (k ? g.lineTo(dots[i].x, dots[i].y) : g.moveTo(dots[i].x, dots[i].y))); g.stroke(); } };
    const shape = (pts: [number, number][], colour: string, line = 5) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fillStyle = colour; g.fill(); g.strokeStyle = "#0d140b"; g.lineWidth = line * u; g.lineJoin = "round"; g.stroke(); };
    // The room never changes, so it is painted once and kept.
    const room = document.createElement("canvas");
    const decorate = () => {
      room.width = w + 60; room.height = h + 60; const g = room.getContext("2d")!; g.translate(30, 30);
      // Night over the city, seen through a wall of glass, and something wrong with the sky.
      const sky = g.createLinearGradient(0, 0, 0, floor); sky.addColorStop(0, "#2a1450"); sky.addColorStop(0.7, "#8a3d8f"); sky.addColorStop(1, "#f08a5c"); g.fillStyle = sky; g.fillRect(-30, -30, w + 60, floor + 30);
      const hx = w * 0.72, hy = floor * 0.2; for (let i = 5; i > 0; i--) { g.fillStyle = ["#fff", "#cfe8ff", "#6f9bff", "#3a4fd0", "#2f2a8f"][i - 1]; g.globalAlpha = i === 1 ? 1 : 0.55; g.beginPath(); g.ellipse(hx, hy, i * 30 * u, i * 11 * u, -0.1, 0, 7); g.fill(); } g.globalAlpha = 0.5; g.fillStyle = "#9fd0ff"; g.fillRect(hx - 3 * u, hy, 6 * u, floor - hy); g.globalAlpha = 1;
      for (let i = 0; i < 26; i++) { const bw = w / 22, bh = (0.2 + rand(i) * 0.42) * floor; g.fillStyle = i % 2 ? "#24123f" : "#35195a"; g.fillRect(i * bw * 0.88 - 10, floor - bh, bw, bh); g.fillStyle = "#ffd98a"; for (let k = 0; k < 9; k++) if (rand(i * 9 + k) > 0.55) g.fillRect(i * bw * 0.88 - 10 + (0.2 + (k % 3) * 0.26) * bw, floor - bh + (14 + Math.floor(k / 3) * 26) * u, bw * 0.12, 9 * u); }
      g.fillStyle = "#12091f"; for (let i = 0; i <= 5; i++) g.fillRect((i * w) / 5 - 7 * u, -30, 14 * u, floor + 30); g.fillRect(-30, floor * 0.07, w + 60, 12 * u);
      g.fillStyle = "#cdbf9d"; g.fillRect(-30, floor, w + 60, h - floor + 40); g.fillStyle = "#0d140b"; g.fillRect(-30, floor - 3 * u, w + 60, 7 * u); g.strokeStyle = "#9a8b68"; g.lineWidth = 3 * u; for (let i = -6; i < 16; i++) { g.beginPath(); g.moveTo(w / 2 + (i - 5) * 110 * u, floor + 4); g.lineTo(w / 2 + (i - 5) * 230 * u, h + 40); g.stroke(); }
    };
    const draw = () => {
      g.setTransform(c.width / w, 0, 0, c.width / w, 0, 0); g.clearRect(0, 0, w, h); g.save(); g.translate(Math.sin(last * 0.09) * shake * 12 * u, Math.cos(last * 0.11) * shake * 14 * u);
      g.drawImage(room, -30, -30);
      for (const m of marks) {
        g.fillStyle = "#6f6246"; g.strokeStyle = "#0d140b"; g.lineWidth = 5 * u; g.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283, q = m.r * (0.75 + rand(m.seed + i) * 0.45); g.lineTo(m.x + Math.cos(a) * q, floor + 34 * u + Math.sin(a) * q * 0.27); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#3a3120"; g.beginPath(); g.ellipse(m.x, floor + 38 * u, m.r * 0.62, m.r * 0.15, 0, 0, 7); g.fill();
        g.lineWidth = 4 * u; for (let i = 0; i < 9; i++) { let a = (i / 9) * 6.283 + rand(m.seed * 2 + i) * 0.5, x = m.x + Math.cos(a) * m.r * 0.9, y = floor + 34 * u + Math.sin(a) * m.r * 0.25; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { a += (rand(m.seed + i * 5 + k) - 0.5) * 1.1; x += Math.cos(a) * m.r * 0.36; y = Math.max(floor + 5 * u, y + Math.sin(a) * m.r * 0.12); g.lineTo(x, y); } g.stroke(); }
      }
      const d = dots, at = (i: number): [number, number] => [d[i].x, d[i].y];
      shape([at(4), at(12), at(14), at(15), at(13)], "#1f7a45"); limb([2, 6, 7], 17, "#26231f"); limb([0, 1, 2], 18, "#2f2b26"); shape([at(8), at(2), at(10), at(4)], "#163d27"); limb([2, 3, 4], 30, "#1b4a2e"); limb([3, 8, 9], 14, "#2b6b42"); limb([3, 10, 11], 14, "#2b6b42"); limb([8, 9], 13, "#d9a93a"); limb([10, 11], 13, "#d9a93a");
      // Head, very wide helmet, very surprised face.
      const a = Math.atan2(d[5].y - d[4].y, d[5].x - d[4].x) + Math.PI / 2; g.save(); g.translate(...at(5)); g.rotate(a); g.scale(u, u); g.strokeStyle = "#0d140b"; g.lineWidth = 5; g.lineJoin = "round"; g.fillStyle = "#f2c04a";
      for (const f of [-1, 1]) { g.beginPath(); g.moveTo(f * 12, -14); g.bezierCurveTo(f * 58, -20, f * 62, -66, f * 22, -86); g.bezierCurveTo(f * 42, -56, f * 30, -36, f * 4, -30); g.closePath(); g.fill(); g.stroke(); }
      g.fillStyle = "#f3d3b8"; g.beginPath(); g.ellipse(0, 0, 21, 25, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#f2c04a"; g.beginPath(); g.moveTo(-23, 4); g.quadraticCurveTo(-26, -30, 0, -32); g.quadraticCurveTo(26, -30, 23, 4); g.lineTo(13, 6); g.lineTo(12, -7); g.lineTo(0, -1); g.lineTo(-12, -7); g.lineTo(-13, 6); g.closePath(); g.fill(); g.stroke();
      g.lineWidth = 3; if (n >= ENOUGH) { for (const f of [-1, 1]) { g.beginPath(); g.moveTo(f * 7 - 4, 0); g.lineTo(f * 7 + 4, 8); g.moveTo(f * 7 + 4, 0); g.lineTo(f * 7 - 4, 8); g.stroke(); } } else for (const f of [-1, 1]) { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(f * 7, 4, 5, 6, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#0d140b"; g.beginPath(); g.arc(f * 7, 5, 2, 0, 7); g.fill(); }
      g.fillStyle = "#0d140b"; g.beginPath(); g.ellipse(0, 16, held || swing ? 6 : 5, held || swing ? 6 : 2, 0, 0, 7); g.fill(); g.restore();
      // The fist round his ankle.
      const arm = Math.atan2(-h * 0.7 - hand.y, w * 0.5 - hand.x); g.save(); g.translate(hand.x, hand.y); g.rotate(arm + Math.PI / 2); g.scale(u, u); g.strokeStyle = "#0d140b"; g.lineWidth = 7; g.lineJoin = "round";
      g.fillStyle = "#4f9c2b"; g.beginPath(); g.moveTo(-40, -20); g.quadraticCurveTo(-78, -300, -96, -1300); g.lineTo(96, -1300); g.quadraticCurveTo(88, -300, 42, -20); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = "#2f6b18"; g.lineWidth = 6; g.beginPath(); g.moveTo(-22, -70); g.quadraticCurveTo(-30, -170, -14, -300); g.moveTo(26, -90); g.quadraticCurveTo(38, -190, 20, -330); g.stroke();
      g.strokeStyle = "#0d140b"; g.lineWidth = 7; g.fillStyle = "#5cb035"; g.beginPath(); g.roundRect(-58, -46, 116, 74, 30); g.fill(); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-60 + i * 30, -14, 31, 58 - Math.abs(i - 1.4) * 5, 14); g.fill(); g.stroke(); } g.beginPath(); g.save(); g.translate(-50, 20); g.rotate(-0.95); g.roundRect(-14, -8, 78, 29, 14); g.restore(); g.fill(); g.stroke();
      g.fillStyle = "#a4e06a"; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-45 + i * 30, -4, 8, 4, 0, 0, 7); g.fill(); } g.restore();
      g.fillStyle = "#b3a581"; g.strokeStyle = "#0d140b"; g.lineWidth = 3 * u; for (const k of chips) { g.beginPath(); g.rect(k.x, k.y, k.r, k.r * 0.8); g.fill(); g.stroke(); }
      for (const o of pops) { const q = still ? 1 : Math.min(1, o.age * 9), fade = still ? 1 : Math.max(0, 1 - Math.max(0, o.age - 0.5) * 3); if (!fade) continue; g.save(); g.globalAlpha = fade; g.translate(Math.max(150 * u, Math.min(w - 150 * u, o.x)), o.y - o.age * 26 * u); g.rotate(o.turn); g.scale((1.7 - q * 0.7) * u, (1.7 - q * 0.7) * u); g.fillStyle = "#ffe14a"; g.strokeStyle = "#0d140b"; g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 28; i++) { const z = (i / 28) * 6.283, r = i % 2 ? 1 : 1.32 + rand(i + o.x) * 0.22; g.lineTo(Math.cos(z) * 122 * r, Math.sin(z) * 60 * r); } g.closePath(); g.fill(); g.stroke(); g.font = `400 58px ${getComputedStyle(document.body).getPropertyValue("--f-masthead")}, Impact`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 12; g.strokeText(o.word, 0, 3); g.fillStyle = "#e2352b"; g.fillText(o.word, 0, 3); g.restore(); }
      g.restore();
    };
    const step = (dt: number) => {
      quiet -= dt; shake = Math.max(0, shake - dt * 3.4);
      if (swing > 0) { swing = Math.max(0, swing - dt); const k = 1 - swing / 0.62, a = Math.PI * (side > 0 ? k : 1 - k); hand.tx = w / 2 + Math.cos(Math.PI - a) * Math.min(w * 0.3, 270 * u); hand.ty = floor - 90 * u - Math.sin(a) * 300 * u; if (!swing) { side = -side; hand.ty = floor - 54 * u; } }
      else if (!held) { hand.tx += (w / 2 - hand.tx) * dt * 2; hand.ty += (floor - 330 * u - hand.ty) * dt * (n >= ENOUGH ? 0.7 : 2); }
      hand.x += (hand.tx - hand.x) * Math.min(1, dt * 24); hand.y += (Math.min(hand.ty, floor - 26 * u) - hand.y) * Math.min(1, dt * 24);
      let worst = 0, where = 0; const pull = 2300 * u * dt * dt;
      for (const d of dots) { const vx = (d.x - d.px) * 0.992, vy = (d.y - d.py) * 0.992; d.px = d.x; d.py = d.y; d.x += vx; d.y += vy + pull; if (d.y > floor - 8 * u) { if (vy > worst) { worst = vy; where = d.x; } d.y = floor - 8 * u; d.py = d.y + vy * 0.18; d.px = d.x - vx * 0.55; } }
      for (let k = 0; k < 12; k++) { sticks.forEach(([a, b], i) => { const p = dots[a], q = dots[b], dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1, off = ((l - lengths[i] * u) / l) * 0.5; p.x += dx * off; p.y += dy * off; q.x -= dx * off; q.y -= dy * off; }); dots[0].x = hand.x; dots[0].y = hand.y; for (const d of dots) if (d.y > floor - 8 * u) d.y = floor - 8 * u; }
      if (worst > 11 * u && quiet < 0) wham(where, worst / u);
      for (const k of chips) { k.x += k.vx; k.y += k.vy; k.vy += 42 * u * dt; } chips = chips.filter((k) => k.y < h + 30); for (const o of pops) o.age += dt;
    };
    let owed = 0;
    const tick = (ms: number) => { owed += Math.min(0.12, (ms - last) / 1000 || 0.016); last = ms; while (owed >= 1 / 60) { step(1 / 60); owed -= 1 / 60; } draw(); if (seen && !still) id = requestAnimationFrame(tick); };
    const size = new ResizeObserver(() => { const nw = c.clientWidth, nh = c.clientHeight; if (!nw || (nw === w && nh === h)) return; w = nw; h = nh; const k = Math.min(devicePixelRatio, 1.5); c.width = w * k; c.height = h * k; u = Math.min(h / 700, w / 560); floor = h * 0.8; hand.x = hand.tx = w / 2; hand.y = hand.ty = floor - 330 * u; marks = []; decorate(); lay(hand.x, hand.y); draw(); });
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; cancelAnimationFrame(id); if (seen && !still) id = requestAnimationFrame(tick); });
    size.observe(c); eye.observe(c);
    act.current = {
      slam: () => { if (!w) return; if (still) { side = -side; hand.x = w / 2 - side * 110 * u; hand.y = floor - 26 * u; lay(hand.x, floor - 12 * u, side); pops = []; wham(w / 2 + side * 60 * u, 18); draw(); } else if (!swing) swing = 0.62; },
      reset: () => { n = 0; setHits(0); marks = []; pops = []; chips = []; if (still) { hand.x = w / 2; hand.y = floor - 330 * u; lay(hand.x, hand.y); draw(); } },
    };
    const spot = (e: PointerEvent) => { const r = c.getBoundingClientRect(); hand.tx = e.clientX - r.left; hand.ty = e.clientY - r.top; };
    const down = (e: PointerEvent) => { if (still) return; held = true; swing = 0; c.setPointerCapture(e.pointerId); spot(e); }, move = (e: PointerEvent) => { if (held) spot(e); }, up = () => { held = false; };
    c.addEventListener("pointerdown", down); c.addEventListener("pointermove", move); c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    return () => { cancelAnimationFrame(id); size.disconnect(); eye.disconnect(); c.removeEventListener("pointerdown", down); c.removeEventListener("pointermove", move); c.removeEventListener("pointerup", up); c.removeEventListener("pointercancel", up); };
  }, [still]);
  return (
    <div className={s.tower}>
      <canvas ref={canvas} role="img" aria-label="A green fist holding a small man in a horned helmet by the ankle, above a marble floor" />
      <p className={s.said} aria-live="polite">{said[Math.min(hits, ENOUGH)]}</p>
      <div className={s.keys}><button type="button" onClick={() => act.current.slam()}>Slam him</button>{hits > 0 && <button type="button" onClick={() => act.current.reset()}>Mend the floor</button>}<span>{hits > 0 ? `${hits} so far` : still ? "" : "Or drag him about yourself"}</span></div>
    </div>
  );
}
