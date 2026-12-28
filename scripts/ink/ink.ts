/** Part three: light, ink and print. Turns a sculpted body into a drawing on transparent paper. */
import type { Person } from "../../src/components/comic/cast";
import { build, everyday, type Built } from "./figure";
import { add, dot, field, hit, inside, mul, norm, pack, sub, type Solid, type V } from "./sculpt";

type RGB = [number, number, number];
const hex = (h: string): RGB => { const s = h.length === 4 ? [...h.slice(1)].map((c) => c + c).join("") : h.slice(1); return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)) as RGB; };
/** Inside a five-pointed star of radius R? */
const star = (x: number, y: number, R: number) => { const a = Math.abs((((Math.atan2(x, y) + 31.4159) % 1.25664) + 1.25664) % 1.25664 - 0) , b = Math.min(a, 1.25664 - a), r = Math.hypot(x, y), px = r * Math.sin(b), py = r * Math.cos(b), ix = R * 0.382 * Math.sin(0.62832), iy = R * 0.382 * Math.cos(0.62832); return ix * (py - R) - (iy - R) * px < 0; };
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const INK: RGB = [17, 11, 20];
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const h2 = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b; };

export type Drawing = { w: number; h: number; data: Uint8Array; /** Where the ground under the figure is, and dots per centimetre. */ ox: number; oy: number; scale: number };
const KEY = norm([-0.62, 0.66, 0.5]), RIM = norm([0.82, 0.3, -0.5]);

