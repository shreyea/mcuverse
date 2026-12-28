"use client";
import { useState } from "react";
import { FilmGlyph } from "@/components/FilmGlyph";
import { SceneCanvas } from "@/components/SceneCanvas";
import { Spoiler } from "@/components/Spoiler";
import type { Character } from "@/lib/characters";
import { getFilm } from "@/lib/films";
import s from "./spider.module.css";

export function Wardrobe({ forms }: { forms: Character["forms"] }) {
  const [id, setId] = useState("stark");
  const form = forms.find((f) => f.id === id) ?? forms[0];
  return (
    <section className={s.wardrobe} aria-labelledby="suits">
      <div className={s.mirror}><SceneCanvas scene="mask" mode="stand" pick={id} className={s.mask} label={`${form.name}. Drag to turn it.`} fallback={<FilmGlyph slug="homecoming" />} /></div>
      <div className={s.rail}>
        <h2 id="suits">Hidden in the ceiling</h2>
        <fieldset>
          <legend className="vh">Choose a suit</legend>
          {forms.map((f) => <label key={f.id}><input type="radio" name="suit" checked={f.id === id} onChange={() => setId(f.id)} /><span>{f.name}</span></label>)}
        </fieldset>
        <div className={s.tag} aria-live="polite">
          <Spoiler key={form.id} film={form.spoils} about="what becomes of it"><p>{form.text}</p></Spoiler>
          <p className={s.where}>First seen in <cite>{getFilm(form.film).title}</cite></p>
        </div>
      </div>
    </section>
  );
}
