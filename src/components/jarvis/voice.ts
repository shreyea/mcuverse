/** Plays his voice as it arrives, and says how loud it is so the orb can move with it. */
export type Line = { line: string; mark?: string };

export function createVoice(onLoud: (n: number) => void, onState: (now: "quiet" | "waiting" | "speaking") => void) {
  let ctx: AudioContext | undefined, meter: AnalyserNode | undefined, stop: AbortController | undefined, playing: AudioBufferSourceNode[] = [], turn = 0;
  const kept = new Map<string, Uint8Array[]>();

  /** Browsers only allow sound that begins with a click or a key, so this is called from one. */
  const wake = () => { ctx ??= new AudioContext(); if (ctx.state === "suspended") ctx.resume().catch(() => {}); };
  const quiet = () => { turn++; stop?.abort(); playing.forEach((n) => { n.onended = null; try { n.stop(); } catch {} }); playing = []; window.speechSynthesis?.cancel(); onLoud(0); onState("quiet"); };

  const watch = (mine: number) => {
    const wave = new Float32Array(512);
    const look = () => { if (mine !== turn || !meter) return; meter.getFloatTimeDomainData(wave); let n = 0; for (const x of wave) n += x * x; onLoud(Math.min(1, Math.sqrt(n / wave.length) * 6)); requestAnimationFrame(look); };
    requestAnimationFrame(look);
  };

  /** The device's own voice: the most butler-like one it has. */
  const device = (line: string, mine: number) => {
    if (!window.speechSynthesis) return onState("quiet");
    onState("speaking");
    const said = new SpeechSynthesisUtterance(line), voices = speechSynthesis.getVoices().filter((v) => v.lang.replace("_", "-") === "en-GB");
    said.lang = "en-GB";
    said.voice = voices.find((v) => /ryan|thomas|male(?<!female)|daniel|george|arthur/i.test(v.name)) ?? voices[0] ?? null;
    said.rate = 1.02;
    said.onend = said.onerror = () => { if (mine === turn) quiet(); };
    said.onboundary = () => { if (mine === turn) { onLoud(0.7); setTimeout(() => { if (mine === turn) onLoud(0.25); }, 120); } };
    window.speechSynthesis.speak(said);
  };

  async function say({ line, mark }: Line) {
    quiet();
    const mine = turn;
    if (!line) return;
    onState("waiting");
    const old = kept.get(line);
    let parts: AsyncIterable<Uint8Array> | Iterable<Uint8Array> | undefined = old;
    if (!old && mark && ctx) {
      stop = new AbortController();
      // Better an ordinary voice now than a good one after everybody has read the answer.
      const mineToStop = stop, late = setTimeout(() => mineToStop.abort(), 8000);
      const res = await fetch("/api/jarvis/voice", { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ line, mark }) }).catch(() => undefined);
      clearTimeout(late);
      if (mine !== turn) return;
      if (res?.ok && res.body) { const r = res.body.getReader(); parts = (async function* () { for (;;) { const { value, done } = await r.read(); if (done) return; yield value; } })(); }
    }
    if (!parts || !ctx) return device(line, mine);

    meter ??= new AnalyserNode(ctx, { fftSize: 512 });
    meter.connect(ctx.destination);
    let at = 0, odd: number | undefined, last: AudioBufferSourceNode | undefined;
    const store: Uint8Array[] = [];
    try {
      for await (const part of parts) {
        if (mine !== turn) return;
        store.push(part);
        // A sample is two bytes, and a piece can end between them.
        const bytes = odd === undefined ? part : new Uint8Array([odd, ...part]);
        odd = bytes.length % 2 ? bytes[bytes.length - 1] : undefined;
        const n = bytes.length >> 1;
        if (!n) continue;
        const view = new DataView(bytes.buffer, bytes.byteOffset, n * 2), clip = ctx.createBuffer(1, n, 24_000), data = clip.getChannelData(0);
        for (let i = 0; i < n; i++) data[i] = view.getInt16(i * 2, true) / 32_768;
        const node = new AudioBufferSourceNode(ctx, { buffer: clip });
        node.connect(meter);
        if (!last) { watch(mine); onState("speaking"); }
        at = Math.max(at, ctx.currentTime + 0.12);
        node.start(at);
        at += clip.duration;
        playing.push(last = node);
      }
    } catch { /* cut off: what arrived still plays */ }
    if (mine !== turn) return;
    if (!last) return device(line, mine);
    if (!old) { kept.set(line, store); if (kept.size > 12) kept.delete(kept.keys().next().value!); }
    last.onended = () => { if (mine === turn) quiet(); };
    if (at <= ctx.currentTime) quiet();
  }
  return { wake, say, quiet, dispose() { quiet(); ctx?.close().catch(() => {}); ctx = undefined; meter = undefined; } };
}

const roman = (s: string) => { const v: Record<string, number> = { I: 1, V: 5, X: 10, L: 50 }; return [...s].reduce((n, c, i) => n + (v[c] < (v[s[i + 1]] ?? 0) ? -v[c] : v[c]), 0); };
/** Written words, made easy to say: "J.A.R.V.I.S." is a name, "Mark L" is fifty, and nobody reads out [2]. */
export const spoken = (s: string) => s.replace(/\s*\[\d+\]/g, "").replace(/\b(?:[A-Z]\.){3,}/g, (m) => { const w = m.replace(/\./g, ""); return w[0] + w.slice(1).toLowerCase(); }).replace(/\bMark ([IVXL]+)\b/g, (_, n: string) => `Mark ${roman(n)}`).replace(/\s+/g, " ").trim();
