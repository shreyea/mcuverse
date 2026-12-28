import { roster } from "./characters";
import { films } from "./films";

/** How each trip looks on the way. "warp" is his own, in the colours of the place. */
export type Effect = "warp" | "web" | "portal" | "bifrost" | "shield" | "suit" | "smash";
export type Stop = { href: string; name: string; effect: Effect; from: string; to: string };

const effects: Record<string, Effect> = { "spider-man": "web", "doctor-strange": "portal", thor: "bifrost", loki: "bifrost", "captain-america": "shield", "iron-man": "suit", hulk: "smash" };
const tint: Record<string, [string, string]> = { hulk: ["#1c4a14", "#9dff5a"], "black-widow": ["#1a0508", "#ff3b41"], "black-panther": ["#150b2e", "#b48cff"], "scarlet-witch": ["#3a0414", "#ff4f7b"] };
const nicknames: Record<string, string[]> = {
  "iron-man": ["tony", "tony stark", "stark"], "captain-america": ["cap", "steve", "steve rogers", "captain"], "spider-man": ["spidey", "spiderman", "peter", "peter parker"], "doctor-strange": ["dr strange", "strange", "stephen strange"],
  thor: ["god of thunder"], hulk: ["bruce", "bruce banner", "banner"], "black-widow": ["natasha", "nat", "natasha romanoff"], "black-panther": ["tchalla", "wakanda"], "scarlet-witch": ["wanda", "wanda maximoff"], loki: ["god of mischief"],
};
const place = (href: string, name: string, from: string, to: string, ...words: string[]) => ({ stop: { href, name, effect: "warp" as Effect, from, to }, words });
const places = [
  place("/", "The front page", "#04182b", "#5fd3ff", "home", "start", "front page", "home page", "beginning"),
  place("/timeline", "The Sacred Timeline", "#2a0f04", "#ffb347", "timeline", "sacred timeline", "films", "movies", "all films", "all movies", "film list"),
  place("/stories", "The newsstand", "#3d0b22", "#ff8fb0", "stories", "newsstand", "story", "summaries"),
  place("/quiz", "The time loop", "#0b0220", "#5dffa0", "quiz", "time loop", "test", "dormammu"),
  place("/facts", "The fact machine", "#04312c", "#ffdb3d", "facts", "fact machine", "fact"),
  place("/star-map", "The star map", "#0e0529", "#8ff1ff", "star map", "map", "space", "planets"),
  place("/vault", "The vault", "#0f1f19", "#ffd983", "vault", "relics", "auction"),
  place("/mixtape", "The mixtape", "#16294f", "#ff9a4a", "mixtape", "songs", "music", "soundtrack", "tape"),
  place("/assemble", "Assemble", "#1b1220", "#ff6a58", "assemble", "discussion", "discuss", "chat", "shawarma", "shop"),
  place("/box-office", "The box office", "#3a1238", "#ffc93d", "box office", "marathon", "tickets", "planner"),
  place("/profile", "Your card", "#2a0f04", "#ff9a4a", "profile", "card", "tva card", "account", "id"),
  place("/jarvis", "J.A.R.V.I.S.", "#04182b", "#5fd3ff", "jarvis", "full display"),
];
const heroStops = roster.map((h) => ({ stop: { href: "href" in h && h.href ? h.href : `/stories/heroes/${h.id}`, name: h.name, effect: effects[h.id] ?? ("warp" as Effect), from: tint[h.id]?.[0] ?? "#04182b", to: tint[h.id]?.[1] ?? "#5fd3ff" }, words: nicknames[h.id] ?? [] }));
const tidy = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’.*]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const index = new Map<string, Stop>();
for (const f of films) for (const name of [f.title.split(":").pop()!, f.slug, f.title]) index.set(tidy(name), { href: `/stories/${f.slug}`, name: f.title, effect: "warp", from: f.colors[0], to: f.colors[2] });
for (const { stop, words } of [...heroStops, ...places]) for (const w of [stop.name, ...words]) index.set(tidy(w).replace(/^the /, ""), stop);
index.delete("");

/** The quick buttons: heroes first, then the rooms people ask for most. */
export const heroes: Stop[] = heroStops.map((h) => h.stop);
export const rooms: Stop[] = places.map((p) => p.stop).filter((p) => p.href !== "/" && p.href !== "/jarvis");
export const homeStop = places[0].stop;

const strong = /^(?:hey |ok |okay |please |jarvis |can you |could you |i want to |i wanna |lets )*(?:take me(?: back)?(?: over)?(?: to)?|teleport(?: me)?(?: to)?|bring me(?: to)?|send me(?: to)?|beam me(?: to)?|fly me(?: to)?|jump(?: to)?|go(?: back)?(?: to)?|visit) /;
const weak = /^(?:hey |please |jarvis |can you )*(?:open|show me|show) /;
/** Where someone is asking to go, or nothing if it was a question instead. */
export function whereTo(text: string): Stop | undefined {
  let q = `${tidy(text)} `; const sure = strong.test(q), maybe = !sure && weak.test(q);
  if (sure) q = q.replace(strong, ""); else if (maybe) q = q.replace(weak, "");
  q = q.trim().replace(/^(?:the|my|your|a) /, "").replace(/ (?:please|now|jarvis)$/, "");
  const bare = q.replace(/ (?:page|world|section|room|place)$/, ""), exact = index.get(q) ?? index.get(bare) ?? index.get(bare.replace(/s$/, ""));
  if (exact || !sure) return exact;
  // "Take me to that spider man place with the web": the longest name mentioned wins.
  return [...index.keys()].filter((k) => k.length > 2 && ` ${q} `.includes(` ${k} `)).sort((a, b) => b.length - a.length).map((k) => index.get(k))[0];
}
