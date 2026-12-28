"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Character } from "@/lib/characters";
import { getFilm } from "@/lib/films";
import { Spoiler } from "@/components/Spoiler";
import { useReducedMotion } from "@/lib/motion";
import { scenes } from "./scenes";
import s from "./strange.module.css";

type Spark = { x: number; y: number; vx: number; vy: number; life: number; size: number };
type Point = { x: number; y: number };

/** Total turn around the centre of the stroke. A full circle is 2π, whatever its size or direction. */
function turned(points: Point[]) {
  const cx = points.reduce((n, p) => n + p.x, 0) / points.length;
  const cy = points.reduce((n, p) => n + p.y, 0) / points.length;
  let sum = 0;
  for (let i = 1; i < points.length; i++) {
    let d = Math.atan2(points[i].y - cy, points[i].x - cx) - Math.atan2(points[i - 1].y - cy, points[i - 1].x - cx);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    sum += d;
  }
  const r = points.reduce((n, p) => n + Math.hypot(p.x - cx, p.y - cy), 0) / points.length;
  return { sum: Math.abs(sum), cx, cy, r };
}

export function PortalRoom({ moments }: { moments: Character["moments"] }) {
  const room = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const portal = useRef<HTMLDivElement>(null);
  const stroke = useRef<Point[] | null>(null);
  const sparks = useRef<Spark[]>([]);
  const gate = useRef<{ x: number; y: number; r: number; max: number } | null>(null);
  const wake = useRef<() => void>(() => {});
  const [here, setHere] = useState(0);
  const [next, setNext] = useState<number | null>(null);
  const [hint, setHint] = useState("Draw a circle anywhere in this room");
  const still = useReducedMotion();
  const ahead = (here + 1) % moments.length;
  const place = moments[here];

  const arrive = useCallback((to: number) => {
    gate.current = null;
    setHere(to);
    setNext(null);
    setHint("Draw another to move on");
  }, []);

  const open = useCallback((x: number, y: number, to: number) => {
    const box = room.current;
    if (!box || gate.current) return;
    if (still) return arrive(to);
    const { clientWidth: w, clientHeight: h } = box;
    gate.current = { x, y, r: 10, max: Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 30 };
    setNext(to);
    wake.current();
  }, [arrive, still]);

  // One loop for sparks and for the widening gate. It sleeps when nothing is burning.
  useEffect(() => {
    const el = canvas.current, box = room.current;
    const ctx = el?.getContext("2d");
    if (!el || !box || !ctx) return;
    let frame = 0, last = 0, held = 0;

    const size = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      el.width = box.clientWidth * dpr;
      el.height = box.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    size.observe(box);

    const tick = (ms: number) => {
      const real = (ms - last) / 1000 || 0.016;
      const dt = Math.min(0.034, real);
      // The gate keeps to the clock, so it opens on time even on a slow device.
      const gdt = Math.min(0.25, real);
      last = ms;
      ctx.clearRect(0, 0, box.clientWidth, box.clientHeight);
      ctx.globalCompositeOperation = "lighter";
      const g = gate.current;
      if (g && portal.current) {
        held += gdt;
        // Snap open to a doorway, hold long enough to look through it, then step in.
        const door = Math.min(190, g.max * 0.4);
        if (held < 1.15) g.r += (door - g.r) * (1 - Math.exp(-gdt * 7));
        else g.r += (g.r * 2.6 + 160) * gdt;
        portal.current.style.clipPath = `circle(${g.r}px at ${g.x}px ${g.y}px)`;
        for (let i = 0; i < 22; i++) {
          const a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 260;
          sparks.current.push({ x: g.x + Math.cos(a) * g.r, y: g.y + Math.sin(a) * g.r, vx: -Math.sin(a) * v + Math.cos(a) * 60, vy: Math.cos(a) * v + Math.sin(a) * 60, life: 0.25 + Math.random() * 0.5, size: 1 + Math.random() * 2.4 });
        }
        for (const [w, c] of [[18, "rgba(255,110,20,.25)"], [7, "rgba(255,160,60,.8)"], [2.5, "#fff2d0"]] as const) {
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
          ctx.lineWidth = w;
          ctx.strokeStyle = c;
          ctx.stroke();
        }
        if (g.r > g.max) { held = 0; arrive(Number(portal.current.dataset.to)); }
      } else held = 0;

      const path = stroke.current;
      if (path && path.length > 1) {
        for (const [w, c] of [[14, "rgba(255,110,20,.3)"], [4, "#ffc37a"]] as const) {
          ctx.beginPath();
          path.forEach((p) => ctx.lineTo(p.x, p.y));
          ctx.lineCap = ctx.lineJoin = "round";
          ctx.lineWidth = w;
          ctx.strokeStyle = c;
          ctx.stroke();
        }
      }
      for (const p of sparks.current) {
        p.life -= dt;
        p.vy += 520 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        ctx.lineWidth = p.size;
        ctx.strokeStyle = `rgba(255,${150 + Math.round(p.life * 160)},70,${Math.min(1, p.life * 3)})`;
        ctx.stroke();
      }
      sparks.current = sparks.current.filter((p) => p.life > 0).slice(-900);
      if (gate.current || stroke.current || sparks.current.length) frame = requestAnimationFrame(tick);
      else { frame = 0; ctx.clearRect(0, 0, box.clientWidth, box.clientHeight); }
    };
    wake.current = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    return () => { cancelAnimationFrame(frame); size.disconnect(); };
  }, [arrive]);

  const at = (e: PointerEvent<HTMLElement>): Point => {
    const b = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top };
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (gate.current || e.button !== 0 || (e.target as Element).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    stroke.current = [at(e)];
    wake.current();
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const path = stroke.current;
    if (!path) return;
    const p = at(e), prev = path[path.length - 1];
    if (Math.hypot(p.x - prev.x, p.y - prev.y) < 5) return;
    path.push(p);
    for (let i = 0; i < 5; i++) sparks.current.push({ ...p, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.7) * 220, life: 0.3 + Math.random() * 0.4, size: 1 + Math.random() * 2 });
    if (path.length < 10) return;
    const t = turned(path);
    const gap = Math.hypot(p.x - path[0].x, p.y - path[0].y);
    if (t.r > 34 && t.sum > 5.2 && gap < t.r * 0.9) {
      stroke.current = null;
      open(t.cx, t.cy, ahead);
    }
  };
  const up = () => {
    if (!stroke.current) return;
    const tried = stroke.current.length > 3;
    stroke.current = null;
    if (tried) setHint("Not quite closed. Go all the way round");
  };

  return (
    <section className={s.portals} aria-labelledby="portals">
      <div className={s.portalHead}>
        <h2 id="portals">Five doors</h2>
        <p>{hint}, or use the button.</p>
        <button type="button" onClick={() => { const b = room.current; if (b) open(b.clientWidth / 2, b.clientHeight * 0.42, ahead); }}>Open a portal to {moments[ahead].place}</button>
      </div>
      <div ref={room} className={s.room} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className={s.scene}>{scenes[here]}</div>
        {next !== null && <div ref={portal} data-to={next} className={s.scene} style={{ clipPath: "circle(0px)" } as CSSProperties}>{scenes[next]}</div>}
        <canvas ref={canvas} aria-hidden="true" />
        <div className={s.placard} aria-live="polite" data-away={next !== null || undefined}>
          <h3>{place.title}</h3>
          <Spoiler key={here} film={place.film} about="what happens in this place"><p>{place.text}</p></Spoiler>
          <p className={s.where}>{place.place}, <cite>{getFilm(place.film).title}</cite></p>
        </div>
      </div>
    </section>
  );
}
