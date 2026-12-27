import * as THREE from "three";

/**
 * The armour, built from curved plates laid over lofted limbs.
 * A loft is a stack of rounded cross-sections; a plate is a patch of that surface,
 * raised and bevelled so its edges catch the light. About 8 units tall, feet at 0.
 */
type Section = { y: number; x?: number; z?: number; w: number; d: number; e?: number };
type Loft = Section[];
type Tone = "main" | "trim" | "dark" | "glow";
type PlateSpec = {
  part: string;
  loft: Loft;
  /** Angles in degrees: 90 faces forward, 0 is the figure's outer side. */
  a: [number, number];
  y: [number, number];
  tone: Tone;
  raise?: number;
  /** Shift the lower and upper edges across the plate, start to end: [low0, low1, high0, high1]. */
  skew?: [number, number, number, number];
  /** Cut the corners by this much of the plate's size. */
  cut?: number;
};
export type Plate = { group: THREE.Group; mesh: THREE.Mesh; lines: THREE.LineSegments; part: string; tone: Tone; out: THREE.Vector3; spin: number };

const lerp = THREE.MathUtils.lerp;
const smooth = (t: number) => t * t * (3 - 2 * t);

function sectionAt(loft: Loft, y: number): Required<Section> {
  let i = 0;
  while (i < loft.length - 2 && y > loft[i + 1].y) i++;
  const p = loft[i], q = loft[i + 1];
  const t = smooth(THREE.MathUtils.clamp((y - p.y) / (q.y - p.y), 0, 1));
  return { y, x: lerp(p.x ?? 0, q.x ?? 0, t), z: lerp(p.z ?? 0, q.z ?? 0, t), w: lerp(p.w, q.w, t), d: lerp(p.d, q.d, t), e: lerp(p.e ?? 2.3, q.e ?? 2.3, t) };
}

function pointOn(loft: Loft, deg: number, y: number, raise: number, out: THREE.Vector3) {
  const s = sectionAt(loft, y);
  const t = THREE.MathUtils.degToRad(deg), c = Math.cos(t), n = Math.sin(t);
  const px = Math.sign(c) * Math.abs(c) ** (2 / s.e), pz = Math.sign(n) * Math.abs(n) ** (2 / s.e);
  const len = Math.hypot(px / s.w, pz / s.d) || 1;
  return out.set(s.x + s.w * px + (raise * px) / s.w / len, y, s.z + s.d * pz + (raise * pz) / s.d / len);
}

/** Parameter steps with tight rows near both ends, which become the bevel. */
function steps(n: number, bevel: number) {
  const inner = Array.from({ length: n + 1 }, (_, i) => bevel + (1 - 2 * bevel) * (i / n));
  return [0, 0, bevel * 0.35, ...inner, 1 - bevel * 0.35, 1, 1];
}

