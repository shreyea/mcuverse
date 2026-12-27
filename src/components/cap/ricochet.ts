export type Point = { x: number; y: number };
export const room = { w: 1000, h: 520, r: 26 };
export const from: Point = { x: 90, y: 430 };

/** Servers and browsers disagree in the last decimals, so what gets drawn is rounded. */
const round = (n: number) => Math.round(n * 10) / 10;

/** The shield's route for a throw at `degrees` above the floor, bouncing off the walls. */
export function route(degrees: number, bounces = 5): Point[] {
  const a = (degrees * Math.PI) / 180, { w, h, r } = room;
  let { x, y } = from, dx = Math.cos(a), dy = -Math.sin(a);
  const out: Point[] = [{ x, y }];
  for (let i = 0; i < bounces; i++) {
    const tx = dx > 0 ? (w - r - x) / dx : dx < 0 ? (r - x) / dx : Infinity, ty = dy > 0 ? (h - r - y) / dy : dy < 0 ? (r - y) / dy : Infinity, t = Math.min(tx, ty);
    x += dx * t; y += dy * t;
    out.push({ x: round(x), y: round(y) });
    if (tx <= ty) dx = -dx; else dy = -dy;
  }
  return out;
}

const along = (path: Point[], leg: number, f: number): Point => ({ x: round(path[leg].x + (path[leg + 1].x - path[leg].x) * f), y: round(path[leg].y + (path[leg + 1].y - path[leg].y) * f) });

/** Each target sits on a real route, so every one of them can be hit. */
export const targets: Point[] = ([[71, 1, 0.68], [60, 2, 0.23], [40, 2, 0.22], [70, 3, 0.33], [54, 3, 0.67], [65, 0, 0.79]] as const).map(([deg, leg, f]) => along(route(deg), leg, f));

export function hits(path: Point[], reach = 42): number[] {
  return targets.flatMap((t, i) => {
    const near = path.slice(1).some((b, k) => {
      const a = path[k], ex = b.x - a.x, ey = b.y - a.y, u = Math.min(1, Math.max(0, ((t.x - a.x) * ex + (t.y - a.y) * ey) / (ex * ex + ey * ey || 1)));
      return Math.hypot(t.x - a.x - ex * u, t.y - a.y - ey * u) < reach;
    });
    return near ? [i] : [];
  });
}
