"use client";
import { useEffect, useRef, type RefObject } from "react";

/** x is in pixels along the scroller, or a share of its width when it is 1 or less. */
export type BranchPoint = { x: number; dir: 1 | -1 };
type Props = { scroller: RefObject<HTMLDivElement | null>; gauge: RefObject<HTMLElement | null>; branches: BranchPoint[]; still: boolean; className: string };

/**
 * The thread itself: two dozen strands of light braided around a hot core, with
 * sparks travelling along it. Only the visible window is drawn, and only on screen.
 */
export function Strand({ scroller, gauge, branches, still, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current, box = scroller.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !box || !ctx) return;
    let w = 0, h = 0, frame = 0, visible = true, needle = 0;
    const N = 24;
    const strands = Array.from({ length: N }, (_, i) => {
      const r = Math.abs(Math.sin(i * 91.7) * 43758.5) % 1, q = Math.abs(Math.sin(i * 37.3) * 24634.6) % 1;
      return { amp: 4 + (i / N) * 30, k: 0.0042 + r * 0.007, sp: 0.25 + q * 0.7, ph: r * 9, a: 0.62 - (i / N) * 0.46, w: i < 5 ? 1.8 : 1, c: i % 5 === 3 ? "255,104,40" : i % 3 ? "255,176,84" : "255,222,160" };
    });
    const sparks = Array.from({ length: 46 }, (_, i) => ({ x: (i * 137.5) % 1, s: 0.03 + ((i * 53) % 10) / 160, k: i % N, r: 0.8 + ((i * 7) % 5) / 3 }));
    const wave = (x: number, t: number, s: (typeof strands)[number]) => Math.sin(x * s.k + t * s.sp + s.ph) * s.amp * (0.65 + 0.35 * Math.sin(x * 0.0021 + s.ph)) + Math.sin(x * s.k * 2.7 - t * s.sp * 1.3 + s.ph) * s.amp * 0.22;

    const draw = (ms: number) => {
      const t = still ? 3 : ms / 1000, left = box.scrollLeft, mid = h / 2;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const glow = ctx.createLinearGradient(0, mid - 100, 0, mid + 100);
      glow.addColorStop(0, "rgba(255,110,20,0)"); glow.addColorStop(0.5, `rgba(255,140,40,${0.3 + (still ? 0 : Math.sin(t * 1.7) * 0.03)})`); glow.addColorStop(1, "rgba(255,110,20,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, mid - 100, w, 200);
      ctx.lineJoin = "round";
      for (const s of strands) {
        ctx.beginPath();
        for (let x = -10; x <= w + 10; x += 10) ctx.lineTo(x, mid + wave(x + left, t, s));
        ctx.strokeStyle = `rgba(${s.c},${s.a})`;
        ctx.lineWidth = s.w;
        ctx.stroke();
      }
      for (const [size, colour] of [[13, "rgba(255,150,50,.22)"], [6, "rgba(255,200,120,.5)"], [2.4, "rgba(255,250,232,1)"]] as const) {
        ctx.beginPath();
        for (let x = -10; x <= w + 10; x += 10) ctx.lineTo(x, mid + wave(x + left, t, strands[0]) * 0.8);
        ctx.strokeStyle = colour;
        ctx.lineWidth = size;
        ctx.stroke();
      }
      for (const p of sparks) {
        const x = ((((p.x * w * 1.3 + t * p.s * 900 - left * 0.4) % (w * 1.1)) + w * 1.1) % (w * 1.1)) - 20;
        const y = mid + wave(x + left, t, strands[p.k]);
        ctx.fillStyle = "rgba(255,240,205,.95)";
        ctx.beginPath(); ctx.arc(x, y, p.r, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(255,170,70,.25)";
        ctx.beginPath(); ctx.arc(x, y, p.r * 4, 0, 7); ctx.fill();
      }

      // Films outside the main timeline leave on a branch that frays before it can rejoin.
      let alarm = 0;
      for (const b of branches) {
        const bx = b.x <= 1 ? b.x * w : b.x - left, reach = b.x <= 1 ? 0.45 : 1, x0 = bx - 160 * reach;
        alarm = Math.max(alarm, 1 - Math.min(1, Math.abs(bx - w / 2) / 420));
        if (x0 > w + 40 || x0 < -520) continue;
        for (let k = 0; k < 11; k++) {
          ctx.beginPath();
          for (let i = 0; i <= 48; i++) {
            const p = i / 48, e = Math.min(1, p * 2.5), rise = e * e * (3 - 2 * e) * 96;
            const fray = Math.max(0, p - 0.46) ** 1.3 * (k - 5) * 34;
            ctx.lineTo(x0 + p * 460 * reach, mid - (b.dir * rise + -fray) * (reach < 1 ? 0.62 : 1) + Math.sin(p * 9 + t * 2 + k) * (2 + p * 5));
          }
          const g = ctx.createLinearGradient(x0, 0, x0 + 460, 0);
          g.addColorStop(0, "rgba(255,210,130,.9)"); g.addColorStop(0.42, "rgba(255,80,44,.85)"); g.addColorStop(1, "rgba(255,50,40,0)");
          ctx.strokeStyle = g;
          ctx.lineWidth = k === 5 ? 3.6 : 1.1;
          ctx.stroke();
        }
      }
      needle += ((still ? alarm : alarm + Math.sin(t * 7) * 0.02) - needle) * (still ? 1 : 0.08);
      gauge.current?.style.setProperty("--level", needle.toFixed(3));
    };
    const loop = (ms: number) => { draw(ms); if (visible && !still) frame = requestAnimationFrame(loop); };
    const kick = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(loop); };
    const resize = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      w = box.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      kick();
    });
    resize.observe(box);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); });
    seen.observe(canvas);
    if (still) box.addEventListener("scroll", kick, { passive: true });
    return () => { cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect(); box.removeEventListener("scroll", kick); };
  }, [scroller, gauge, branches, still]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