export function draw(p: Person, pose: string, mood: string, opts: { fem?: boolean; bust?: boolean; px?: number } = {}): Drawing {
  const B = build(p, pose, Boolean(opts.fem)), all = B.body.solids, S = 2 * (opts.px ?? 3.2);
  // The camera stands low and close, so whoever it is looks big.
  const eye: V = opts.bust ? [0, B.head.o[1] - 6, 300] : [0, 78, 470], F = eye[2];
  const flat = (v: V): [number, number] => { const k = F / (eye[2] - v[2]); return [v[0] * k, eye[1] + (v[1] - eye[1]) * k]; };
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const s of all) for (const [q, r] of (s.t === 0 ? [[s.a, s.ra], [s.b, s.rb]] : [[s.c, s.R]]) as [V, number][]) { const [x, y] = flat(q), k = F / (eye[2] - q[2] - r); x0 = Math.min(x0, x - r * k); x1 = Math.max(x1, x + r * k); y0 = Math.min(y0, y - r * k); y1 = Math.max(y1, y + r * k); }
  if (p.power && !opts.bust && ["cast", "punch", "fly", "raise", "arms"].includes(pose)) for (const hf of B.hands) { const [gx, gy] = flat(add(hf.o, mul(hf.y, -7))); x0 = Math.min(x0, gx - 23); x1 = Math.max(x1, gx + 23); y0 = Math.min(y0, gy - 23); y1 = Math.max(y1, gy + 23); }
  if (opts.bust) { const [hx, hy] = flat(B.head.o); x0 = Math.max(x0, hx - 48); x1 = Math.min(x1, hx + 48); y0 = Math.max(y0, hy - 52); }
  x0 -= 2; x1 += 2; y0 -= 2; y1 += 2;
  const w = Math.ceil((x1 - x0) * S), h = Math.ceil((y1 - y0) * S), N = w * h, id = new Int16Array(N).fill(-1), Z = new Float32Array(N).fill(1e6), nx = new Float32Array(N), ny = new Float32Array(N), nz = new Float32Array(N), P = new Float32Array(N * 3), dark = new Uint8Array(N);
  const T = 12, where = new Map(all.map((s, i) => [s, i]));
  for (let ty = 0; ty < h; ty += T) for (let tx = 0; tx < w; tx += T) {
    const cx = x0 + (tx + T / 2) / S, cy = y1 - (ty + T / 2) / S, cd = norm(sub([cx, cy, 0], eye)), pad = (T * 0.75) / S;
    const some = all.filter((s) => { const v = sub(s.c, eye), t = dot(v, cd), d2 = dot(v, v) - t * t, r = s.R + pad * 1.4 + s.k + 1; return d2 < r * r; }); if (!some.length) continue; const list = pack(some, where);
    let near = 1e9, away = 0; for (const s of some) { const t = dot(sub(s.c, eye), cd); near = Math.min(near, t - s.R - 3); away = Math.max(away, t + s.R + 3); }
    for (let py = ty; py < Math.min(h, ty + T); py++) for (let px = tx; px < Math.min(w, tx + T); px++) {
      const d = norm(sub([x0 + (px + 0.5) / S, y1 - (py + 0.5) / S, 0], eye)); let t = near, ok = false;
      for (let i = 0; i < 90 && t < away; i++) { const e = field(list, eye[0] + d[0] * t, eye[1] + d[1] * t, eye[2] + d[2] * t); if (e < 0.035) { ok = true; break; } t += Math.max(0.03, e * 0.86); }
      if (!ok) continue;
      const q: V = [eye[0] + d[0] * t, eye[1] + d[1] * t, eye[2] + d[2] * t], i = py * w + px, E = 0.09; field(list, ...q); const who = hit; if (who < 0) continue; id[i] = who; Z[i] = t; P.set(q, i * 3);
      const a = field(list, q[0] + E, q[1] - E, q[2] - E), b = field(list, q[0] - E, q[1] - E, q[2] + E), c = field(list, q[0] - E, q[1] + E, q[2] - E), g = field(list, q[0] + E, q[1] + E, q[2] + E), n = norm([a - b - c + g, -a - b + c + g, -a + b - c + g]); nx[i] = n[0]; ny[i] = n[1]; nz[i] = n[2];
    }
  }
  // Shadows that one part throws on another. Worked out on a coarse grid of the picture, which is plenty for ink.
  const step = Math.max(2, Math.round(S / 1.7)), lit = [...all]; for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
    const i = y * w + x; if (id[i] < 0) continue; const n: V = [nx[i], ny[i], nz[i]]; let sh = 0;
    if (dot(n, KEY) > 0) { const o = add([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], mul(n, 0.9)); let t = 1.2; const li = pack(lit.filter((s) => { const v = sub(s.c, o), u = dot(v, KEY); return u > -s.R && dot(v, v) - u * u < (s.R + 1) ** 2; }), where); for (let j = 0; j < 26 && t < 75; j++) { const e = field(li, o[0] + KEY[0] * t, o[1] + KEY[1] * t, o[2] + KEY[2] * t); if (e < 0.12) { sh = 1; break; } t += Math.max(0.5, e); } }
    for (let b = 0; b < step; b++) for (let a = 0; a < step; a++) if (x + a < w && y + b < h) dark[(y + b) * w + x + a] = sh;
  }
  const out = new Uint8Array(N * 4), paint = painter(p, mood, B, Boolean(opts.fem));
  const metal = ["iron", "war", "robot", "ultron", "surfer"].includes(p.gear ?? ""), dotSize = S * (opts.bust ? 0.42 : 0.86);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, wob = 1 + noise(x / 26, y / 26) * 1.2;
    // Contours: a brush line round the outside, heavier away from the light, and a pen line where forms overlap.
    let edge = 0; const here = id[i], zi = Z[i];
    const outer = (S * 0.3) * wob * (here < 0 ? 1 : 0.8);
    const test = (dx: number, dy: number, r: number) => { const a = Math.round(x + dx * r), b = Math.round(y + dy * r); return a < 0 || b < 0 || a >= w || b >= h ? -1 : b * w + a; };
    for (let k = 0; k < 12 && !edge; k++) { const a = k * 0.5236, dx = Math.cos(a), dy = Math.sin(a), heavy = dx < -0.2 || dy < -0.3 ? 1.75 : 1; const j = test(dx, dy, outer * heavy); const other = j < 0 ? -1 : id[j]; if (here < 0 ? other >= 0 : other < 0) edge = 1; else if (here >= 0 && j >= 0 && zi - Z[j] > 2.2 + S * 0.05) edge = 1; }
    if (here < 0) { if (edge) { out.set(INK, i * 4); out[i * 4 + 3] = 255; } continue; }
    const s = all[here], n: V = [nx[i], ny[i], nz[i]], q: V = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
    if (!edge) for (let k = 0; k < 8; k++) { const a = k * 0.7854, j = test(Math.cos(a), Math.sin(a), S * 0.17 * wob); if (j < 0 || id[j] < 0) continue; const c = nx[j] * n[0] + ny[j] * n[1] + nz[j] * n[2], o = all[id[j]]; if (!(/thigh|shin|skirt/.test(o.part) && /thigh|shin|skirt/.test(s.part) && p.skirt) && (o.g !== s.g || (o.part !== s.part && paint.seam(o.part, s.part))) && Math.abs(zi - Z[j]) < 2.4) { edge = 1; break; } if (c < 0.62 && Z[j] <= zi + 0.02) { edge = 1; break; } }
    const look = paint.at(s, q, n); let L = dot(n, KEY) * 0.94 + 0.1; if (dark[i]) L = Math.min(L, -0.02 + noise(x / 9, y / 9) * 0.06); if (s.part === "face" && !p.gear?.startsWith("skull")) L = opts.fem ? L * 0.5 + 0.36 : L * 0.86 + 0.1;
    // Feathering: strokes that follow the form out of the black.
    const run = s.t === 0 ? dot(sub(q, s.a), norm(sub(s.b, s.a))) : dot(sub(q, s.c), s.f.y), c = run * (look.fine ? 1.5 : 0.82) + noise(x / 14, y / 14) * 0.7, tri = 1 - Math.abs((c - Math.floor(c)) * 2 - 1), stroke = Math.pow(tri, 1.7);
    const cut = (look.fine ? -0.16 : -0.1) + stroke * (look.fine ? 0.16 : 0.34);
    let col = look.c, ink = edge || look.ink;
    if (!look.glow) {
      const shade = mix([col[0] * 0.5, col[1] * 0.42, col[2] * 0.56], [58, 26, 92], 0.16), light = mix(col, [255, 246, 214], 0.36);
      const u = (x * 0.866 + y * 0.5) / dotSize, v = (-x * 0.5 + y * 0.866) / dotSize, du = u - Math.floor(u) - 0.5, dv = v - Math.floor(v) - 0.5, r = Math.hypot(du, dv);
      if (L < 0.3) col = shade; else if (L < 0.52) col = r < 0.62 * (1 - (L - 0.3) / 0.22) ? shade : col; else if (L > 0.8) col = r < 0.66 * smooth(0.78, 0.96, L) ? light : col;
      if (look.metal ?? metal) { const R = sub(mul(n, 2 * n[2]), [0, 0, 1]), band = R[1]; if (band > 0.16 && band < 0.3 && L > 0.1) col = mix(look.c, [255, 255, 255], 0.62); else if (band > -0.34 && band < 0.02 && L > 0) col = shade; if (dot(R, KEY) > 0.93 && !dark[i]) col = [255, 255, 250]; }
      if (!ink && L < cut) ink = true;
      const rim = dot(n, RIM); if (ink && !edge && !look.ink && rim > 0.7 && L < 0.1) { ink = false; col = mix(look.c, [150, 196, 255], 0.55); }
      if (look.strand && !ink) { if (look.strand > (L > 0.6 ? 0.86 : 0.62)) ink = true; }
    }
    const g = 1 + (h2(x, y) - 0.5) * 0.05; if (ink) col = INK; out[i * 4] = Math.min(255, col[0] * g); out[i * 4 + 1] = Math.min(255, col[1] * g); out[i * 4 + 2] = Math.min(255, col[2] * g); out[i * 4 + 3] = 255;
  }
  // Light coming out of the hands, printed in dots, with a white-hot middle.
  if (p.power && ["cast", "punch", "fly", "raise", "arms"].includes(pose) && !opts.bust) { const c = hex(p.power); for (const [n, hf] of B.hands.entries()) { if (n === 0 && pose !== "cast" && pose !== "arms") continue; const [gx, gy] = flat(add(hf.o, mul(hf.y, -7))), cx = (gx - x0) * S, cy = (y1 - gy) * S, R = 21 * S; for (let y = Math.max(0, Math.floor(cy - R)); y < Math.min(h, cy + R); y++) for (let x = Math.max(0, Math.floor(cx - R)); x < Math.min(w, cx + R); x++) { const i = y * w + x, dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) / R, a = Math.atan2(dy, dx); if (r > 1) continue; const u = (x * 0.866 + y * 0.5) / dotSize, v = (-x * 0.5 + y * 0.866) / dotSize, d = Math.hypot(u - Math.floor(u) - 0.5, v - Math.floor(v) - 0.5), ray = noise(a * 5 + 40, 3) > 0.62 && r > 0.42 && r < 0.96 - noise(a * 9, 8) * 0.3, ring = Math.abs(r - 0.62 - noise(a * 3 + 9, 1) * 0.05) < 0.018, on = ray || ring || d < (1 - r) * 0.82; if (id[i] < 0) { if (on) { const k = r < 0.34 ? [255, 255, 255] as RGB : mix(c, [255, 255, 255], ray ? 0.5 : 0.15); out.set(k, i * 4); out[i * 4 + 3] = 255; } } else if (on && out[i * 4] + out[i * 4 + 1] + out[i * 4 + 2] > 90) { const k = mix([out[i * 4], out[i * 4 + 1], out[i * 4 + 2]], c, 0.4 * (1 - r)); out.set(k, i * 4); } } } }
  // Drawn at twice the size and averaged down, so the ink has clean edges.
  const W2 = w >> 1, H2 = h >> 1, small = new Uint8Array(W2 * H2 * 4); for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { let r = 0, g = 0, b = 0, a = 0; for (const i of [y * 2 * w + x * 2, y * 2 * w + x * 2 + 1, (y * 2 + 1) * w + x * 2, (y * 2 + 1) * w + x * 2 + 1]) { const k = out[i * 4 + 3]; r += out[i * 4] * k; g += out[i * 4 + 1] * k; b += out[i * 4 + 2] * k; a += k; } const o = (y * W2 + x) * 4; if (a) { small[o] = r / a; small[o + 1] = g / a; small[o + 2] = b / a; small[o + 3] = a / 4; } }
  return { w: W2, h: H2, data: small, ox: (-x0 * S) / 2, oy: (y1 * S) / 2, scale: S / 2 };
}

