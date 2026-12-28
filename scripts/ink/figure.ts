/** Part two: bones, muscles, clothes and faces. One character sheet and one pose in, one sculpted body out. */
import type { Person } from "../../src/components/comic/cast";
import { Body, add, along, cross, inside, lerp, mul, norm, place, sub, turn, type Frame, type V } from "./sculpt";

type Limb = [V, V];
export type Pose = { la: Limb; ra: Limb; ll: Limb; rl: Limb; yaw?: number; twist?: number; pitch?: number; roll?: number; head?: [number, number, number]; hips?: [number, number]; open?: [boolean, boolean]; air?: number; spin?: number };
/** Directions from joint to joint. Left and right are the reader's. */
export const poses: Record<string, Pose> = {
  stand: { la: [[-0.24, -0.95, -0.05], [-0.06, -0.95, 0.3]], ra: [[0.26, -0.94, -0.05], [0.1, -0.95, 0.3]], ll: [[-0.15, -0.98, 0.06], [-0.07, -0.99, -0.06]], rl: [[0.2, -0.97, 0.02], [0.14, -0.98, -0.12]], yaw: 0.28, twist: 0.12, head: [0.3, 0.02, 0] },
  hero: { la: [[-0.72, -0.62, -0.3], [0.68, -0.52, 0.52]], ra: [[0.74, -0.62, -0.26], [-0.66, -0.52, 0.54]], ll: [[-0.32, -0.94, 0.1], [-0.2, -0.97, -0.1]], rl: [[0.34, -0.93, 0.04], [0.24, -0.96, -0.12]], yaw: 0.2, twist: 0.16, pitch: -0.05, head: [0.34, -0.03, 0.03] },
  run: { la: [[-0.55, -0.6, -0.58], [-0.1, 0.1, 0.99]], ra: [[0.5, -0.45, 0.74], [0.12, 0.85, 0.5]], ll: [[-0.22, -0.9, -0.36], [-0.3, -0.2, -0.93]], rl: [[0.42, -0.5, 0.76], [0.2, -0.97, -0.12]], yaw: 0.45, twist: -0.35, pitch: 0.34, roll: -0.05, head: [0.4, -0.22, 0], air: 5 },
  fly: { la: [[-0.55, -0.72, -0.4], [-0.25, -0.86, -0.42]], ra: [[0.42, 0.62, 0.66], [0.3, 0.5, 0.81]], ll: [[-0.1, -0.93, -0.35], [-0.16, -0.86, -0.48]], rl: [[0.22, -0.96, -0.1], [0.06, -0.6, -0.8]], yaw: 0.25, twist: -0.2, pitch: 0.3, head: [0.25, -0.35, 0], air: 34, spin: -0.72 },
  punch: { la: [[-0.72, -0.4, -0.56], [0.15, 0.1, 0.98]], ra: [[0.62, 0.02, 0.78], [0.42, 0.02, 0.9]], ll: [[-0.5, -0.85, -0.15], [-0.3, -0.9, -0.32]], rl: [[0.52, -0.76, 0.4], [0.1, -0.99, -0.06]], yaw: 0.3, twist: -0.4, pitch: 0.24, roll: -0.1, head: [0.4, -0.12, -0.05] },
  raise: { la: [[-0.66, -0.7, -0.26], [0.1, -0.86, 0.5]], ra: [[0.52, 0.84, 0.1], [0.1, 0.99, 0.12]], ll: [[-0.3, -0.94, 0.12], [-0.2, -0.97, -0.1]], rl: [[0.34, -0.93, 0.02], [0.24, -0.96, -0.14]], yaw: 0.25, twist: -0.15, pitch: -0.12, head: [0.3, -0.12, 0.04] },
  arms: { la: [[-0.93, 0.22, 0.28], [-0.32, 0.9, 0.3]], ra: [[0.93, 0.24, 0.26], [0.32, 0.9, 0.3]], ll: [[-0.4, -0.9, 0.12], [-0.2, -0.97, -0.12]], rl: [[0.42, -0.9, 0.12], [0.2, -0.97, -0.12]], yaw: 0.12, pitch: -0.1, head: [0.2, -0.12, 0] },
  shrug: { la: [[-0.5, -0.84, 0.05], [-0.72, 0.1, 0.68]], ra: [[0.5, -0.84, 0.05], [0.74, 0.12, 0.66]], ll: [[-0.16, -0.98, 0.05], [-0.08, -0.99, -0.08]], rl: [[0.24, -0.96, 0.05], [0.16, -0.98, -0.1]], yaw: 0.18, head: [0.25, 0, 0.14], open: [true, true] },
  point: { la: [[-0.7, -0.62, -0.3], [0.66, -0.52, 0.54]], ra: [[0.82, 0, 0.57], [0.78, 0.06, 0.62]], ll: [[-0.32, -0.94, -0.06], [-0.18, -0.97, -0.16]], rl: [[0.36, -0.91, 0.2], [0.18, -0.98, -0.08]], yaw: 0.36, twist: -0.1, pitch: 0.12, head: [0.45, -0.04, 0] },
  cast: { la: [[-0.84, -0.12, 0.52], [-0.62, 0.62, 0.5]], ra: [[0.66, -0.1, 0.74], [0.5, 0.24, 0.83]], ll: [[-0.5, -0.85, -0.05], [-0.26, -0.92, -0.28]], rl: [[0.52, -0.8, 0.3], [0.1, -0.99, -0.1]], yaw: 0.25, twist: -0.12, pitch: 0.16, roll: -0.06, head: [0.32, -0.08, 0], open: [true, true] },
  hold: { la: [[-0.42, -0.9, 0.12], [0.55, 0.04, 0.83]], ra: [[0.44, -0.89, 0.12], [-0.5, 0.06, 0.86]], ll: [[-0.14, -0.98, 0.06], [-0.08, -0.99, -0.08]], rl: [[0.2, -0.97, 0.04], [0.12, -0.98, -0.12]], yaw: 0.28, head: [0.25, 0.22, 0.08], open: [true, true] },
  think: { la: [[-0.36, -0.92, 0.12], [0.86, 0.02, 0.5]], ra: [[0.3, -0.9, 0.32], [-0.44, 0.8, 0.42]], ll: [[-0.14, -0.98, 0.06], [-0.06, -0.99, -0.08]], rl: [[0.22, -0.97, 0.05], [0.16, -0.97, -0.14]], yaw: 0.3, head: [0.36, 0.12, 0.1] },
  kneel: { la: [[-0.5, -0.82, 0.26], [-0.1, -0.9, 0.42]], ra: [[0.5, -0.7, 0.5], [0.1, -0.6, 0.79]], ll: [[-0.26, -0.94, 0.2], [-0.2, -0.24, -0.95]], rl: [[0.46, -0.16, 0.87], [0.08, -0.99, 0.05]], yaw: 0.36, twist: -0.05, pitch: 0.24, head: [0.3, 0.12, 0.06] },
  fall: { la: [[-0.8, 0.5, 0.32], [-0.5, 0.76, 0.4]], ra: [[0.8, 0.42, 0.42], [0.62, 0.62, 0.48]], ll: [[-0.42, -0.72, 0.55], [-0.2, -0.86, -0.46]], rl: [[0.4, -0.5, 0.77], [0.36, -0.62, 0.7]], yaw: 0.1, pitch: -0.25, head: [0.2, -0.25, 0.12], open: [true, true], air: 30, spin: 0.82 },
  down: { la: [[-0.85, -0.45, 0.26], [-0.6, -0.76, 0.24]], ra: [[0.6, 0.78, 0.16], [0.2, 0.96, 0.2]], ll: [[-0.16, -0.98, 0.1], [-0.08, -0.99, 0]], rl: [[0.3, -0.92, 0.26], [0.2, -0.96, -0.2]], yaw: 0.3, head: [0.5, 0, 0.1], open: [true, true], spin: 1.5 },
};
export type Built = { body: Body; head: Frame; chest: Frame; pelvis: Frame; hands: [Frame, Frame]; reactor?: V; m: number };
/** Everyday clothes, for whoever isn't in a costume. */
export const everyday = (p: Person) => !p.gear && !p.cape && !p.glove && !p.boot && !p.skirt && !p.wings && !p.claws && (p.bulk ?? 1) < 1.5 && !["star", "bolt", "four", "x", "eye", "spider", "discs", "stripes"].includes(p.chest ?? "");
const full = ["iron", "robot", "war", "ultron", "dome"];

