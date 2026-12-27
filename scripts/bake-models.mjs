// Sculpts every shape in src/models/shapes.ts and writes compact meshes to public/models.
// Usage: npm run models [name ...]
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("..", import.meta.url));
const work = mkdtempSync(join(tmpdir(), "models-"));
for (const name of ["sculpt", "shapes"]) {
  const js = ts.transpileModule(readFileSync(join(root, "src/models", `${name}.ts`), "utf8"), { compilerOptions: { module: "esnext", target: "es2022" } }).outputText;
  writeFileSync(join(work, `${name}.mjs`), js.replaceAll('"./sculpt"', '"./sculpt.mjs"'));
}
const { sculpt } = await import(pathToFileURL(join(work, "sculpt.mjs")));
const { models } = await import(pathToFileURL(join(work, "shapes.mjs")));
rmSync(work, { recursive: true });
mkdirSync(join(root, "public/models"), { recursive: true });

const asked = process.argv.slice(2);
for (const [name, build] of Object.entries(models)) {
  if (asked.length && !asked.includes(name)) continue;
  const header = [], chunks = [];
  const push = (a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); chunks.push(b, Buffer.alloc((4 - (b.length % 4)) % 4)); };
  for (const [part, shape] of Object.entries(build())) {
    const m = sculpt(shape), points = m.position.length / 3, size = shape.max.map((v, i) => v - shape.min[i]);
    push(Uint16Array.from(m.position, (v, i) => Math.round(Math.min(1, Math.max(0, (v - shape.min[i % 3]) / size[i % 3])) * 65535)));
    push(Int8Array.from({ length: points * 4 }, (_, i) => (i % 4 === 3 ? 0 : Math.round(m.normal[Math.floor(i / 4) * 3 + (i % 4)] * 127))));
    if (shape.tag) push(Int16Array.from(m.tag, (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767)));
    push(points > 65535 ? Uint32Array.from(m.index) : Uint16Array.from(m.index));
    header.push({ name: part, points, corners: m.index.length, min: [...shape.min], size, tagged: !!shape.tag });
  }
  let json = JSON.stringify(header);
  json += " ".repeat((4 - (Buffer.byteLength(json) % 4)) % 4);
  const lead = Buffer.alloc(4);
  lead.writeUInt32LE(Buffer.byteLength(json));
  const file = Buffer.concat([lead, Buffer.from(json), ...chunks]);
  writeFileSync(join(root, "public/models", `${name}.bin`), file);
  console.log(name, `${Math.round(file.length / 1024)} KB`, header.map((h) => `${h.name} ${h.points}`).join(", "));
}
