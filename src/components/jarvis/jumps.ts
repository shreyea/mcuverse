import type { Stop } from "@/lib/travel";

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2, clamp = (n: number) => Math.max(0, Math.min(1, n)), ease = (n: number) => 1 - (1 - n) ** 3, rush = (n: number) => n * n * n, rnd = (i: number, k = 1) => { const v = Math.sin(i * 127.1 * k + 311.7) * 43758.5453; return v - Math.floor(v); };

/** One frame of a trip. `into` runs 0 to 1 until the old page is covered, `out` 0 to 1 as the new one opens. */
export function paint(ctx: Ctx, w: number, h: number, stop: Stop, into: number, out: number, t: number) {
  const x = w / 2, y = h / 2, far = Math.hypot(x, y) + 40;
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.clearRect(0, 0, w, h); ctx.lineCap = "round"; ctx.lineJoin = "round";
  ({ warp, web, portal, bifrost, shield, suit, smash })[stop.effect](ctx, w, h, x, y, far, into, t, stop);
  if (!out) return;
  // The way out: a hole that widens onto the new page, with a burning rim.
  const r = rush(out) * far * 1.08 + 2, rim = { warp: stop.to, web: "#ffffff", portal: "#ff9a3c", bifrost: "#dff3ff", shield: "#ffffff", suit: "#7fe9ff", smash: "#c8ff3a" }[stop.effect];
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = "destination-out"; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = "source-over"; ctx.strokeStyle = rim; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); lit(ctx);
  if (stop.effect === "portal") sparks(ctx, x, y, r, t, 1 - out);
}
type Draw = (ctx: Ctx, w: number, h: number, x: number, y: number, far: number, into: number, t: number, stop: Stop) => void;
/** A glowing line: one wide faint stroke under the real one. Real blurs are slow enough to hold up the page change. */
const lit = (ctx: Ctx, wide = 3.4) => { const a = ctx.globalAlpha, w = ctx.lineWidth; ctx.globalAlpha = a * 0.28; ctx.lineWidth = w * wide; ctx.stroke(); ctx.globalAlpha = a; ctx.lineWidth = w; ctx.stroke(); };
const fill = (ctx: Ctx, w: number, h: number, colour: string, a: number) => { ctx.globalAlpha = clamp(a); ctx.fillStyle = colour; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; };

/** His own: the reactor locks on, then everything streams past. */
const warp: Draw = (ctx, w, h, x, y, far, into, t, stop) => {
  fill(ctx, w, h, stop.from, into * 1.5);
  const speed = rush(into);
  ctx.strokeStyle = stop.to;
  for (let i = 0; i < 150; i++) { const a = rnd(i) * TAU, p = (rnd(i, 2) + t * (0.35 + rnd(i, 3) * 1.1)) % 1, r0 = p * p * far, len = (12 + 260 * speed) * p; ctx.globalAlpha = clamp(p * into * 1.4); ctx.lineWidth = 1 + p * 3.5; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * (r0 + len), y + Math.sin(a) * (r0 + len)); ctx.stroke(); }
 
  for (let i = 0; i < 6; i++) { const r = (46 + i * 34) * (0.35 + ease(into) * 0.65) + speed * i * 46, turn = t * (i % 2 ? -1.6 : 1.2) * (1 + i * 0.12), n = 3 + i; ctx.globalAlpha = clamp(into * 2 - i * 0.12) * 0.9; ctx.lineWidth = i % 3 ? 3 : 9; for (let k = 0; k < n; k++) { ctx.beginPath(); ctx.arc(x, y, r, turn + (k / n) * TAU, turn + ((k + 0.68) / n) * TAU); lit(ctx, 2.2); } }
  const core = ctx.createRadialGradient(x, y, 0, x, y, 90 + speed * 260); core.addColorStop(0, "#fff"); core.addColorStop(0.25, stop.to); core.addColorStop(1, "#0000"); ctx.globalAlpha = clamp(into * 1.4); ctx.fillStyle = core; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1;
};

