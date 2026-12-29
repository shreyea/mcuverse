import type { Line, Person, Wire } from "./types";

type Message = { t: "hello"; you: string; lines: Line[] } | { t: "line"; line: Line } | { t: "people"; people: Person[] } | { t: "typing"; id: string } | { t: "gone"; line: string } | { t: "found"; code: string } | { t: "beat" };

const KEY = "splash-page:chat-key";
let spare = "";
/** A secret this browser keeps, so the server knows a returning person from a new one. */
function key() {
  spare ||= crypto.randomUUID();
  try { const k = localStorage.getItem(KEY); if (k) return k; localStorage.setItem(KEY, spare); } catch { /* storage is off: last as long as the page */ }
  return spare;
}
const post = (ask: object, signal?: AbortSignal) => fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...ask, key: key() }), signal, cache: "no-store" });

/** Reads an open reply, one line of JSON at a time. */
async function read(ask: object, signal: AbortSignal, on: (m: Message) => void) {
  const reply = await post(ask, signal);
  if (!reply.ok || !reply.body) throw new Error(((await reply.json().catch(() => null)) as { say?: string } | null)?.say ?? "");
  const reader = reply.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    const parts = (rest + value).split("\n");
    rest = parts.pop() ?? "";
    parts.forEach((p) => p && on(JSON.parse(p) as Message));
  }
}

/** Conversations carried by this site's own server. */
export const own: Wire = {
  join(room, me, on) {
    const stop = new AbortController();
    let typed = 0, wait = 800, call = new AbortController();
    // Browsers keep a page you've left frozen, line still open. Hang up on the way out; coming back redials.
    const hangUp = () => call.abort();
    window.addEventListener("pagehide", hangUp);
    stop.signal.addEventListener("abort", () => { window.removeEventListener("pagehide", hangUp); hangUp(); });
    (async () => {
      while (!stop.signal.aborted) {
        call = new AbortController();
        on.status("joining");
        await read({ do: "join", room, ...me }, call.signal, (m) => {
          if (m.t === "hello") { wait = 800; on.hello(m.you, m.lines); on.status("open"); }
          else if (m.t === "line") on.line(m.line);
          else if (m.t === "people") on.people(m.people);
          else if (m.t === "typing") on.typing(m.id);
          else if (m.t === "gone") on.gone(m.line);
        }).catch(() => {});
        if (stop.signal.aborted) return;
        on.status("lost");
        await new Promise((r) => setTimeout(r, wait));
        wait = Math.min(wait * 2, 12_000);
      }
    })();
    return {
      async say(text) {
        const r = await post({ do: "say", room, text }).catch(() => null);
        if (r?.ok) return null;
        return ((await r?.json().catch(() => null)) as { say?: string } | null)?.say ?? "That didn’t go through. Check your connection.";
      },
      typing() { if (Date.now() - typed > 2500) { typed = Date.now(); post({ do: "typing", room }).catch(() => {}); } },
      report(line) { post({ do: "report", room, line }).catch(() => {}); },
      leave() { stop.abort(); },
    };
  },
  pair(me, found, failed) {
    const stop = new AbortController();
    let code = "";
    read({ do: "pair", ...me }, stop.signal, (m) => { if (m.t === "found") code = m.code; }).then(() => { if (stop.signal.aborted) return; if (code) found(code); else failed(); }, () => { if (!stop.signal.aborted) failed(); });
    return () => stop.abort();
  },
  watch(on) {
    let gone = false;
    const look = async () => { if (document.hidden) return; const r = await fetch("/api/chat", { cache: "no-store" }).catch(() => null); if (r?.ok && !gone) on(await r.json()); };
    look();
    const t = setInterval(look, 6000);
    return () => { gone = true; clearInterval(t); };
  },
};