export function build(p: Person, poseName: string, fem: boolean): Built {
  const q = poses[poseName], B = new Body(), b = p.bulk ?? 1, m = (0.5 + b * 0.5) * (fem ? 0.84 : 1), metal = full.includes(p.gear ?? ""), jacket = !p.gear && p.suit !== p.skin && ["tie", "coat", "collar"].includes(p.chest ?? ""), civ = everyday(p), bare = !civ && !jacket && p.gear !== "star" && p.gear !== "ant" && !p.skirt;
  const wide = (fem ? 14 : 17.5) * (0.3 + b * 0.7), hipW = fem ? 8.4 : 7.6 * (0.6 + b * 0.4), spin = q.spin ?? 0, H = (p.head ?? 1) * (p.gear === "hulk" || p.gear === "thing" ? 0.86 : p.gear === "rocket" ? 1.4 : 1), small = (p.size ?? 1) < 0.85;
  const yaw = q.yaw ?? 0, pelvis = turn([0, 0, 0], yaw, (q.pitch ?? 0) * 0.4, (q.roll ?? 0) * 0.4), chest = turn(place(pelvis, [0, fem ? 40 : 42, 0]), yaw + (q.twist ?? 0), q.pitch ?? 0, q.roll ?? 0); chest.o = add(pelvis.o, mul(norm(add(pelvis.y, chest.y)), fem ? 40 : 42));
  const muscle = bare && !metal, kk = metal ? 0.9 : muscle ? 2.2 : 4.5;
  // Legs
  const legs = [q.ll, q.rl].map(([u, d], i) => { const s = i ? 1 : -1, hip = place(pelvis, [s * hipW, -5, 0]), knee = add(hip, mul(norm(u), 45)), foot = add(knee, mul(norm(d), 43)); return { s, hip, knee, foot, u: norm(u), d: norm(d) }; });
  const front = norm(add(pelvis.z, [0, 0, 0.6]));
  B.layer("torso", kk, chest);
  B.egg(chest, [0, -4, -0.5], [13.6 * (0.35 + m * 0.65), 14.5, (fem ? 8.4 : 10) * m]).as("waist", pelvis).egg(lerpFrame(pelvis, chest, 0.45), [0, 0, 0.4], [(fem ? 8.8 : 10.8) * m, 15, 7.8 * m]).as("hips", pelvis).egg(pelvis, [0, -1, 0], [(fem ? 13 : 12.4) * (0.4 + m * 0.6), 9, 8.8 * m]);
  B.as("torso", chest);
  for (const s of [-1, 1]) {
    B.rod(place(chest, [s * 2.5, 12, -2.5]), place(chest, [s * wide * 0.86, 5.5, -1]), 3.6 * m * (b > 1.4 ? 1.35 : 1), 3.8 * m * (b > 1.4 ? 1.35 : 1));
    if (fem && !jacket) B.egg(chest, [s * 5.4, -4, 6.4], [5.2, 5.2, 4.4]); else { B.egg(chest, [s * 7 * (0.3 + m * 0.7), -0.5, 7 * m], [7.8 * m, 6.4 * m, 4 * m]); B.egg(chest, [s * 11.4 * (0.4 + m * 0.6), -7.5, -1.5], [4.8 * m, 11, 6.6 * m]); }
    if (muscle && !small) { const mid = lerpFrame(pelvis, chest, 0.5); B.k = 3.4; for (let r = 0; r < 3; r++) B.egg(mid, [s * 3.1 * m, 9 - r * 6.4, 7.2 * m - r * 0.3], [2.9 * m, 2.9, 1.9]); B.egg(mid, [s * 8 * m, -1, 3.4 * m], [2.8 * m, 9, 4 * m]); for (let r = 0; r < 3; r++) B.egg(chest, [s * (11.6 - r) * (0.4 + m * 0.6), -9 - r * 4, 5.2 * m], [2.2, 1.6, 2.8]); B.k = kk; }
    B.as("hips", pelvis).egg(pelvis, [s * 6, -4, -5], [6.6 * m, 7.4, 5.6]).as("torso", chest);
  }
  if (metal) { for (const s of [-1, 1]) { const pl = turn(place(chest, [s * 6.6 * m, 1, 7 * m]), 0, 0, 0), a = s * 0.22; pl.x = norm(sub(mul(chest.x, Math.cos(a)), mul(chest.z, Math.sin(a)))); pl.z = norm(add(mul(chest.z, Math.cos(a)), mul(chest.x, Math.sin(a)))); pl.y = chest.y; B.block(pl, [0, 0, 0], [5.4 * m, 5.6, 1.9 * m], 2.6); B.egg(chest, [s * 6.4 * m, -12, 4], [5 * m, 7, 5.4 * m]); } B.block(chest, [0, -13, 6.6 * m], [3.6 * m, 4.6, 1.6], 1.6); }
  if (civ && !jacket) { B.k = 5; B.as("hem", chest).egg(pelvis, [0, 9, 0.4], [(fem ? 11 : 12.6) * m, 9, 9 * m]); B.k = kk; B.as("torso", chest); }
  if (jacket) { B.block(chest, [0, -8, 0.6], [12.4 * m, 14, 6.4 * m], 3); B.k = 6; B.block(chest, [0, -22, 0.6], [11.2 * m, 9, 6.2 * m], 3.4); B.as("skirtj", pelvis).block(pelvis, [0, 2.5, 0.6], [12.2 * m, 10.5, 7 * m], 3.4); B.k = kk; B.as("torso", chest); }
  // Thighs belong to the same skin as the hips; shins and boots can be their own layer.
  const loose = civ || jacket || p.gear === "star";
  const thigh = (l: (typeof legs)[0]) => { const f = along(l.hip, l.u, front); B.as("thigh", f, l.s); if (loose) { B.rod(l.hip, l.knee, 9 * m, (fem ? 6 : 7) * m); return; } B.rod(l.hip, l.knee, 8.9 * m, 5.2 * m); B.egg(f, [l.s * 2.6, -19, 2.6 * m], [4.2 * m, 15, 4 * m]).egg(f, [-l.s * 2.8, -31, 2.4 * m], [3.4 * m, 8, 3.2 * m]).egg(f, [0, -18, -2.6 * m], [5 * m, 15, 4.4 * m]); };
  const shin = (l: (typeof legs)[0]) => { const f = along(l.knee, l.d, front); B.as("shin", f, l.s); if (loose && !p.boot) { const hem = add(l.foot, mul(l.d, -2.4)); B.rod(l.knee, hem, (fem ? 6 : 7) * m, (fem ? 5 : 6.3) * m); B.egg(f, [0, 0, 2 * m], [5.4 * m, 7, 5.6 * m]); return; } B.egg(f, [0, 0.5, 1.6], [4.5 * m, 5, 4.2 * m]).rod(l.knee, l.foot, 5 * m, 3.3 * m).egg(f, [l.s * 1, -12, -2.4 * m], [4.6 * m, 10.5, 4.2 * m]); };
  legs.forEach(thigh); if (!p.boot) legs.forEach(shin);
  legs.forEach((l) => {
    const f = along(l.knee, l.d, front), flat = q.air ? add(mul(f.z, 0.75), mul(f.y, -0.7)) : norm([f.z[0] + l.s * 0.35, 0, f.z[2] + 0.2]), toe = norm(flat), up: V = q.air ? norm(cross(toe, f.x)) : [0, 1, 0], ft: Frame = { o: l.foot, z: toe, y: up[1] < 0 && !q.air ? mul(up, -1) : up, x: cross(up, toe) };
    if (p.boot) { B.layer("shin", metal ? 0.8 : 2.4, f, l.s); shin(l); if (metal) B.block(f, [0, 0, 3.4 * m], [3.4 * m, 4.6, 1.6], 1.6); B.rod(place(f, [0, -6, 0]), place(f, [0, -9, 0]), 5.6 * m, 5.5 * m); } else B.layer("foot", 2, ft, l.s);
    B.as("foot", ft, l.s).rod(place(ft, [0, 1, -3]), place(ft, [0, -2.5, 9]), 3.9 * m, 3 * m).egg(ft, [0, -3, 11.5], [3.9 * m, 2.6, 6]).egg(ft, [0, -2, -3.5], [3.4 * m, 4, 3.8]).block(ft, [0, -5.4, 4.5], [3 * m, 0.4, 10], 0.9);
  });
  // Arms
  const hands = [q.la, q.ra].map(([u, d], i) => {
    const s = i ? 1 : -1, sh = place(chest, [s * wide, 3.5, -0.5]), el = add(sh, mul(norm(u), 30)), wr = add(el, mul(norm(d), 25)), fold = norm(sub(norm(d), mul(norm(u), 0.999))), fu = along(sh, u, fold), fd = along(el, d, add(fold, [0, 0, 0.4]));
    B.layer("arm", metal ? 0.8 : muscle ? 1.6 : 4, fu, s);
    B.egg(fu, [0, -1.5, 0], [5.9 * m * (b > 1.4 ? 1.2 : 1), 8.4 * (b > 1.4 ? 1.3 : 1), 6 * m * (b > 1.4 ? 1.2 : 1)]).rod(sh, el, 4.5 * m, 3.7 * m).egg(fu, [0, -16, 2 * m], [3.5 * m, 8, 3.3 * m]).egg(fu, [0, -15, -2.2 * m], [3.7 * m, 9.5, 3.2 * m]);
    if (metal) B.egg(fu, [s * 1, 0.5, 0], [7.4 * m, 7.4, 7.2 * m]);
    if (p.glove) B.layer("fore", metal ? 0.8 : 2, fd, s); else B.as(p.sleeve ? "arm" : "fore", fd, s);
    B.rod(el, wr, 3.9 * m, 2.5 * m).egg(fd, [s * 0.8, -6.5, 0.4], [4.2 * m, 8.5, 3.9 * m]); if (p.glove) B.rod(place(fd, [0, -4, 0]), place(fd, [0, -6, 0]), 4.7 * m, 4.6 * m);
    if (metal) B.block(fd, [0, -13, 3.2 * m], [2.6 * m, 7, 1], 1); if (jacket) B.rod(place(fd, [0, -4, 0]), place(fd, [0, -22, 0]), 4.5 * m, 3.9 * m);
    const open = q.open?.[i] ?? false, hf = along(wr, d, add(mul(fd.z, 0.4), open ? [0, 0.2, 1] : [0, 0, 1])), hm = 0.62 + m * 0.42;
    B.layer("hand", 0.7, hf, s); hand(B, hf, open ? "open" : poseName === "point" && i ? "point" : "fist", s, hm);
    return hf;
  }) as [Frame, Frame];
  // Neck and head
  const hd = q.head ?? [0, 0, 0], neck = place(chest, [0, 13, -1.5]), head = turn(add(place(chest, [0, 23.5 + (H - 1) * 9, 1.5]), [0, fem ? -0.5 : 0, 0]), hd[0], hd[1] + (q.pitch ?? 0) * 0.3, -hd[2]);
  B.layer(jacket || !p.gear ? "neck" : "gorget", 1.6, chest).rod(place(chest, [0, 7, -2]), place(head, [0, -7, -2.5]), (fem ? 4.2 : 5.4) * Math.min(1.5, m), (fem ? 4 : 5) * Math.min(1.35, m)); if (!fem) for (const s of [-1, 1]) B.rod(place(chest, [s * 1.6, 9, 3.5]), place(head, [s * 5.4, -5, -1.5]), 1.3, 1.6);
  void neck; const hs = 1.07 * H, hf: Frame = { o: head.o, x: mul(head.x, 1), y: head.y, z: head.z };
  headOf(B, p, hf, hs, fem);
  if (p.cape) cape(B, chest, wide, m, poseName);
  if (p.skirt || p.chest === "coat") skirt(B, pelvis, legs, m, p.chest === "coat");
  if (p.chest === "coat" || p.chest === "collar") { B.layer("collar", 1.5, chest); for (const s of [-1, 1]) B.rod(place(chest, [s * 6.5, 14, -3]), place(chest, [s * 5.5, 9, 6.5]), 2, 1.6); }
  if (!p.skirt && !jacket && !civ) { B.layer("belt", 0.6, pelvis); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, c = (n: number): V => place(pelvis, [Math.sin(n) * 12 * (0.4 + m * 0.6), 5.5, Math.cos(n) * 8.8 * m]); B.rod(c(a), c(a + 0.53), 1.7, 1.7); } B.as("buckle").block(pelvis, [0, 5.5, 10 * m], [2.6, 2, 0.6], 0.8); }
  gearOnBody(B, p, hands, chest, m);
  // Tip the whole thing over if it's falling or flying, then stand it on the ground.
  if (spin) { const o = add(pelvis.o, [0, 10, 0]), c = Math.cos(spin), s = Math.sin(spin), rv = (v: V): V => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]], rp = (v: V) => add(o, rv(sub(v, o))), seen = new Set<Frame>(), rf = (f: Frame) => { if (seen.has(f)) return; seen.add(f); f.o = rp(f.o); f.x = rv(f.x); f.y = rv(f.y); f.z = rv(f.z); }; for (const z of B.solids) { z.a = rp(z.a); z.b = rp(z.b); z.c = rp(z.c); rf(z.f); rf(z.fr); } [pelvis, chest, head, hf, ...hands].forEach(rf); }
  const low = Math.min(...B.solids.filter((z) => z.part !== "cape" && z.part !== "held").map((z) => z.t === 0 ? Math.min(z.a[1] - z.ra, z.b[1] - z.rb) : z.c[1] - (z.t === 1 ? Math.hypot(z.r[0] * z.f.x[1], z.r[1] * z.f.y[1], z.r[2] * z.f.z[1]) : Math.abs(z.r[0] * z.f.x[1]) + Math.abs(z.r[1] * z.f.y[1]) + Math.abs(z.r[2] * z.f.z[1]) + z.ra))), up: V = [0, (q.air ?? 0) - low, 0], moved = new Set<Frame>(), mv = (f: Frame) => { if (!moved.has(f)) { moved.add(f); f.o = add(f.o, up); } };
  for (const z of B.solids) { z.a = add(z.a, up); z.b = add(z.b, up); z.c = add(z.c, up); mv(z.f); mv(z.fr); } [pelvis, chest, hf, ...hands].forEach(mv);
  return { body: B, head: hf, chest, pelvis, hands, m };
}
const lerpFrame = (a: Frame, b: Frame, k: number): Frame => { const y = norm(lerp(a.y, b.y, k)), z0 = lerp(a.z, b.z, k), z = norm(sub(z0, mul(y, y[0] * z0[0] + y[1] * z0[1] + y[2] * z0[2]))); return { o: lerp(a.o, b.o, k), y, z, x: cross(y, z) }; };

