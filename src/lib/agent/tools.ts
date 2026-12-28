import { chronologicalOrder, films, formatRelease, type Film } from "../films";
import { pickFilm, plain } from "../jarvis";
import { length, runtime, schedule, type Plan } from "../marathon";
import { places, stopsAt } from "../places";
import { search, type Doc, type Pass } from "./archive";
import type { Tool } from "./models";

/** Something the page draws under the answer. The plan is sent as its settings, and the page works out the dates itself. */
export type Card = { kind: "link"; label: string; line: string; href: string } | { kind: "plan"; plan: Plan };
export type Result = { say: string; docs?: Doc[]; card?: Card; sealedIn?: string[] };

const pages: Record<string, [string, string, string]> = {
  quiz: ["/quiz", "The time loop", "Ten questions, one very large face"], facts: ["/facts", "The fact machine", "Turn the handle"], vault: ["/vault", "The vault", "Crack the door"], mixtape: ["/mixtape", "The mixtape", "Wind the tape by hand"],
  timeline: ["/timeline", "The timeline", "Every film, in either order"], stories: ["/stories", "The newsstand", "The whole saga in two minutes"], "star-map": ["/star-map", "The star map", "57 places to visit"], assemble: ["/assemble", "Assemble", "Talk about it with someone"], profile: ["/profile", "Your profile", "Your card and your record"],
};
const fn = (name: string, description: string, properties: object, required: string[] = []): Tool => ({ type: "function", function: { name, description, parameters: { type: "object", properties, required } } });

export const tools: Tool[] = [
  fn("search_archive", "Search the site's archive again, with different words. Use it when the entries you were given don't answer the question.", { query: { type: "string", description: "A few plain keywords, such as names, a film or a song" } }, ["query"]),
  fn("list_films", "List films exactly, filtered by director, year, phase or whether the visitor has seen them. Use it for counting, ordering, or 'which films' questions.", { director: { type: "string" }, year: { type: "integer" }, phase: { type: "integer" }, seen: { type: "boolean" }, order: { type: "string", enum: ["release", "story"] } }),
  fn("plan_marathon", "Fit films into the visitor's free days. The page shows the finished plan with a calendar file.", { start: { type: "string", description: "First day, as YYYY-MM-DD. Default today" }, days: { type: "array", items: { type: "integer" }, description: "Free weekdays, 0 for Sunday to 6 for Saturday. Default 0 and 6" }, hours: { type: "number", description: "Free hours on each of those days. Default 6" }, order: { type: "string", enum: ["release", "story"] }, only_unseen: { type: "boolean", description: "Default true" }, films: { type: "array", items: { type: "string" }, description: "Only these film titles. Leave out for all of them" } }),
  fn("show_place", "Show a planet, city or building on the star map.", { place: { type: "string" } }, ["place"]),
  fn("open_page", `Offer a page of this site. Use it whenever the visitor wants to go somewhere, or to do something a page is for, even if the entries don't mention it: ${Object.entries(pages).map(([k, p]) => `${k} (${p[1]}. ${p[2]})`).join("; ")}. To talk about the films with other people, that is assemble.`, { page: { type: "string", enum: Object.keys(pages) } }, ["page"]),
];

const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 200) : "");
const number = (v: unknown) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? Number(v) : undefined);
const row = (f: Film) => `${f.title} (${formatRelease(f.release)}, directed by ${f.director}, ${length(runtime(f))}, set in ${f.setIn})`;

/** Runs one tool. Arguments come from the model, so each is checked, and a bad one gets an explanation instead of a crash. */
export function runTool(name: string, raw: string, pass: Pass, today: string): Result {
  let a: Record<string, unknown>;
  try { a = JSON.parse(raw || "{}"); if (!a || typeof a !== "object" || Array.isArray(a)) throw 0; } catch { return { say: "Those arguments were not valid JSON." }; }

  if (name === "search_archive") {
    const q = text(a.query);
    if (!q) return { say: "Give a query." };
    const { open, sealedIn } = search(q, pass, { limit: 6 });
    return { say: open.length ? "" : "Nothing the visitor may read.", docs: open, sealedIn };
  }
  if (name === "list_films") {
    const who = plain(text(a.director)), year = number(a.year), phase = number(a.phase);
    const found = (a.order === "story" ? chronologicalOrder : films).filter((f) => (!who || plain(f.director).includes(who)) && (year === undefined || f.release.startsWith(String(year))) && (phase === undefined || f.phase === phase) && (typeof a.seen !== "boolean" || pass.seen.includes(f.slug) === a.seen));
    return { say: found.length ? `${found.length} films, in ${a.order === "story" ? "story" : "release"} order: ${found.map(row).join("; ")}.` : "No films match.", card: undefined };
  }
  if (name === "plan_marathon") {
    const asked = Array.isArray(a.films) ? a.films.map((x) => pickFilm(plain(text(x)))?.film.slug).filter((x): x is string => !!x) : [];
    if (Array.isArray(a.films) && a.films.length && !asked.length) return { say: "None of those are films in the archive." };
    const only = a.only_unseen !== false, start = text(a.start), day = /^\d{4}-\d{2}-\d{2}$/.test(start) && !Number.isNaN(Date.parse(start)) && start >= today ? start : today;
    const days = Array.isArray(a.days) ? [...new Set(a.days.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))] : [];
    const plan: Plan = { from: day, days: days.length ? days : [0, 6], hours: Math.min(16, Math.max(2, number(a.hours) ?? 6)), order: a.order === "story" ? "story" : "release", skip: films.map((f) => f.slug).filter((s) => (asked.length ? !asked.includes(s) : only && pass.seen.includes(s))) };
    const made = schedule(plan), on = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    if (!made.length) return { say: "There is nothing left to schedule. The visitor has seen everything asked for." };
    return { say: `Planned ${made.reduce((n, x) => n + x.films.length, 0)} films over ${made.length} days, ${length(made.reduce((n, x) => n + x.minutes, 0))} in all, from ${on(made[0].date)} to ${on(made[made.length - 1].date)}. First day: ${made[0].films.map((f) => f.title).join(", ")}. The page is showing the full plan, so don't list it.`, card: { kind: "plan", plan } };
  }
  if (name === "show_place") {
    const q = plain(text(a.place)), p = q && places.find((x) => plain(x.name) === q || plain(x.name).split(/ and /).some((n) => ` ${q} `.includes(` ${n.replace(/^the /, "")} `)) || plain(x.name).includes(q));
    if (!p) return { say: "That place is not on the map." };
    const open = stopsAt(p.id).filter((x) => !x.spoils).slice(0, 5).map((x) => films.find((f) => f.slug === x.film)!.title);
    return { say: `${p.name}. ${p.what}${open.length ? ` Seen in ${[...new Set(open)].join(", ")}.` : ""} The page is showing a link to it.`, card: { kind: "link", label: p.name, line: "Find it on the star map", href: `/star-map#${p.id}` } };
  }
  if (name === "open_page") {
    const p = pages[text(a.page)];
    return p ? { say: `The page is showing a link to ${p[1]}.`, card: { kind: "link", label: p[1], line: p[2], href: p[0] } } : { say: `There is no such page. Choose one of ${Object.keys(pages).join(", ")}.` };
  }
  return { say: `There is no tool called ${name}.` };
}
