import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * His voice, from Gemini's speaking models: https://aistudio.google.com/docs/speech-generation
 * It is one of their stock voices with our own direction, not a copy of any actor.
 * The second model has its own free allowance, so it is asked when the first is slow or has run out.
 */
const models = () => (process.env.JARVIS_VOICE_MODELS || "gemini-3.8-flash-tts,gemini-3.8-flash-lite-tts").split(",");
const voice = "Algieba", manner = "calm, courteous and dry, like an unflappable butler";
export const hasVoice = () => !!process.env.GEMINI_API_KEY;

/** Marks a line as written here. Without this, anyone could have their own words read out on this site's key. */
export const sign = (line: string) => createHmac("sha256", `voice:${process.env.GEMINI_API_KEY}`).update(line).digest("base64url");
export function signed(line: string, mark: string) { const a = Buffer.from(sign(line)), b = Buffer.from(mark); return a.length === b.length && timingSafeEqual(a, b); }

const resting = new Map<string, number>();

/** Asks one model to speak. Undefined if it can't. */
async function ask(model: string, line: string, signal: AbortSignal) {
  if ((resting.get(model) ?? 0) > Date.now()) return;
  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST", signal, headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
      body: JSON.stringify({ model, stream: true, input: [{ type: "user_input", content: [{ type: "text", text: line, annotations: [{ type: "speech_metadata", style: manner }] }] }], response_format: { type: "audio" }, generation_config: { speech_config: [{ voice }] } }),
    });
    if (res.ok && res.body) return res.body;
    resting.set(model, Date.now() + (res.status === 429 ? 60_000 : 15_000));
    console.warn(`[jarvis] ${model} answered ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`);
  } catch (e) { if (!signal.aborted) console.warn(`[jarvis] ${model}: ${e instanceof Error ? e.message : e}`); }
}

/**
 * Starts speaking, and returns raw sound as it is made: 16-bit, one channel, 24,000 samples a second.
 * If the first model fails, or hasn't begun after five seconds, the second is asked too, and whichever begins first is used.
 */
export async function speak(line: string, signal: AbortSignal): Promise<ReadableStream<Uint8Array> | undefined> {
  const tries = models().map((model) => ({ model, stop: new AbortController() }));
  const all = AbortSignal.any([signal, AbortSignal.timeout(45_000)]);
  const winner = await new Promise<{ body: ReadableStream<Uint8Array>; i: number } | undefined>((done) => {
    let left = tries.length, over = false, begun = 0;
    const next = () => {
      const i = begun;
      if (over || i >= tries.length) return;
      begun++;
      const late = setTimeout(next, 5000);
      ask(tries[i].model, line, AbortSignal.any([all, tries[i].stop.signal])).then((body) => {
        clearTimeout(late);
        if (body) { over = true; done({ body, i }); }
        else { if (!--left) done(undefined); if (begun === i + 1) next(); }
      });
    };
    next();
  });
  tries.forEach((t, i) => { if (i !== winner?.i) t.stop.abort(); });
  if (!winner) return;
  return winner.body.pipeThrough(new TextDecoderStream() as unknown as ReadableWritablePair<string, Uint8Array>).pipeThrough(sound());
}

/** Picks the sound out of the stream of events. */
function sound() {
  let rest = "";
  return new TransformStream<string, Uint8Array>({
    transform(part, out) {
      const rows = (rest + part).split("\n");
      rest = rows.pop()!;
      for (const row of rows) {
        if (!row.startsWith("data: {")) continue;
        try { const d = JSON.parse(row.slice(6)).delta; if (d?.type === "audio" && d.data) out.enqueue(new Uint8Array(Buffer.from(d.data, "base64"))); } catch { /* a row that isn't sound */ }
      }
    },
  });
}
