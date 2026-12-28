"use client";
import { useEffect, useRef, useState } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Spoiler } from "@/components/Spoiler";
import type { Character } from "@/lib/characters";
import { getFilm } from "@/lib/films";
import type { SceneView } from "@/lib/three/stage";
import s from "./thor.module.css";

const acts: Record<string, string> = { mjolnir: "Lift it", swords: "Draw them", shards: "Try to mend it", stormbreaker: "Call the Bifröst", mended: "Let it fly apart", thunderbolt: "Spin it" };

export function Forge({ forms }: { forms: Character["forms"] }) {
  const [id, setId] = useState(forms[0].id), [act, setAct] = useState(false), form = forms.find((f) => f.id === id)!;
  const view = useRef<SceneView | null>(null);
  useEffect(() => { view.current?.set?.(act ? ":act" : ":rest"); }, [act, id]);
  const choose = (to: string) => { setAct(false); setId(to); };
  return (
    <section className={s.forge} aria-labelledby="forge">
      <SceneCanvas scene="forge" pick={id} view={view} className={s.anvil} label={`${form.name}, turning in front of a dying star`} fallback={<FilmGlyph slug="infinity-war" />} />
      <div className={s.forgeText}>
        <h2 id="forge">Whatever comes to hand</h2>
        <fieldset><legend className="vh">Choose a weapon</legend>{forms.map((f) => <label key={f.id}><input type="radio" name="arm" value={f.id} checked={f.id === id} onChange={() => choose(f.id)} /><span>{f.name}</span></label>)}</fieldset>
        <div className={s.tag} aria-live="polite">
          <h3>{form.name}</h3><Spoiler key={id} film={form.spoils} about="what becomes of it"><p>{form.text}</p></Spoiler><p className={s.where}><cite>{getFilm(form.film).title}</cite></p>
          <button type="button" aria-pressed={act} onClick={() => setAct((a) => !a)}>{act ? "Put it down" : acts[id]}</button>
        </div>
      </div>
    </section>
  );
}
