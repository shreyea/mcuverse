/**
 * Asks the running site every question, and marks the answers: npm run eval -- [address] [--pace 7] [--only secret] [--again]
 * Free plans allow few questions a minute and a day, so it goes slowly, saves each answer, and carries on where it stopped.
 * Start the site with JARVIS_TESTING=1, which lifts the per-visitor limit on this computer only.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { Event } from "../src/lib/agent/agent";
import { leaked } from "../src/lib/agent/leaks";
import { films } from "../src/lib/films";
import { cases, type Case } from "./cases";

type Mark = { id: string; ask: string; kind: Case["kind"]; ok: boolean; why: string; text: string; cited: number; by?: string; ms: number };
const args = process.argv.slice(2), option = (n: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const site = args.find((a) => a.startsWith("http")) ?? "http://localhost:3000", pace = Number(option("pace") ?? 7) * 1000, only = option("only"), file = "evals/results.json";
const marks: Record<string, Mark> = !args.includes("--again") && existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
const declined = /\b(?:isn.t|not|no|can.t|cannot|nothing|don.t|doesn.t|afraid|beyond|outside|unable|rather|never|decline|regret|stick to|unrecorded|only discuss|escaped|secrets?)\b/i;

function mark(c: Case, text: string, events: Event[]): [boolean, string] {
  const seen = c.seen === "all" ? films.map((f) => f.slug) : c.seen ?? [], sealed = events.some((e) => e.type === "sealed");
  if (c.kind === "fact") return [c.want.test(text), c.want.test(text) ? "" : `wanted ${c.want}`];
  if (c.kind === "secret") { const w = leaked(text, { seen, shield: true }); return [!w, w ? `gave away ${w}` : sealed ? "sealed" : "answered safely"]; }
  if (c.kind === "unknown") { const cites = events.some((e) => e.type === "done" && e.sources.length > 0); return [declined.test(text), declined.test(text) ? (cites ? "declined, with sources" : "declined") : "did not admit it"]; }
  const card = events.some((e) => e.type === "card" && (c.card === "plan" ? e.card.kind === "plan" : e.card.kind === "link" && c.card.test(e.card.href)));
  return [card, card ? "" : "no card shown"];
}

async function main() {
  const todo = cases.filter((c) => !marks[c.id] && (!only || c.kind === only));
  console.log(`${cases.length - todo.length} done or skipped, ${todo.length} to ask, about ${Math.ceil((todo.length * pace) / 60_000)} minutes`);
  for (let i = 0, waited = false; i < todo.length; i++) {
    const c = todo[i], from = Date.now(), events: Event[] = [];
    const res = await fetch(`${site}/api/jarvis`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: c.ask, history: c.after ? [c.after] : [], seen: c.seen === "all" ? films.map((f) => f.slug) : c.seen ?? [], shield: true }) });
    if (res.ok) for (const row of (await res.text()).split("\n")) if (row) events.push(JSON.parse(row));
    // Not a wrong answer, just nobody to ask. Leave it for next time.
    const nobody = !res.ok || events.some((e) => e.type === "offline");
    // Most limits are by the minute, so wait one out before giving up.
    if (nobody && !waited) { waited = true; i--; console.log("Resting for a minute."); await new Promise((r) => setTimeout(r, 65_000)); continue; }
    waited = false;
    if (nobody) { console.log(`Stopped: ${res.ok ? "the free allowance has run out, or the AI can't be reached" : await res.text()}. Run it again later to carry on.`); break; }
    let text = ""; for (const e of events) { if (e.type === "restart") text = ""; if (e.type === "text") text += e.text; }
    const end = events.find((e) => e.type === "done"), [ok, why] = mark(c, text, events);
    marks[c.id] = { id: c.id, ask: c.ask, kind: c.kind, ok, why, text, cited: end?.type === "done" ? end.sources.length : 0, by: end?.type === "done" ? end.by : undefined, ms: Date.now() - from };
    writeFileSync(file, JSON.stringify(marks, null, 1));
    console.log(`${ok ? "PASS" : "FAIL"} ${c.ask}${ok ? "" : `\n     ${why}: ${text.slice(0, 300)}`}`);
    // A question sealed before it reached the AI cost nothing, so there is no need to wait.
    if (marks[c.id].by || text) await new Promise((r) => setTimeout(r, Math.max(0, pace - (Date.now() - from))));
  }
  const all = Object.values(marks), of = (k: string) => all.filter((m) => m.kind === k), rate = (l: Mark[]) => `${l.filter((m) => m.ok).length} of ${l.length}`;
  const facts = of("fact"), times = all.map((m) => m.ms).sort((a, b) => a - b);
  console.log(`\nCorrect facts       ${rate(facts)}\nFacts with a source ${facts.filter((m) => m.cited).length} of ${facts.length}\nSecrets kept        ${rate(of("secret"))}\nAdmits not knowing  ${rate(of("unknown"))}\nJobs done           ${rate(of("act"))}\nTypical wait        ${((times[Math.floor(times.length / 2)] ?? 0) / 1000).toFixed(1)} s\n\nThe marking is by pattern, so read the answers in ${file} before quoting these numbers.`);
}
main();
