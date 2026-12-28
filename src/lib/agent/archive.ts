import { bouts, damages, life as pulse } from "../gamma";
import { foes, life as saga, lifts } from "../asgard";
import { facts } from "../facts";
import { chronologicalOrder, films, formatRelease, getFilm } from "../films";
import { heroes, pickFilm, plain } from "../jarvis";
import { length, runtime } from "../marathon";
import { places, stopsAt } from "../places";
import { songs } from "../songs";
import { debts, figures, inventions, life, staff } from "../stark";
import { lives, primer, stories } from "../stories";
import { lots } from "../lots";
import { leaked } from "./leaks";

/** One thing the site knows. `spoils` names the film it gives away; without it, anyone may read it. */
export type Doc = { id: string; title: string; text: string; href: string; film?: string; hero?: string; spoils?: string };

/** What this visitor may be told. `shield` off means they asked to see everything. */
export type Pass = { seen: readonly string[]; shield: boolean };
export const mayRead = (d: Pick<Doc, "spoils">, pass: Pass) => !pass.shield || !d.spoils || pass.seen.includes(d.spoils);

const title = (slug: string) => getFilm(slug).title;
const saga1: Doc[] = primer.map((p, i) => ({ id: `primer-${i}`, title: `The whole saga: ${p.title}`, text: p.text, href: "/stories#primer", spoils: p.spoils }));

const aboutFilms: Doc[] = films.flatMap((f): Doc[] => {
  const t = stories[f.slug], film = f.slug, href = `/stories/${film}`;
  return [
    { id: `film-${film}`, title: f.title, film, href: `/timeline#film-${film}`, text: `Film directed by ${f.director}. Released ${formatRelease(f.release)}, in phase ${f.phase}. Runs ${length(runtime(f))}. Set in ${f.setIn}, number ${chronologicalOrder.indexOf(f) + 1} of ${films.length} in story order and number ${films.indexOf(f) + 1} in release order.${f.branch ? ` Set on another branch: ${f.branch}.` : ""} ${f.logline} ${t.pitch}${t.first ? ` See first: ${t.first.map(title).join(", ")}.` : " You can start here."}` },
    { id: `start-${film}`, title: `${f.title}: how it begins`, film, href, text: t.start },
    { id: `middle-${film}`, title: `${f.title}: what happens next`, film, href, text: t.middle },
    { id: `end-${film}`, title: `${f.title}: how it ends`, film, href, text: t.end, spoils: film },
  ];
});

const aboutHeroes: Doc[] = heroes.flatMap(({ c }): Doc[] => {
  const hero = c.slug, href = `/heroes/${hero}`, base = { hero, href };
  return [
    { ...base, id: `${hero}-who`, title: c.name, text: `${c.name} is ${c.realName}. ${c.intro} Films: ${c.films.map(title).join(", ")}.` },
    { ...base, id: `${hero}-origin`, title: `${c.name}: origin`, text: `How ${c.name} began. ${c.origin.map((o) => o.text).join(" ")}` },
    { ...base, id: `${hero}-powers`, title: `${c.name}: powers`, text: `Powers and abilities. ${c.powers.map((p) => `${p.name}: ${p.text}`).join(" ")}` },
    ...c.forms.map((f) => ({ ...base, id: `${hero}-form-${f.id}`, title: `${c.name}: ${f.name}`, text: `Suit, armour or gear from ${title(f.film)}. ${f.text}`, film: f.film, spoils: f.spoils })),
    ...c.moments.map((m, i) => ({ ...base, id: `${hero}-moment-${i}`, title: `${c.name}: ${m.title}`, text: `Scene in ${title(m.film)}, ${m.place}. ${m.text}`, film: m.film, spoils: m.film })),
    ...c.relationships.map((r, i) => ({ ...base, id: `${hero}-person-${i}`, title: `${r.name}, to ${c.name}`, text: `${r.role}. ${r.text}`, spoils: r.spoils })),
  ];
});

