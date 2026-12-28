"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import type { Face } from "./Clock";

const EDGE = 8, clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

/**
 * Pick her up, swing her about, throw her. She falls, bounces off the sides, lands on the floor and gets dizzy.
 * Arrow keys walk her along instead. `x` and `y` are how far she is from her own corner.
 */
export function usePlay(dock: RefObject<HTMLButtonElement | null>, host: RefObject<HTMLDivElement | null>, still: boolean) {
  const [face, setFace] = useState<Face>(), [moved, setMoved] = useState(false);
  const at = useRef({ x: 0, y: 0, vx: 0, vy: 0, turn: 0 }), hold = useRef<{ id: number; px: number; py: number; ox: number; oy: number; t: number; live: boolean }>(undefined);
  const frame = useRef(0), calm = useRef(0), skip = useRef(false);

  const put = () => { const a = at.current, h = host.current; if (!h) return; h.style.setProperty("--x", `${a.x}px`); h.style.setProperty("--y", `${a.y}px`); h.style.setProperty("--turn", `${a.turn}deg`); h.toggleAttribute("data-left", a.x < -innerWidth / 2); };
  /** How far she can go before she meets a wall, the ceiling or the floor. */
  const room = () => { const h = host.current, w = dock.current?.offsetWidth ?? 92, tall = dock.current?.offsetHeight ?? 110, css = h ? getComputedStyle(h) : undefined, right = parseFloat(css?.right ?? "14"), bottom = parseFloat(css?.bottom ?? "12"); return { left: -(innerWidth - w - right - EDGE), right: right - EDGE, top: -(innerHeight - tall - bottom - EDGE), floor: 0 }; };
  const mood = (f: Face, ms: number) => { setFace(f); clearTimeout(calm.current); calm.current = window.setTimeout(() => setFace(undefined), ms); };

  const fall = () => {
    const a = at.current; let last = performance.now(), hit = 0;
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000), r = room(); last = now;
      a.vy += 2600 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.turn += a.vx * dt * 0.7;
      if (a.x < r.left || a.x > r.right) { a.x = clamp(a.x, r.left, r.right); hit = Math.max(hit, Math.abs(a.vx)); a.vx *= -0.62; if (Math.abs(a.vx) > 160) setFace("oops"); }
      if (a.y < r.top) { a.y = r.top; a.vy = Math.abs(a.vy) * 0.5; }
      let down = false;
      if (a.y >= r.floor) { a.y = r.floor; hit = Math.max(hit, a.vy); a.vx *= 0.72; if (a.vy > 220) a.vy *= -0.48; else { a.vy = 0; down = true; } }
      // On her feet again, whichever way round she landed.
      if (down) { a.turn = ((((a.turn + 180) % 360) + 360) % 360) - 180; a.turn *= 0.82; a.vx *= 0.9; }
      put();
      if (down && Math.abs(a.vx) < 6 && Math.abs(a.turn) < 0.5) { a.vx = a.turn = 0; put(); mood(hit > 1500 ? "dizzy" : hit > 700 ? "laugh" : "proud", hit > 1500 ? 2600 : 1500); return; }
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    // Turning the phone or resizing the window must never leave her outside it.
    const fit = () => { const a = at.current, r = room(); a.x = clamp(a.x, r.left, Math.max(0, r.right)); a.y = clamp(a.y, r.top, 0); put(); };
    window.addEventListener("resize", fit);
    return () => { window.removeEventListener("resize", fit); cancelAnimationFrame(frame.current); clearTimeout(calm.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- everything it uses lives in refs
  }, []);

  // On a new page she starts from her own corner, so she is never left standing on its buttons.
  const path = usePathname(), [was, setWas] = useState(path);
  if (was !== path) { setWas(path); setMoved(false); setFace(undefined); }
  useEffect(() => { cancelAnimationFrame(frame.current); at.current = { x: 0, y: 0, vx: 0, vy: 0, turn: 0 }; put(); }, [path]); // eslint-disable-line react-hooks/exhaustive-deps -- refs again

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button) return;
    cancelAnimationFrame(frame.current); skip.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    hold.current = { id: e.pointerId, px: e.clientX, py: e.clientY, ox: at.current.x, oy: at.current.y, t: performance.now(), live: false };
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const g = hold.current, a = at.current; if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.px, dy = e.clientY - g.py;
    if (!g.live) { if (Math.hypot(dx, dy) < 7) return; g.live = true; skip.current = true; setMoved(true); clearTimeout(calm.current); setFace("wow"); host.current?.setAttribute("data-held", ""); }
    const now = performance.now(), dt = Math.max(8, now - g.t) / 1000, r = room(), x = clamp(g.ox + dx, r.left, r.right), y = clamp(g.oy + dy, r.top, 0);
    a.vx = a.vx * 0.6 + ((x - a.x) / dt) * 0.4; a.vy = a.vy * 0.6 + ((y - a.y) / dt) * 0.4; a.x = x; a.y = y; g.t = now;
    if (!still) { a.turn = clamp(a.vx * 0.03, -38, 38); setFace(Math.hypot(a.vx, a.vy) > 1500 ? "oops" : "wow"); }
    put();
  };
  const up = (e: PointerEvent<HTMLButtonElement>) => {
    const g = hold.current; if (!g || g.id !== e.pointerId) return;
    hold.current = undefined; host.current?.removeAttribute("data-held");
    if (!g.live) { if (at.current.y < 0 && !still) fall(); return; }
    const a = at.current;
    // Held still before letting go means put down, not thrown.
    if (performance.now() - g.t > 90) a.vx = a.vy = 0;
    a.vx = clamp(a.vx, -2600, 2600); a.vy = clamp(a.vy, -2600, 2600);
    if (still) { a.turn = 0; a.y = 0; put(); setFace(undefined); } else fall();
  };
  const key = (e: KeyboardEvent<HTMLButtonElement>) => {
    const a = at.current, r = room(), step = e.shiftKey ? 160 : 48;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { a.x = clamp(a.x + (e.key === "ArrowLeft" ? -step : step), r.left, Math.max(0, r.right)); if (a.x > 0) a.x = 0; }
    else if (e.key === "ArrowUp" && !still) { if (a.y < 0) return; a.vy = -1150; a.vx = 0; setFace("wow"); cancelAnimationFrame(frame.current); fall(); }
    else return;
    e.preventDefault(); setMoved(true); put();
  };
  const home = () => { cancelAnimationFrame(frame.current); at.current = { x: 0, y: 0, vx: 0, vy: 0, turn: 0 }; put(); setMoved(false); mood("happy", 600); };
  /** True when the press that just ended was a throw, so it should not also open her panel. */
  const thrown = () => { const was = skip.current; skip.current = false; return was; };
  return { face, moved, home, thrown, on: { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up, onKeyDown: key } };
}