/** Threads shot from every edge, tied together, then pulled tight. */
const web: Draw = (ctx, w, h, x, y, far, into, t) => {
  fill(ctx, w, h, "#c8141f", (into - 0.42) * 2.6);
  const n = 22, reach = ease(clamp(into * 1.9)), at = (i: number, r: number): [number, number] => { const a = (i / n) * TAU + (rnd(i) - 0.5) * 0.16; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 4.5;
  for (let i = 0; i < n; i++) { const late = clamp(reach * 1.5 - rnd(i, 4) * 0.5), a = at(i, far), b = at(i, far * (1 - late)); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
  for (let k = 1; k < 13; k++) { const p = clamp(into * 2.7 - 0.7 - (13 - k) * 0.07), r = (k / 12) ** 1.5 * far; if (!p) continue; ctx.lineWidth = 2 + k * 0.22; ctx.beginPath(); ctx.moveTo(...at(0, r)); for (let i = 0; i < Math.ceil(n * p); i++) { const e = at(i + 1 === n ? 0 : i + 1, r), m = at(i, r), q = 0.86 + Math.sin(t * 9 + k) * 0.015; ctx.quadraticCurveTo(x + ((e[0] + m[0]) / 2 - x) * q, y + ((e[1] + m[1]) / 2 - y) * q, ...e); } ctx.stroke(); }
 
};

/** A ring of orange sparks, drawn by hand, that opens over the page. */
const portal: Draw = (ctx, w, h, x, y, far, into, t) => {
  const drawn = clamp(into * 2.4), r = Math.min(w, h) * 0.25 + rush(clamp(into * 1.7 - 0.7)) * far;
  if (drawn === 1) { ctx.fillStyle = "#052422"; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.save(); ctx.clip(); ctx.strokeStyle = "#ff9a3c"; ctx.lineWidth = 2.5; for (let i = 0; i < 7; i++) { ctx.globalAlpha = 0.5; const q = (i / 7) * far, turn = t * (i % 2 ? 0.8 : -0.6); ctx.beginPath(); for (let k = 0; k <= 8; k++) ctx.lineTo(x + Math.cos(turn + (k * 3 * TAU) / 8) * q, y + Math.sin(turn + (k * 3 * TAU) / 8) * q); ctx.stroke(); } ctx.restore(); ctx.globalAlpha = 1; }
  ctx.strokeStyle = "#ffd08a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r, -TAU / 4, -TAU / 4 + drawn * TAU); lit(ctx, 4);
  sparks(ctx, x, y, r, t, 1, drawn);
};
function sparks(ctx: Ctx, x: number, y: number, r: number, t: number, a: number, drawn = 1) {
  for (let i = 0; i < 170; i++) { const p = (rnd(i) + t * (1.2 + rnd(i, 2))) % 1, at = -TAU / 4 + rnd(i, 3) * TAU * drawn, off = p * (30 + rnd(i, 4) * 130), dx = Math.cos(at) * r - Math.sin(at) * off, dy = Math.sin(at) * r + Math.cos(at) * off + p * p * 40; ctx.globalAlpha = (1 - p) * a; ctx.strokeStyle = i % 3 ? "#ff9a3c" : "#fff0c4"; ctx.lineWidth = 2.6 * (1 - p) + 0.6; ctx.beginPath(); ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + dx + Math.sin(at) * 16, y + dy - Math.cos(at) * 16); ctx.stroke(); }
  ctx.globalAlpha = 1;
}

/** The rainbow bridge comes down like weather. */
const bifrost: Draw = (ctx, w, h, x, y, far, into, t) => {
  fill(ctx, w, h, "#0c1626", (into - 0.35) * 2.4);
  const n = 26, half = 60 + rush(into) * w * 0.75, fall = ease(clamp(into * 2.6)) * h;
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) { const p = (i + 0.5) / n, sway = Math.sin(t * 5 + i) * 6, bx = x + (p - 0.5) * 2 * half + sway, bw = (half * 2.6) / n, g = ctx.createLinearGradient(bx - bw, 0, bx + bw, 0), hue = p * 300 + t * 60; g.addColorStop(0, "#0000"); g.addColorStop(0.5, `hsl(${hue} 95% ${46 + 14 * Math.sin(t * 8 + i * 2)}% / .85)`); g.addColorStop(1, "#0000"); ctx.fillStyle = g; ctx.fillRect(bx - bw, 0, bw * 2, fall - rnd(i) * 60 * (1 - into)); }
  const g = ctx.createLinearGradient(x - half * 0.4, 0, x + half * 0.4, 0); g.addColorStop(0, "#0000"); g.addColorStop(0.5, `rgb(255 255 255 / ${0.55 * into})`); g.addColorStop(1, "#0000"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, fall);
  ctx.strokeStyle = "#fff"; for (let i = 0; i < 70; i++) { const p = (rnd(i) + t * (1.1 + rnd(i, 2))) % 1; ctx.globalAlpha = 0.7 * into; ctx.lineWidth = 1.5; const sx = x + (rnd(i, 3) - 0.5) * 2 * half; ctx.beginPath(); ctx.moveTo(sx, p * fall); ctx.lineTo(sx, p * fall + 60); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
};

/** Thrown from the far end of the corridor, straight at you. */
const shield: Draw = (ctx, w, h, x, y, far, into, t) => {
  const p = into, r = 26 + rush(p) * far * 3.4, sx = x + Math.sin(p * 5) * (1 - p) * w * 0.34, sy = y - Math.cos(p * 4) * (1 - p) * h * 0.24;
  ctx.strokeStyle = "#fff"; for (let i = 0; i < 36; i++) { const a = rnd(i) * TAU, q = r * (1.15 + rnd(i, 2) * 0.7); ctx.globalAlpha = 0.6 * p; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * q, sy + Math.sin(a) * q); ctx.lineTo(sx + Math.cos(a) * q * 1.3, sy + Math.sin(a) * q * 1.3); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.save(); ctx.translate(sx, sy);
  for (const [k, c] of [[1, "#b3261e"], [0.79, "#e9ecef"], [0.6, "#b3261e"], [0.41, "#1c3f8f"]] as const) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r * k, 0, TAU); ctx.fill(); }
  ctx.rotate(t * 11 * (1 - p * 0.8)); ctx.fillStyle = "#fff"; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - TAU / 4, q = r * (i % 2 ? 0.152 : 0.39); ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.fill();
  ctx.globalAlpha = 0.34; for (let i = 0; i < 4; i++) { const g = ctx.createLinearGradient(0, 0, r, 0); g.addColorStop(0, "#fff0"); g.addColorStop(1, "#fff"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, (i * TAU) / 4, (i * TAU) / 4 + 0.32); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1;
};

