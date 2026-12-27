"use client";
import { useEffect, useRef, useState } from "react";
import type { Character } from "@/lib/characters";
import { useReducedMotion } from "@/lib/motion";
import s from "./spider.module.css";

const SPOKES = 18, RINGS = 9;
type Node = { x: number; y: number; px: number; py: number; hx: number; hy: number; fixed: boolean };

/** A web you can grab. Each knot is a small weight on springs; the powers ride on six of them. */
export function WebWall({ powers }: { powers: Character["powers"] }) {
  const [on, setOn] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pluck = useRef<(i: number) => void>(() => {});
  const still = useReducedMotion();

  useEffect(() => {
    const host = box.current, c = canvas.current, g = c?.getContext("2d");
    if (!host || !c || !g) return;
    const labels = [...host.querySelectorAll<HTMLElement>("button")];
    const spots = labels.map((_, i) => 1 + (i % 2 ? 6 : 4) * SPOKES + ((i * 3 + 1) % SPOKES));
    let nodes: Node[] = [], links: [number, number, number][] = [], w = 0, h = 0, frame = 0, seen = false, calm = 0;
    let held = -1, mx = 0, my = 0;

    const build = () => {
      const dpr = Math.min(2, devicePixelRatio);
      w = host.clientWidth; h = host.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const add = (x: number, y: number, fixed: boolean) => nodes.push({ x, y, px: x, py: y, hx: x, hy: y, fixed });
      nodes = []; links = [];
      add(w / 2, h / 2, false);
      for (let r = 1; r <= RINGS; r++) for (let k = 0; k < SPOKES; k++) {
        const a = (k / SPOKES) * Math.PI * 2 + Math.sin(k * 5.1) * 0.06, q = r === RINGS ? 1.5 : (r / RINGS) ** 0.86 * (1 + Math.sin(k * 3.7 + r) * 0.02);
        add(w / 2 + Math.cos(a) * q * w * 0.5, h / 2 + Math.sin(a) * q * h * 0.5, r === RINGS);
      }
      const id = (r: number, k: number) => (r ? 1 + (r - 1) * SPOKES + ((k + SPOKES) % SPOKES) : 0);
      const join = (a: number, b: number) => links.push([a, b, Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y) * 0.97]);
      for (let r = 1; r <= RINGS; r++) for (let k = 0; k < SPOKES; k++) { join(id(r - 1, k), id(r, k)); if (r < RINGS) join(id(r, k), id(r, k + 1)); }
    };
    const draw = () => {
      g.clearRect(0, 0, w, h);
      g.lineCap = "round";
      for (const [colour, width, off] of [["rgba(8,4,30,.5)", 3, 4], ["#fff", 1.7, 0]] as const) {
        g.strokeStyle = colour; g.lineWidth = width;
        g.beginPath();
        links.forEach(([a, b], i) => {
          const p = nodes[a], q = nodes[b];
          g.moveTo(p.x + off, p.y + off);
          // Threads between spokes hang toward the middle, as real ones do.
          if (b < 1 + (RINGS - 1) * SPOKES && i && a && Math.floor((a - 1) / SPOKES) === Math.floor((b - 1) / SPOKES)) g.quadraticCurveTo((p.x + q.x) / 2 + (nodes[0].x - (p.x + q.x) / 2) * 0.06 + off, (p.y + q.y) / 2 + (nodes[0].y - (p.y + q.y) / 2) * 0.06 + off, q.x + off, q.y + off);
          else g.lineTo(q.x + off, q.y + off);
        });
        g.stroke();
      }
      labels.forEach((l, i) => {
        const n = nodes[spots[i]], half = l.offsetWidth / 2 + 6;
        l.style.transform = `translate(${Math.min(w - half, Math.max(half, n.x))}px, ${Math.min(h - 30, Math.max(30, n.y))}px) translate(-50%, -50%) rotate(${Math.max(-14, Math.min(14, (n.x - n.hx) * 0.12))}deg)`;
      });
    };
    const step = () => {
      let motion = 0;
      for (const n of nodes) {
        if (n.fixed) continue;
        const vx = (n.x - n.px) * 0.972 + (n.hx - n.x) * 0.012, vy = (n.y - n.py) * 0.972 + (n.hy - n.y) * 0.012;
        n.px = n.x; n.py = n.y; n.x += vx; n.y += vy;
        motion = Math.max(motion, Math.abs(vx) + Math.abs(vy));
      }
      if (held >= 0) { const n = nodes[held]; n.x += (mx - n.x) * 0.5; n.y += (my - n.y) * 0.5; motion = 9; }
      for (let i = 0; i < 5; i++) for (const [a, b, len] of links) {
        const p = nodes[a], q = nodes[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, f = ((d - len) / d) * 0.5 * (d > len ? 0.8 : 0.1);
        if (!p.fixed) { p.x += dx * f * (q.fixed ? 2 : 1); p.y += dy * f * (q.fixed ? 2 : 1); }
        if (!q.fixed) { q.x -= dx * f * (p.fixed ? 2 : 1); q.y -= dy * f * (p.fixed ? 2 : 1); }
      }
      draw();
      calm = motion < 0.03 ? calm + 1 : 0;
      if (seen && calm < 40) frame = requestAnimationFrame(step);
    };
    const wake = () => { calm = 0; cancelAnimationFrame(frame); if (still) draw(); else frame = requestAnimationFrame(step); };
    pluck.current = (i) => { if (still) return; const n = nodes[spots[i]]; if (!n) return; n.px = n.x + (nodes[0].x - n.x) * 0.22; n.py = n.y - 46; wake(); };

    const at = (e: PointerEvent) => { const b = host.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; };
    const down = (e: PointerEvent) => {
      if (still) return;
      at(e);
      let best = 90;
      nodes.forEach((n, i) => { const d = Math.hypot(n.x - mx, n.y - my); if (!n.fixed && d < best) { best = d; held = i; } });
      if (held >= 0) wake();
    };
    const move = (e: PointerEvent) => { if (held >= 0) at(e); };
    const up = () => { held = -1; };
    host.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    const size = new ResizeObserver(() => { build(); draw(); wake(); });
    size.observe(host);
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else cancelAnimationFrame(frame); });
    view.observe(host);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      host.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [still]);

  return (
    <section className={s.webwall} aria-labelledby="powers">
      <div className={s.webText}>
        <h2 id="powers">Pull a thread</h2>
        <div className={s.power} aria-live="polite"><h3>{powers[on].name}</h3><p>{powers[on].text}</p></div>
      </div>
      <div ref={box} className={s.web}>
        <canvas ref={canvas} aria-hidden="true" />
        {powers.map((p, i) => <button key={p.name} type="button" aria-pressed={on === i} onClick={() => { setOn(i); pluck.current(i); }}>{p.name}</button>)}
      </div>
    </section>
  );
}
