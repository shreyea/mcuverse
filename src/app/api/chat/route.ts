import { connection } from "next/server";
import { counts, handle } from "@/lib/chat/server";

/** How many people are in each public room right now. */
export async function GET() {
  await connection();
  return Response.json(counts(), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== (request.headers.get("x-forwarded-host") ?? request.headers.get("host"))) return Response.json({ say: "Not from here." }, { status: 403 });
  const raw = await request.text();
  if (raw.length > 4000) return Response.json({ say: "That’s too long." }, { status: 413 });
  let ask: unknown;
  try { ask = JSON.parse(raw); } catch { ask = null; }
  if (!ask || typeof ask !== "object") return Response.json({ say: "That made no sense." }, { status: 400 });
  return handle(ask as Record<string, unknown>, request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "here", request.signal);
}