/** Armour plates lock over the screen from the outside in. */
const suit: Draw = (ctx, w, h, x, y, far, into, t) => {
  const size = Math.max(46, w / 20), dx = size * 1.732, dy = size * 1.5;
  for (let row = -1; row * dy < h + size * 2; row++) for (let col = -1; col * dx < w + dx * 2; col++) {
    const hx = col * dx + (row % 2 ? dx / 2 : 0), hy = row * dy, d = Math.hypot(hx - x, hy - y) / far, p = ease(clamp((into * 1.55 - (1 - d) * 0.95) * 2.6)); if (!p) continue;
    const id = row * 53 + col * 7, gold = rnd(id) > 0.8, fresh = 1 - clamp((into * 1.55 - (1 - d) * 0.95) * 1.4);
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + TAU / 12, q = size * 1.02 * p; ctx.lineTo(hx + Math.cos(a) * q, hy + Math.sin(a) * q); } ctx.closePath();
    ctx.fillStyle = gold ? "#d9a13a" : ["#7e0d12", "#96141a", "#a81a20"][Math.floor(rnd(id, 2) * 3)]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = fresh > 0.05 ? `rgb(127 233 255 / ${fresh})` : "#3a0508"; ctx.stroke();
  }
  const r = 30 + ease(into) * 60, g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.4); g.addColorStop(0, "#fff"); g.addColorStop(0.2, "#aef2ff"); g.addColorStop(1, "#0000"); ctx.globalAlpha = clamp(into * 1.6) * (0.85 + Math.sin(t * 20) * 0.1); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#dffaff"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); lit(ctx); ctx.globalAlpha = 1;
};

/** Three hits. The page cracks a little further each time, and then it isn't there. */
const smash: Draw = (ctx, w, h, x, y, far, into, t) => {
  const hits = [0.06, 0.32, 0.6], n = hits.filter((a) => into > a).length, since = n ? into - hits[n - 1] : 1, kick = Math.max(0, 1 - since * 9) * 16;
  ctx.save(); ctx.translate(Math.sin(t * 90) * kick, Math.cos(t * 77) * kick);
  const spokes = 15, rings = 6, at = (i: number, k: number): [number, number] => { const id = (i % spokes) * 13 + k, a = ((i % spokes) / spokes) * TAU + (rnd(id) - 0.5) * 0.34, r = k ? (k / rings) ** 1.3 * far * 1.25 * (0.84 + rnd(id, 3) * 0.32) : 0; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
  const reach = [0, 2, 4, rings][n], gone = clamp((into - 0.6) * 4.4);
  for (let k = 0; k < reach; k++) for (let i = 0; i < spokes; i++) {
    const p = clamp(gone * 2.6 - (k / rings) * 1.2 - rnd(i * 7 + k) * 0.4), pts = k ? [at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k)] : [at(i, 0), at(i, 1), at(i + 1, 1)];
    ctx.beginPath(); pts.forEach((q) => ctx.lineTo(...q)); ctx.closePath(); if (p) { ctx.fillStyle = ["#160527", "#1f0a36", "#143d0c"][Math.floor(rnd(i * 5 + k, 2) * 3)]; ctx.globalAlpha = p; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = "#0d140b"; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = "#9dff5a"; ctx.lineWidth = 3.5; ctx.stroke();
  }
  ctx.restore(); fill(ctx, w, h, "#160527", (into - 0.9) * 10);
  const f = Math.max(0, 1 - since * 7) * 0.7; if (n && f) fill(ctx, w, h, "#e9ffb8", f);
};
