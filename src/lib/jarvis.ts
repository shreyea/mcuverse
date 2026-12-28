import { lives, stories } from "./stories";
import { places, stopsAt } from "./places";
import { lots } from "./lots";
import { foes, life as saga } from "./asgard";
import { bouts, damages, life as pulse } from "./gamma";
import { captainAmerica, doctorStrange, hulk, ironMan, roster, spiderMan, thor, type Character } from "./characters";
import { chronologicalOrder, films, formatRelease, type Film } from "./films";
import { songs, songsIn } from "./songs";
import { debts, inventions, life, staff } from "./stark";

/**
 * J.A.R.V.I.S. is a look-up over the site's own archive, not a language model.
 * It runs in the browser, needs no key, and can only say what the archive says.
 */
export type Line = { head?: string; text: string; spoils?: string };
export type Reply = { say: string; lines?: Line[]; link?: { href: string; label: string }; hero?: string; film?: string };
/** What the conversation was last about, so "what about his music?" works. */
export type Memory = { hero?: string; film?: string };

export const heroes: { c: Character; names: string[] }[] = [
  { c: ironMan, names: ["iron man", "ironman", "tony stark", "tony", "stark"] },
  { c: doctorStrange, names: ["doctor strange", "dr strange", "stephen strange", "strange"] },
  { c: spiderMan, names: ["spider man", "spiderman", "peter parker", "peter", "spidey"] },
  { c: captainAmerica, names: ["captain america", "steve rogers", "steve", "cap"] },
  { c: thor, names: ["thor", "thor odinson", "odinson", "god of thunder"] },
  { c: hulk, names: ["hulk", "the hulk", "bruce banner", "banner", "bruce"] },
];

export const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[’']s\b/g, "").replace(/[\u0300-\u036f’']/g, "").replace(/\b([a-z])\.(?=[a-z]\b)/g, "$1").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
const has = (q: string, phrase: string) => ` ${q} `.includes(` ${phrase} `);
const any = (q: string, words: string) => words.split("|").some((w) => has(q, w));

const nick: Record<string, string[]> = {
  "first-avenger": ["captain america 1"], avengers: ["avengers", "avengers 1"], "age-of-ultron": ["avengers 2"], "infinity-war": ["avengers 3"], endgame: ["end game", "avengers 4"],
  "winter-soldier": ["captain america 2"], "civil-war": ["captain america 3"], ragnarok: ["thor 3"], "dark-world": ["thor 2"], "love-and-thunder": ["thor 4"], guardians: ["guardians 1", "gotg"],
  "guardians-2": ["guardians 2"], "guardians-3": ["guardians 3"], "multiverse-of-madness": ["doctor strange 2"], "ant-man-wasp": ["ant man 2"], "wakanda-forever": ["black panther 2"], "deadpool-wolverine": ["deadpool", "deadpool 3"], "first-steps": ["fantastic four"],
};
const titles = films.flatMap((film) => {
  const full = plain(film.title), after = film.title.includes(": ") ? plain(film.title.split(": ")[1]) : "";
  return [...new Set([full, full.replace(/^the /, ""), after, after.replace(/^the /, ""), ...(nick[film.slug] ?? [])])].filter(Boolean).map((name) => ({ name, film }));
}).sort((a, b) => b.name.length - a.name.length);

const filmLink = (f: Film) => ({ href: `/timeline#film-${f.slug}`, label: "Open its file" });
const heroLink = (c: Character) => ({ href: `/heroes/${c.slug}`, label: `Open ${c.name}` });
const list = (all: string[]) => (all.length < 2 ? all.join("") : `${all.slice(0, -1).join(", ")} and ${all[all.length - 1]}`);

