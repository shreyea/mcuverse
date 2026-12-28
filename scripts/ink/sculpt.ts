/**
 * The drawing table, part one: a body made of simple solids that melt into each other (signed distance fields).
 * Units are centimetres on a 190 cm hero. x is right on the page, y is up, z comes towards the reader.
 */
export type V = [number, number, number];
export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, lerp = (a: V, b: V, k: number): V => add(a, mul(sub(b, a), k));

/** Three directions and a place: how a part of the body sits in the world. */
export type Frame = { o: V; x: V; y: V; z: V };
export const place = (f: Frame, p: V): V => add(f.o, add(mul(f.x, p[0]), add(mul(f.y, p[1]), mul(f.z, p[2]))));
export const inside = (f: Frame, p: V): V => { const d = sub(p, f.o); return [dot(d, f.x), dot(d, f.y), dot(d, f.z)]; };
export const turn = (o: V, yaw: number, pitch = 0, roll = 0): Frame => {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const r = (v: V): V => { let [x, y, z] = v; [x, y] = [x * cr - y * sr, x * sr + y * cr]; [y, z] = [y * cp - z * sp, y * sp + z * cp]; [x, z] = [x * cy + z * sy, -x * sy + z * cy]; return [x, y, z]; };
  return { o, x: r([1, 0, 0]), y: r([0, 1, 0]), z: r([0, 0, 1]) };
};
/** A frame that runs down a bone, with its front turned as near to `front` as it can be. */
export const along = (o: V, dir: V, front: V): Frame => { const y = mul(norm(dir), -1), z = norm(sub(front, mul(y, dot(front, y)))), x = cross(y, z); return { o, x, y, z }; };

/** t: 0 tapered rod, 1 egg, 2 block. part: what it is, for paint. g: solids melt together only inside their own layer. */
export type Solid = { t: 0 | 1 | 2; a: V; b: V; ra: number; rb: number; r: V; f: Frame; k: number; g: number; cut: boolean; part: string; fr: Frame; side: number; c: V; R: number; len: number };
const I: Frame = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

export class Body {
  solids: Solid[] = []; g = 0; k = 2; part = "suit"; fr: Frame = I; side = 0;
  layer(part: string, k: number, fr: Frame = this.fr, side = 0) { this.g++; this.part = part; this.k = k; this.fr = fr; this.side = side; return this; }
  as(part: string, fr: Frame = this.fr, side = this.side) { this.part = part; this.fr = fr; this.side = side; return this; }
  rod(a: V, b: V, ra: number, rb: number, cut = false) { const len = Math.hypot(...sub(b, a)); this.solids.push({ t: 0, a, b, ra, rb, r: [0, 0, 0], f: I, k: this.k, g: this.g, cut, part: this.part, fr: this.fr, side: this.side, c: lerp(a, b, 0.5), R: len / 2 + Math.max(ra, rb), len }); return this; }
  egg(f: Frame, p: V, r: V, cut = false) { const o = place(f, p); this.solids.push({ t: 1, a: o, b: o, ra: 0, rb: 0, r, f: { ...f, o }, k: this.k, g: this.g, cut, part: this.part, fr: this.fr, side: this.side, c: o, R: Math.max(...r), len: r[1] }); return this; }
  block(f: Frame, p: V, r: V, round = 1, cut = false) { const o = place(f, p); this.solids.push({ t: 2, a: o, b: o, ra: round, rb: 0, r, f: { ...f, o }, k: this.k, g: this.g, cut, part: this.part, fr: this.fr, side: this.side, c: o, R: Math.hypot(...r) + round, len: r[1] }); return this; }
}

/** The same solids laid out flat in memory, because this is asked millions of times. */
const W = 22; export type Packed = { n: number; d: Float64Array; from: Int32Array };
export function pack(list: Solid[], index: Map<Solid, number>): Packed {
  const d = new Float64Array(list.length * W), from = new Int32Array(list.length);
  list.forEach((s, i) => { const o = i * W; from[i] = index.get(s)!; d[o] = s.t; d[o + 1] = s.g; d[o + 2] = s.k; d[o + 3] = s.cut ? 1 : 0; if (s.t === 0) { const b = sub(s.b, s.a); d.set([...s.a, ...b, s.ra, s.rb - s.ra, 1 / (dot(b, b) + 1e-9)], o + 4); } else { d.set([...s.f.o, ...s.f.x, ...s.f.y, ...s.f.z, ...(s.t === 1 ? (s.r.map((v) => 1 / v) as V) : s.r), s.ra, Math.min(...s.r)], o + 4); } });
  return { n: list.length, d, from };
}
export let hit = -1;
/** How far the nearest skin is. Leaves which solid that was in `hit`. */
export function field(p: Packed, x: number, y: number, z: number): number {
  const D = p.d; let best = 1e9, at = -1, cur = 1e9, curAt = -1, curRaw = 1e9, g = -1;
  for (let i = 0, o = 0; i < p.n; i++, o += W) {
    if (D[o + 1] !== g) { if (cur < best) { best = cur; at = curAt; } g = D[o + 1]; cur = 1e9; curRaw = 1e9; curAt = -1; }
    const t = D[o], px = x - D[o + 4], py = y - D[o + 5], pz = z - D[o + 6]; let d: number;
    if (t === 0) { const bx = D[o + 7], by = D[o + 8], bz = D[o + 9]; let h = (px * bx + py * by + pz * bz) * D[o + 12]; h = h < 0 ? 0 : h > 1 ? 1 : h; const dx = px - bx * h, dy = py - by * h, dz = pz - bz * h; d = Math.sqrt(dx * dx + dy * dy + dz * dz) - D[o + 10] - D[o + 11] * h; }
    else {
      const qx = px * D[o + 7] + py * D[o + 8] + pz * D[o + 9], qy = px * D[o + 10] + py * D[o + 11] + pz * D[o + 12], qz = px * D[o + 13] + py * D[o + 14] + pz * D[o + 15], rx = D[o + 16], ry = D[o + 17], rz = D[o + 18];
      if (t === 1) { const ax = qx * rx, ay = qy * ry, az = qz * rz, k0 = Math.sqrt(ax * ax + ay * ay + az * az), bx = ax * rx, by = ay * ry, bz = az * rz, k1 = Math.sqrt(bx * bx + by * by + bz * bz); d = k0 < 1e-6 ? -1 : (k0 * (k0 - 1)) / (k1 || 1e-9); }
      else { const ox = (qx < 0 ? -qx : qx) - rx, oy = (qy < 0 ? -qy : qy) - ry, oz = (qz < 0 ? -qz : qz) - rz, ux = ox > 0 ? ox : 0, uy = oy > 0 ? oy : 0, uz = oz > 0 ? oz : 0, big = ox > oy ? (ox > oz ? ox : oz) : oy > oz ? oy : oz; d = Math.sqrt(ux * ux + uy * uy + uz * uz) + (big < 0 ? big : 0) - D[o + 19]; }
    }
    const k = D[o + 2];
    if (D[o + 3]) { const e = -d, v = Math.abs(cur - e); if (e > cur) cur = e; if (v < k) { const h = (k - v) / k; cur += h * h * k * 0.25; } continue; }
    if (d < curRaw) { curRaw = d; curAt = i; }
    const v = cur - d; if (v > 0) cur = d; const w = v < 0 ? -v : v; if (w < k) { const h = (k - w) / k; cur -= h * h * k * 0.25; }
  }
  if (cur < best) { best = cur; at = curAt; }
  hit = at < 0 ? -1 : p.from[at]; return best;
}
