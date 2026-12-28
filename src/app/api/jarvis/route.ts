import { connection } from "next/server";
import { answer, sealedLine, type Event, type Turn } from "@/lib/agent/agent";
import { turnedAway } from "@/lib/agent/limits";
import { Busy, serviceNames } from "@/lib/agent/models";
import { hasVoice, sign } from "@/lib/agent/voice";
import { films } from "@/lib/films";
import { spoken } from "@/components/jarvis/voice";

export const maxDuration = 60;
const known = new Set(films.map((f) => f.slug));

/** Tells the page whether there is an AI to talk to, and whose. */
export async function GET() {
  await connection();
  return Response.json({ services: serviceNames() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return Response.json({ why: "elsewhere" }, { status: 403 });
  if (!serviceNames().length) return Response.json({ why: "none" }, { status: 503 });
  const raw = await request.text();
  if (raw.length > 12_000) return Response.json({ why: "long" }, { status: 413 });
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw); if (!body || typeof body !== "object") throw 0; } catch { return Response.json({ why: "unreadable" }, { status: 400 }); }

  const question = typeof body.question === "string" ? body.question.trim().slice(0, 300) : "";
  if (!question) return Response.json({ why: "empty" }, { status: 400 });
  const history = (Array.isArray(body.history) ? body.history : []).filter((t): t is Turn => typeof t?.q === "string" && typeof t?.a === "string").slice(-4).map((t) => ({ q: t.q.slice(0, 300), a: t.a.slice(0, 900) }));
  const seen = (Array.isArray(body.seen) ? body.seen : []).filter((s): s is string => known.has(s));
  // The shield stays up unless the page clearly says otherwise.
  const shield = body.shield !== false, now = new Date().toISOString().slice(0, 10);
  const today = typeof body.today === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.today) && Math.abs(Date.parse(body.today) - Date.parse(now)) <= 2 * 86_400_000 ? body.today : now;

  const why = turnedAway(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local");
  if (why) return Response.json({ why }, { status: 429 });

  const gone = new AbortController(), pen = new TextEncoder();
  request.signal.addEventListener("abort", () => gone.abort());
  return new Response(new ReadableStream({
    async start(out) {
      let words = "";
      const emit = (e: Event) => {
        if (gone.signal.aborted) return;
        if (e.type === "text") words += e.text; else if (e.type === "restart") words = ""; else if (e.type === "sealed") words += ` ${sealedLine(e.film, e.after)}`;
        // The finished answer goes out with a mark, so the voice can tell it is one of ours.
        const line = e.type === "done" && hasVoice() ? spoken(words) : "";
        out.enqueue(pen.encode(`${JSON.stringify(line ? { ...e, voice: { line, mark: sign(line) } } : e)}\n`));
      };
      try { await answer({ question, history, pass: { seen, shield }, today }, gone.signal, emit); }
      catch (e) { if (!gone.signal.aborted) { if (!(e instanceof Busy)) console.error("[jarvis]", e); emit({ type: "offline" }); } }
      finally { try { out.close(); } catch {} }
    },
    cancel() { gone.abort(); },
  }), { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } });
}