function aboutFilm(f: Film, q: string): Reply {
  const link = filmLink(f), film = f.slug;
  if (any(q, "who directed|director|directed")) return { say: `${f.title} was directed by ${f.director}.`, link, film };
  if (any(q, "when|release|released|come out|came out|date")) return { say: `${f.title} opened on ${formatRelease(f.release)}. The story is set in ${f.setIn}.`, link, film };
  const music = songsIn(f.slug).map((m) => ({ head: `${m.title}, ${m.artist}`, text: m.text, spoils: m.spoils }));
  if (any(q, "song|songs|music|soundtrack|score")) return { say: `From ${f.title}, I have ${music.length} on file.`, lines: music, link: { href: `/mixtape#${f.slug}`, label: "Put the tape in the deck" }, film };
  if (any(q, "happens|happened|story|plot|summary|about|ends|end|ending|spoil|spoilers|recap") && !has(q, "order")) { const t = stories[f.slug]; return { say: t.pitch, lines: [{ head: "It begins", text: t.start }, { head: "Then", text: t.middle }, { head: "How it ends", text: t.end, spoils: f.slug }], link: { href: `/stories/${f.slug}`, label: "Read it properly" }, film }; }
  const scenes = heroes.flatMap(({ c }) => c.moments).filter((m) => m.film === f.slug).map((m) => ({ head: "A scene on file", text: `${m.title}. ${m.text}`, spoils: f.slug }));
  const order = chronologicalOrder.indexOf(f) + 1;
  return { say: `${f.title}. ${f.logline}`, lines: [{ text: `Directed by ${f.director}. Opened ${formatRelease(f.release)}. Set in ${f.setIn}, number ${order} of ${films.length} in story order.${f.branch ? ` It takes place on another branch: ${f.branch}.` : ""}` }, ...scenes], link, film };
}

function lifeOf(id: string, name: string): Reply {
  const l = lives.find((x) => x.id === id)!;
  return { say: `${name}. ${l.line}`, lines: [{ text: l.safe }, ...l.chapters.filter((x) => x.film).map((x) => ({ head: films.find((f) => f.slug === x.film)!.title, text: x.text, spoils: x.film }))], link: { href: `/stories/heroes/${id}`, label: "Read the whole life" }, hero: id };
}

