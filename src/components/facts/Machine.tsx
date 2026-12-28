"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { facts } from "@/lib/facts";
import { getFilm } from "@/lib/films";
import { useReducedMotion } from "@/lib/motion";
import { updateFan, useFan } from "@/lib/quiz";
import { useSafe } from "@/lib/watched";
import s from "./facts.module.css";

type Ball = { x: number; y: number; vx: number; vy: number; a: number; top: string; low: string };
const R = 34, G = 250, CX = 280, CY = 280;
const seeded = (n: number) => { const v = Math.sin(n * 91.7 + 4.1) * 43758.5; return v - Math.floor(v); };
const fill = (): Ball[] => facts.slice(0, 38).map((f, i) => { const c = getFilm(f.film).colors, a = seeded(i) * 6.28, r = Math.sqrt(seeded(i + 60)) * 190; return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r, vx: 0, vy: 0, a: seeded(i + 9) * 6.28, top: c[0], low: c[1] }; });

const oneOf = (list: number[]) => list[Math.floor(Math.random() * list.length)];
function step(balls: Ball[], stir: number) {
  for (const b of balls) { b.vy += 0.55; if (stir) { const dx = b.x - CX, dy = b.y - CY; b.vx += -dy * 0.006 * stir + (Math.random() - 0.5) * stir * 2.2; b.vy += dx * 0.006 * stir - Math.random() * stir * 1.7; } b.vx *= 0.985; b.vy *= 0.985; b.x += b.vx; b.y += b.vy; b.a += b.vx * 0.02; }
  for (let n = 0; n < 5; n++) {
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) { const p = balls[i], q = balls[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.01; if (d >= R * 2) continue; const k = (R * 2 - d) / 2 / d, ux = dx * k, uy = dy * k; p.x -= ux; p.y -= uy; q.x += ux; q.y += uy; const rel = ((q.vx - p.vx) * dx + (q.vy - p.vy) * dy) / d; if (rel < 0) { const m = (rel * 0.62) / d; p.vx += dx * m; p.vy += dy * m; q.vx -= dx * m; q.vy -= dy * m; } }
    for (const b of balls) { const dx = b.x - CX, dy = b.y - CY, d = Math.hypot(dx, dy) || 0.01, max = G - R - 4; if (d > max) { const ux = dx / d, uy = dy / d; b.x = CX + ux * max; b.y = CY + uy * max; const out = b.vx * ux + b.vy * uy; if (out > 0) { b.vx -= ux * out * 1.35; b.vy -= uy * out * 1.35; } } }
  }
}
function draw(g: CanvasRenderingContext2D, balls: Ball[]) {
  g.clearRect(0, 0, 560, 560);
  for (const b of balls) {
    g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.lineWidth = 4; g.strokeStyle = "#07211f";
    g.fillStyle = b.low; g.beginPath(); g.arc(0, 0, R - 2, 0, Math.PI); g.fill(); g.fillStyle = b.top; g.beginPath(); g.arc(0, 0, R - 2, Math.PI, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(0, 0, R - 2, 0, 6.29); g.moveTo(-R + 2, 0); g.lineTo(R - 2, 0); g.stroke(); g.restore();
    g.fillStyle = "#ffffffb8"; g.beginPath(); g.ellipse(b.x - 11, b.y - 14, 8, 5, -0.7, 0, 6.29); g.fill();
  }
}

/** A glass bowl of capsules. Turn the handle round once, or press it, and one drops out with a fact inside. */
/** Every fact you keep drops a capsule in the jar, five to a layer. */
function Jar({ kept }: { kept: [string, string, string][] }) {
  return (
    <svg viewBox="0 0 220 280" className={s.jar} aria-hidden="true">
      <path d="M52 44h116v20q30 12 30 44v132q0 26-26 26H48q-26 0-26-26V108q0-32 30-44z" fill="#e9fffb1f" stroke="#e9fffb" strokeWidth="6" />
      {kept.slice(0, 40).map((c, n) => { const row = Math.floor(n / 5), x = 50 + (n % 5) * 29 + (row % 2 ? 4 : 0), y = 246 - row * 20; return <g key={n} transform={`rotate(${(n * 67) % 360} ${x} ${y})`}><circle cx={x} cy={y} r="13.500" fill={c[0]} stroke="#07211f" strokeWidth="2.500" /><path d={`M${x - 13} ${y}a13 13 0 0 0 26 0z`} fill={c[1]} /></g>; })}
      <path d="M44 12h132v32H44z" fill="#e8412f" stroke="#e9fffb" strokeWidth="6" /><path d="M42 116v96" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".6" />
      {kept.length < 16 && <g transform="rotate(-4 118 150)"><path d="M66 122h104v52H66z" fill="#ffdb3d" /><text x="118" y="156" textAnchor="middle" fontSize="26" fill="#07211f" style={{ fontFamily: "var(--font-shop)" }}>Mine</text></g>}
    </svg>
  );
}

export function Machine() {
  const canvas = useRef<HTMLCanvasElement>(null), stir = useRef(0), wake = useRef<() => void>(() => {}), knob = useRef<HTMLButtonElement>(null), drag = useRef<{ last: number; sum: number } | null>(null), busy = useRef(false), timer = useRef(0);
  const [turn, setTurn] = useState(0), [now, setNow] = useState<number | null>(null), [stage, setStage] = useState<"ready" | "falling" | "open">("ready"), [round, setRound] = useState(0);
  const still = useReducedMotion(), safe = useSafe(), fan = useFan(), have = facts.filter((f) => fan.facts.includes(f.id));

  useEffect(() => {
    const c = canvas.current, g = c?.getContext("2d"); if (!c || !g) return;
    const balls = fill(); let id = 0, quiet = 0, on = true;
    for (let i = 0; i < 260; i++) step(balls, 0);
    draw(g, balls);
    const loop = () => { id = 0; step(balls, stir.current); stir.current = Math.max(0, stir.current - 0.018); draw(g, balls); const speed = balls.reduce((m, b) => Math.max(m, Math.abs(b.vx) + Math.abs(b.vy)), 0); quiet = stir.current || speed > 1.4 ? 0 : quiet + 1; if (on && quiet < 40) id = requestAnimationFrame(loop); };
    wake.current = () => { quiet = 0; if (!still && on && !id) id = requestAnimationFrame(loop); };
    const see = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && stir.current) wake.current(); }); see.observe(c);
    return () => { cancelAnimationFrame(id); see.disconnect(); };
  }, [still]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const drop = () => {
    if (busy.current) return; busy.current = true;
    const ok = facts.map((f, i) => (safe(f.spoils) && i !== now ? i : -1)).filter((i) => i >= 0), fresh = ok.filter((i) => !fan.facts.includes(facts[i].id)), pick = oneOf(fresh.length ? fresh : ok);
    stir.current = 1; wake.current(); setStage("falling"); setNow(pick); setRound((r) => r + 1);
    timer.current = window.setTimeout(() => { busy.current = false; setStage("open"); updateFan((f) => (f.facts.includes(facts[pick].id) ? {} : { facts: [...f.facts, facts[pick].id] })); }, still ? 0 : 1150);
  };
  const angle = (e: React.PointerEvent) => { const r = knob.current!.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
  const fact = now === null ? null : facts[now], film = fact && getFilm(fact.film), skin = film ? ({ "--g": film.colors[0], "--i": film.colors[1] } as CSSProperties) : undefined;

  return (
    <>
      <section className={s.room} aria-labelledby="facts-title">
        <div className={s.machine}>
          <div className={s.globe}><canvas ref={canvas} width={560} height={560} aria-hidden="true" /></div>
          <div className={s.base}>
            <span className={s.plate} aria-hidden="true">No coins. One turn.</span>
            <button ref={knob} type="button" className={s.knob} style={{ rotate: `${turn}deg` }} aria-label="Turn the handle for a fact"
              onPointerDown={(e) => { if (busy.current) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { last: angle(e), sum: 0 }; }}
              onPointerMove={(e) => { const d = drag.current; if (!d) return; const a = angle(e), by = ((a - d.last + 540) % 360) - 180; d.last = a; d.sum += by; setTurn((t) => t + by); stir.current = Math.min(0.5, Math.abs(d.sum) / 300); wake.current(); if (Math.abs(d.sum) > 270) { drag.current = { last: a, sum: 1e6 }; drop(); drag.current = null; } }}
              onPointerUp={() => { const d = drag.current; drag.current = null; if (d && Math.abs(d.sum) < 270) { setTurn((t) => t + 360 - d.sum); drop(); } }} onPointerCancel={() => { drag.current = null; }}
              onClick={(e) => { if (e.detail === 0) { setTurn((t) => t + 360); drop(); } }}><i /></button>
            <span className={s.chute} aria-hidden="true">{stage === "falling" && !still && <b key={round} style={skin} />}</span>
          </div>
        </div>
        <div className={s.talk}>
          <h1 id="facts-title">Forty small things worth knowing</h1>
          <div aria-live="polite" className={s.out}>
            {fact && film && stage === "open" ? (
              <article key={round} className={s.slip} style={skin}><p>{fact.text}</p><footer><Link href={`/stories/${film.slug}`}>{film.title}</Link><span>{fact.kind === "set" ? "Behind the camera" : "In the story"}</span></footer></article>
            ) : <p className={s.hint}>{stage === "falling" ? "Here it comes…" : "Drag the brass handle all the way round, or just press it."}</p>}
          </div>
          {stage === "open" && <button type="button" className={s.again} onClick={() => { setTurn((t) => t + 360); drop(); }}>Another turn</button>}
        </div>
      </section>
      <section className={s.shelf} aria-labelledby="shelf">
        <Jar kept={have.map((f) => getFilm(f.film).colors)} />
        <div>
        <h2 id="shelf">{have.length ? `Your jar: ${have.length} of ${facts.length}` : "Your jar is empty"}</h2>
        {have.length ? <ul>{have.map((f) => { const m = getFilm(f.film); return <li key={f.id} style={{ "--g": m.colors[0], "--i": m.colors[1] } as CSSProperties}><p>{f.text}</p></li>; })}</ul> : <p>Every fact you win is kept here, so you can bring it up at dinner.</p>}
        </div>
      </section>
    </>
  );
}