function hand(B: Body, f: Frame, how: string, s: number, k: number) {
  const P = (x: number, y: number, z: number): V => place(f, [x * k, y * k, z * k]);
  B.block({ ...f }, [0, -5 * k, 0], [3 * k, 3.4 * k, 1 * k], 1.1 * k);
  for (let i = 0; i < 4; i++) {
    const x = -3.1 + i * 2.08, len = [6.2, 7.4, 7, 5.4][s > 0 ? i : 3 - i];
    if (how === "open") { const sp = (i - 1.5) * 1.1; B.rod(P(x, -8.6, 0.2), P(x + sp * 0.8, -8.6 - len * 0.55, 1.2), 1.15 * k, 1 * k).rod(P(x + sp * 0.8, -8.6 - len * 0.55, 1.2), P(x + sp * 1.3, -8.6 - len, 2.6), 1 * k, 0.75 * k); }
    else if (how === "point" && i === (s > 0 ? 0 : 3)) B.rod(P(x, -8.6, 0.4), P(x, -17, 0.6), 1.15 * k, 0.8 * k);
    else B.rod(P(x, -8.6, 0), P(x, -10.4, 2.4), 1.3 * k, 1.25 * k).rod(P(x, -10.4, 2.4), P(x, -7.4, 4.3), 1.2 * k, 1.05 * k);
  }
  if (how === "open") B.rod(P(-s * 3.4, -3.4, 0.6), P(-s * 7, -8, 2.4), 1.5 * k, 1 * k); else B.rod(P(-s * 3.8, -3.6, 1.4), P(-s * 3.6, -7.6, 4), 1.5 * k, 1.3 * k).rod(P(-s * 3.6, -7.6, 4), P(-s * 0.4, -8.8, 5.4), 1.25 * k, 1.05 * k);
}

