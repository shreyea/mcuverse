import { Spoiler } from "@/components/Spoiler";
import { getFilm } from "@/lib/films";
import { debts, figures, inventions, life, staff } from "@/lib/stark";
import s from "./file.module.css";

/** His life on a drafting roll: one long dimension line with a tick for each year. */
export function Life() {
  return (
    <section className={s.life} aria-labelledby="life">
      <div className={s.lifeHead}>
        <h2 id="life">The man in the suit</h2>
        <dl>{figures.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
      </div>
      <ol>{life.map((l) => <li key={l.title}><strong>{l.year}</strong><div><h3>{l.title}</h3><Spoiler film={l.spoils} about="this chapter of his life"><p>{l.text}</p></Spoiler></div></li>)}</ol>
    </section>
  );
}

/** A pegboard over the bench: name plates for the AIs, tagged parts for the inventions. */
export function Workshop() {
  return (
    <section className={s.shop} aria-labelledby="shop">
      <h2 id="shop">The workshop</h2>
      <p className={s.lede}>He is a mechanic first. These are the things he built, and the ones that answered back.</p>
      <ul className={s.staff}>{staff.map((x) => <li key={x.name}><h3>{x.name}</h3><p className={s.job}>{x.job}</p><Spoiler film={x.spoils} about={`what became of ${x.name}`}><p>{x.text}</p></Spoiler></li>)}</ul>
      <ul className={s.parts}>{inventions.map((x) => <li key={x.name}><h3>{x.name}</h3><Spoiler film={x.spoils} about="what he built it for"><p>{x.text}</p></Spoiler><p className={s.from}>{getFilm(x.film).title}</p></li>)}</ul>
    </section>
  );
}

/** His enemies, entered as what the company owed them. */
export function Debts() {
  return (
    <section className={s.debts} aria-labelledby="debts">
      <div className={s.sheet}>
        <header><h2 id="debts">Outstanding debts</h2><p>Stark Industries, accounts department. Most of his enemies had met him before.</p></header>
        <ol>{debts.map((d) => <li key={d.name}><h3>{d.name}</h3><p className={s.wants}><span>Wanted</span>{d.wants}</p><Spoiler film={d.spoils} about="why they came after him"><p>{d.because}</p></Spoiler><p className={s.from}>{getFilm(d.film).title}</p></li>)}</ol>
      </div>
    </section>
  );
}
