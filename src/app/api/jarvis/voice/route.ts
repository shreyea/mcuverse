import { voiceTurnedAway } from "@/lib/agent/limits";
import { hasVoice, signed, speak } from "@/lib/agent/voice";

export const maxDuration = 60;

/** Reads out an answer that this server wrote. Anything else is refused. */
export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site" || !hasVoice()) return new Response(null, { status: 503 });
  const raw = await request.text();
  let line = "", mark = "";
  try { if (raw.length < 8000) ({ line, mark } = JSON.parse(raw)); } catch { /* refused below */ }
  if (typeof line !== "string" || typeof mark !== "string" || !line || !signed(line, mark)) return new Response(null, { status: 403 });
  if (voiceTurnedAway(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local")) return new Response(null, { status: 429 });
  const sound = await speak(line, request.signal);
  return sound ? new Response(sound, { headers: { "Content-Type": "audio/l16; rate=24000; channels=1", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } }) : new Response(null, { status: 503 });
}
