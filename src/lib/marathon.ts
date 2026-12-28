import { site } from "./site";
import { chronologicalOrder, releaseOrder, type Film } from "./films";

/** Running times in minutes, from each film's Wikipedia article. */
const minutes: Record<string, number> = {
  "iron-man": 126, "incredible-hulk": 112, "iron-man-2": 125, thor: 114, "first-avenger": 124, avengers: 143, "iron-man-3": 130, "dark-world": 112, "winter-soldier": 136, guardians: 122, "age-of-ultron": 141, "ant-man": 117, "civil-war": 147,
  "doctor-strange": 115, "guardians-2": 136, homecoming: 133, ragnarok: 130, "black-panther": 134, "infinity-war": 149, "ant-man-wasp": 118, "captain-marvel": 124, endgame: 181, "far-from-home": 129, "black-widow": 134, "shang-chi": 132, eternals: 156,
  "no-way-home": 148, "multiverse-of-madness": 126, "love-and-thunder": 119, "wakanda-forever": 161, quantumania: 124, "guardians-3": 150, "the-marvels": 105, "deadpool-wolverine": 128, "brave-new-world": 118, thunderbolts: 127, "first-steps": 114, "brand-new-day": 145, doomsday: 150,
};
export const runtime = (f: Film) => minutes[f.slug];
export const length = (m: number) => `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;

export type Sitting = { date: Date; films: Film[]; minutes: number };
export type Plan = { from: string; days: readonly number[]; hours: number; order: "release" | "story"; skip: readonly string[] };

/** Fills each free day with as many films as fit. A film longer than the sitting still gets a day of its own. */
export function schedule({ from, days, hours, order, skip }: Plan): Sitting[] {
  const queue = (order === "story" ? chronologicalOrder : releaseOrder).filter((f) => !skip.includes(f.slug));
  const [y, m, d] = from.split("-").map(Number), date = new Date(y, m - 1, d), out: Sitting[] = [];
  if (!days.length || Number.isNaN(date.getTime())) return out;
  while (queue.length) {
    if (days.includes(date.getDay())) {
      const films = [queue.shift()!];
      let total = runtime(films[0]);
      while (queue.length && total + runtime(queue[0]) <= hours * 60) { const f = queue.shift()!; films.push(f); total += runtime(f); }
      out.push({ date: new Date(date), films, minutes: total });
    }
    date.setDate(date.getDate() + 1);
  }
  return out;
}

const stamp = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
const safe = (s: string) => s.replace(/[\\;,]/g, "\\$&");

/** A calendar file any calendar app can open: one all-day entry per sitting. */
export function calendar(plan: Sitting[]) {
  const now = `${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;
  const events = plan.flatMap((s, i) => {
    const next = new Date(s.date); next.setDate(next.getDate() + 1);
    return ["BEGIN:VEVENT", `UID:${stamp(s.date)}-${i}@splash-page`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${stamp(s.date)}`, `DTEND;VALUE=DATE:${stamp(next)}`, `SUMMARY:${safe(s.films.length === 1 ? s.films[0].title : `${s.films.length} films, ${length(s.minutes)}`)}`, `DESCRIPTION:${s.films.map((f) => safe(`${f.title} (${length(runtime(f))})`)).join("\\n")}`, "END:VEVENT"];
  });
  // Calendar files cap each line at 75 bytes; longer ones continue after a space.
  const fold = (l: string) => { const out: string[] = []; let line = ""; for (const c of l) { if (new TextEncoder().encode(line + c).length > 73) { out.push(line); line = ` ${c}`; } else line += c; } return [...out, line].join("\r\n"); };
  return ["BEGIN:VCALENDAR", "VERSION:2.0", `PRODID:-//${site.name}//Marathon//EN`, ...events, "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
