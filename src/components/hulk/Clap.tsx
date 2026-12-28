"use client";
import { useRef, useState } from "react";
import { useReducedMotion } from "@/lib/motion";
import { setSmash, thud, useSmash } from "./sounds";
import s from "./hulk.module.css";

/** His powers on six slabs. One clap in the middle of them, and the air does the rest. */
export function Clap({ powers }: { powers: { name: string; text: string }[] }) {
  const list = useRef<HTMLUListElement>(null), still = useReducedMotion(), loud = useSmash(), [claps, setClaps] = useState(0);
  const clap = () => {
    setClaps(claps + 1); thud(1); if (still || !list.current) return; const box = list.current.getBoundingClientRect(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    [...list.current.children].forEach((el, i) => { const r = el.getBoundingClientRect(), x = r.x + r.width / 2 - cx, y = r.y + r.height / 2 - cy, d = Math.hypot(x, y) || 1, far = 60000 / (d + 170), turn = (i % 2 ? 1 : -1) * (8 + i * 2);
      el.animate([{ transform: "none" }, { transform: `translate(${(x / d) * far}px, ${(y / d) * far}px) rotate(${turn}deg)`, offset: 0.14, easing: "cubic-bezier(.3,0,.3,1)" }, { transform: `translate(${(-x / d) * 10}px, ${(-y / d) * 8}px) rotate(${-turn / 8}deg)`, offset: 0.7 }, { transform: "none" }], { duration: 1150, delay: d / 9, easing: "cubic-bezier(0,.8,.3,1)" }); });
  };
  return (
    <section className={s.clap} aria-labelledby="powers">
      {claps > 0 && !still && <i key={claps} className={s.shock} aria-hidden="true" />}
      <div className={s.clapHead}><h2 id="powers">What he can do</h2><div><button type="button" onClick={clap}>Clap once</button><label><input type="checkbox" checked={loud} onChange={(e) => setSmash(e.target.checked)} /> With sound</label></div></div>
      <ul ref={list}>{powers.map((p) => <li key={p.name}><h3>{p.name}</h3><p>{p.text}</p></li>)}</ul>
    </section>
  );
}
