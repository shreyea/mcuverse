/** npx tsx scripts/ink/places.ts OUT part parts [name ...] : draws the sets, two versions of each. */
import { existsSync, mkdirSync, writeFileSync } from "node:fs"; import { coverFor } from "../../src/lib/boards"; import { films } from "../../src/lib/films"; import { drawSet, setNames, TALL } from "./sets";
const [out, part, parts, ...want] = process.argv.slice(2); mkdirSync(out, { recursive: true }); const all = (want.length ? want : setNames).flatMap((n) => [1, 2].map((s) => [n, s] as const)).filter(([n, s]) => !existsSync(`${out}/place-${n}-${s}.set`) && !(want.length && s === 2));
for (const [n, s] of all.filter((_, i) => i % +parts === +part)) { const t = Date.now(), d = drawSet(n, s); writeFileSync(`${out}/place-${n}-${s}.set`, d.data); console.log(n, s, Date.now() - t, "ms"); }
// Covers are taller, so the places they use are drawn again with more sky.
if (!want.length) for (const n of [...new Set(films.map((f) => coverFor(f.slug).place))].filter((n, i) => i % +parts === +part && !existsSync(`${out}/place-${n}-c.set`))) { const t = Date.now(); writeFileSync(`${out}/place-${n}-c.set`, drawSet(n, 1, TALL).data); console.log(n, "cover", Date.now() - t, "ms"); }
