/** npx tsx scripts/ink/sheets.ts OUT : writes every prop as a plain flat SVG, ready to be inked by press.py. */
import { mkdirSync, writeFileSync } from "node:fs"; import { createElement as h } from "react"; import { renderToStaticMarkup as r } from "react-dom/server"; import { props } from "./flat-props";
const out = process.argv[2]; mkdirSync(out, { recursive: true }); const list: Record<string, unknown> = {};
for (const [k, p] of Object.entries(props)) list[`prop-${k}`] = { prop: true, svg: r(h("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "-260 -260 520 520", width: 1300, height: 1300, shapeRendering: "crispEdges" }, p.art)).replace(/stroke-width="(3|2\.5|4)"/g, 'stroke-width="1.2"') };
writeFileSync(`${out}/sheets.json`, JSON.stringify(list)); console.log(Object.keys(list).length, "sheets");