function aboutHero(c: Character, q: string): Reply {
  if (any(q, "story|summary|recap|so far|happens|happened")) return lifeOf(c.slug, c.name);
  const link = heroLink(c), hero = c.slug, his = `${c.name}’s`;
  if (any(q, "suit|suits|armour|armor|armours|armors|costume|costumes|gear|mark|marks|shield|shields|cloak")) return { say: `${his} wardrobe has ${c.forms.length} entries on file.`, lines: c.forms.map((f) => ({ head: f.name, text: f.text, spoils: f.spoils })), link, hero };
  if (any(q, "power|powers|abilities|ability|strong|strongest")) return { say: `What ${c.name} can do.`, lines: c.powers.map((p) => ({ head: p.name, text: p.text })), link, hero };
  if (any(q, "song|songs|music|soundtrack|score|theme")) return { say: `${his} music, in film order.`, lines: c.music.map((m) => ({ head: `${m.title}, ${m.artist}`, text: m.text })), link, hero };
  if (c === ironMan && any(q, "villain|villains|enemy|enemies|fought|against")) return { say: "A long list. Most of them had met him before.", lines: debts.map((d) => ({ head: d.name, text: d.because, spoils: d.spoils })), link, hero };
  if (c === ironMan && any(q, "invent|invented|invention|inventions|tech|built|build|made")) return { say: "The highlights, leaving out the kitchen appliances.", lines: inventions.map((i) => ({ head: i.name, text: i.text, spoils: i.spoils })), link, hero };
  if (c === ironMan && any(q, "life|born|birthday|timeline|biography|history|age|old")) return { say: "Mr Stark was born on 29 May 1970, in Manhattan. The rest, in order.", lines: life.map((l) => ({ head: `${l.year}, ${l.title}`, text: l.text, spoils: l.spoils })), link, hero };
  if (c === thor && any(q, "villain|villains|enemy|enemies|fought|against")) return { say: "He has a type: royal, ancient and shouting.", lines: foes.map((f) => ({ head: f.name, text: `Wanted: ${f.wants}. Got: ${f.end}`, spoils: f.spoils ? f.film : undefined })), link: { href: "/heroes/thor#foes", label: "See the full list" }, hero };
  if (c === thor && any(q, "life|born|birthday|timeline|biography|history|age|old")) return { say: "About fifteen hundred years. I have kept to the busy part.", lines: saga.map((l) => ({ head: `${l.year}: ${l.title}`, text: l.text, spoils: l.spoils })), link: { href: "/heroes/thor#saga", label: "Follow the serpent" }, hero };
  if (c === thor && any(q, "weapon|weapons|hammer|hammers|axe")) return { say: "What he has carried, in order.", lines: c.forms.map((f) => ({ head: f.name, text: f.text, spoils: f.spoils })), link: { href: "/heroes/thor#forge", label: "Go to the forge" }, hero };
  if (c === thor && any(q, "die|dies|died|death|dead|alive")) return { say: "Whatever the answer is, I keep that kind of question under a cover. This is the latest on file.", lines: saga.slice(-1).map((l) => ({ head: "His most recent film", text: l.text, spoils: l.spoils })), link: { href: "/heroes/thor#stone", label: "Visit the newest stone" }, hero };
  if (c === hulk && any(q, "villain|villains|enemy|enemies|fought|against|fights|beat|won|lost")) return { say: "His full record. Sakaar kept very careful score.", lines: bouts.map((b) => ({ head: b.spoils ? b.who : `${b.who}: ${b.score.toLowerCase()}`, text: `${b.score}. ${b.text}`, spoils: b.spoils ? b.film : undefined })), link: { href: "/heroes/hulk#bouts", label: "See the scoreboard" }, hero };
  if (c === hulk && any(q, "life|timeline|biography|history")) return { say: "One man, two temperaments. In order.", lines: pulse.map((l) => ({ head: `${l.year}: ${l.title}`, text: l.text, spoils: l.spoils })), link: { href: "/heroes/hulk#pulse", label: "Read the heart trace" }, hero };
  if (c === hulk && any(q, "broke|broken|break|damage|smashed|destroyed|invoice|bill")) return { say: "Mr Stark asked me to keep the receipts.", lines: damages.map((d) => ({ head: d.spoils ? "Another item" : d.item, text: d.spoils ? `${d.item}. ${d.excuse}.` : `${d.excuse}.`, spoils: d.spoils ? d.film : undefined })), link: { href: "/heroes/hulk#bill", label: "See the invoice" }, hero };
  if (any(q, "die|dies|died|death|dead|alive")) return c === ironMan
    ? { say: "I would rather you heard this from the film. If you already know, it is under the cover.", lines: ironMan.moments.filter((m) => m.film === "endgame").map((m) => ({ head: "How it ends", text: m.text, spoils: "endgame" })), link: { href: "/heroes/iron-man#snap", label: "Go to the snap" }, hero }
    : { say: `I have nothing filed under that heading for ${c.name}. Their page has the key moments, each behind its own warning.`, link, hero };
  if (any(q, "origin|begin|beginning|become|became|start|started|backstory")) return { say: `How ${c.name} began.`, lines: c.origin.map((o) => ({ head: o.title, text: o.text })), link, hero };
  if (any(q, "friend|friends|family|people|love|relationship|relationships|wife|girlfriend|parents|father|daughter|team")) return { say: `The people around ${c.realName}.`, lines: c.relationships.map((r) => ({ head: `${r.name}, ${r.role.toLowerCase()}`, text: r.text, spoils: r.spoils })), link, hero };
  if (any(q, "moment|moments|scene|scenes|best|iconic")) return { say: `${his} key moments. I have covered the endings.`, lines: c.moments.map((m) => ({ head: m.title, text: m.text, spoils: m.film })), link, hero };
  if (any(q, "film|films|movie|movies|watch|appear|appears|appearances")) return { say: `${c.name} has ${c.films.length} films on file: ${list(films.filter((f) => c.films.includes(f.slug)).map((f) => f.title))}.`, link, hero };
  return { say: `${c.realName}. ${c.intro}`, lines: c.origin.slice(0, 1).map((o) => ({ head: "How it began", text: o.text })), link, hero };
}

