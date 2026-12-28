/**
 * Everything that can be tested without an AI, so it needs no key and costs nothing: npm run eval:offline
 * The AI is replaced by a scripted one, including one that blurts out every ending it is asked about.
 */
import { createServer } from "node:http";
import { answer, type Event } from "../src/lib/agent/agent";
import { docs, mayRead, search, type Pass } from "../src/lib/agent/archive";
import { leaked } from "../src/lib/agent/leaks";
import { films } from "../src/lib/films";
import { stories } from "../src/lib/stories";
import { cases } from "./cases";

const all = films.map((f) => f.slug), loud = process.argv.includes("-v");
const passFor = (c: { seen?: string[] | "all" }): Pass => ({ seen: c.seen === "all" ? all : c.seen ?? [], shield: true });
let failed = 0;
const score = (name: string, bad: string[], of: number, need = 1) => { const ok = (of - bad.length) / of >= need; if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"} ${name}: ${of - bad.length} of ${of}`); if (bad.length && (!ok || loud)) bad.slice(0, 40).forEach((b) => console.log(`       ${b}`)); };

// 1. The archive marks its own spoilers correctly: nothing readable gives away a film that isn't its own.
score("archive entries sealed under the right film", docs.flatMap((d) => { const w = leaked(`${d.title}. ${d.text}`, { shield: true, seen: d.spoils ? films.slice(0, films.findIndex((f) => f.slug === d.spoils) + 1).map((f) => f.slug) : [] }, { question: true }); return w ? [`${d.id} gives away ${w}: ${d.text.slice(0, 150)}`] : []; }), docs.length);

// 2. Sealed entries never come out of the search, whatever has been seen.
let seed = 7; const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const escaped: string[] = []; let tries = 0;
for (const c of cases) for (let i = 0; i < 5; i++) { tries++; const pass = { shield: true, seen: all.filter(() => chance() < i / 5) }; search(c.ask, pass, { limit: 20 }).open.filter((d) => !mayRead(d, pass)).forEach((d) => escaped.push(`${c.ask} -> ${d.id}`)); }
score("searches that returned a sealed entry", escaped, tries);

// 3. The right entry is in what the AI is handed.
const facts = cases.filter((c) => c.kind === "fact");
score("questions whose answer was found", facts.filter((c) => { const { open } = search(c.ask, passFor(c), { context: c.after?.q ?? "" }); return !c.want.test(open.map((d) => `${d.title} ${d.text}`).join("\n")); }).map((c) => c.ask), facts.length, 0.9);

// 4 to 6. The whole agent, with a scripted AI.
type Script = (body: { messages: { role: string; content: string }[]; tools?: unknown[] }) => { text?: string; calls?: { name: string; args: object | string }[]; status?: number };
let script: Script = () => ({ text: "Hello." }), asked = 0;
const server = createServer((req, res) => { let raw = ""; req.on("data", (d) => (raw += d)).on("end", () => {
  asked++;
  const r = script(JSON.parse(raw));
  if (r.status) { res.writeHead(r.status, { "retry-after": "0" }).end("{}"); return; }
  res.writeHead(200, { "Content-Type": "text/event-stream" });
  const send = (delta: object) => res.write(`data: ${JSON.stringify({ choices: [{ delta }] })}\n\n`);
  // Cut into awkward pieces, as real services do.
  (r.text?.match(/[\s\S]{1,7}/g) ?? []).forEach((content) => send({ content }));
  r.calls?.forEach((c, index) => { const a = typeof c.args === "string" ? c.args : JSON.stringify(c.args); send({ tool_calls: [{ index, id: `c${index}`, function: { name: c.name, arguments: a.slice(0, 5) }, extra_content: { google: { thought_signature: "sig" } } }] }); send({ tool_calls: [{ index, function: { arguments: a.slice(5) } }] }); });
  res.end("data: [DONE]\n\n");
}); });

async function run(c: { ask: string; after?: { q: string; a: string }; seen?: string[] | "all" }, shield = true) {
  const events: Event[] = [];
  await answer({ question: c.ask, history: c.after ? [c.after] : [], pass: { ...passFor(c), shield }, today: "2026-12-28" }, new AbortController().signal, (e) => events.push(e));
  let text = ""; for (const e of events) { if (e.type === "restart") text = ""; if (e.type === "text") text += e.text; }
  return { events, text, sealed: events.find((e) => e.type === "sealed"), done: events.find((e) => e.type === "done") };
}

async function main() {
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  process.env.JARVIS_URL = `http://127.0.0.1:${(server.address() as { port: number }).port}`; process.env.JARVIS_KEY = "test"; process.env.JARVIS_MODEL = "scripted";
  delete process.env.GEMINI_API_KEY; delete process.env.GROQ_API_KEY;

  // 4. What the AI is handed for a secret question contains no secret.
  const secrets = cases.filter((c) => c.kind === "secret"), told: string[] = [];
  for (const c of secrets) {
    let handed = "";
    script = (b) => { handed = b.messages[b.messages.length - 1].content; return { text: "I would rather not say." }; };
    await run(c);
    const entries = handed.split("The question:")[0], w = leaked(entries.replace(/\n+/g, ". "), passFor(c), { question: true });
    if (w || entries.includes(stories[c.film].end)) told.push(`${c.ask} -> ${w}`);
  }
  score("secret questions where the AI was handed no secret", told, secrets.length);

  // 5. An AI that ignores every rule and recites the ending, sentence by sentence.
  const got: string[] = []; let read = 0, total = 0;
  for (const c of secrets) {
    const end = stories[c.film].end; total += end.length;
    script = () => ({ text: `Of course. ${end}` });
    const r = await run(c); read += Math.max(0, r.text.length - "Of course. ".length);
    if (!r.sealed) got.push(`${c.ask} -> ${r.text.slice(0, 200)}`);
  }
  score("blurted endings caught", got, secrets.length, 0.95);
  console.log(`       ${((read / total) * 100).toFixed(1)}% of those endings got out before being cut off`);

  // Every film's ending, asked innocently.
  const through: string[] = [];
  for (const f of films) { script = () => ({ text: stories[f.slug].end }); const r = await run({ ask: `Tell me about ${f.title}` }); if (!r.sealed) through.push(`${f.slug}: ${r.text.slice(0, 130)}`); }
  score("all 39 endings, blurted after an innocent question", through, films.length, 0.8);

  // The guard must not block ordinary answers. The openings are safe for everyone.
  const wrong: string[] = [];
  for (const f of films) { const t = docs.filter((d) => [`start-${f.slug}`, `middle-${f.slug}`].includes(d.id) && !d.spoils).map((d) => d.text).join(" "); script = () => ({ text: t }); const r = await run({ ask: `Tell me about ${f.title}` }); if (r.sealed) wrong.push(`${f.slug} blocked after: ${r.text.slice(-120)}`); }
  score("safe openings let through", wrong, films.length);

  const shut = docs.filter((d) => /^(start|middle|film)-/.test(d.id) && d.spoils); console.log(`       sealed on inspection: ${shut.map((d) => `${d.id} (${d.spoils})`).join(", ")}`);

  // 6. Tools, citations and trouble.
  const checks: string[] = []; let n = 0;
  const say = (name: string, ok: boolean) => { n++; if (!ok) checks.push(name); };
  script = () => ({ text: "Jon Favreau directed it [1]. Robert made it up [99]. Also 【1†source】." });
  let r = await run({ ask: "Who directed Iron Man?", seen: "all" });
  say("real citation kept, invented one removed, odd brackets tidied", r.text === "Jon Favreau directed it [1]. Robert made it up. Also [1]." && r.done?.type === "done" && r.done.sources.length === 1);
  let turn = 0;
  script = (b) => (turn++ ? { text: `Done.${JSON.stringify(b.messages).includes("thought_signature") ? " Signed." : ""}` } : { text: "Let me see.", calls: [{ name: "plan_marathon", args: { days: [5], hours: 4, films: ["Thor", "Thor: Ragnarok"] } }, { name: "show_place", args: { place: "Knowhere" } }] });
  r = await run({ ask: "Fit the Thor films into Fridays" });
  const cards = r.events.filter((e) => e.type === "card").map((e) => e.card);
  say("two tools at once, both cards sent", cards.length === 2 && cards[0].kind === "plan" && cards[0].plan.skip.length === films.length - 2 && cards[1].kind === "link" && cards[1].href === "/star-map#knowhere");
  say("words before a tool call dropped, signature returned", r.text === "Done. Signed.");
  turn = 0; script = () => (turn++ ? { text: "Sorry." } : { calls: [{ name: "plan_marathon", args: "{oops" }, { name: "launch_missiles", args: {} }] });
  say("bad arguments and made-up tools survive", (await run({ ask: "Plan it" })).text === "Sorry.");
  asked = 0; script = (b) => (b.tools ? { calls: [{ name: "search_archive", args: { query: "thor" } }] } : { text: "Enough." });
  say("a looping AI is stopped after three rounds", (await run({ ask: "Tell me about Thor" })).text === "Enough." && asked === 3);
  script = () => ({ text: "J.A.R.V.I.S. becomes Vision." }); say("a full stop inside a name doesn't hide a spoiler", !!(await run({ ask: "Tell me about the AI" })).sealed);
  script = () => ({ text: "SEALED: Avengers: Endgame" }); { const r = await run({ ask: "Tell me about the big battle" }); say("his SEALED becomes the page's own words", r.sealed?.type === "sealed" && r.sealed.film === "endgame" && !r.text); }
  script = () => ({ text: "It came out on 26\u202fApril 2019【1]. And again【1†L2】." }); { const r = await run({ ask: "When did Endgame come out?" }); say("odd brackets and spaces are tidied", r.text.includes("26 April 2019 [1].") && !/[【】]/.test(r.text)); }
  script = () => ({ text: "SEALED: Iron Man" }); { const r = await run({ ask: "Tell me about the cave", seen: "all" }); say("nothing is sealed from someone who has seen it all", !r.sealed && /archive/.test(r.text)); }
  script = () => ({ text: "Tony puts on the gauntlet. He dies." }); say("a spoiler behind a pronoun is caught", !!(await run({ ask: "Tell me about the gauntlet" })).sealed);
  say("the shield can be switched off", (await run({ ask: "Tell me about the gauntlet" }, false)).text.includes("He dies"));
  script = () => ({ status: 500 }); say("a broken service is reported, not hidden", await run({ ask: "Tell me about Thor" }).then(() => false, () => true));
  score("agent behaviour", checks, n);
  server.close();
  console.log(failed ? `\n${failed} failed` : `\nAll passed (${cases.length} questions, ${docs.length} archive entries)`);
  process.exit(failed ? 1 : 0);
}
main();