function headOf(B: Body, p: Person, f: Frame, k: number, fem: boolean) {
  const e = (x: number, y: number, z: number, r: V, cut = false) => B.egg(f, [x * k, y * k, z * k], [r[0] * k, r[1] * k, r[2] * k], cut), r = (a: V, b: V, ra: number, rb: number) => B.rod(place(f, mul(a, k)), place(f, mul(b, k)), ra * k, rb * k), box = (x: number, y: number, z: number, q: V, rd: number, cut = false) => B.block(f, [x * k, y * k, z * k], [q[0] * k, q[1] * k, q[2] * k], rd * k, cut);
  const g = p.gear, HF: Frame = { o: f.o, x: mul(f.x, 1 / k), y: mul(f.y, 1 / k), z: mul(f.z, 1 / k) };
  const face = () => {
    if (fem) {
      // A lighter skull: fuller cheeks, a small pointed chin, a short nose.
      B.layer("face", 1.8 * k, HF); e(0, 4.2, -1.2, [8, 9, 9.6]); e(0, -2.2, 2.4, [6.9, 7.2, 6.7]); B.k = 2.6 * k;
      for (const s of [-1, 1]) { r([s * 5.6, -3.2, 1], [s * 1.7, -8.8, 6.2], 2.2, 1.7); e(s * 4.2, -2.8, 5, [3, 2.6, 2.4]); B.k = 1.4 * k; r([s * 1.6, 2.9, 8.7], [s * 5.7, 3.1, 6.9], 0.5, 0.5); e(s * 8.1, -0.6, -0.6, [1, 2.6, 1.8]); }
      e(0, -9.2, 7.2, [1.9, 1.6, 1.7]); r([0, 1.2, 8.6], [0, -3.1, 10.5], 0.65, 0.9); e(0, -6.4, 7.7, [2.2, 1.4, 1.5]);
      B.k = 0.9 * k; for (const s of [-1, 1]) e(s * 3.4, 0.2, 10, [2.6, 1.6, 1.9], true); B.k = 0.3 * k; for (const s of [-1, 1]) e(s * 3.4, 0.1, 7, [2.05, 1.95, 1.9]); return;
    }
    B.layer("face", 1.5 * k, HF); const jw = fem ? 0.84 : p.jaw || (p.bulk ?? 1) > 1.1 ? 1.12 : 1;
    e(0, 4, -1, [8.2, 9.4, 9.8]); e(0, -3.6, 2.4, [6.9, 8.6, 6.9]); B.k = 2.4 * k;
    for (const s of [-1, 1]) { r([s * 6.4 * jw, -4.5, 0.5], [s * 2.6, -10.9, 6.2], 2.4, 2.1); e(s * 4.6, -2.7, 5.9, [2.6, 1.7, 2]); B.k = 1.3 * k; r([s * 1.4, 2.5, 9], [s * 5.8, 2.6, 6.9], fem ? 0.7 : 1.15, 0.8); e(s * 8.4, -0.8, -0.6, [1.1, 3, 2]); }
    e(0, -11, 7.3, [2.8 * jw, 1.8, 2]); r([0, 2, 8.8], [0, -4, 11.7], 0.95, fem ? 1.05 : 1.45); for (const s of [-1, 1]) e(s * 1.35, -4.3, 10, [0.85, 0.8, 1.1]);
    e(0, -7.6, 8.1, [2.7, 1.5, 1.5]); B.k = 0.9 * k; for (const s of [-1, 1]) e(s * 3.3, 0.1, 10.1, [2.5, 1.35, 1.9], true); B.k = 0.3 * k; for (const s of [-1, 1]) e(s * 3.3, 0, 7.05, [1.95, 1.7, 1.9]);
  };
  if (!g || ["cap", "skull", "thing", "groot", "fire", "horns", "antlers", "winged", "goggles", "vision", "thanos", "hulk", "goblin", "surfer", "ghost", "galactus", "wolverine"].includes(g)) face();
  if (["hulk", "thanos", "thing", "groot", "goblin"].includes(g ?? "")) { B.k = 1.6 * k; r([-6, 3, 8], [6, 3, 8], 1.8, 1.8); for (const s of [-1, 1]) r([s * 7, -6, 2], [s * 3, -12.5, 7], 2.6, 2.8); }
  if (!g && p.hair) hair(B, p, HF, r, e, fem);
  if (g === "hulk") { hair(B, { ...p, hair: "short" }, HF, r, e, false); }
  if (g === "winged" && p.hair) { B.layer("hair", 1.5, HF); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) r([s * 8, 0, 2 - i * 3], [s * (9.4 - i), -24 + i * 2, 1 - i * 2], 2.2, 0.8); }
  if (p.beard && p.beard !== "goatee" && p.beard !== "tache") { B.layer("beard", 1.3 * k, HF); const L = p.beard === "long" ? 9 : 0; for (const s of [-1, 1]) { r([s * 7.2, -3, 1], [s * 4.4, -10.5, 5.6], 1.3, 2); r([s * 4.4, -10.5, 5.6], [s * 1.4, -12.6 - L, 7.8], 2, 1.5); r([s * 0.4, -5.7, 10.1], [s * 3.4, -7.4, 8.6], 0.75, 0.7); } e(0, -11.8 - L * 0.4, 7.4, [3.4, 2.4 + L * 0.5, 2.4]); }
  if (p.specs) { B.layer("specs", 0.3, HF); for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const a = i * 0.6283, q = (n: number): V => [s * 3.4 + Math.cos(n) * 2.7, -0.1 + Math.sin(n) * 2, 10.4]; r(q(a), q(a + 0.6283), 0.32, 0.32); } for (const s of [-1, 1]) r([s * 6, 0.3, 10.2], [s * 8.8, 0.3, 0], 0.3, 0.3); r([-0.8, 0.4, 11], [0.8, 0.4, 11], 0.3, 0.3); }
  if (p.patch) { B.layer("patch", 0.4, HF); e(3.4, 0, 8.7, [2.7, 2.4, 1.5]); r([5.4, 1.4, 8.6], [8.6, 4.4, 0], 0.5, 0.5); r([1.2, 1.8, 9.9], [-7, 7.6, 4], 0.5, 0.5); }
  if (g === "iron" || g === "war") { B.layer("helm", 1.1 * k, HF); e(0, 2.8, -1, [8.9, 9.8, 10.2]); r([0, 0, -1.5], [0, -8, -0.6], 8.4, 7.6); B.layer("faceplate", 1.4 * k, HF); e(0, 1.6, 1.6, [7.7, 9.4, 9.4]); r([0, -3, 2.8], [0, -8.4, 4], 6.7, 5.2); box(0, -8.4, 6.4, [2.6, 2.4, 2.2], 1.5); for (const s of [-1, 1]) { B.k = 0.5 * k; box(s * 3.6, 0.3, 11.4, [2.1, 0.45, 1.7], 0.25, true); } B.layer("helm", 0.6, HF); for (const s of [-1, 1]) r([s * 8, -1.5, -0.6], [s * 9.1, -1.5, -0.6], 2.5, 2.2); if (g === "war") box(0, 11, 0, [1.2, 2, 8], 0.6); }
  if (g === "robot") { B.layer("helm", 0.7 * k, HF); r([0, 4, -0.4], [0, -9, 0], 10, 9.6); box(0, -3, 4, [6.4, 8, 5], 1.4); B.k = 0.5 * k; box(0, 1.2, 11, [5.2, 0.9, 2.4], 0.35, true); for (let i = -2; i <= 2; i++) box(i * 1.6, -7.4, 11, [0.32, 2, 2], 0.15, true); B.layer("lamp", 0.2, HF); box(0, 1.2, 7.8, [5, 0.9, 1], 0.2); }
  if (g === "cap") { B.layer("cowl", 0.9 * k, HF); e(0, 4.6, -1.4, [8.7, 9.7, 10.2]); for (const s of [-1, 1]) r([s * 7.6, -1, 0.4], [s * 6.2, -8.6, 1.4], 1.5, 1.1); }
  if (g === "wolverine") { B.layer("cowl", 0.9 * k, HF); e(0, 4.6, -1.4, [8.7, 9.7, 10.2]); for (const s of [-1, 1]) { r([s * 6, 3, 6], [s * 10, 10, -1], 1.8, 2); r([s * 10, 10, -1], [s * 13, 19, -7], 2, 0.4); } }
  if (["spider", "deadpool", "panther", "ant"].includes(g ?? "")) { B.layer("mask", 1.6 * k, HF); e(0, 3.4, -1, [8.3, 9.8, 9.9]); e(0, -3.8, 2.2, [6.7, 8.8, 7.2]); for (const s of [-1, 1]) r([s * 5.4, -5, 1], [s * 1.8, -11, 5.4], 2.2, 2); r([0, 1.5, 8.6], [0, -3.4, 9.6], 0.7, 0.9); B.k = 1.2 * k; for (const s of [-1, 1]) e(s * 3.4, 0.5, 10.6, [2.6, 1.5, 1.7], true); }
  if (g === "panther") { B.k = 0.8 * k; for (const s of [-1, 1]) r([s * 5.4, 9.6, -1], [s * 6.6, 15, -2], 2, 0.4); }
  if (g === "ant") { B.layer("lens", 0.5 * k, HF); for (const s of [-1, 1]) e(s * 3.7, 0.9, 7.6, [3, 2.5, 2.4]); B.layer("jaw", 0.5 * k, HF); box(0, -7.2, 6.6, [2.6, 2.6, 2.2], 1); for (const s of [-1, 1]) r([s * 3, -5, 7.4], [s * 6.4, -3, 2], 1.1, 1.1); B.layer("rodd", 0.4, HF); for (const s of [-1, 1]) { r([s * 5.4, 9, 2], [s * 8.4, 17, 0], 0.7, 0.5); r([s * 8.4, 17, 0], [s * 11, 20, 3], 0.5, 0.7); } }
  if (g === "rocket") { B.layer("mask", 1.6 * k, HF); e(0, 3, -1, [9.6, 9, 9]); e(0, -2.4, 4, [7, 6, 6.4]); r([0, -2, 8], [0, -4, 14.6], 3.6, 1.7); for (const s of [-1, 1]) { r([s * 6.4, 8, -1], [s * 9.6, 15, -2], 3, 1); r([s * 6.4, -2, 3], [s * 11.4, -4.6, 0], 3, 0.6); } B.layer("nose", 0.4, HF); e(0, -2.9, 16.2, [1.5, 1.2, 1]); }
  if (g === "goblin") { B.k = 0.9 * k; B.layer("face", 1 * k, HF); for (const s of [-1, 1]) r([s * 8, 1, -1], [s * 14.6, 7, -4], 1.9, 0.4); if ((p.mask ?? [])[1] !== "#f2f2f2") { B.layer("hood", 1.4 * k, HF); e(0, 6, -2.6, [9.3, 9.4, 9.6]); r([0, 12, -5], [4, 15, -14], 5, 2); r([4, 15, -14], [7, 8, -20], 2, 1); } }
  if (g === "doom") { B.layer("faceplate", 0.9 * k, HF); e(0, 2, 0, [8, 10, 9.4]); r([0, -3, 1.8], [0, -9, 3.4], 6.6, 5); r([0, 2, 8.8], [0, -3.6, 10.4], 1, 1.2); B.k = 0.5 * k; for (const s of [-1, 1]) box(s * 3.4, 0.7, 10.6, [1.9, 0.9, 2.2], 0.25, true); box(0, -7.6, 9.4, [2.6, 0.7, 2], 0.2, true); B.layer("hood", 2 * k, HF); for (let i = 0; i <= 14; i++) { const a = -0.5 + (i / 14) * 4.14, c = Math.cos(a), sn = Math.sin(a); r([c * 9.6, sn * 11 + 1, 4.6], [c * 8, sn * 9 + 2, -6], 2.1, 3.4); } for (const s of [-1, 1]) r([s * 9, -4, 3.6], [s * 13, -15, 1], 2.6, 4); }
  if (g === "ghost") { B.layer("mask", 1.4 * k, HF); e(0, 1.4, -0.4, [8, 11, 9.6]); B.layer("lens", 0.4 * k, HF); for (const s of [-1, 1]) e(s * 3.4, 0.8, 7.6, [2.2, 2.1, 2.2]); B.layer("hood", 2 * k, HF); for (let i = 0; i <= 14; i++) { const a = -0.4 + (i / 14) * 3.94; r([Math.cos(a) * 9.4, Math.sin(a) * 11 + 1, 5], [Math.cos(a) * 8, Math.sin(a) * 9 + 2, -6], 1.8, 3.2); } }
  if (g === "dome") { B.layer("glass", 0.5, HF); e(0, 2, 0, [13, 14.4, 13]); B.layer("faceplate", 0.8, HF); for (let i = 0; i < 14; i++) { const a = i * 0.4488; r([Math.cos(a) * 9.6, -10, Math.sin(a) * 9.6], [Math.cos(a + 0.45) * 9.6, -10, Math.sin(a + 0.45) * 9.6], 1.6, 1.6); } }
  if (g === "fire") { B.layer("flame", 2.4 * k, HF); e(0, 6, -3, [8.4, 9, 8.6]); for (let i = 0; i < 11; i++) { const x = -7.5 + i * 1.5, u = 1 - Math.abs(x) / 10; r([x, 8, -1 - (i % 3) * 2], [x * 0.7 + (i % 2 ? 2 : -2), 14 + u * 9 + (i % 3) * 2.6, -3 - (i % 3) * 2], 2.8, 0.3); } }
  if (g === "groot") { B.layer("hair", 1.2 * k, HF); for (let i = 0; i < 9; i++) { const x = -7 + i * 1.75; r([x, 8, (i % 3) * 2 - 4], [x * 1.16, 14.6 + (i % 4) * 2.2, (i % 3) * 2 - 5], 1.7, 0.7); } }
  if (g === "horns") { B.layer("crown", 1.1 * k, HF); e(0, 6, -1.8, [9, 8.8, 10]); for (const s of [-1, 1]) r([s * 8, 3, 1], [s * 7.4, -5, 2.4], 1.4, 0.8); r([0, 10, 7], [0, 4, 9.6], 1.4, 0.6); B.layer("crown", 1 * k, HF); const H: V[] = [[4.6, 10, 5], [8, 16, 9], [9.4, 24, 8], [7.6, 32, 2], [4.4, 37, -5]]; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) r([s * H[i][0], H[i][1], H[i][2]], [s * H[i + 1][0], H[i + 1][1], H[i + 1][2]], 2.5 - i * 0.55, 1.95 - i * 0.55); }
  if (g === "winged") { B.layer("crown", 1.1 * k, HF); e(0, 5.6, -1.6, [9, 9, 10.2]); for (const s of [-1, 1]) r([s * 8, 3, 1], [s * 7, -6, 3], 1.5, 0.9); r([0, 9, 7.6], [0, 1, 10.6], 1.2, 0.6); if (p.mask?.[0] !== "#1d1f2c") { B.layer("wing", 0.6 * k, HF); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) r([s * 9.2, 2 + i * 1.6, 1 - i], [s * (12 + i), 12 + i * 3.4, -5 - i * 2], 1.2, 0.4); } }
  if (g === "antlers") { B.layer("crown", 1.2 * k, HF); e(0, 5.4, -1.8, [9, 9, 10]); for (const s of [-1, 1]) { r([s * 8, 3, 1], [s * 6.6, -6, 4], 1.4, 0.4); for (let i = 0; i < 6; i++) { const a = 0.24 + i * 0.3, L = 27 - Math.abs(i - 2) * 3; r([s * Math.sin(a) * 7, 8 + Math.cos(a) * 5, 1 - i], [s * Math.sin(a) * L * 0.8, 10 + Math.cos(a) * L * 0.7, 1 - i * 2], 1.5, 0.95); r([s * Math.sin(a) * L * 0.8, 10 + Math.cos(a) * L * 0.7, 1 - i * 2], [s * Math.sin(a * 0.86) * L * 1.1, 12 + Math.cos(a * 0.8) * L * 1.15, -2 - i * 3], 0.95, 0.15); } } }
  if (g === "goggles") { hair(B, { ...p, hair: p.hair ?? "buzz", hairs: p.hairs || "#231d2b" }, HF, r, e, fem); B.layer("lens", 0.6 * k, HF); r([-4, 0.5, 8.4], [4, 0.5, 8.4], 2, 2); for (const s of [-1, 1]) r([s * 5.6, 0.6, 7], [s * 8.8, 1, -1], 1, 0.9); }
  if (g === "ultron") { B.layer("faceplate", 0.8 * k, HF); e(0, 3, -0.6, [8.4, 10, 9.8]); r([0, -3, 1.8], [0, -9.6, 3.8], 6.2, 4.4); for (const s of [-1, 1]) { r([s * 5.6, -1, 6], [s * 3, -10, 7.4], 1.3, 1.2); r([s * 7.6, 4, 0], [s * 9.4, 14, -5], 1.6, 0.3); } B.k = 0.4 * k; for (const s of [-1, 1]) box(s * 3.2, 0.7, 10.6, [1.8, 0.5, 2.6], 0.3, true); box(0, -7, 10.2, [2.9, 0.9, 2.6], 0.25, true); B.layer("lamp", 0.2, HF); box(0, 0.7, 6.6, [5.4, 0.9, 1], 0.2); box(0, -7, 6.6, [3, 1, 1], 0.2); }
  if (g === "galactus") { B.layer("crown", 1 * k, HF); e(0, 5.4, -1.4, [9.6, 9.6, 10.4]); for (const s of [-1, 1]) { box(s * 9, -2, 1, [1, 7, 4], 1); box(s * 13, 9, -1, [4.4, 1.6, 1.8], 0.6); box(s * 16.4, 15, -1, [1.4, 7, 1.8], 0.6); } box(0, 14, 6, [1.6, 5, 1.6], 0.6); }
  if (g === "vision") { B.layer("gem", 0.3, HF); e(0, 5.4, 9, [1.1, 1.6, 1]); }
  if (p.crown) { B.layer("gold", 0.6 * k, HF); for (let i = 0; i < 14; i++) { const a = i * 0.4488, c = (n: number): V => [Math.cos(n) * 9, 8.6, Math.sin(n) * 9.6 - 1.6]; r(c(a), c(a + 0.45), 1.1, 1.1); const q = c(a); r(q, [q[0] * 1.08, 13 + (Math.sin(a) > 0.8 ? 5 : i % 2 ? 0 : 2.4), q[2] * 1.06], 0.9, 0.25); } }
  if (g === "star") { B.layer("helm", 1.2 * k, HF); e(0, 3.6, -0.8, [9.4, 10.2, 11]); B.layer("wrap", 1.6 * k, HF); e(0, -5, 2, [7.6, 8.4, 8]); B.layer("lens", 0.5 * k, HF); r([-3.6, 0.4, 8.6], [3.6, 0.4, 8.6], 2.3, 2.3); }
}

