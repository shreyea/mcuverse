/**
 * Any AI service that speaks the common "chat completions" format can sit here. They are tried in order,
 * and one that is out of its free allowance is left alone until it says to come back.
 * Gemini: https://aistudio.google.com/docs/openai   Groq: https://console.groq.com/docs/openai
 */
type Service = { name: string; url: string; key?: string; model: string; effort?: string };
const services = (): Service[] => [
  { name: process.env.JARVIS_NAME || "a custom AI service", url: process.env.JARVIS_URL ?? "", key: process.env.JARVIS_KEY, model: process.env.JARVIS_MODEL ?? "" },
  { name: "Google Gemini", url: "https://generativelanguage.googleapis.com/v1beta/openai", key: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite", effort: "low" },
  { name: "Groq", url: "https://api.groq.com/openai/v1", key: process.env.GROQ_API_KEY, model: process.env.GROQ_MODEL || "openai/gpt-oss-120b", effort: "low" },
].filter((s) => s.key && s.url && s.model);

export const serviceNames = () => services().map((s) => s.name);

/** Extra fields are kept as they came: Gemini signs its tool calls and rejects them if the signature goes missing. */
export type ToolCall = { id: string; type: "function"; function: { name: string; arguments: string }; [extra: string]: unknown };
export type Message = { role: "system" | "user"; content: string } | { role: "assistant"; content: string | null; tool_calls?: ToolCall[]; [extra: string]: unknown } | { role: "tool"; tool_call_id: string; content: string };
export type Tool = { type: "function"; function: { name: string; description: string; parameters: object } };
type Piece = { index?: number; id?: string; function?: { name?: string; arguments?: string }; [extra: string]: unknown };

export class Busy extends Error {}
const resting = new Map<string, number>();

async function* events(body: ReadableStream<Uint8Array>) {
  const reader = body.pipeThrough(new TextDecoderStream() as unknown as ReadableWritablePair<string, Uint8Array>).getReader();
  let rest = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      rest += value ?? "";
      const rows = rest.split(/\r?\n/);
      rest = done ? "" : rows.pop()!;
      for (const row of rows) if (row.startsWith("data:")) { const data = row.slice(5).trim(); if (data === "[DONE]") return; if (data) yield JSON.parse(data); }
      if (done) return;
    }
  } finally { reader.cancel().catch(() => {}); }
}

async function stream(s: Service, messages: Message[], tools: Tool[], signal: AbortSignal, onText: (t: string) => void) {
  const res = await fetch(`${s.url.replace(/\/$/, "")}/chat/completions`, {
    method: "POST", signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)]), headers: { "Content-Type": "application/json", Authorization: `Bearer ${s.key}` },
    body: JSON.stringify({ model: s.model, messages, stream: true, max_tokens: 1500, ...(s.effort && { reasoning_effort: s.effort }), ...(tools.length && { tools, tool_choice: "auto" }) }),
  });
  if (!res.ok || !res.body) {
    const wait = Number(res.headers.get("retry-after")), note = (await res.text().catch(() => "")).slice(0, 300);
    // 401 and 403 mean a bad key, which will not fix itself in a minute.
    if ([401, 403, 429].includes(res.status) || res.status >= 500) resting.set(s.name, Date.now() + Math.min(3_600_000, (wait > 0 ? wait : res.status === 429 ? 60 : res.status < 500 ? 600 : 15) * 1000));
    throw new Error(`${s.name} answered ${res.status}: ${note}`);
  }
  let text = "", extra: Record<string, unknown> = {};
  const calls: ToolCall[] = [];
  for await (const e of events(res.body)) {
    if (e.error) throw new Error(`${s.name}: ${JSON.stringify(e.error).slice(0, 300)}`);
    const d = e.choices?.[0]?.delta;
    if (!d) continue;
    if (typeof d.content === "string" && d.content) { text += d.content; onText(d.content); }
    if (d.extra_content) extra = { extra_content: d.extra_content };
    for (const p of (d.tool_calls ?? []) as Piece[]) {
      // Some services number the pieces, others send each call whole with only an id.
      const known = p.index !== undefined ? calls[p.index] : p.id ? calls.find((c) => c.id === p.id) : calls[calls.length - 1];
      const at = known && !(p.id && known.id && p.id !== known.id) ? known : undefined;
      const { index, id, function: f, ...more } = p;
      if (at) { at.function.name ||= f?.name ?? ""; at.function.arguments += f?.arguments ?? ""; Object.assign(at, more, { type: "function" }); }
      else calls[index !== undefined && !calls[index] ? index : calls.length] = { ...more, id: id || `call_${calls.length}`, type: "function", function: { name: f?.name ?? "", arguments: f?.arguments ?? "" } };
    }
  }
  return { text, extra, calls: calls.filter(Boolean) };
}

/** Asks the first service that will answer. `onRestart` fires if one fails part-way and its words must be dropped. */
export async function complete(messages: Message[], tools: Tool[], signal: AbortSignal, onText: (t: string) => void, onRestart: () => void, prefer?: string) {
  const ready = services().filter((s) => (resting.get(s.name) ?? 0) < Date.now()).sort((a, b) => Number(b.name === prefer) - Number(a.name === prefer));
  for (const s of ready) {
    let spoke = false;
    try {
      const out = await stream(s, messages, tools, signal, (t) => { spoke = true; onText(t); });
      if (!out.text && !out.calls.length) throw new Error(`${s.name} sent nothing back`);
      return { ...out, service: s.name };
    } catch (e) {
      if (signal.aborted) throw e;
      console.warn(`[jarvis] ${e instanceof Error ? e.message : e}`);
      if (spoke) onRestart();
    }
  }
  throw new Busy();
}
