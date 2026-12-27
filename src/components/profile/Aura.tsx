"use client";
import { useEffect, useRef } from "react";

/** A temporal aura: rings of light whose wobble comes from the variant number. */
export function Aura({ color, seed, still, className }: { color: string; seed: string; still: boolean; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current, g = c?.getContext("2d");
    if (!c || !g) return;
    const n = [...seed].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7);
    const S = 220;
    c.width = c.height = S;
    let frame = 0, visible = false;
    const draw = (ms: number) => {
      const t = still ? 2 : ms / 1000;
      g.globalCompositeOperation = "source-over";
      g.fillStyle = "#1c0c04";
      g.fillRect(0, 0, S, S);
      g.globalCompositeOperation = "lighter";
      for (let r = 0; r < 9; r++) {
        g.beginPath();
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * Math.PI * 2;
          const q = 20 + r * 8.5 + Math.sin(a * (2 + (n % 4)) + t * 0.9 + r * 0.5) * (3 + r) + Math.sin(a * (5 + (n % 3)) - t * 1.4 + r) * 2.4;
          g.lineTo(S / 2 + Math.cos(a) * q, S / 2 + Math.sin(a) * q);
        }
        g.strokeStyle = r % 3 === 1 ? "#ffd9a0" : color;
        g.globalAlpha = 0.8 - r * 0.07;
        g.lineWidth = 3;
        g.stroke();
      }
      g.globalAlpha = 1;
      if (visible && !still) frame = requestAnimationFrame(draw);
    };
    // Drawn once straight away, so a saved card has it even if it was never scrolled into view.
    draw(2000);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(frame); if (visible) frame = requestAnimationFrame(draw); });
    seen.observe(c);
    return () => { cancelAnimationFrame(frame); seen.disconnect(); };
  }, [color, seed, still]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