const aboutLives: Doc[] = lives.flatMap((l): Doc[] => {
  const name = plain(l.id).replace(/\b\w/g, (x) => x.toUpperCase()), href = `/stories/heroes/${l.id}`;
  return [
    { id: `life-${l.id}`, title: `${name}: who they are`, text: `${l.line} ${l.safe}`, href, hero: l.id },
    ...l.chapters.map((c, i) => ({ id: `life-${l.id}-${i}`, title: `${name}: ${c.show ?? (c.film ? title(c.film) : "their story")}`, text: c.text, href, hero: l.id, film: c.film, spoils: c.film })),
  ];
});

const aboutSongs: Doc[] = songs.flatMap((s): Doc[] => {
  const open = { id: `song-${s.id}`, title: `${s.title}, by ${s.artist}`, text: `Song or score music heard in ${title(s.film)}.`, href: `/mixtape#${s.film}`, film: s.film };
  return s.spoils ? [open, { ...open, id: `song-${s.id}-scene`, text: `${open.text} ${s.text}`, spoils: s.spoils }] : [{ ...open, text: `${open.text} ${s.text}` }];
});

const aboutPlaces: Doc[] = places.flatMap((p): Doc[] => {
  const stops = stopsAt(p.id), href = `/star-map#${p.id}`;
  return [
    { id: `place-${p.id}`, title: p.name, text: `Place. ${p.what} ${stops.filter((x) => !x.spoils).map((x) => `${title(x.film)}: ${x.text}`).join(" ")}`, href },
    ...stops.filter((x) => x.spoils).map((x, i) => ({ id: `place-${p.id}-${i}`, title: `${p.name}, in ${title(x.film)}`, text: x.text, href, film: x.film, spoils: x.film })),
  ];
});

const aboutRelics: Doc[] = lots.flatMap((l): Doc[] => [
  { id: `relic-${l.id}`, title: l.name, text: `Relic. ${l.line} Made of ${l.made}, by ${l.by}. ${l.owners.filter((o) => !o.spoils).map((o) => `Held by ${o.who} (${title(o.film)}): ${o.text}`).join(" ")}`, href: `/vault#${l.id}` },
  ...l.owners.filter((o) => o.spoils).map((o, i) => ({ id: `relic-${l.id}-${i}`, title: `${l.name}, held by ${o.who}`, text: o.text, href: `/vault#${l.id}`, film: o.film, spoils: o.film })),
]);

const directors = [...new Set(films.map((f) => f.director))], years = [...new Set(films.map((f) => f.release.slice(0, 4)))], names = (list: typeof films) => list.map((f) => f.title).join(", ");
const counts: Doc[] = [
  { id: "count", title: "The films, counted", href: "/timeline", text: `There are ${films.length} films, from ${films[0].title} in 2008 to ${films[films.length - 1].title}, the newest and latest. First in release order: ${films[0].title}. First in story order: ${chronologicalOrder[0].title}. For a first time, release order is best.` },
  ...years.map((y) => ({ id: `year-${y}`, title: `Films released in ${y}`, href: "/timeline", text: names(films.filter((f) => f.release.startsWith(y))) })),
  ...[1, 2, 3, 4, 5, 6].map((p) => ({ id: `phase-${p}`, title: `Films in phase ${p}`, href: "/timeline", text: names(films.filter((f) => f.phase === p)) })),
  ...directors.map((d, i) => ({ id: `director-${i}`, title: `Films directed by ${d}`, href: "/timeline", text: names(films.filter((f) => f.director === d)) })),
  { id: "stark-count", title: "Tony Stark in numbers", href: "/heroes/iron-man", hero: "iron-man", text: figures.map((f) => `${f.value} ${f.label}`).join(". ") },
];

/** So he can say who he is, and what he is for. */
const himself: Doc[] = [
  { id: "self", title: "J.A.R.V.I.S., about himself", href: "/jarvis", text: "Who is JARVIS? In the films he is Tony Stark’s own AI, named after Edwin Jarvis, the family butler. He runs the house, flies the suits and is allowed to be sarcastic back. Who are you? Are you real? On this site he is a fan’s tribute with a language model behind it: he answers from the archive, cites where he found it and guards the endings. His voice here is computer-made and is not the actor’s." },
  { id: "self-jobs", title: "What J.A.R.V.I.S. can do here", href: "/jarvis", text: "What can you do? How can you help? He answers questions about the films, heroes, songs, places and relics, plans a marathon around your free days, lists films by year or director, opens places on the star map and finds pages on this site. He can speak his answers aloud." },
];

