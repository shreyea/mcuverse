"use client";
import { useState } from "react";
import { Portrait } from "@/components/comic/Portrait";
import { Spoiler } from "@/components/Spoiler";
import { ironMan } from "@/lib/characters";
import { getFilm } from "@/lib/films";
import { debts } from "@/lib/stark";
import s from "./file.module.css";

const faces: Record<string, string> = {
  "Pepper Potts": "pepper", "James Rhodes": "warmachine", "Happy Hogan": "happy", "Peter Parker": "spidey", "Steve Rogers": "cap", "Morgan Stark": "morgan", "Howard Stark": "howard", "Bruce Banner": "smart", "Ho Yinsen": "yinsen",
  "Obadiah Stane": "stane", "Ivan Vanko": "vanko", "Justin Hammer": "justin", "Aldrich Killian": "killian", Ultron: "ultron", "Helmut Zemo": "zemo", "Adrian Toomes": "toomes", "Quentin Beck": "mysterio", Thanos: "thanos",
};

type Face = { name: string; role: string; text: string; spoils?: string; film?: string };
const friends: Face[] = ironMan.relationships, foes: Face[] = debts.map((d) => ({ name: d.name, role: `Wanted: ${d.wants.toLowerCase()}`, text: d.because, spoils: d.spoils, film: d.film }));

/** Two sides of one page: the people in his corner, and the people he owed. Pick a face to hear about them. */
export function People() {
  return (
    <section className={s.people} aria-label="The people around him">
      <Wall id="people" title="In his corner" people={friends} hidden={(n) => `how things go with ${n}`} className={s.friends} />
      <Wall id="debts" title="Out to get him" people={foes} hidden={() => "why they came after him"} className={s.foes} />
    </section>
  );
}

function Wall({ id, title, people, hidden, className }: { id: string; title: string; people: Face[]; hidden: (name: string) => string; className: string }) {
  const [at, setAt] = useState(0), p = people[at];
  return (
    <div className={className}>
      <h2 id={id}>{title}</h2>
      <ul>{people.map((x, i) => <li key={x.name}><button type="button" aria-pressed={i === at} onClick={() => setAt(i)}><i aria-hidden="true"><Portrait who={faces[x.name]} /></i><span>{x.name}</span></button></li>)}</ul>
      <div className={s.about} aria-live="polite">
        <h3>{p.name}</h3>
        <p className={s.role}>{p.role}</p>
        <Spoiler key={p.name} film={p.spoils} about={hidden(p.name)}><p>{p.text}</p></Spoiler>
        {p.film && <p className={s.from}>{getFilm(p.film).title}</p>}
      </div>
    </div>
  );
}