function hair(B: Body, p: Person, HF: Frame, r: (a: V, b: V, ra: number, rb: number) => unknown, e: (x: number, y: number, z: number, r: V, cut?: boolean) => unknown, fem: boolean) {
  const h = p.hair!, n = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
  if (h === "buzz") { B.layer("hair", 1, HF); e(0, 5, -1.7, [8.5, 9, 9.5]); return; }
  B.layer("hair", 1.5, HF); e(0, 5, -2.6, [8.8, 9, 9.6]);
  for (const s of [-1, 1]) r([s * 8.2, 4, 1.4], [s * 8.2, -1.6, 1.6], 1.3, 0.8);
  if (["long", "bob", "braids", "pony", "bun"].includes(h)) {
    // Parted at one side, swept round the forehead, then falling in waves.
    const px = 2.4, back = h === "pony" || h === "bun";
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const o = i * 1.5; r([px + s * 0.4, 13.2 - i * 0.5, 5.4 - i * 3], [s * (7.6 + (s < 0 ? 0.6 : 0)), 7.4 + i * 0.6, 5.6 - i * 2.8], 1.9, 2); r([s * (7.6 + (s < 0 ? 0.6 : 0)), 7.4 + i * 0.6, 5.6 - i * 2.8], back ? [s * 6.4, 5 + o * 0.4, -8] : [s * 9.2, 0, 3.2 - i * 2.6], 2, 1.8); }
    if (!back) { const L = h === "bob" ? -11 : fem ? -25 : -17; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const z = 4 - i * 2.2, w = Math.sin(i * 1.7 + s) * 0.9, m1: V = [s * (10 + i * 0.12) + w, L * 0.36, z * 0.8 - 0.6], m2: V = [s * (8.8 - i * 0.3) - w, L * 0.7, z * 0.7 + 0.8]; r([s * 9.2, 1, z * 0.86], m1, 1.9, 2.3); r(m1, m2, 2.3, 2.1); r(m2, [s * (9.4 - i * 0.9) + w, L + i * 0.8, z * 0.6 + 0.4], 2.1, 0.6); } for (let i = -2; i <= 2; i++) r([i * 3.4, 4, -9], [i * 4, L, -8], 3.2, 1.8); }
    if (h === "pony") { r([0, 7, -11], [3, -4, -15], 2.6, 3); r([3, -4, -15], [6, -17, -12], 3, 0.8); } if (h === "bun") e(0, 13, -7, [4.4, 4, 4.4]);
    return;
  }
  // Locks sweep back from the hairline, each a little different.
  const lift = h === "spiky" ? 2.6 : h === "slick" || h === "bun" || h === "pony" ? 0.4 : h === "curly" || h === "afro" ? 1.8 : 2.2;
  for (let i = 0; i < 9; i++) { const x = -7 + i * 1.75, a = n(i), u = 1 - Math.abs(x) / 11, side = h === "side" || h === "short" ? 1.8 : 0; r([x * 0.94, 7 + u * 2.4, 6.2 + u * 2], [x * 1.02 + side + (a - 0.5) * 2, 11.2 + u * 2.6 + lift * (0.6 + a * 0.6), 2 + u * 1.5 - (h === "slick" ? 3 : 0) + (h === "spiky" ? a * 4 : 0)], 1.6, h === "spiky" ? 0.5 : 1.3); r([x, 11 + u * 1.6, 0], [x * 0.95 + (a - 0.5) * 3, 9.6 + u * 2 + lift * a * 0.8, -8], 2, 1.2); }
  if (h === "curly" || h === "afro") for (let i = 0; i < 26; i++) { const a = n(i) * 6.283, t = 0.2 + n(i + 40) * 1.2, R = h === "afro" ? 12 : 9.6; e(Math.cos(a) * Math.sin(t) * R, 5 + Math.cos(t) * R, -2 + Math.sin(a) * Math.sin(t) * R, [2.6, 2.4, 2.6]); }
}

