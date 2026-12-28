"use client";
import { useState } from "react";
import type { Character } from "@/lib/characters";
import { getFilm } from "@/lib/films";
import { Spoiler } from "@/components/Spoiler";
import { SuitCanvas } from "./SuitCanvas";
import s from "./ironman.module.css";

const markOf = (id: string) => Number(id.replace("mark-", ""));

/** All 85 numbers on one rack. The ones we know well light up and go on the turntable. */
export function Armory({ forms }: { forms: Character["forms"] }) {
  const [id, setId] = useState("mark-3");
  const at = Math.max(0, forms.findIndex((f) => f.id === id));
  const form = forms[at];
  return (
    <section className={s.armory} aria-labelledby="armory">
      <div className={s.rack}>
        <h2 id="armory">Hall of armour</h2>
        <p>Eighty-five numbers. {forms.length} of them are on the turntable; the rest are mostly Iron Legion, or things he built when he couldn’t sleep.</p>
        <fieldset className={s.marks}>
          <legend className="vh">Choose a suit by mark number</legend>
          {Array.from({ length: 85 }, (_, i) => {
            const f = forms.find((x) => markOf(x.id) === i + 1);
            return f
              ? <label key={i} title={f.name}><input type="radio" name="mark" checked={f.id === id} onChange={() => setId(f.id)} /><span>{i + 1}<span className="vh">, {f.name}</span></span></label>
              : <i key={i} aria-hidden="true">{i + 1}</i>;
          })}
        </fieldset>
        <div className={s.steps}>
          <button type="button" disabled={at === 0} onClick={() => setId(forms[at - 1].id)}>Earlier</button>
          <button type="button" disabled={at === forms.length - 1} onClick={() => setId(forms[at + 1].id)}>Later</button>
        </div>
      </div>
      <div className={s.bay}><i /><SuitCanvas mode="bay" finish={form.id} className={s.turntable} label={`${form.name} armour on a turntable. Drag to turn it.`} /></div>
      <div className={s.spec} aria-live="polite">
        <h3>{form.name.split(", ")[0]}</h3>
        {form.name.includes(", ") && <p className={s.alias}>{form.name.split(", ")[1]}</p>}
        <Spoiler key={form.id} film={form.spoils} about="what becomes of it"><p>{form.text}</p></Spoiler>
        <p className={s.first}>First seen in <strong>{getFilm(form.film).title}</strong></p>
      </div>
    </section>
  );
}