const stark = { hero: "iron-man", href: "/heroes/iron-man" }, asgard = { hero: "thor", href: "/heroes/thor" }, gamma = { hero: "hulk", href: "/heroes/hulk" };
const deeper: Doc[] = [
  ...life.map((l, i) => ({ ...stark, id: `stark-life-${i}`, title: `Tony Stark, ${l.year}: ${l.title}`, text: l.text, spoils: l.spoils })),
  ...staff.map((x, i) => ({ ...stark, id: `stark-ai-${i}`, title: `${x.name}, Stark AI`, text: `${x.job}. ${x.text}`, spoils: x.spoils })),
  ...inventions.map((x, i) => ({ ...stark, id: `stark-made-${i}`, title: `${x.name}, a Stark invention`, text: x.text, film: x.film, spoils: x.spoils })),
  ...debts.map((x, i) => ({ ...stark, id: `stark-foe-${i}`, title: `${x.name}, villain`, text: `Enemy of Iron Man in ${title(x.film)}. Wanted: ${x.wants}. ${x.because}`, film: x.film, spoils: x.spoils })),
  ...saga.map((l, i) => ({ ...asgard, id: `thor-life-${i}`, title: `Thor, ${l.year}: ${l.title}`, text: l.text, spoils: l.spoils })),
  ...lifts.map((l, i) => ({ ...asgard, id: `lift-${i}`, title: `${l.who} and the hammer`, text: `Tried to lift Mjolnir in ${title(l.film)}. ${l.how}. ${l.text}`, film: l.film, spoils: l.spoils ? l.film : undefined })),
  ...foes.map((x, i) => ({ ...asgard, id: `thor-foe-${i}`, title: `${x.name}, villain`, text: `Enemy of Thor in ${title(x.film)}. Wanted: ${x.wants}. How it went: ${x.end}`, film: x.film, spoils: x.spoils ? x.film : undefined })),
  ...pulse.map((l, i) => ({ ...gamma, id: `hulk-life-${i}`, title: `Bruce Banner, ${l.year}: ${l.title}`, text: l.text, spoils: l.spoils })),
  ...bouts.map((x, i) => ({ ...gamma, id: `hulk-bout-${i}`, title: `Hulk against ${x.who}`, text: `Fight in ${title(x.film)}, ${x.where}. Result: ${x.score}. ${x.text}`, film: x.film, spoils: x.spoils ? x.film : undefined })),
  ...damages.map((x, i) => ({ ...gamma, id: `hulk-broke-${i}`, title: `Broken by the Hulk: ${x.item}`, text: `Damage in ${title(x.film)}. ${x.excuse}.`, film: x.film, spoils: x.spoils ? x.film : undefined })),
  ...facts.map((f) => ({ id: `fact-${f.id}`, title: `A fact about ${title(f.film)}`, text: `${f.kind === "set" ? "Behind the scenes. " : ""}${f.text}`, href: "/facts", film: f.film, spoils: f.spoils })),
];

/** A later film often gives away an earlier one in its first line. Such an entry is sealed under the earlier film. */
const checked = (d: Doc): Doc => { if (d.spoils) return d; const film = leaked(`${d.title}. ${d.text}`, { seen: [], shield: true }, { question: true }); return film ? { ...d, spoils: film } : d; };
export const docs: readonly Doc[] = [...counts, ...himself, ...saga1, ...aboutFilms, ...aboutHeroes, ...aboutLives, ...aboutSongs, ...aboutPlaces, ...aboutRelics, ...deeper].map(checked);

