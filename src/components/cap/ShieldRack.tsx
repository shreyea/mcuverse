"use client";
import { useState } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Spoiler } from "@/components/Spoiler";
import type { Character } from "@/lib/characters";
import { getFilm } from "@/lib/films";
import s from "./cap.module.css";

export function ShieldRack({ forms }: { forms: Character["forms"] }) {
  const [at, setAt] = useState(1);
  const form = forms[at];
  return (
    <section className={s.rack} aria-labelledby="shields">
      <div className={s.crate}>
        <h2 id="shields">Property of S. Rogers</h2>
        <fieldset>
          <legend className="vh">Choose a shield</legend>
          {forms.map((f, i) => <label key={f.id}><input type="radio" name="shield" checked={i === at} onChange={() => setAt(i)} /><span><b>{i + 1}</b>{f.name}</span></label>)}
        </fieldset>
      </div>
      <div className={s.standBox}><SceneCanvas scene="shield" mode="stand" pick={form.id} className={s.stand} label={`${form.name}. Drag to turn it.`} fallback={<FilmGlyph slug="first-avenger" />} /></div>
      <div className={s.label} aria-live="polite">
        <h3>{form.name}</h3>
        <Spoiler key={form.id} film={form.spoils} about="what becomes of it"><p>{form.text}</p></Spoiler>
        <p className={s.where}>Issued in <cite>{getFilm(form.film).title}</cite></p>
      </div>
    </section>
  );
}