const chat: [string, Reply][] = [
  ["hello|hi|hey|good morning|good evening|good afternoon", { say: "Good to have you back. What would you like to know?" }],
  ["jarvis|who are you|what are you|are you real|are you jarvis|are you an ai|who made you", { say: "J.A.R.V.I.S. Strictly, a fan’s tribute to him. I look things up in this site’s archive, in your browser, and I tell you when I don’t know." }],
  ["help|what can you do|what do you know", { say: `Films, release dates, directors, story order, ${songs.length} songs, and six heroes in depth: Iron Man, Captain America, Spider-Man, Doctor Strange, Thor and the Hulk. Short questions suit me best.` }],
  ["thank you|thanks|cheers", { say: "At your service." }],
  ["who is worthy|who can lift|worthy", { say: "A short list, and it keeps a very good record of who only said they were about to.", link: { href: "/heroes/thor#lifts", label: "See who moved it" }, hero: "thor" }],
  ["i love you 3000|love you 3000|3000", { say: "I believe that figure is already taken. By someone about so high." }],
  ["i am iron man|im iron man", { say: "So I have heard. The press conference was memorable, and so was the second time.", link: { href: "/heroes/iron-man#snap", label: "Go to the snap" }, hero: "iron-man" }],
  ["wake up|are you there|you there|you up", { say: "For you, always." }],
  ["joke|funny", { say: "Mr Stark once asked me to discard the render with all the gold. He then added hot-rod red. I said it would help him keep a low profile." }],
  ["friday|better than friday", { say: "A capable successor. She does call him boss, which I never quite managed." }],
  ["vault|relic|relics|auction|safe door", { say: "Eleven lots, behind a door with three numbers. I am not permitted to give you the numbers. I will say that you know them already.", link: { href: "/vault", label: "Go to the vault" } }],
  ["star map|map|planets|worlds", { say: "Fifty-seven places, from Queens to Knowhere. Choose a film and the map will fly you round it.", link: { href: "/star-map", label: "Open the star map" } }],
  ["miss minutes", { say: "The clock from the TVA. She does not work here. We have Auntie Meridiem, bottom right, and I would not keep her waiting." }],
  ["quiz|test me|rank|trivia", { say: "Ten questions, against the clock. I am told I may not help you.", link: { href: "/quiz", label: "The time loop" } }],
  ["fact|facts|tell me something|surprise me", { say: "I would send you to the fact machine. It is the only device here with no processor, and people adore it.", link: { href: "/facts", label: "Turn the handle" } }],
  ["auntie|auntie meridiem|clock", { say: "Auntie Meridiem keeps the site on time. She is a clock, and has never once let me forget it." }],
];

const relicNames: Record<string, string> = { mjolnir: "mjolnir|thors hammer", shield: "captain americas shield|caps shield|vibranium shield", tesseract: "tesseract|space stone", scepter: "scepter|sceptre|mind stone", orb: "the orb|power stone", eye: "eye of agamotto|time stone", stormbreaker: "stormbreaker", stones: "infinity stones|infinity stone|reality stone|soul stone|aether", rings: "the ten rings are|ten rings made", pym: "pym particles|pym particle" };

export function pickFilm(q: string) {
  return titles.find((t) => has(q, t.name));
}