type Look = { c: RGB; ink?: boolean; glow?: boolean; fine?: boolean; strand?: number; metal?: boolean };
/** Everything drawn on the surface: faces, seams, ties, armour plates. */
function painter(p: Person, mood: string, B: Built, fem: boolean) {
  const skin = hex(p.skin), suit = hex(p.suit), trim = hex(p.trim), hairC = hex(p.hairs || "#2a1c18"), armour = ["iron", "war", "robot"].includes(p.gear ?? ""), sleeve = hex(p.sleeve ?? p.suit), glove = p.glove ? hex(p.glove) : null, boot = hex(p.boot ?? (p.gear || p.cape ? p.trim : "#2a2024")), legs = hex(p.legs ?? p.suit), mask = (p.mask ?? [p.suit, p.trim]).map((c) => hex(c || p.suit)), W: RGB = [250, 247, 238];
  const jacket = !p.gear && p.suit !== p.skin && ["tie", "coat", "collar"].includes(p.chest ?? ""), civ = everyday(p), g = p.gear ?? "", trousers = civ && !p.legs && !jacket ? (suit[0] + suit[1] + suit[2] < 210 ? [88, 100, 134] as RGB : mix(suit, [38, 38, 60], 0.76)) : legs, noise2 = (a: number, b: number) => noise(a + 50, b + 50);
  const seam = (a: string, b: string) => { const t = [a, b].sort().join(); return /face|hair/.test(t) || (t === "arm,fore" && Boolean(p.glove)) || (t === "hips,thigh" && Boolean(p.legs)) || (t === "foot,shin"); };
  const line = (v: number, at: number, w: number) => Math.abs(v - at) < w;
  function face(q: V): Look {
    const [x, y, z] = q, ax = Math.abs(x), out: Look = { c: skin, fine: true }; if (z < 1.5) return out;
    const wideEye = mood === "shock" ? 1.45 : mood === "angry" ? 0.72 : 1, ex = ax - 3.3, up = 1.25 * wideEye * Math.sqrt(Math.max(0, 1 - (ex / 2.35) ** 2)), dn = 0.85 * Math.sqrt(Math.max(0, 1 - (ex / 2.35) ** 2)), ey = y + 0.05 - (mood === "angry" ? ex * 0.16 : mood === "sad" ? -ex * 0.14 : ex * 0.05);
    if (Math.abs(ex) < 2.5 && y < 2.3 && y > -1.8) { if (p.patch && x > 0) return out; if (p.glow && Math.abs(ex) < 2.35 && ey < up && ey > -dn) return { c: mix(hex(p.glow), [255, 255, 255], 0.55), glow: true }; if (Math.abs(ex) < 2.35 && ey > up - 0.18 && ey < up + (fem ? 0.75 : 0.5)) return { c: INK, ink: true }; if (Math.abs(ex) < 2.35 && ey < up && ey > -dn) { const ix = x - Math.sign(x) * 3.3 - 0.25, r = Math.hypot(ix, ey - 0.2); return r < 0.45 ? { c: INK, ink: true } : r < 1.02 ? { c: [92, 58, 34], glow: true } : { c: W, glow: true }; } if (ey > -dn - 0.22 && ey <= -dn && ex > -0.8) return { c: INK, ink: true }; }
    // Eyebrows
    const tilt = { angry: 0.42, sad: -0.36, shock: -0.05, smile: 0.02 }[mood] ?? 0.1, lift = { shock: 1.1, angry: -0.5, smile: 0.35 }[mood] ?? 0, by = 2.65 + lift + (ax - 3.6) * tilt - Math.max(0, ax - 5) * 0.55, bt = (fem ? 0.36 : 0.66) * (1 - Math.max(0, (ax - 3) / 4.4) * 0.6); if (ax > 1.05 && ax < 6.7 && Math.abs(y - by) < bt) return { c: mix(hairC, INK, 0.55), ink: true };
    if (mood === "angry" && ax < 1 && y > 1.6 && y < 4 && line(ax, 0.7, 0.16)) return { c: INK, ink: true };
    // Mouth
    const up2 = fem ? 1.25 : 0, my = -7.7 + up2 + (mood === "smile" ? (ax / 3.4) ** 2 * 1.1 : mood === "angry" ? -((ax / 3) ** 2) * 0.7 : mood === "sad" ? -((ax / 3) ** 2) * 0.9 : 0), mw = (mood === "smile" ? 3.7 : mood === "shock" ? 1.9 : 2.9) * (fem ? 0.84 : 1);
    if (z > 5) {
      if (mood === "shock") { const r = Math.hypot(x / (fem ? 1.5 : 1.9), (y + 8.1 - up2) / (fem ? 1.5 : 1.95)); if (r < 1) return y > -7.1 + up2 ? { c: W, glow: true } : r < 0.8 && y < -8.9 + up2 ? { c: [176, 62, 60], glow: true } : { c: INK, ink: true }; }
      else if (mood === "smile" || mood === "angry") { const open = (mood === "smile" ? 1.35 : 1.05) * Math.sqrt(Math.max(0, 1 - (ax / mw) ** 2)); if (ax < mw && y < my + 0.12 && y > my - open) return Math.abs(y - my + open) < 0.2 || y > my - 0.12 || (mood === "angry" && line(y, my - open / 2, 0.08)) ? { c: INK, ink: true } : { c: W, glow: true }; }
      if (ax < mw && Math.abs(y - my) < 0.24 * (1.2 - ax / mw)) return { c: INK, ink: true };
      if (y < my - 0.7 && y > my - 1.6 && ax < 1.7 && mood !== "shock" && !p.beard) out.c = mix(skin, fem ? [176, 38, 48] : [150, 70, 60], fem ? 0.65 : 0.28); if (fem && y > my && y < my + 0.8 * (1 - ax / 3.4)) out.c = mix(skin, [176, 38, 48], 0.65);
      if (ax > 3.6 && line(ax, 4 - (y + 7) * 0.16, 0.13) && y < -4.2 && y > -8 && !fem) return { c: INK, ink: true };
    }
    if (p.beard === "goatee" || p.beard === "tache") { const mo = y < -5.4 && y > -7.4 + ax * 0.02 && ax > 0.25 && ax < 3.5 - (y + 6.4) * 0.2 && z > 5, ch = p.beard === "goatee" && y < -9.2 && ax < 2.7 + (y + 9.2) * -0.12 && z > 3; if (mo || ch) return { c: mix(hairC, INK, 0.25), fine: true, strand: 0.4 + 0.5 * h2(Math.floor(x * 3.2), Math.floor(y * 0.6)) }; }
    else if (!fem && !p.beard && y < -5 - (ax < 3 ? 0 : 0) && z > 0) out.c = mix(skin, [96, 84, 104], 0.13);
    if (p.paint) { const c = hex(p.paint[1]); if (line(x, 3.6, 0.7) && Math.abs(y) < 7) out.c = c; }
    return out;
  }
  function at(s: Solid, w: V, n: V): Look {
    const q = inside(s.fr, w); const [x, y, z] = q, ax = Math.abs(x);
    switch (s.part) {
      case "face": {
        if (g === "skull") { const eye = Math.hypot((ax - 3.3) / 2.5, (y - 0.1) / 2.1), nose = ax < 1.2 - (y + 1.6) * -0.3 && y < -1.4 && y > -4.8; if (z > 2) { if (eye < 0.34) return { c: mask[1], glow: true }; if (eye < 1 || nose) return { c: INK, ink: true }; if (y < -6.2 && y > -9.4 && ax < 4.2 && (line(ax % 1.4, 0.7, 0.13) || line(y, -7.8, 0.2) || line(y, -6.3, 0.14))) return { c: INK, ink: true }; if (line(ax, 5.4 + (y + 4) * 0.2, 0.2) && y < -2.6 && y > -9) return { c: INK, ink: true }; } return { c: mask[0], fine: true }; }
        if (g === "surfer") { const e = face(q); return e.ink || e.glow ? (e.glow ? { c: W, glow: true } : e) : { c: skin, metal: true }; }
        const e = face(q); if (e.ink || e.glow) { if (e.glow && ["thing", "groot", "goblin"].includes(g) && z > 5 && y > -2) return { c: mix(mask[1], [255, 236, 140], 0.75), glow: true }; return e; }
        if (g === "thing") { let a = 9, b = 9; const u = x * 0.36, v = y * 0.36, w3 = z * 0.36; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const cx = Math.floor(u + w3 * 0.6) + i, cy = Math.floor(v) + j, d = Math.hypot(cx + h2(cx, cy) - u - w3 * 0.6, cy + h2(cy, cx + 7) - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return { c: skin, ink: b - a < 0.09 }; }
        if (g === "groot") return { c: skin, strand: noise2(x * 1.7 + z, y * 0.22) * 0.97 }; if (g === "vision" && z > 1 && (line(ax, 5.6 - Math.abs(y) * 0.05, 0.16) || line(y, 7.2, 0.14))) return { c: INK, ink: true }; if (g === "vision" && (ax > 5.6 || y > 7.2)) return { c: mask[1], metal: true }; if (g === "thanos" && y < -9.6 && line(ax % 1.5, 0.75, 0.16) && z > 2) return { c: INK, ink: true };
        return e; }
      case "cowl": { if (z > 1.5) { const chinLine = -3 - (ax > 3 ? (ax - 3) * 0.2 : 0); if (y < chinLine) { if (ax < 5.6 + (y + 3) * 0.1) return face(q); } const eye = Math.hypot((ax - 3.3) / 2.7, (y - 0.1) / 1.5); if (eye < 1) { if (g === "wolverine") return eye < 0.72 ? { c: W, glow: true } : { c: INK, ink: true }; const f0 = face(q); return f0.ink || f0.glow ? f0 : eye > 0.86 ? { c: INK, ink: true } : { c: skin, fine: true }; } }
        if (g === "wolverine") return { c: ax > 4.6 + Math.max(0, 4 - y) * 0.3 || Math.hypot((ax - 3.6) / 3.8, (y - 0.7) / 2.7) < 1 ? mask[1] : mask[0] }; const l = z > 0 && y > 4.6 && y < 9.8 ? (Math.abs(ax - (9.8 - y) * 0.44) < 0.5 || (line(y, 6.4, 0.42) && ax < 1.7)) : false; return { c: l ? W : suit }; }
      case "mask": {
        if (g === "spider") { const tilt = (ax - 3.7) * 0.44, eye = Math.hypot((ax - 3.8) / 3.3, (y - 0.9 - tilt) / (y - 0.9 - tilt > 0 ? 3 : 2.3)); if (z > 1 && eye < 0.74) return { c: W, glow: true }; if (z > 1 && eye < 1) return { c: INK, ink: true }; const r = Math.hypot(x, y + 1.4), a = Math.atan2(y + 1.4, x), rr = r + Math.abs(Math.sin(a * 7)) * 0.7; return { c: suit, ink: Math.abs(Math.sin(a * 7)) * r < 0.24 || line(rr % 2.3, 1.15, 0.15) }; }
        if (g === "deadpool") { const eye = Math.hypot((ax - 3.5) / 2.9, (y - 0.4) / 3.9); if (z > 1 && Math.hypot((ax - 3.5) / 1.6, (y - 0.7 + (ax - 3.5) * -0.2) / 0.85) < 1) return { c: W, glow: true }; if (z > 1 && eye < 1) return { c: INK, ink: true }; return { c: suit, ink: line(x, 0, 0.13) }; }
        if (g === "panther") { const eye = Math.hypot((ax - 3.5) / 2.2, (y - 0.6 - (ax - 3.5) * 0.4) / 0.95); if (z > 1 && eye < 1) return { c: eye < 0.8 ? [232, 236, 246] : INK, glow: true }; const l = z > 0 && (line(ax, 2 + Math.max(0, y - 3) * 0.6, 0.16) && y > 3 && y < 9 || line(ax, 2 + (y + 9) * 0.5, 0.16) && y < -4 && y > -9); return l ? { c: mix(trim, [255, 255, 255], 0.2), glow: true } : { c: mix(suit, [90, 82, 120], 0.22), metal: true }; }
        if (g === "rocket") { const eye = Math.hypot(ax - 3.9, y - 1.6); if (z > 1 && eye < 1.5) return eye < 0.5 ? { c: W, glow: true } : { c: [30, 18, 12], ink: eye > 1.1 }; const dark2 = z > 0 && Math.hypot((ax - 4.6) / 3.6, (y - 1.3 + ax * 0.12) / 2.5) < 1, pale = z > 2 && (line(y, 5.2 - ax * 0.1, 1) || (y < -3.6 && z > 4)); return { c: dark2 ? mask[1] : pale ? mix(mask[0], [255, 246, 226], 0.72) : mask[0], strand: noise2(x * 1.4 + y * 0.3, y * 0.5 + z * 0.3) * 0.88, fine: true }; }
        if (g === "ghost") return { c: mask[0], ink: line(x, 0, 0.13) && y < -2 }; return { c: mask[1], metal: true, ink: line(x, 0, 0.14) && y > 3 || line(y, 4.6, 0.16) && z > 0 };
      }
      case "jaw": return { c: mix(mask[1], INK, 0.2), metal: true, ink: line(x % 1.3, 0.65, 0.2) }; case "rodd": return { c: mask[1], metal: true }; case "nose": return { c: [26, 18, 20] };
      case "crown": { const c = mask[0]; if (g === "antlers") return { c: mix(c, [64, 84, 74], 0.4), metal: true }; if (g === "galactus" && z > 4 && line(ax, 5.4, 0.2)) return { c: INK, ink: true }; return { c, metal: true, ink: line(x, 0, 0.14) && y > 5 && y < 14 }; }
      case "gold": return { c: hex(p.crown ?? "#d8a93a"), metal: true }; case "gem": return { c: [255, 232, 90], glow: true }; case "glass": { const s2 = noise2(x * 0.24 + y * 0.1, y * 0.2 - z * 0.1); return { c: n[2] < 0.42 ? mix(mask[1], [255, 255, 255], 0.5) : s2 > 0.56 ? mix(mask[1], [120, 220, 190], 0.6) : s2 > 0.42 ? mix(mask[1], [70, 90, 150], 0.55) : mask[1], metal: true }; }
      case "flame": return { c: y > 15 ? [255, 120, 30] : y > 11 ? [255, 178, 50] : [255, 232, 130], glow: true }; case "hood": return { c: g === "doom" ? mask[0] : g === "goblin" ? hex(p.trim) : mask[0] };
      case "blade": return { c: [226, 232, 242], metal: true }; case "grip": return { c: [104, 64, 38], ink: line(((y % 3) + 3) % 3, 1.5, 0.3) };
      case "wing": { const c = p.wings ? hex(p.wings) : W; return { c, metal: Boolean(p.wings) }; }
      case "held": { if (p.holds === "shield") { const r = Math.hypot(x, y); const col: RGB = r > 17.6 ? [198, 30, 40] : r > 13 ? [238, 240, 244] : r > 8.4 ? [198, 30, 40] : star(x, y, 7.8) ? [244, 246, 250] : [34, 76, 158]; return { c: col, metal: true, ink: line(r, 17.6, 0.22) || line(r, 13, 0.22) || line(r, 8.4, 0.22) }; } return { c: p.holds === "sword" && g === "horns" ? [255, 140, 40] : [186, 196, 210], metal: true, ink: p.holds === "sword" && line(x, 0, 0.16) }; }
      case "hem": return { c: suit, ink: line(y + 30 + x * 0.3, 0, 0.24) && x > 0 };
      case "hair": case "beard": { const a = s.part === "beard" ? x * 1.5 + y * 0.12 : Math.atan2(x, 6 + z * 0.2) * 13 + y * 0.32; return { c: hairC, fine: true, strand: noise(a * 1.9, y * 0.16 + z * 0.14) }; }
      case "neck": return { c: jacket && p.chest === "tie" && y < 11 ? W : skin }; case "gorget": return { c: armour ? mix(suit, INK, 0.45) : p.gear && !["cap", "horns", "antlers", "winged", "goggles", "hulk", "thanos"].includes(p.gear) ? suit : skin, metal: armour };
      case "hand": if (g === "spider") return { c: suit, ink: line(((y % 2.6) + 2.6) % 2.6, 1.3, 0.13), fine: true }; return armour ? { c: glove ?? suit, metal: true, ink: false } : { c: glove ?? skin, fine: true };
      case "specs": return { c: INK, ink: true }; case "patch": return { c: INK, ink: true };
      case "reactor": { const r = Math.hypot(x, y - 1.5); return r > 2.75 ? { c: [120, 130, 146] } : r < 1.3 ? { c: [255, 255, 255], glow: true } : { c: Math.floor(Math.atan2(x, y - 1.5) * 1.6 + 9) % 2 ? [196, 246, 255] : [92, 214, 255], glow: true }; }
      case "lamp": return { c: mix(mask[1], [255, 255, 255], 0.2), glow: true }; case "lens": { if (["ant", "ghost", "goggles"].includes(g) || (g === "star" && p.mask?.[1] !== "#2a2d22")) { const c = g === "ant" || g === "goggles" ? mask[0] : mask[1]; return { c: n[1] > 0.45 ? mix(c, [255, 255, 255], 0.6) : c, glow: true }; } return { c: n[1] > 0.3 ? [214, 232, 240] : [44, 54, 62], metal: true }; }
      case "wrap": return { c: mix(mask[1], [90, 84, 60], 0.3) };
      case "faceplate_": return { c: suit }; case "helm": { if (p.gear === "robot") { const seamL = line(y, 5.2, 0.2) || line(ax, 6.6, 0.16) && z > 0 || Math.hypot((ax - 7.6), ((y + 9 + 40) % 4) - 2) < 0.5; return { c: mask[0], ink: seamL, metal: true }; } if (p.gear === "star") return { c: suit, ink: line(y, 1.6 - z * 0.08, 0.2) }; return { c: suit, metal: true, ink: line(ax, 3.1, 0.14) && y > 7 }; }
      case "faceplate": {
        if (g === "war") { if (z > 1 && ax > 1.3 && ax < 5.7 && Math.abs(y - 0.3 - (ax - 3.6) * 0.18) < 0.62) return { c: [255, 96, 70], glow: true }; return { c: mix(suit, INK, 0.2), metal: true, ink: line(y, -7.2, 0.24) && ax < 2.7 || line(ax, 3.1 + (y + 8) * 0.24, 0.17) && y < -2.8 || line(ax, 6.4, 0.2) }; }
        if (g === "doom") return { c: mask[1], metal: true, ink: Math.hypot((ax - 6), ((y + 40) % 5) - 2.5) < 0.42 || line(ax, 4.6 + y * 0.06, 0.14) && y < -1 }; if (g === "ultron") return { c: suit, metal: true, ink: line(ax, 1.4, 0.14) && y > 2 || line(ax, 4.4 + (y + 6) * 0.2, 0.16) && y < 0 }; if (g === "dome") return { c: trim, metal: true };
        const wide = y > 3 ? 6.1 - (y - 3) * 0.42 : y > -4 ? 6.1 - (3 - y) * 0.06 : 5.6 + (y + 4) * 0.42, top = y < 8.6 - ax * 0.35 + (ax < 1.6 ? -1.8 + ax : 0); if (z < 1 || ax > wide || !top) return { c: suit, metal: true }; if (Math.abs(ax - wide) < 0.22) return { c: INK, ink: true };
        const ey = y - 0.3 - (ax - 3.6) * 0.18; if (ax > 1.35 && ax < 5.7 && Math.abs(ey) < 0.62) return { c: [232, 252, 255], glow: true }; if (ax > 1 && ax < 6 && ey > 0.4 && ey < 1.25) return { c: INK, ink: true };
        if (line(y, -7.2, 0.24) && ax < 2.7) return { c: INK, ink: true }; if (line(ax, 3.1 + (y + 8) * 0.24, 0.17) && y < -2.8) return { c: INK, ink: true }; if (line(ax, 0.95 + (y - 1) * 0.25, 0.13) && y > 1.5 && y < 6.5) return { c: INK, ink: true };
        return { c: trim, metal: true };
      }
      case "cape": return { c: hex(p.cape!) }; case "skirt": return { c: hex(p.skirt!) }; case "coat": case "collar": return { c: suit }; case "belt": return { c: hex(p.belt ?? p.trim), metal: armour }; case "buckle": return { c: hex(p.belt ?? p.trim), metal: true };
      case "arm": { if (g === "spider") return { c: ax < 2.4 || z < 0 ? trim : suit, ink: z > 0 && ax >= 2.4 && line(((y % 3) + 3) % 3, 1.5, 0.12) }; if (["hulk", "surfer", "groot"].includes(g)) return { c: g === "hulk" && p.suit !== p.skin && y > -13 ? suit : skin, metal: g === "surfer", strand: g === "groot" ? noise2(x * 1.4, y * 0.14) * 0.97 : undefined }; if (armour) { const ring = line(y, -11.5, 0.24) || line(y, -20, 0.2); return { c: y > -9 && s.t === 1 ? suit : sleeve, metal: true, ink: ring }; } return { c: sleeve, ink: jacket && (line(y + x * 0.5, -24, 0.24) || line(y - x * 0.4, -27, 0.2)) && z > 0 }; }
      case "fore": if (g === "spider") return { c: suit, ink: line(((y % 3) + 3) % 3, 1.5, 0.13) || line(ax % 2.2, 1.1, 0.13) }; if (["hulk", "surfer", "thing", "groot"].includes(g)) return { c: skin, metal: g === "surfer", strand: g === "groot" ? noise2(x * 1.4, y * 0.14) * 0.97 : undefined }; if (civ && !jacket && !p.sleeve) return { c: y > -3 ? sleeve : skin, ink: line(y, -3, 0.24) }; if (armour) return { c: glove ?? sleeve, metal: true, ink: line(y, -9.5, 0.22) || line(ax, 1.7, 0.16) && y < -9.5 && z > 0 }; return p.glove ? { c: glove! } : jacket || p.sleeve || !p.gear ? { c: y < -21.5 ? (p.chest === "tie" ? W : skin) : sleeve } : { c: sleeve };
      case "thigh": if (g === "thing" || g === "groot") return { c: legs }; if (armour) return { c: legs, metal: true, ink: line(y, -13 + ax * 0.5, 0.24) || line(y, -36, 0.24) || line(ax, 5.2, 0.2) && y > -36 }; return { c: g === "spider" && y > -8 ? hex(p.trim) : g === "spider" ? trim : trousers, ink: (jacket || civ) && (line(y + x * 0.6, -40, 0.24) || line(y - x * 0.5, -8, 0.24) || line(y + x * 0.9, -45, 0.2) && x > -2) };
      case "shin": if (armour) return { c: boot, metal: true, ink: line(y, -8, 0.24) || line(y, -34, 0.24) || line(ax, 2, 0.17) && y < -8 && y > -34 && z > 0 }; if (g === "spider") return { c: y > -16 ? trim : suit, ink: y <= -16 && (line(ax % 2.6, 1.3, 0.13) || line(((y % 3) + 3) % 3, 1.5, 0.13)) }; return { c: p.boot ? boot : trousers, ink: (jacket || civ) && (line(y + x * 0.4, -38, 0.24) || line(y - x * 0.5, -33, 0.2) && x < 1 || line(y + x * 0.7, -5, 0.2) && x > -1) };
      case "foot": return { c: g === "spider" ? suit : ["hulk", "thing", "groot", "fire", "surfer"].includes(g) ? skin : boot, metal: armour, ink: armour && line(z, 7, 0.24) || y < -4.6 && y > -5 };
    }
    // Torso, waist, hips
    const c = inside(B.chest, w), cx = c[0], acx = Math.abs(cx), cy = c[1];
    if (p.chest === "tie" && c[2] > 2) { const v = 1 + (cy + 14) * 0.27, open = acx < v && cy > -14; if (open) { if (acx < (cy > 7 ? 1.7 : 1.15 + (8 - cy) * 0.05)) return { c: trim, ink: line(cy, 7, 0.22) }; return { c: W, ink: false }; } if (line(acx, v, 0.24) && cy > -14) return { c: INK, ink: true }; const lap = v + 4.2 - Math.abs(cy + 1) * 0.22; if (cy > -12 && line(acx, lap, 0.2)) return { c: INK, ink: true }; if (cy < -14 && line(cx, 0.5 - (cy + 14) * -0.05, 0.22)) return { c: INK, ink: true }; if (Math.hypot(cx - 1.6, cy + 17) < 0.6) return { c: INK, ink: true }; if (cx > 6 && cx < 11 && line(cy, -1 + (cx - 6) * 0.1, 0.35)) return { c: W }; }
    if (p.chest === "coat" && c[2] > 2) { const v = 3 + (cy + 24) * 0.1; if (acx < v) return { c: mix(trim, INK, 0.25), ink: line(cx, 0, 0.15) }; if (line(acx, v, 0.26) || line(acx, v + 4.5 - Math.abs(cy) * 0.15, 0.2) && cy > -9) return { c: INK, ink: true }; }
    // Emblems
    if (c[2] > 0 && p.chest) {
      const ey = cy - 0.5, r = Math.hypot(cx, ey), a = Math.atan2(cx, ey);
      if (p.chest === "star") { if (star(cx, ey, 6.6)) return { c: g === "cap" || p.trim === "#24478e" ? W : p.suit === "#24478e" ? [242, 189, 58] : trim }; if (g === "cap" && cy < -11) return { c: Math.floor((cx + 40) / 3.2) % 2 ? W : [190, 32, 42] }; if (g === "cap" && line(cy, -11, 0.26)) return { c: INK, ink: true }; }
      if (p.chest === "spider") { const leg = [0.55, 1.1, 1.95, 2.55].some((t) => Math.abs(Math.abs(a) - t) * r < 0.34 && r < 6.2 - Math.abs(t - 1.5)); if (Math.hypot(cx / 1.1, ey / 2.1) < 1 || leg) return { c: INK, ink: true }; const side = acx > 8.6 - (cy + 6) * -0.24; if (side || cy < -21) return { c: trim }; return { c: suit, ink: line(((cx % 2.9) + 2.9) % 2.9, 1.45, 0.13) || line((((cy + acx * 0.24) % 2.9) + 2.9) % 2.9, 1.45, 0.13) }; }
      if (p.chest === "four") { if (Math.abs(r - 4.6) < 0.4) return { c: INK, ink: true }; if (r < 4.6) return line(cx, 1, 0.55) && Math.abs(ey) < 3 || line(ey, -0.6, 0.5) && cx > -2.4 && cx < 2.6 || Math.abs(ey - 1.4 - cx) < 0.6 && cx < 1 && cx > -2.4 && ey > -0.8 ? { c: INK, ink: true } : { c: W }; }
      if (p.chest === "bolt" && Math.abs(cx + (ey > 0 ? -1.2 : 1.2) + ey * 0.42 - (ey > 0 ? 1.5 : -1.5)) < 1.5 && Math.abs(ey) < 6) return { c: g ? trim : [242, 200, 60] }; if (p.chest === "discs" && Math.hypot(acx - 6.2, (Math.abs(cy + 5) % 9) - 3) < 2.5) return { c: [196, 206, 220], metal: true, ink: Math.hypot(acx - 6.2, (Math.abs(cy + 5) % 9) - 3) > 2.15 };
      if (p.chest === "x" && (line(acx, 9 + cy * 0.8, 1.2) || cy < -25)) return { c: trim }; if (p.chest === "stripes") { if (Math.hypot((acx - 3) / 2.3, (cy - 0.6) / 2.4) < 1) return { c: INK, ink: true }; if (acx < 7 && cy > -4 && cy < 7 - acx * 0.3 || acx < 5.4 && cy <= -4 && cy > -20 && acx % 2.7 > 0.7) return { c: W }; } if (p.chest === "eye") { if (Math.hypot(cx, (cy - 3) / 0.75) < 2.8) return Math.hypot(cx, cy - 3) < 1.2 ? { c: [120, 255, 160], glow: true } : { c: [214, 168, 58], metal: true }; if (line(acx, 1 + (12 - cy) * 0.35, 0.24)) return { c: INK, ink: true }; }
    }
    if (g === "panther") { if (Math.abs(cy - 8 + acx * -0.5) < 1.1 && c[2] > 0) return { c: mix(trim, [255, 255, 255], 0.25), glow: true }; return { c: mix(suit, [90, 82, 120], 0.22), metal: true, ink: line(acx, 3 + (cy + 14) * 0.3, 0.17) && cy < 4 }; }
    if (["hulk", "surfer", "fire", "thing", "groot"].includes(g)) { if (p.suit !== p.skin && g !== "surfer" && g !== "fire") return { c: suit, ink: p.chest !== "four" && line(cy + cx * 0.3, -18, 0.25) }; return { c: s.part === "hips" && p.legs ? legs : g === "fire" ? mix(suit, [255, 226, 110], noise2(cx * 0.24, cy * 0.12)) : skin, glow: g === "fire" && noise2(cx * 0.3, cy * 0.1) > 0.45, metal: g === "surfer", strand: g === "groot" ? noise2(cx * 1.3, cy * 0.14) * 0.97 : undefined }; }
    if (["ant", "deadpool", "wolverine"].includes(g) && c[2] > 0) { if (g === "ant" && (line(acx, 4.6 + Math.abs(cy + 4) * 0.34, 0.9))) return { c: mix(trim, INK, 0.1), metal: true }; if (g === "deadpool" && (line(cx, cy * 0.8 + 3, 1.1) || line(cx, -cy * 0.8 - 3, 1.1))) return { c: [70, 48, 40] }; if (g === "deadpool" && acx > 9.4) return { c: trim }; if (g === "wolverine") { const sl = (((cy + acx * 0.7) % 7) + 7) % 7; if (acx > 7.6 && sl < 2.6) return { c: INK, ink: true }; if (acx > 13) return { c: trim }; } }
    if (g === "star" && p.mask?.[1] === "#2a2d22" && c[2] > 0) { const pocket = acx > 3 && acx < 9.4 && (cy > -3 && cy < 4 || cy > -17 && cy < -8), edge2 = pocket && (line(acx, 3, 0.26) || line(acx, 9.4, 0.26) || line(cy, -3, 0.26) || line(cy, 4, 0.26) || line(cy, 2.2, 0.2) || line(cy, -17, 0.26) || line(cy, -8, 0.26) || line(cy, -9.8, 0.2)); return { c: Math.abs(acx - 9.8) < 1.2 && cy > 4 ? trim : pocket ? mix(suit, INK, 0.12) : suit, ink: edge2 || line(cx, 0, 0.2) }; }
    if (armour) { const plate = line(cx, 0, 0.18) && (cy > 5 || cy < -4) || line(cy, -6.4 + acx * 0.25, 0.24) || line(cy, -16 + acx * 0.2, 0.22) || line(cy, -23 + acx * 0.2, 0.22) || line(cy, -30 + acx * 0.2, 0.22) || line(acx, 8.5 + cy * 0.12, 0.2) && cy < -6.4; const gold = p.gear === "iron" && cy < -7 && acx > 8.5 + cy * 0.12 && cy > -24; return { c: gold ? trim : s.part === "hips" ? suit : suit, metal: true, ink: plate }; }
    if (!jacket && !p.gear && !p.cape && c[2] > 0) { if (cy > 9.6 && acx < 6) return { c: skin }; if (Math.abs(cy - 9.6) < 0.3 && acx < 6) return { c: INK, ink: true }; if (line(cy + cx * 0.4, -24, 0.26) && cx > 0 || line(cy - cx * 0.5, -19, 0.24) && cx < -3) return { c: suit, ink: true }; if (cy < -34 && s.part === "hips") return { c: trousers }; }
    if (p.chest === "reactor" && !p.gear && Math.hypot(cx, cy - 1.5) < 6.5 && c[2] > 0) return { c: mix(suit, [92, 214, 255], 0.45 * (1 - Math.hypot(cx, cy - 1.5) / 7.5)) };
    if (!jacket && !civ && !g) { const sm = line(acx, 7.4 + Math.abs(cy + 12) * 0.2, 0.2) || line(cy, -8 + acx * 0.4, 0.2) && acx < 7; if (sm && c[2] > 0) return { c: INK, ink: true }; if (acx > 7.4 + Math.abs(cy + 12) * 0.2 && c[2] > -4) return { c: mix(suit, INK, 0.24) }; }
    return { c: s.part === "hips" ? (p.legs ? legs : trousers) : suit };
  }
  return { at, seam };
}