/* Search: BM25, the standard way to rank text by the words it shares with a question. */
const noise = new Set("a an the of to in on at is are was were be been do does did what which who whom whose when where why how it its this that these those i me my you your he his him she her they them their we us our and or but so as by for from with about into tell show give can could would should will have has had there any some please jarvis marvel mcu come came".split(" "));
const stem = (w: string) => { const s = w.replace(/(ing|ed|or|er|ers|ors|es|s)$/, ""); return s.length >= 4 ? s : w; };
const roman = (s: string) => [...s].reduce((n, c, i, all) => { const v = { i: 1, v: 5, x: 10, l: 50 }[c]!, next = { i: 1, v: 5, x: 10, l: 50 }[all[i + 1]] ?? 0; return n + (v < next ? -v : v); }, 0);
/** "Mark I", "mark 1" and "mk 1" are the same suit. */
const words = (s: string) => plain(s).replace(/\b(?:mark|mk) ([ivxl]+|\d+)\b/g, (_, n: string) => `mark mark${/\d/.test(n) ? n : roman(n)}`).split(" ").filter((w) => w && !noise.has(w)).map(stem);
/** Other words for the same thing. They count for half. */
const also: Record<string, string> = { movie: "film", armor: "armour suit", armour: "suit", costume: "suit", villain: "enemy", enemies: "villain", enemy: "villain", soundtrack: "song score music", music: "song score", hammer: "mjolnir", mjolnir: "hammer", shield: "vibranium", tony: "iron man stark", steve: "captain america", peter: "spider man", wanda: "scarlet witch", natasha: "black widow", banner: "hulk", tchalla: "black panther", long: "runs", length: "runs", planet: "place", weapon: "gear", wrote: "directed", made: "directed", born: "life", trivia: "behind scenes", first: "start" };

const index = docs.map((d) => { const bag = new Map<string, number>(); let size = 0; const put = (s: string, n: number) => words(s).forEach((w) => { bag.set(w, (bag.get(w) ?? 0) + n); size += n; }); put(d.title, 3); put(d.text, 1); return { d, bag, size }; });
const typical = index.reduce((n, x) => n + x.size, 0) / index.length;
const spread = new Map<string, number>();
index.forEach((x) => x.bag.forEach((_, w) => spread.set(w, (spread.get(w) ?? 0) + 1)));

export type Hit = { doc: Doc; score: number };
function rank(query: string, context = ""): Hit[] {
  const weigh = new Map<string, number>(), add = (s: string, n: number) => words(s).forEach((w) => weigh.set(w, Math.max(weigh.get(w) ?? 0, n)));
  add(query, 1);
  plain(query).split(" ").forEach((w) => { const more = also[w] ?? also[w.replace(/s$/, "")]; if (more) add(more, 0.5); });
  add(context, 0.35);
  // "Who are you?" and "What can you do?" hold nothing to search for, so they are about him.
  if (!weigh.size) return himself.map((doc) => ({ doc, score: 1 }));
  const q = plain(query), film = pickFilm(q)?.film.slug, hero = heroes.find((h) => h.names.some((n) => ` ${q} `.includes(` ${n} `)))?.c.slug;
  return index.map(({ d, bag, size }) => {
    let score = 0;
    weigh.forEach((n, w) => { const f = bag.get(w); if (!f) return; const seen = spread.get(w)!; score += n * Math.log(1 + (index.length - seen + 0.5) / (seen + 0.5)) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * size / typical)); });
    if (score && film && d.film === film) score *= d.id === `film-${film}` ? 1.7 : 1.3;
    if (score && hero && d.hero === hero) score *= 1.15;
    return { doc: d, score };
  }).filter((h) => h.score > 0).sort((a, b) => b.score - a.score);
}

/**
 * Finds what the archive holds on a question, split by what this visitor may read.
 * Sealed entries are removed here, before any AI model is involved. Only the film they belong to is passed on.
 */
export function search(query: string, pass: Pass, { limit = 7, context = "" } = {}) {
  const all = rank(query, context), open = all.filter((h) => mayRead(h.doc, pass)).slice(0, limit), best = all[0]?.score ?? 0;
  const sealed = all.slice(0, limit * 2).filter((h) => !mayRead(h.doc, pass) && h.score > best * 0.55);
  // A film that is named always brings its own file, for dates and directors.
  const named = pickFilm(plain(query))?.film.slug, file = named && docs.find((d) => d.id === `film-${named}`), picked = open.filter((h) => h.score > best * 0.12).map((h) => h.doc);
  if (file && mayRead(file, pass) && !picked.includes(file)) picked.splice(limit - 1, 1, file);
  return { open: picked, sealedIn: [...new Set(sealed.map((h) => h.doc.spoils!))], sealedFirst: !!all[0] && !mayRead(all[0].doc, pass) };
}