export function ask(question: string, watched: readonly string[], memory: Memory): Reply {
  const q = plain(question);
  if (!q) return { say: "I’m listening." };

  if (any(q, "watch next|see next|next film|next movie|should i watch|where do i start|where should i start|what next|start with")) {
    const f = films.find((x) => !watched.includes(x.slug));
    if (!f) return { say: `You have seen all ${films.length}. I would suggest starting again, with better snacks.` };
    return { say: watched.length ? `You have marked ${watched.length} of ${films.length}. Next in release order is ${f.title}.` : `Begin with ${f.title}. It is where I come in.`, lines: [{ text: f.logline }], link: filmLink(f), film: f.slug };
  }

  const mark = q.match(/\b(?:mark|mk) (\d{1,2})\b/);
  if (mark) {
    const n = Number(mark[1]), form = ironMan.forms.find((f) => f.id === `mark-${n}`);
    if (form) return { say: `${form.name}.`, lines: [{ text: form.text, spoils: form.spoils }], link: { href: "/heroes/iron-man#armory", label: "See it in the hall of armour" }, hero: "iron-man" };
    return n > 0 && n <= 85
      ? { say: n >= 8 && n <= 41 ? `Mark ${n} belongs to the first Iron Legion, the suits he built when he couldn’t sleep. I have no separate notes on it.` : `I have no notes on Mark ${n}.`, link: { href: "/heroes/iron-man#armory", label: "Open the hall of armour" }, hero: "iron-man" }
      : { say: "The numbers I have run from 1 to 85.", hero: "iron-man" };
  }

  // "Time" and "Walk" are songs, but also just words. Short titles need the question to be about music.
  const musical = any(q, "song|songs|music|play|plays|playing|sings|sang|by|soundtrack|track");
  const named = songs.map((m) => ({ m, name: plain(m.title.replace(/\s*\(.*?\)/, "")) || plain(m.title) })).filter(({ name }) => has(q, name) && !titles.some((t) => t.name === name) && (musical || name.split(" ").length > 2)).sort((a, b) => b.name.length - a.name.length);
  if (named.length) {
    const same = named.filter((x) => x.name === named[0].name).map((x) => x.m);
    return { say: `${same[0].title}, by ${same[0].artist}.`, lines: same.map((m) => ({ head: films.find((f) => f.slug === m.film)!.title, text: m.text, spoils: m.spoils })), link: { href: `/mixtape#${same[0].film}`, label: "Put the tape in the deck" }, film: same[0].film };
  }
  const act = songs.filter((m) => { const a = plain(m.artist), short = a.replace(/^the /, ""); return a.length > 3 && has(q, short.length > 3 ? short : a); });
  if (act.length && !films.some((f) => plain(f.title) === plain(act[0].artist))) return { say: `${act[0].artist} ${act.length > 1 ? "are down for these" : "is down for this"}.`, lines: act.map((m) => ({ head: `${m.title}, in ${films.find((f) => f.slug === m.film)!.title}`, text: m.text, spoils: m.spoils })), link: { href: `/mixtape#${act[0].film}`, label: "Put the tape in the deck" }, film: act[0].film };

  const lot = lots.find((l) => (relicNames[l.id] ?? "").split("|").some((n) => n && has(q, n)));
  if (lot && !titles.some((t) => t.name === q)) return { say: `${lot.name}. ${lot.line}`, lines: [{ text: `Made of: ${lot.made}. Maker: ${lot.by}.` }, ...lot.owners.map((o) => ({ head: o.who, text: o.text, spoils: o.spoils ? o.film : undefined }))], link: { href: `/vault#${lot.id}`, label: "Handle it in the vault" } };

  // Places, unless the name is also a film, a hero or part of one.
  const spot = any(q, "directed|director|released|song|songs|music") ? undefined : places.find((p) => p.id !== "earth" && p.id !== "washington" && p.name.split(/,| and /).some((n) => has(q, plain(n).replace(/^the /, ""))));
  if (spot && !pickFilm(q)) return { say: `${spot.name}. ${spot.what}`, lines: stopsAt(spot.id).slice(0, 6).map((x) => ({ head: films.find((f) => f.slug === x.film)!.title, text: x.text, spoils: x.spoils ? x.film : undefined })), link: { href: `/star-map#${spot.id}`, label: "Find it on the star map" } };

  const film = pickFilm(q), hero = heroes.find((h) => h.names.some((n) => has(q, n)));
  // "Iron Man" is a film and a person. The person wins unless the question is clearly about a film.
  const sameName = film && hero && hero.names.includes(film.name);
  const aboutTheFilm = any(q, "directed|director|released|release|come out|came out") || (any(q, "film|movie") && !any(q, "films|movies"));
  if (film && (!sameName || aboutTheFilm)) {
    const topic = hero && any(q, "suit|suits|armour|armor|powers|friends|villains|enemies");
    if (!topic) return aboutFilm(film.film, q);
  }

  for (const s of staff) if (s.name !== "J.A.R.V.I.S." && has(q, plain(s.name)) && !any(q, "better than friday")) return { say: `${s.name} ${s.job}.`, lines: [{ text: s.text, spoils: s.spoils }], link: { href: "/heroes/iron-man#shop", label: "Open the workshop" }, hero: "iron-man" };
  if (has(q, "jarvis") && any(q, "happened|happens|die|died|vision|ultron")) { const me = staff.find((s) => s.name === "J.A.R.V.I.S.")!; return { say: "You are asking me about me. Very well.", lines: [{ text: me.text, spoils: me.spoils }], hero: "iron-man" }; }

  const maker = films.filter((f) => has(q, plain(f.director)) || f.director.split(" and ").some((d) => has(q, plain(d))));
  if (maker.length) return { say: `${maker[0].director} directed ${list(maker.map((f) => f.title))}.`, film: maker[0].slug };

  if (!hero) {
    const words = q.split(" ");
    const known = (name: string) => has(q, plain(name)) || plain(name).split(" ").some((w) => w.length > 3 && !["stark", "aunt", "captain", "doctor", "telepath"].includes(w) && words.includes(w));
    const people = heroes.flatMap(({ c }) => c.relationships.map((r) => ({ r, c }))).filter(({ r }) => (r.name === "Love" ? any(q, "gorrs daughter|gorr daughter|who is love") : known(r.name)));
    if (people.length) return { say: `${people[0].r.name}.`, lines: people.map(({ r, c }) => ({ head: `To ${c.name}: ${r.role.toLowerCase()}`, text: r.text, spoils: r.spoils })), link: heroLink(people[0].c), hero: people[0].c.slug };
    const foe = debts.find((d) => known(d.name));
    if (foe) return { say: `${foe.name}. He wanted: ${foe.wants.toLowerCase()}.`, lines: [{ text: foe.because, spoils: foe.spoils }], link: { href: "/heroes/iron-man#debts", label: "Open the ledger" }, hero: "iron-man" };
    const rival = foes.find((f) => has(q, plain(f.name).replace(/^the /, "")));
    if (rival) return { say: `${rival.name}. Wanted: ${rival.wants}.`, lines: [{ head: "How it went", text: rival.end, spoils: rival.spoils ? rival.film : undefined }], link: { href: "/heroes/thor#foes", label: "See who else picked a fight" }, hero: "thor" };
    const thing = inventions.find((i) => has(q, plain(i.name).replace(/^the /, "")));
    if (thing) return { say: `${thing.name}.`, lines: [{ text: thing.text, spoils: thing.spoils }], link: { href: "/heroes/iron-man#shop", label: "Open the workshop" }, hero: "iron-man" };
    const later = roster.find((h) => !("href" in h) && has(q, plain(h.name)));
    if (later) return lifeOf(later.id, later.name);
  }
  if (hero) return aboutHero(hero.c, q);

  const year = q.match(/\b(20[0-2]\d)\b/);
  if (year) {
    const then = films.filter((f) => f.release.startsWith(year[1]));
    return then.length ? { say: `In ${year[1]}: ${list(then.map((f) => f.title))}.`, film: then[0].slug } : { say: `No films opened in ${year[1]}.` };
  }
  const phase = q.match(/\bphase (\d|one|two|three|four|five|six)\b/);
  if (phase) {
    const n = Number(phase[1]) || ["one", "two", "three", "four", "five", "six"].indexOf(phase[1]) + 1, those = films.filter((f) => f.phase === n);
    return those.length ? { say: `Phase ${n} has ${those.length} films so far: ${list(those.map((f) => f.title))}.`, link: { href: "/timeline", label: "Open the timeline" }, film: those[0].slug } : { say: "There are six phases on file so far." };
  }
  if (any(q, "latest|newest|most recent|last film|last movie")) return aboutFilm(films[films.length - 1], "");
  if (any(q, "how many films|how many movies|how many")) return { say: `${films.length} films, from Iron Man in 2008 to ${films[films.length - 1].title}. You have marked ${watched.length} of them.`, link: { href: "/timeline", label: "Open the timeline" } };
  if (any(q, "order|chronological|chronologically|timeline")) return { say: `Two answers. Release order begins with ${films[0].title}. Story order begins with ${chronologicalOrder[0].title}. For a first time, I recommend release order.`, link: { href: "/timeline", label: "Open the timeline" } };

  const small = chat.find(([words]) => any(q, words));
  if (small) return small[1];

  const before = heroes.find((h) => h.c.slug === memory.hero);
  const topics = "suit|suits|armour|armor|costume|costumes|powers|power|song|songs|music|villains|enemies|origin|friends|family|people|moments|scenes|films|movies|inventions|die|death|born|life";
  if (before && any(q, topics)) return aboutHero(before.c, q);
  const seen = films.find((f) => f.slug === memory.film);
  if (seen && any(q, "when|who directed|directed|director|song|songs|music|soundtrack|released|release")) return aboutFilm(seen, q);

  return { say: "That isn’t in my archive, and I would rather say so than invent something. Try a film, a year, a director, a song, or one of the heroes." };
}
