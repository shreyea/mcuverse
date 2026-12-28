/** npx tsx scripts/ink/render.ts OUT part parts [film ...] : draws whatever is missing in OUT. Run a few parts side by side. */
import { existsSync, mkdirSync, writeFileSync } from "node:fs"; import { cast } from "../../src/components/comic/cast"; import { draw } from "./ink"; import { needed, women } from "./cast";
const [out, part, parts, ...films] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const all = needed(films.length ? films : undefined).filter((k) => !existsSync(`${out}/${k}.json`)), mine = all.filter((_, i) => i % +parts === +part); console.log(all.length, "to draw,", mine.length, "here"); const t = Date.now();
for (const k of mine) { const [id, pose, mood, b] = k.split("-"), d = draw(cast[id], pose, mood, { bust: b === "b", fem: women.has(id), px: b === "b" ? 5.4 : b === "c" ? 6.2 : 3.2 }); writeFileSync(`${out}/${k}.rgba`, d.data); writeFileSync(`${out}/${k}.json`, JSON.stringify([d.w, d.h, +d.ox.toFixed(1), +d.oy.toFixed(1), d.scale])); }
console.log("done in", Math.round((Date.now() - t) / 1000), "s");
