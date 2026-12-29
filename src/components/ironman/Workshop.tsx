"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Spoiler } from "@/components/Spoiler";
import type { Character } from "@/lib/characters";
import { getFilm } from "@/lib/films";
import { inventions, staff } from "@/lib/stark";
import { ReactorLab } from "./ReactorLab";
import s from "./workshop.module.css";

const benches = [["armory", "Suits"], ["lab", "Reactor"], ["ais", "AIs"], ["shop", "Inventions"]] as const;
type Bench = (typeof benches)[number][0];
const isBench = (x: string): x is Bench => benches.some(([id]) => id === x);

/** One garage, four benches. Everything he built is in here somewhere. */
export function Workshop({ forms, powers }: Pick<Character, "forms" | "powers">) {
  const [at, setAt] = useState<Bench>("armory"), box = useRef<HTMLElement>(null);
  // J.A.R.V.I.S. sends people straight to a bench, with /heroes/iron-man#lab for example.
  useEffect(() => {
    const go = () => { const id = window.location.hash.slice(1); if (isBench(id)) { setAt(id); box.current?.scrollIntoView(); } };
    const frame = requestAnimationFrame(go);
    window.addEventListener("hashchange", go);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", go); };
  }, []);
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = benches[(benches.findIndex(([id]) => id === at) + by + benches.length) % benches.length][0];
    setAt(next);
    e.currentTarget.querySelector<HTMLElement>(`#tab-${next}`)?.focus();
  };
  return (
    <section ref={box} className={s.shop} aria-labelledby="garage">
      <header>
        <h2 id="garage">The workshop</h2>
        <div role="tablist" aria-label="Benches" className={s.tabs} onKeyDown={keys}>
          {benches.map(([id, name]) => <button key={id} type="button" role="tab" id={`tab-${id}`} aria-controls={`bench-${id}`} aria-selected={at === id} tabIndex={at === id ? 0 : -1} onClick={() => setAt(id)}>{name}</button>)}
        </div>
      </header>
      <div className={s.bench} role="tabpanel" id={`bench-${at}`} aria-labelledby={`tab-${at}`} key={at}>
        {at === "armory" && <Suits forms={forms} />}
        {at === "lab" && <ReactorLab powers={powers} />}
        {at === "ais" && <ul className={s.staff}>{staff.map((x) => <li key={x.name}><h3>{x.name}</h3><p className={s.job}>{x.job}</p><Spoiler film={x.spoils} about={`what became of ${x.name}`}><p>{x.text}</p></Spoiler></li>)}</ul>}
        {at === "shop" && <ul className={s.parts}>{inventions.map((x) => <li key={x.name}><h3>{x.name}</h3><Spoiler film={x.spoils} about="what he built it for"><p>{x.text}</p></Spoiler><p className={s.from}>{getFilm(x.film).title}</p></li>)}</ul>}
      </div>
    </section>
  );
}

const markOf = (id: string) => id.replace("mark-", "");

function Suits({ forms }: { forms: Character["forms"] }) {
  const [id, setId] = useState("mark-3"), at = forms.findIndex((f) => f.id === id), form = forms[at], [name, alias] = form.name.split(", ");
  return (
    <div className={s.suits}>
      <div className={s.bay}>
        <b aria-hidden="true">{markOf(id)}</b>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn at the size it is shown */}
        <img key={id} src={`/ink/suit-${id}.webp`} alt={`${form.name} armour, from the chest up`} width={810} height={634} />
        <button type="button" aria-label="Earlier suit" disabled={!at} onClick={() => setId(forms[at - 1].id)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 4L7 12l9 8" /></svg></button>
        <button type="button" aria-label="Later suit" disabled={at === forms.length - 1} onClick={() => setId(forms[at + 1].id)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l9 8-9 8" /></svg></button>
      </div>
      <div className={s.spec}>
        <div aria-live="polite">
          <h3>{name}</h3>
          {alias && <p className={s.alias}>{alias}</p>}
          <Spoiler key={id} film={form.spoils} about="what becomes of it"><p>{form.text}</p></Spoiler>
          <p className={s.from}>First seen in {getFilm(form.film).title}</p>
        </div>
        <fieldset className={s.marks}>
          <legend>He numbered 85. These are the ones you’d recognise.</legend>
          {forms.map((f) => <label key={f.id} title={f.name}><input type="radio" name="mark" checked={f.id === id} onChange={() => setId(f.id)} /><span>{markOf(f.id)}<span className="vh">, {f.name}</span></span></label>)}
        </fieldset>
      </div>
    </div>
  );
}
