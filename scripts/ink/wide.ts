/** npx tsx scripts/ink/wide.ts OUT.set name : draws one place big enough to sit behind a whole page. press.py turns "-d.set" files into pictures. */
import { writeFileSync } from "node:fs"; import { drawSet, FULL } from "./sets";
const t = Date.now(), d = drawSet(process.argv[3], 1, FULL); writeFileSync(process.argv[2], d.data); console.log(d.w, d.h, Date.now() - t, "ms");