function plateGeometry({ loft, a, y, raise = 0.05, skew = [0, 0, 0, 0], cut = 0 }: PlateSpec) {
  const arc = (Math.abs(a[1] - a[0]) / 360) * Math.PI * 2 * sectionAt(loft, (y[0] + y[1]) / 2).w;
  const tall = y[1] - y[0];
  const us = steps(Math.max(6, Math.round(arc / 0.07)), Math.min(0.2, 0.022 / Math.max(arc, 0.05)));
  const vs = steps(Math.max(6, Math.round(tall / 0.07)), Math.min(0.2, 0.022 / tall));
  const nu = us.length, nv = vs.length;
  const pos: number[] = [], index: number[] = [];
  const p = new THREE.Vector3();
  const height = (i: number, n: number) => (i === 0 || i === n - 1 ? -0.05 : i === 1 || i === n - 2 ? 0 : i === 2 || i === n - 3 ? raise * 0.75 : raise);
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      let u = us[i];
      const v = vs[j];
      if (cut) {
        const edge = Math.max(0, cut - Math.min(v, 1 - v)) ;
        u = lerp(edge, 1 - edge, u);
      }
      const low = y[0] + lerp(skew[0], skew[1], u), high = y[1] + lerp(skew[2], skew[3], u);
      pointOn(loft, lerp(a[0], a[1], u), lerp(low, high, v), Math.min(height(i, nu), height(j, nv)), p);
      pos.push(p.x, p.y, p.z);
      if (i && j) {
        const k = j * nu + i;
        index.push(k, k - 1, k - nu - 1, k, k - nu - 1, k - nu);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  // Winding depends on the sweep direction, so make sure the plate faces outwards.
  const mid = (Math.floor(nv / 2) * nu + Math.floor(nu / 2)) * 3;
  const s = sectionAt(loft, (y[0] + y[1]) / 2);
  const nrm = g.getAttribute("normal");
  if (nrm.array[mid] * (pos[mid] - s.x) + nrm.array[mid + 2] * (pos[mid + 2] - s.z) < 0) {
    for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
    g.setIndex(index);
    g.computeVertexNormals();
  }
  // Outline for the blueprint: the plate's own border.
  const border: number[] = [];
  const at = (i: number, j: number) => { const k = (j * nu + i) * 3; border.push(pos[k], pos[k + 1], pos[k + 2]); };
  for (let i = 3; i < nu - 3; i++) { at(i - 1, 2); at(i, 2); at(i - 1, nv - 3); at(i, nv - 3); }
  for (let j = 3; j < nv - 2; j++) { at(2, j - 1); at(2, j); at(nu - 3, j - 1); at(nu - 3, j); }
  const lines = new THREE.BufferGeometry();
  lines.setAttribute("position", new THREE.Float32BufferAttribute(border, 3));
  return { g, lines };
}

const torso: Loft = [
  { y: 3.72, w: 0.3, d: 0.36 }, { y: 4.05, w: 0.62, d: 0.45 }, { y: 4.4, w: 0.66, d: 0.45 }, { y: 4.78, w: 0.55, d: 0.39, e: 2.5 },
  { y: 5.15, w: 0.66, d: 0.44, e: 2.5 }, { y: 5.6, w: 0.9, d: 0.56, e: 2.6 }, { y: 6.05, w: 1.04, d: 0.6, e: 2.6 }, { y: 6.4, w: 0.93, d: 0.5, e: 2.5 }, { y: 6.62, w: 0.5, d: 0.36 }, { y: 6.75, w: 0.3, d: 0.3 },
];
const neck: Loft = [{ y: 6.45, w: 0.31, d: 0.31 }, { y: 7.0, z: 0.03, w: 0.27, d: 0.28 }];
const head: Loft = [
  { y: 6.78, z: 0.1, w: 0.2, d: 0.27, e: 2.6 }, { y: 6.95, z: 0.07, w: 0.33, d: 0.39, e: 2.6 }, { y: 7.2, z: 0.04, w: 0.405, d: 0.46, e: 2.5 }, { y: 7.5, z: 0.02, w: 0.425, d: 0.49, e: 2.4 },
  { y: 7.75, w: 0.4, d: 0.46, e: 2.3 }, { y: 7.95, z: -0.02, w: 0.28, d: 0.33, e: 2.1 }, { y: 8.05, z: -0.03, w: 0.06, d: 0.08, e: 2 },
];
const arm: Loft = [
  { y: 3.3, x: 1.62, z: 0.14, w: 0.13, d: 0.2 }, { y: 3.62, x: 1.61, z: 0.11, w: 0.19, d: 0.27 }, { y: 3.95, x: 1.58, z: 0.08, w: 0.17, d: 0.22 }, { y: 4.1, x: 1.56, z: 0.06, w: 0.16, d: 0.18 },
  { y: 4.55, x: 1.5, z: 0.03, w: 0.24, d: 0.26 }, { y: 4.85, x: 1.45, w: 0.24, d: 0.26 }, { y: 5.05, x: 1.42, w: 0.18, d: 0.2 }, { y: 5.4, x: 1.36, w: 0.23, d: 0.26 }, { y: 5.75, x: 1.3, w: 0.22, d: 0.25 }, { y: 6.1, x: 1.24, w: 0.14, d: 0.18 },
];
const pauldron: Loft = [{ y: 5.52, x: 1.36, w: 0.3, d: 0.36 }, { y: 5.8, x: 1.32, w: 0.39, d: 0.45 }, { y: 6.1, x: 1.26, w: 0.39, d: 0.45 }, { y: 6.36, x: 1.18, w: 0.26, d: 0.32 }, { y: 6.48, x: 1.12, w: 0.06, d: 0.09 }];
const leg: Loft = [
  { y: 0.45, x: 0.5, z: -0.02, w: 0.17, d: 0.2 }, { y: 0.9, x: 0.49, z: -0.04, w: 0.23, d: 0.26 }, { y: 1.45, x: 0.47, z: -0.06, w: 0.29, d: 0.33 }, { y: 1.85, x: 0.45, z: -0.02, w: 0.24, d: 0.27 },
  { y: 2.15, x: 0.44, z: 0.03, w: 0.26, d: 0.3 }, { y: 2.5, x: 0.42, z: 0.03, w: 0.28, d: 0.32 }, { y: 3.2, x: 0.4, z: 0.02, w: 0.36, d: 0.4 }, { y: 3.8, x: 0.38, w: 0.37, d: 0.42 }, { y: 4.15, x: 0.36, w: 0.3, d: 0.38 },
];
const foot: Loft = [{ y: 0, x: 0.52, z: 0.16, w: 0.24, d: 0.52, e: 2.8 }, { y: 0.14, x: 0.52, z: 0.15, w: 0.235, d: 0.5, e: 2.7 }, { y: 0.32, x: 0.51, z: 0.04, w: 0.21, d: 0.32, e: 2.4 }, { y: 0.55, x: 0.5, z: -0.02, w: 0.2, d: 0.23, e: 2.2 }];

const centre: PlateSpec[] = [
  { part: "hips", loft: torso, a: [58, 122], y: [3.76, 4.5], tone: "main", cut: 0.2 },
  { part: "hips", loft: torso, a: [-8, 54], y: [4.04, 4.52], tone: "main", skew: [0.12, 0, 0, 0] }, { part: "hips", loft: torso, a: [126, 188], y: [4.04, 4.52], tone: "main", skew: [0, 0.12, 0, 0] },
  { part: "hips", loft: torso, a: [195, 268], y: [4.0, 4.52], tone: "main" }, { part: "hips", loft: torso, a: [272, 345], y: [4.0, 4.52], tone: "main" },
  { part: "abs-3", loft: torso, a: [60, 120], y: [4.56, 4.76], tone: "trim" }, { part: "abs-3", loft: torso, a: [5, 56], y: [4.56, 4.92], tone: "main", skew: [0, 0, 0.08, 0] }, { part: "abs-3", loft: torso, a: [124, 175], y: [4.56, 4.92], tone: "main", skew: [0, 0, 0, 0.08] },
  { part: "abs-2", loft: torso, a: [58, 122], y: [4.8, 5.01], tone: "trim" }, { part: "abs-2", loft: torso, a: [185, 268], y: [4.56, 5.2], tone: "main" }, { part: "abs-2", loft: torso, a: [272, 355], y: [4.56, 5.2], tone: "main" },
  { part: "abs-1", loft: torso, a: [56, 124], y: [5.05, 5.3], tone: "trim" }, { part: "abs-1", loft: torso, a: [2, 52], y: [5.02, 5.46], tone: "main", skew: [0.04, -0.04, 0.02, -0.1] }, { part: "abs-1", loft: torso, a: [128, 178], y: [5.02, 5.46], tone: "main", skew: [-0.04, 0.04, -0.1, 0.02] },
  { part: "chest", loft: torso, a: [16, 73], y: [5.52, 6.32], tone: "main", raise: 0.085, skew: [0.06, -0.08, 0.05, 0.03], cut: 0.1 }, { part: "chest", loft: torso, a: [107, 164], y: [5.52, 6.32], tone: "main", raise: 0.085, skew: [-0.08, 0.06, 0.03, 0.05], cut: 0.1 },
  { part: "chest", loft: torso, a: [75.5, 104.5], y: [5.72, 6.4], tone: "main", raise: 0.045, cut: 0.06 }, { part: "chest", loft: torso, a: [74, 106], y: [6.44, 6.6], tone: "main", raise: 0.05 }, { part: "chest", loft: torso, a: [74, 106], y: [5.36, 5.68], tone: "main", raise: 0.075, cut: 0.14 },
  { part: "chest", loft: torso, a: [20, 72], y: [6.38, 6.58], tone: "trim", raise: 0.05 }, { part: "chest", loft: torso, a: [108, 160], y: [6.38, 6.58], tone: "trim", raise: 0.05 },
  { part: "chest", loft: torso, a: [184, 267], y: [5.25, 6.5], tone: "main", raise: 0.07, cut: 0.08 }, { part: "chest", loft: torso, a: [273, 356], y: [5.25, 6.5], tone: "main", raise: 0.07, cut: 0.08 },
  { part: "neck", loft: neck, a: [0, 360], y: [6.5, 6.58], tone: "dark", raise: 0.03 }, { part: "neck", loft: neck, a: [0, 360], y: [6.62, 6.7], tone: "dark", raise: 0.03 }, { part: "neck", loft: neck, a: [0, 360], y: [6.74, 6.82], tone: "dark", raise: 0.03 },
  // helmet: crown, two sides, back, jaw
  { part: "skull", loft: head, a: [52, 128], y: [7.66, 8.03], tone: "main", raise: 0.035 }, { part: "skull", loft: head, a: [-88, 49], y: [7.5, 8.03], tone: "main", raise: 0.035, skew: [0, 0.1, 0, 0] }, { part: "skull", loft: head, a: [131, 268], y: [7.5, 8.03], tone: "main", raise: 0.035, skew: [0.1, 0, 0, 0] },
  { part: "skull", loft: head, a: [-88, 40], y: [6.98, 7.47], tone: "main", raise: 0.035, skew: [0, -0.06, 0, 0.1] }, { part: "skull", loft: head, a: [140, 268], y: [6.98, 7.47], tone: "main", raise: 0.035, skew: [-0.06, 0, 0.1, 0] },
  // faceplate: brow, cheeks, nose bridge, mouth
  { part: "face", loft: head, a: [50, 130], y: [7.42, 7.64], tone: "trim", raise: 0.05, cut: 0.08 }, { part: "face", loft: head, a: [84, 96], y: [7.03, 7.415], tone: "trim", raise: 0.052 },
  { part: "face", loft: head, a: [43, 87], y: [7.02, 7.3], tone: "trim", raise: 0.05, skew: [0.06, 0, 0.05, -0.05] }, { part: "face", loft: head, a: [93, 137], y: [7.02, 7.3], tone: "trim", raise: 0.05, skew: [0, 0.06, -0.05, 0.05] },
  { part: "face", loft: head, a: [56, 124], y: [6.82, 7.0], tone: "trim", raise: 0.045, cut: 0.16 },
  { part: "eyes", loft: head, a: [50, 82], y: [7.32, 7.4], tone: "glow", raise: 0.022, skew: [0.045, -0.035, 0.03, -0.01] }, { part: "eyes", loft: head, a: [98, 130], y: [7.32, 7.4], tone: "glow", raise: 0.022, skew: [-0.035, 0.045, -0.01, 0.03] },
];

const around = (part: string, loft: Loft, y: [number, number], tone: Tone, cuts: number[], more: Partial<PlateSpec> = {}): PlateSpec[] =>
  cuts.map((c, i) => ({ part, loft, a: [c + 3, (cuts[i + 1] ?? cuts[0] + 360) - 3], y, tone, ...more }));

const side: PlateSpec[] = [
  ...around("shoulder", pauldron, [5.94, 6.46], "main", [-110, 70], { raise: 0.05 }), ...around("shoulder", pauldron, [5.56, 5.9], "main", [-105, 118], { raise: 0.04 }).slice(0, 1),
  ...around("arm", arm, [5.1, 5.7], "trim", [-60, 60, 180]),
  ...around("forearm", arm, [4.14, 4.98], "main", [-50, 50, 130, 230], { raise: 0.055, cut: 0.05 }), ...around("forearm", arm, [4.02, 4.1], "trim", [0, 180], { raise: 0.05 }),
  ...around("hand", arm, [3.72, 3.98], "main", [-90, 90], { raise: 0.03 }), ...around("hand", arm, [3.32, 3.69], "trim", [-90, -30, 30, 90], { raise: 0.025 }),
  ...around("thigh", leg, [2.62, 4.02], "trim", [40, 140, 270], { raise: 0.04 }), ...around("thigh-plate", leg, [2.75, 4.12], "main", [-90, 40], { raise: 0.07, skew: [0, 0.18, 0.1, -0.08], cut: 0.05 }).slice(0, 1),
  ...around("knee", leg, [2.12, 2.56], "main", [25, 155], { raise: 0.09, cut: 0.2 }).slice(0, 1), ...around("knee", leg, [2.1, 2.5], "dark", [155, 385], { raise: 0.02 }).slice(0, 1),
  ...around("shin", leg, [0.62, 2.02], "main", [38, 142], { raise: 0.075, cut: 0.06 }).slice(0, 1), ...around("shin", leg, [0.62, 1.96], "main", [142, 270, 398], { raise: 0.045 }).slice(0, 2),
  ...around("shin", leg, [0.5, 0.58], "trim", [0, 180], { raise: 0.05 }),
  ...around("boot", foot, [0.0, 0.13], "dark", [0, 180], { raise: 0.03 }), ...around("boot", foot, [0.15, 0.5], "trim", [30, 150], { raise: 0.04 }).slice(0, 1), ...around("boot", foot, [0.15, 0.5], "main", [150, 270, 390], { raise: 0.04 }).slice(0, 2),
];

/** Where each part waits before it locks on: x (outward for limbs), y, z, and a turn. */
const waits: Record<string, [number, number, number, number]> = {
  boot: [0.7, -0.7, 0.9, 0.7], shin: [0.8, -0.35, 1.1, -0.6], knee: [0.5, 0, 1.6, 0.5], thigh: [0.8, 0, 0.9, 0.5], "thigh-plate": [1.5, 0.15, 0.4, -0.8], hips: [0, -0.35, 1.2, 0.2], "abs-3": [0, 0, 1.5, 0], "abs-2": [0, 0, 1.8, 0], "abs-1": [0, 0, 2.1, 0],
  neck: [0, 0.2, 0, 0], chest: [0, 0.15, 1.9, 0.12], arm: [1.0, 0.1, 0.5, 0.8], shoulder: [0.9, 0.7, 0.4, -0.7], forearm: [1.5, -0.1, 0.9, 0.9], hand: [1.9, -0.4, 1.3, -0.9], skull: [0, 0.75, -0.3, 0.3], face: [0, 0.35, 2.3, -0.35], eyes: [0, 0.35, 2.3, -0.35],
};

/** The dark flexible layer you glimpse between plates. */
function undersuit(loft: Loft, material: THREE.Material) {
  const rows = 48, cols = 40;
  const g = new THREE.PlaneGeometry(1, 1, cols, rows);
  const pos = g.getAttribute("position");
  const p = new THREE.Vector3();
  const y0 = loft[0].y, y1 = loft[loft.length - 1].y;
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    pointOn(loft, 360 - (i / cols) * 360, lerp(y1, y0, j / rows), -0.012, p);
    pos.setXYZ(j * (cols + 1) + i, p.x, p.y, p.z);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, material);
}

