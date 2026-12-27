"use client";
import { useState, type CSSProperties, type ReactNode } from "react";
import type { Character } from "@/lib/characters";
import s from "./strange.module.css";

/** One sigil per power, same order as the character data. */
const sigils: ReactNode[] = [
  <g key="shield"><circle r="42" /><circle r="30" /><path d="M-30-30h60v60h-60zM0-42L42 0 0 42-42 0z" /></g>,
  <g key="portal"><circle r="38" strokeDasharray="14 5 4 5" /><circle r="29" /><path d="M-14 20V-6a14 14 0 0128 0v26" /></g>,
  <g key="mirror"><path d="M0-42L36-21v42L0 42l-36-21v-42zM0-42V42M-36-21L36 21M36-21L-36 21" /></g>,
  <g key="astral"><circle cy="-22" r="12" /><path d="M-24 40c0-34 8-46 24-46s24 12 24 46" /><path d="M-34 32c-2-46 6-70 34-74 28 4 36 28 34 74" strokeDasharray="5 6" /></g>,
  <g key="time"><path d="M-42 0C-22-28 22-28 42 0 22 28-22 28-42 0z" /><circle r="14" /><path d="M0-14V0l9 6M0-42v12M0 30v12" /></g>,
  <g key="dream"><path d="M14-40a41 41 0 100 80 34 34 0 010-80z" /><path d="M14-14l6 10 11 2-8 8 2 12-11-6-11 6 2-12-8-8 11-2z" /></g>,
];

export function SpellWheel({ powers }: { powers: Character["powers"] }) {
  // An unbounded turn count, so the wheel always takes the short way round.
  const [turn, setTurn] = useState(0);
  const n = powers.length;
  const active = ((turn % n) + n) % n;
  const go = (i: number) => {
    let d = (i - active + n) % n;
    if (d > n / 2) d -= n;
    setTurn(turn + d);
  };

  return (
    <section className={s.spells} aria-labelledby="spells">
      <div className={s.wheelBox}>
        <div className={s.wheel} style={{ "--turn": `${(-turn * 360) / n}deg` } as CSSProperties}>
          <svg viewBox="-300 -300 600 600" aria-hidden="true"><g fill="none" stroke="#ff9a3c" strokeWidth="3"><circle r="292" /><circle r="280" strokeDasharray="3 11" strokeWidth="9" /><circle r="146" /><path d="M0-214L185 107h-370zM0 214L185-107h-370z" /></g></svg>
          {powers.map((p, i) => (
            <button key={p.name} type="button" aria-pressed={i === active} aria-label={p.name} style={{ "--a": `${(i * 360) / n}deg` } as CSSProperties} onClick={() => go(i)}>
              <svg viewBox="-50 -50 100 100" fill="none" stroke="currentColor" strokeWidth="3.500" aria-hidden="true">{sigils[i]}</svg>
            </button>
          ))}
        </div>
      </div>
      <div className={s.spell}>
        <h2 id="spells">Turn the seal, learn the spell</h2>
        <div aria-live="polite"><h3>{powers[active].name}</h3><p>{powers[active].text}</p></div>
        <div className={s.turners}>
          <button type="button" onClick={() => setTurn(turn - 1)}>Turn back</button>
          <button type="button" onClick={() => setTurn(turn + 1)}>Turn on</button>
        </div>
      </div>
    </section>
  );
}
