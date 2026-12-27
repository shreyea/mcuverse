"use client";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { SceneCanvas } from "@/components/SceneCanvas";
import { useReducedMotion } from "@/lib/motion";
import { useProfile } from "@/lib/profile";
import type { SceneView } from "@/lib/three/stage";
import { useWatched } from "@/lib/watched";
import { Gauntlet, pose, ready, snapped } from "./Gauntlet";
import s from "./snap.module.css";

/** A metal click and a long low boom, made on the spot. No recordings. */
function thunder() {
  const a = new AudioContext(), t = a.currentTime;
  const noise = a.createBuffer(1, a.sampleRate * 4, a.sampleRate), d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const burst = (type: BiquadFilterType, hz: number, loud: number, long: number, to = hz) => {
    const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    n.buffer = noise;
    f.type = type;
    f.frequency.setValueAtTime(hz, t);
    f.frequency.exponentialRampToValueAtTime(to, t + long);
    g.gain.setValueAtTime(loud, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    n.connect(f).connect(g).connect(a.destination);
    n.start(t);
    n.stop(t + long);
  };
  burst("bandpass", 2600, 0.9, 0.09);
  burst("lowpass", 420, 0.55, 3.6, 50);
  setTimeout(() => a.close(), 4200);
}

type Stage = "before" | "snapping" | "after";

export function Snap() {
  const root = useRef<HTMLElement>(null);
  const hand = useRef<SVGSVGElement>(null);
  const army = useRef<SceneView | null>(null);
  const run = useRef<gsap.core.Timeline | null>(null);
  const [stage, setStage] = useState<Stage>("before");
  const [sound, setSound] = useState(false);
  const loud = useRef(false);
  const [open, setOpen] = useState(false);
  const watched = useWatched();
  const { shield } = useProfile();
  const still = useReducedMotion();
  const hidden = shield && !open && !watched.includes("endgame");
  useEffect(() => () => { run.current?.kill(); }, []);

  const snap = () => {
    if (stage !== "before" || !root.current || !hand.current) return;
    const find = gsap.utils.selector(root), svg = hand.current;
    if (still) { army.current?.progress?.(1); pose(svg, snapped); setStage("after"); return; }
    setStage("snapping");
    const move = { t: 0 };
    run.current = gsap.timeline({ onComplete: () => setStage("after") })
      .to(find("[data-thanos]"), { opacity: 0, duration: 0.7 }, 0)
      .fromTo(find("[data-hand]"), { yPercent: 112, scale: 0.8 }, { yPercent: 0, scale: 1, duration: 2.2, ease: "power3.out" }, 0.2)
      // One stone at a time, and each one runs down his arm.
      .to(find("[data-stone]"), { opacity: 1, duration: 0.25, stagger: 0.26 }, 1.1)
      .to(find("[data-veins] path"), { strokeDashoffset: 0, duration: 1.3, stagger: 0.24, ease: "power1.in" }, 1.2)
      .to(find("[data-hand]"), { x: 3, duration: 0.05, repeat: 41, yoyo: true, ease: "none" }, 2.3)
      .fromTo(find("[data-word]"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.62 }, 2.5)
      .addLabel("snap", 5)
      .to(move, { t: 1, duration: 0.11, ease: "power3.in", onUpdate: () => pose(svg, Object.fromEntries(Object.keys(ready).map((k) => [k, ready[k].map((a, i) => a + (snapped[k][i] - a) * move.t)]))) }, "snap")
      .call(() => { if (loud.current) thunder(); }, [], "snap+=0.09")
      .fromTo(find("[data-flash]"), { opacity: 0 }, { opacity: 1, duration: 0.07 }, "snap+=0.1")
      .to(find("[data-flash]"), { opacity: 0, duration: 1.8, ease: "power2.out" }, "snap+=0.45")
      .fromTo(find("[data-ring]"), { scale: 0, opacity: 1 }, { scale: 9, opacity: 0, duration: 2, ease: "power2.out" }, "snap+=0.1")
      .call(() => army.current?.progress?.(1), [], "snap+=0.35")
      .to(find("[data-words]"), { opacity: 0, duration: 0.9 }, "snap+=2")
      .to(find("[data-stone], [data-veins]"), { opacity: 0, duration: 1.6 }, "snap+=1.4")
      .to(find("[data-hand]"), { yPercent: 112, duration: 3, ease: "power2.in" }, "snap+=2")
      .to(find("[data-dawn]"), { opacity: 1, duration: 3.2 }, "snap+=3.2")
      .to({}, { duration: 0.4 });
  };
  const again = () => {
    run.current?.revert();
    run.current = null;
    army.current?.progress?.(0);
    if (hand.current) pose(hand.current, ready);
    setStage("before");
  };

  return (
    <section ref={root} className={s.snap} data-stage={stage} aria-labelledby="snap">
      <h2 id="snap" className="vh">The snap</h2>
      <SceneCanvas scene="snap" view={army} className={s.army} />
      <div className={s.dawn} data-dawn aria-hidden="true"><i /></div>
      {hidden ? (
        <div className={s.gate}>
          <p>This is the ending of <cite>Avengers: Endgame</cite>.</p>
          <button type="button" onClick={() => setOpen(true)}>I know how it ends</button>
        </div>
      ) : (
        <>
          <div className={s.ring} data-ring aria-hidden="true" />
          <div className={s.hand} data-hand><Gauntlet ref={hand} className={s.glove} /></div>
          <p className={s.words} data-words aria-hidden={stage === "before"}>{["And I…", "am…", "Iron Man."].map((w) => <span key={w} data-word>{w} </span>)}</p>
          {stage === "before" && (
            <div className={s.before} data-thanos>
              <p>“I am inevitable.”</p>
              <button type="button" onClick={snap}>Snap</button>
              <label><input type="checkbox" checked={sound} onChange={(e) => { setSound(e.target.checked); loud.current = e.target.checked; }} /> With sound</label>
            </div>
          )}
          <div className={s.flash} data-flash aria-hidden="true" />
          <div role="status">
            {stage === "after" && (
              <div className={s.after}>
                <svg viewBox="0 0 400 230" aria-hidden="true">
                  <ellipse cx="200" cy="168" rx="190" ry="34" fill="#fff" opacity=".12" /><ellipse cx="200" cy="164" rx="150" ry="25" fill="#0b1d26" opacity=".45" />
                  {Array.from({ length: 46 }, (_, i) => { const a = (i / 46) * Math.PI * 2, x = Math.round(200 + Math.cos(a) * 122), y = Math.round(142 + Math.sin(a) * 38); return <g key={i} transform={`translate(${x} ${y}) rotate(${Math.round((a * 180) / Math.PI) + 60 + (i % 3) * 24})`}><path d="M0 0Q12-13 32-6 16 9 0 0z" fill={["#23452f", "#33613f", "#1a3524"][i % 3]} />{i % 5 === 0 && <circle r="7" cx="6" cy="-4" fill={i % 2 ? "#f3ead8" : "#d9c6a6"} />}</g>; })}
                  <ellipse cx="200" cy="138" rx="46" ry="17" fill="#30383d" stroke="#c4ced4" strokeWidth="5" /><ellipse cx="200" cy="136" rx="27" ry="9" fill="#dffaff" /><ellipse cx="200" cy="136" rx="60" ry="26" fill="#8feaff" opacity=".28" />
                </svg>
                <p className={s.heart}>Proof that Tony Stark has a heart</p>
                <p>Pepper tells him they’ll be okay, and that he can rest now. Rhodey and Peter are with him. At the lake, everyone he ever argued with stands in one quiet line, and his first reactor floats out on the water.</p>
                <p className={s.three}>I love you 3000.</p>
                <button type="button" onClick={again}>Go back to before</button>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
