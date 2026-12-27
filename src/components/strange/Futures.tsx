"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import s from "./strange.module.css";

const STEP = 13;

/** A field of failed futures with one that works. It moves each time you find it. */
export function Futures() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [seed, setSeed] = useState(0.372);
  const [found, setFound] = useState(0);
  const [tries, setTries] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const winner = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const draw = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.floor(w / STEP), rows = Math.floor(h / STEP);
      const at = (c: number, r: number) => ({ x: (c + 0.5) * (w / cols), y: (r + 0.5) * (h / rows) });
      // Never hide the winner behind the words.
      const words = panel.current;
      const covered = ({ x, y }: { x: number; y: number }) => {
        if (!words) return false;
        const a = canvas.getBoundingClientRect(), b = words.getBoundingClientRect();
        return x > b.left - a.left - 12 && x < b.right - a.left + 12 && y > b.top - a.top - 12 && y < b.bottom - a.top + 12;
      };
      let pick = { c: 2, r: 2 };
      for (let i = 0; i < 40; i++) {
        pick = { c: 2 + Math.floor((((seed + i * 0.0173) * 9301) % 1) * (cols - 4)), r: 2 + Math.floor((((seed + i * 0.0291) * 4973) % 1) * (rows - 4)) };
        if (!covered(at(pick.c, pick.r))) break;
      }
      winner.current = at(pick.c, pick.r);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const { x, y } = at(c, r);
          const v = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
          const n = v - Math.floor(v);
          const win = c === pick.c && r === pick.r;
          ctx.fillStyle = win ? "#fff27a" : ["#1f8f62", "#197a54", "#2aa974"][Math.floor(n * 3)];
          ctx.beginPath();
          ctx.arc(x, y, win ? 4.6 : 1.8 + n * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [seed]);

  const look = (e: PointerEvent<HTMLCanvasElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    if (Math.hypot(e.clientX - b.left - winner.current.x, e.clientY - b.top - winner.current.y) < 20) {
      setFound(found + 1);
      setSeed((seed * 7.31 + 0.137) % 1);
    } else setTries(tries + 1);
  };

  return (
    <section className={s.futures} aria-labelledby="futures">
      <canvas ref={ref} onPointerDown={look} role="img" aria-label="A field of thousands of green dots. One is yellow." />
      <div ref={panel}>
        <h2 id="futures">14,000,605 futures. One win.</h2>
        <p>Each green dot is a war they lost. The yellow one is the war they won. Go on, find it.</p>
        <p role="status">{found ? `Found ${found} ${found === 1 ? "time" : "times"}. It has moved.` : tries ? `${tries} ${tries === 1 ? "future" : "futures"} ruled out.` : ""}</p>
      </div>
    </section>
  );
}
