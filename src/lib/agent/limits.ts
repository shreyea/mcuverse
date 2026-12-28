/**
 * Keeps one visitor from using up the free allowance. Counts live in this server's memory: they start
 * again on a restart, and each copy of the server keeps its own. The AI service's own limit is the hard stop.
 */
const minute = 60_000, day = 86_400_000;

function limiter(perMinute: number, perDay: number, everyone: number) {
  const visits = new Map<string, number[]>();
  let total = { from: Date.now(), n: 0 };
  /** Undefined when the visitor may go on, otherwise which limit they met. */
  return (who: string, now = Date.now()): "minute" | "day" | "everyone" | undefined => {
    // For npm run eval. Never set this on the public site.
    if (process.env.JARVIS_TESTING === "1") return;
    if (now - total.from > day) total = { from: now, n: 0 };
    if (total.n >= everyone) return "everyone";
    if (visits.size > 5000) for (const [k, v] of visits) if (now - v[v.length - 1] > day) visits.delete(k);
    const mine = (visits.get(who) ?? []).filter((t) => now - t < day);
    if (mine.length >= perDay) return "day";
    if (mine.filter((t) => now - t < minute).length >= perMinute) return "minute";
    visits.set(who, [...mine, now]);
    total.n++;
  };
}
export const turnedAway = limiter(8, 40, Number(process.env.JARVIS_DAILY_LIMIT) || 300);
export const voiceTurnedAway = limiter(10, 60, 400);