function cape(B: Body, c: Frame, wide: number, m: number, pose: string) {
  B.layer("cape", 4, c); const N = 37, blow = ["run", "fly", "punch", "cast", "fall"].includes(pose) ? 1 : 0.35;
  for (let i = 0; i < N; i++) { const t = i / (N - 1) - 0.5, top = place(c, [t * wide * 1.9, 7 - Math.abs(t) * 5, -7 * m]), z = Math.sin(i * 1.15) * 3.8, mid = add(top, [t * 34 - 10 * blow, -52, -14 - 12 * blow + z]), end = add(mid, [t * 26 - 34 * blow, -56 + 14 * blow + Math.sin(i * 0.7) * 5, -6 - 14 * blow + z * 1.6]); B.rod(top, mid, 1.6, 2).rod(mid, end, 2, 2.2); }
  B.layer("cape", 1.8, c); for (const s of [-1, 1]) B.rod(place(c, [s * 2, 5.5, 8.5 * m]), place(c, [s * wide * 0.9, 9, -1]), 2.2, 3.4).rod(place(c, [s * wide * 0.9, 9, -1]), place(c, [s * 6, 10, -7]), 3.4, 3);
}
function skirt(B: Body, p: Frame, legs: { hip: V; knee: V; foot: V }[], m: number, coat: boolean) {
  if (!coat) {
    // One piece of cloth: folds all the way round, spread evenly between the two legs.
    B.layer("skirt", 2.6, p); const n = 64, by = (q: "hip" | "knee" | "foot", a: number, out: number): V => { const [l, r] = legs[0][q][0] < legs[1][q][0] ? [legs[0][q], legs[1][q]] : [legs[1][q], legs[0][q]]; return add(lerp(l, r, (Math.sin(a) + 1) / 2), [Math.sin(a) * out, 0, Math.cos(a) * out]); };
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, f = Math.cos(a * 9 + 0.6), sag = 0.55 + 0.45 * Math.abs(Math.sin(a)); const top = place(p, [Math.sin(a) * (10.6 * m + f * 0.7), 5, Math.cos(a) * (7.6 * m + f * 0.7)]), knee = add(by("knee", a, 5.6 + f * 1.7), [0, 0, Math.cos(a) * (sag - 1) * 5]), end = add(lerp(by("knee", a, 6.4 + f * 2.6), by("foot", a, 6.4 + f * 2.6), 0.88), [0, 0, Math.cos(a) * (sag * 5)]); B.rod(top, knee, 2.4, 2.4).rod(knee, end, 2.4, 2.1); }
    return;
  }
  B.layer("coat", 4.5, p); const n = 30;
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + 0.22; if (Math.cos(a) > 0.72) continue; const top = place(p, [Math.sin(a) * 12.4 * m, 5, Math.cos(a) * 8.8 * m]), leg = legs[Math.sin(a) < 0 ? 0 : 1], knee = add(lerp(leg.hip, leg.knee, 1), [Math.sin(a) * 9.5, 2, Math.cos(a) * 10]), end = add(lerp(leg.knee, leg.foot, 0.35), [Math.sin(a) * 14, 0, Math.cos(a) * 14 + (i % 3) * 1.6]); B.rod(top, knee, 2.4, 2.2).rod(knee, end, 2.2, 1.7); }
}
function gearOnBody(B: Body, p: Person, hands: [Frame, Frame], chest: Frame, m: number) {
  if (p.chest === "reactor") { B.layer("reactor", 0.3, chest).rod(place(chest, [0, 1.5, (p.gear ? 11.4 : 9.4) * m]), place(chest, [0, 1.5, (p.gear ? 12.6 : 10.4) * m]), 3.3, 3.1); }
  // Glowing hands, claws, shields, weapons and wings.
  const R = hands[1], L = hands[0], at = (f: Frame, x: number, y: number, z: number): V => place(f, [x, y, z]);
  if (p.claws) for (const h of hands) { B.layer("blade", 0.2, h); const n = p.gear === "wolverine" ? 3 : 4, len = p.gear === "wolverine" ? 33 : 17; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 2.3; B.rod(at(h, x, -8, 2.4), at(h, x * 1.15, -8 - len, 3.4), 0.75, 0.12); } }
  if (p.holds === "shield") { const f: Frame = { o: add(L.o, [-3, -4, 8]), ...((): Omit<Frame, "o"> => { const z = norm([-0.42, 0.14, 0.9]), y = norm(sub([0, 1, 0], mul(z, z[1]))); return { z, y, x: cross(y, z) }; })() }; B.layer("held", 0.5, f); B.egg(f, [0, 0, 0], [22, 22, 4.4]); }
  else if (p.holds) {
    const up = norm(add(mul(R.z, 0.86), [0.16, 0.5, 0.1])), f = along(at(R, 0, -7.4, 2.6), mul(up, -1), R.x);
    B.layer("grip", 0.4, f);
    if (p.holds === "hammer") { B.rod(at(f, 0, -7, 0), at(f, 0, 25, 0), 1.3, 1.3); B.layer("held", 0.6, f).block(f, [0, 30, 0], [11.4, 6.4, 6.2], 1.5); }
    if (p.holds === "axe") { B.rod(at(f, 0, -26, 0), at(f, 0, 38, 0), 1.5, 1.6); B.layer("held", 0.6, f).block(f, [-5, 32, 0], [5, 4.6, 3.4], 1); for (let i = 0; i < 9; i++) { const a = -0.85 + i * 0.21; B.rod(at(f, 3, 32, 0), at(f, 3 + Math.cos(a) * 19, 32 + Math.sin(a) * 19, 0), 3, 0.5); } }
    if (p.holds === "sword") { B.rod(at(f, 0, -9, 0), at(f, 0, 7, 0), 1.2, 1.2); B.layer("gold", 0.4, f).rod(at(f, -7, 8, 0), at(f, 7, 8, 0), 1.3, 1.3); B.layer("held", 0.3, f).block(f, [0, 42, 0], [2.6, 32, 0.5], 0.3); B.rod(at(f, 0, 74, 0), at(f, 0, 82, 0), 2.6, 0.2); }
    if (p.holds === "spear") { B.rod(at(f, 0, -70, 0), at(f, 0, 62, 0), 1.2, 1.2); B.layer("held", 0.6, f).rod(at(f, 0, 62, 0), at(f, 0, 90, 0), 4, 0.2).rod(at(f, 0, 64, 0), at(f, 9, 76, 0), 1.8, 0.4).rod(at(f, 0, 64, 0), at(f, -9, 76, 0), 1.8, 0.4); }
  }
  if (p.wings) { B.layer("wing", 0.8, chest); for (const s of [-1, 1]) { const root = at(chest, s * 6, 2, -10 * m), elbow = at(chest, s * 48, 34, -22); B.rod(root, elbow, 2.6, 2); for (let i = 0; i < 8; i++) { const t = i / 7, from = add(root, mul(sub(elbow, root), 0.24 + t * 0.76)); B.rod(from, at(chest, s * (40 + t * 66), -34 + t * t * 70, -26 - t * 6), 2.8, 0.6); } } }
}
