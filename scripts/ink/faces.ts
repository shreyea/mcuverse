/** npx tsx scripts/ink/faces.ts OUT id id ... : calm head-and-shoulders portraits, for places that aren't in a story. */
import { mkdirSync, writeFileSync } from "node:fs"; import { cast } from "../../src/components/comic/cast"; import { draw } from "./ink"; import { women } from "./cast";
const [out, ...ids] = process.argv.slice(2); mkdirSync(out, { recursive: true });
for (const id of ids) { const d = draw(cast[id], "stand", "calm", { bust: true, fem: women.has(id), px: 5.4 }); writeFileSync(`${out}/${id}.rgba`, d.data); writeFileSync(`${out}/${id}.json`, JSON.stringify([d.w, d.h])); }
