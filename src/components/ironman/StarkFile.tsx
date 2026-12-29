import Link from "next/link";
import { Vignette } from "@/components/comic/Comic";
import { Spoiler } from "@/components/Spoiler";
import { ironMan as c } from "@/lib/characters";
import { life } from "@/lib/stark";
import s from "./file.module.css";

const at = (title: string) => { const l = life.find((x) => x.title === title); if (!l) throw new Error(`No chapter called ${title}`); return l; };
const press = c.origin[2];
/** Nine panels: what happens, then who is drawn, how, and where. */
const strip = [
  { ...at("16 December"), who: "tony", pose: "stand", mood: "sad", place: "night", span: 4 },
  { ...at("Afghanistan"), who: "mk1", pose: "arms", mood: "calm", place: "cave", span: 8 },
  { year: "2010", title: press.title, text: press.text, spoils: undefined, who: "suit", pose: "raise", mood: "calm", place: "tv", span: 7 },
  { ...at("New York"), who: "ironman", pose: "fly", mood: "calm", place: "city", span: 5 },
  { ...at("Christmas without sleep"), who: "tony", pose: "kneel", mood: "shock", place: "ice", span: 4 },
  { ...at("Ultron"), who: "tony", pose: "cast", mood: "calm", place: "lab", span: 4 },
  { ...at("The Accords"), who: "ironman", pose: "punch", mood: "angry", place: "vault", span: 4 },
  { ...at("Titan"), who: "ironman", pose: "raise", mood: "angry", place: "ruins", span: 7 },
  { ...at("The last job"), who: "tony", pose: "think", mood: "smile", place: "farm", span: 5 },
];

/** His life as one page of a comic. */
export function Life() {
  return (
    <section className={s.life} aria-labelledby="life">
      <header><h2 id="life">The man in the suit</h2><Link href="/stories/heroes/iron-man">Read his whole story</Link></header>
      <ol>
        {strip.map((l, i) => (
          <li key={l.title} data-span={l.span}>
            <Vignette who={l.who} seed={i + 1} shot={{ text: "", place: l.place, items: [{ id: l.who, pose: l.pose, mood: l.mood, flip: false, close: false, back: false }] }} />
            <strong>{l.year}</strong>
            <div><h3>{l.title}</h3><Spoiler film={l.spoils} about="this chapter of his life"><p>{l.text}</p></Spoiler></div>
          </li>
        ))}
      </ol>
    </section>
  );
}
