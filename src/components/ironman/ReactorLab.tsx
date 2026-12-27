"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import type { Character } from "@/lib/characters";
import { useReducedMotion } from "@/lib/motion";
import type { Reactor } from "./reactorScene";
import s from "./ironman.module.css";

export function ReactorLab({ powers }: { powers: Character["powers"] }) {
  const box = useRef<HTMLDivElement>(null);
  const reactor = useRef<Reactor | null>(null);
  const [output, setOutput] = useState(60);
  const [apart, setApart] = useState(0);
  const [failed, setFailed] = useState(false);
  const values = useRef({ output: 0.6, apart: 0 });
  const still = useReducedMotion();

  // Three.js is fetched only when the lab is about to scroll into view.
  useEffect(() => {
    const host = box.current;
    if (!host) return;
    let gone = false;
    let canvas: HTMLCanvasElement | null = null;
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      try {
        const { createReactor } = await import("./reactorScene");
        if (gone) return;
        canvas = document.createElement("canvas");
        host.append(canvas);
        reactor.current = createReactor(canvas, still);
        reactor.current.set(values.current);
      } catch {
        canvas?.remove();
        if (!gone) setFailed(true);
      }
    }, { rootMargin: "600px" });
    near.observe(host);
    return () => {
      gone = true;
      near.disconnect();
      reactor.current?.dispose();
      reactor.current = null;
      canvas?.remove();
    };
  }, [still]);

  const change = (next: Partial<{ output: number; apart: number }>) => {
    if (next.output !== undefined) setOutput(next.output);
    if (next.apart !== undefined) setApart(next.apart);
    values.current = { output: (next.output ?? output) / 100, apart: (next.apart ?? apart) / 100 };
    reactor.current?.set(values.current);
  };

  return (
    <section className={s.lab} aria-labelledby="lab">
      <div className={s.rig}>
        <div ref={box} className={s.reactor} role="img" aria-label="A 3D arc reactor you can turn, power up and take apart">
          {failed && <FilmGlyph slug="iron-man" />}
        </div>
        <div className={s.sliders}>
          <label htmlFor="output">Output <output>{output}%</output></label>
          <input id="output" type="range" min="0" max="100" value={output} style={{ "--v": `${output}%` } as CSSProperties} onChange={(e) => change({ output: +e.target.value })} />
          <label htmlFor="apart">Take it apart <output>{apart}%</output></label>
          <input id="apart" type="range" min="0" max="100" value={apart} style={{ "--v": `${apart}%` } as CSSProperties} onChange={(e) => change({ apart: +e.target.value })} />
        </div>
      </div>
      <div className={s.powers}>
        <h2 id="lab">What the reactor runs</h2>
        <dl>{powers.map((p) => <div key={p.name}><dt>{p.name}</dt><dd>{p.text}</dd></div>)}</dl>
      </div>
    </section>
  );
}