export function buildArmour(materials: Record<Tone, THREE.Material>, under: THREE.Material, line: THREE.LineBasicMaterial) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  const plates: Plate[] = [];
  root.add(body);
  const place = (spec: PlateSpec, to: THREE.Object3D, limb: boolean) => {
    const { g, lines } = plateGeometry(spec);
    g.computeBoundingBox();
    const c = g.boundingBox!.getCenter(new THREE.Vector3());
    g.translate(-c.x, -c.y, -c.z);
    lines.translate(-c.x, -c.y, -c.z);
    const group = new THREE.Group();
    group.position.copy(c);
    group.userData.home = c.clone();
    const mesh = new THREE.Mesh(g, materials[spec.tone].clone());
    const outline = new THREE.LineSegments(lines, line);
    group.add(mesh, outline);
    to.add(group);
    const w = waits[spec.part];
    const back = c.z < -0.1 ? -1 : 1;
    // Left and right halves of a centre part drift apart a little as well.
    plates.push({ group, mesh, lines: outline, part: spec.part, tone: spec.tone, out: new THREE.Vector3(limb ? w[0] : w[0] + c.x * (spec.part === "face" || spec.part === "eyes" ? 0 : 0.55), w[1], w[2] * back), spin: w[3] });
  };
  centre.forEach((s) => place(s, root, false));
  [torso, neck, head].forEach((l) => body.add(undersuit(l, under)));
  for (const flip of [1, -1]) {
    const half = new THREE.Group();
    half.scale.x = flip;
    root.add(half);
    side.forEach((s) => place(s, half, true));
    const inner = new THREE.Group();
    inner.scale.x = flip;
    [arm, leg, foot].forEach((l) => inner.add(undersuit(l, under)));
    body.add(inner);
  }
  return { root, body, plates };
}
