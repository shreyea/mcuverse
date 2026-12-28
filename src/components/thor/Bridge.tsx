"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { SceneCanvas } from "@/components/SceneCanvas";
import { useReducedMotion } from "@/lib/motion";
import { useProfile } from "@/lib/profile";
import type { SceneView } from "@/lib/three/stage";
import { useWatched } from "@/lib/watched";
import { setThunder, thunder, useThunder } from "./sounds";
import s from "./thor.module.css";

/** Hold to call the storm, or keep tapping. Let go too soon and it drains away. */
export function Bridge() {
  const view = useRef<SceneView | null>(null), button = useRef<HTMLButtonElement>(null), flash = useRef<HTMLDivElement>(null), held = useRef(false), charge = useRef(0), frame = useRef(0), over = useRef(false), late = useRef(0);
  const [done, setDone] = useState(false), [early, setEarly] = useState(false), [open, setOpen] = useState(false), loud = useThunder(), still = useReducedMotion(), watched = useWatched(), { shield } = useProfile();
  const hidden = shield && !open && !watched.includes("ragnarok");
  useEffect(() => () => { cancelAnimationFrame(frame.current); clearTimeout(late.current); }, []);

  const show = () => { view.current?.progress?.(charge.current); button.current?.style.setProperty("--charge", charge.current.toFixed(3)); };
  const strike = () => { over.current = true; held.current = false; cancelAnimationFrame(frame.current); frame.current = 0; charge.current = 1; show(); view.current?.set?.("strike"); thunder(1); if (!still) late.current = window.setTimeout(() => thunder(0.9), 6900); if (!still) flash.current?.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 900, easing: "ease-out" }); setDone(true); };
  const run = () => {
    if (frame.current || over.current) return; let last = performance.now(), growl = 0.7;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; charge.current = held.current ? charge.current + dt / 2.5 : charge.current - dt * 0.2; growl -= dt;
      if (held.current && growl < 0) { growl = 0.9 - charge.current * 0.4; thunder(charge.current * 0.3); }
      if (charge.current >= 1) { strike(); return; } if (charge.current <= 0) { charge.current = 0; show(); frame.current = 0; return; } show(); frame.current = requestAnimationFrame(tick);
    }; frame.current = requestAnimationFrame(tick);
  };
  const add = (n: number) => { if (over.current) return; charge.current += n; if (charge.current >= 0.99) strike(); else { show(); if (!still) run(); } };
  const press = () => { if (over.current) return; if (still) { add(0.34); return; } held.current = true; setEarly(false); add(0.05); };
  const release = () => { if (!held.current) return; held.current = false; if (!over.current) setEarly(true); };
  const key = (e: KeyboardEvent) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) press(); };
  const again = () => { clearTimeout(late.current); over.current = false; charge.current = 0; setDone(false); setEarly(false); view.current?.set?.("rest"); view.current?.progress?.(0); };

  return (
    <section className={s.bridge} aria-labelledby="bridge" data-done={done || undefined}>
      <h2 id="bridge" className="vh">The bridge</h2>
      <SceneCanvas scene="bridge" view={view} className={s.scene} label={done ? "Lightning clears the rainbow bridge. Then a giant made of fire rises behind Asgard and brings down his sword" : "Through Thor’s eyes: an army of the dead is coming at you along the rainbow bridge"} fallback={<FilmGlyph slug="ragnarok" />} />
      <div ref={flash} className={s.flash} aria-hidden="true" />
      {hidden ? <div className={s.gate}><p>This is the big scene from <cite>Thor: Ragnarok</cite>.</p><button type="button" onClick={() => setOpen(true)}>I know the one</button></div>
        : done ? null : (
          <div className={s.ask}>
            <p>You’re Thor. Your hammer is gone, your sister has taken your eye, and her army is coming across the bridge. Then you hear your father: <q>Are you Thor, the god of hammers?</q></p>
            <button ref={button} type="button" className={s.hold} onPointerDown={(e) => { if (e.button === 0) { e.currentTarget.setPointerCapture(e.pointerId); press(); } }} onPointerUp={release} onPointerCancel={release} onKeyDown={key} onKeyUp={release} onBlur={release} onClick={(e) => { if (e.detail === 0) add(0.34); }} onContextMenu={(e) => e.preventDefault()}><span>{still ? "Press three times" : "Hold to call the storm"}</span></button>
            <p className={s.hint} role="status">{early ? "Not yet. Hold on for longer, or keep tapping." : ""}</p>
            <label><input type="checkbox" checked={loud} onChange={(e) => setThunder(e.target.checked)} /> With thunder</label>
          </div>
        )}
      <div role="status">{done && <div className={s.answer}><p className={s.big}>No.</p><p>The storm was always yours. It clears the bridge, and it still isn’t enough to stop Hela.</p><p className={s.later}>So you wake the only thing that is. Surtur burns Asgard to the ground, with her in it. Your people watch from a ship. <strong>They are Asgard now.</strong></p><button type="button" onClick={again}>Stand on the bridge again</button></div>}</div>
    </section>
  );
}
