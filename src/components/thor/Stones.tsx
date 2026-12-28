"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { SceneCanvas } from "@/components/SceneCanvas";
import type { Character } from "@/lib/characters";
import type { SceneView } from "@/lib/three/stage";
import { signs } from "./runes";
import { setThunder, thunder, useThunder } from "./sounds";
import s from "./thor.module.css";

/** Six standing stones. Lightning reads them out. */
export function Stones({ powers }: { powers: Character["powers"] }) {
  const root = useRef<HTMLElement>(null), view = useRef<SceneView | null>(null), [lit, setLit] = useState<number[]>([]), [last, setLast] = useState(-1), loud = useThunder();
  const strike = useCallback((i: number) => { view.current?.set?.(String(i)); thunder(0.55); setLast(i); setLit((l) => (l.includes(i) ? l : [...l, i])); }, []);
  useEffect(() => { const el = root.current, on = (e: Event) => strike((e as CustomEvent<number>).detail); el?.addEventListener("thor:stone", on); return () => el?.removeEventListener("thor:stone", on); }, [strike]);
  return (
    <section ref={root} className={s.stones} aria-labelledby="powers">
      <div className={s.stonesHead}><h2 id="powers">God of what, again?</h2><p>Six stones, one for each thing he can do. Bring the lightning down on them.</p><label><input type="checkbox" checked={loud} onChange={(e) => setThunder(e.target.checked)} /> With thunder</label></div>
      <SceneCanvas scene="stones" pick={powers.map((p) => p.name.split(",")[0]).join("|")} view={view} className={s.field} label="Six carved standing stones on a headland, under a storm" fallback={<FilmGlyph slug="thor" />} />
      <p className="vh" role="status">{last >= 0 ? `${powers[last].name}. ${powers[last].text}` : ""}</p>
      <ol>{powers.map((p, i) => <li key={p.name} data-lit={lit.includes(i) || undefined}><button type="button" onClick={() => strike(i)} aria-label={`Strike the stone for ${p.name}`}><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6" aria-hidden="true"><path d={signs[i]} /></svg></button><div><h3>{p.name}</h3>{lit.includes(i) ? <p>{p.text}</p> : <p className={s.dim}>Not struck yet.</p>}</div></li>)}</ol>
      {lit.length < powers.length && <button type="button" className={s.every} onClick={() => { view.current?.set?.("all"); thunder(0.8); setLit(powers.map((_, i) => i)); }}>Strike all six</button>}
    </section>
  );
}
