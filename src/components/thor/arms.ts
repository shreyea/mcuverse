import * as THREE from "three";
import { add, halo, leather, metal, mjolnir, plait, poly, slab, stormbreaker, worn } from "@/components/vault/relics";

/** `update(t, k)`: k is 0 at rest and 1 when it has been told to do its trick. */
export type Arm = { g: THREE.Group; update?: (t: number, k: number) => void };
const { sin, cos } = Math;
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** The hammer's head cut into 24 blocks that share every broken corner, so they fit back together exactly. */
function pieces(seed: number, m: THREE.Material) {
  const rnd = dice(seed), N = [4, 2, 3], S = [2.02, 1.52, 1.52], pt = new Map<string, THREE.Vector3>();
  const at = (i: number, j: number, k: number) => {
    const id = `${i},${j},${k}`; let p = pt.get(id); if (p) return p;
    const edge = [i, j, k].map((v, a) => v === 0 || v === N[a]), jig = (a: number) => (edge[a] ? 0 : (rnd() - 0.5) * (S[a] / N[a]) * 0.72);
    p = new THREE.Vector3(...([i, j, k].map((v, a) => (v / N[a] - 0.5) * S[a] + jig(a)) as [number, number, number]));
    // Cut the long edges back, as the whole hammer's are.
    if (edge.filter(Boolean).length === 3) p.multiply(new THREE.Vector3(0.94, 0.84, 0.84)); else if (edge[0] && (edge[1] || edge[2])) p.x *= 0.95;
    pt.set(id, p); return p;
  };
  const out: { mesh: THREE.Mesh; c: THREE.Vector3 }[] = [];
  for (let i = 0; i < N[0]; i++) for (let j = 0; j < N[1]; j++) for (let k = 0; k < N[2]; k++) {
    const v = [at(i, j, k), at(i + 1, j, k), at(i + 1, j + 1, k), at(i, j + 1, k), at(i, j, k + 1), at(i + 1, j, k + 1), at(i + 1, j + 1, k + 1), at(i, j + 1, k + 1)], c = v.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(8), pos: number[] = [], uv: number[] = [];
    for (const [a, b, d, e] of [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5]]) for (const q of [a, b, d, a, d, e]) { const p = v[q]; pos.push(p.x - c.x, p.y - c.y, p.z - c.z); uv.push(p.x * 0.5 + p.z * 0.4, p.y * 0.5 + p.z * 0.2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); out.push({ mesh: new THREE.Mesh(g, m), c });
  }
  return out;
}
function handle(to: THREE.Object3D, band: THREE.Material) {
  add(to, new THREE.CylinderGeometry(0.24, 0.3, 0.16, 40), band, 0, 0.84); add(to, new THREE.CylinderGeometry(0.13, 0.145, 1.35, 32), leather(), 0, 1.54);
  const wrap = new THREE.CatmullRomCurve3(Array.from({ length: 120 }, (_, i) => new THREE.Vector3(cos(i * 0.55) * 0.145, 0.96 + (i / 119) * 1.18, sin(i * 0.55) * 0.145)));
  add(to, new THREE.TubeGeometry(wrap, 360, 0.028, 6), leather(0x6b3d20)); add(to, new THREE.CylinderGeometry(0.2, 0.17, 0.2, 40), band, 0, 2.26); add(to, new THREE.TorusGeometry(0.17, 0.04, 12, 32), band, 0, 2.44);
}

function shards(): Arm {
  const g = new THREE.Group(), rnd = dice(77), uru = metal(0x8d949b, 0.4, { bumpMap: worn(5), bumpScale: 2, flatShading: true }), band = metal(0xb9b2a0, 0.3), turf = new THREE.Group(); g.add(turf);
  // Cliff-top grass, flattened where it fell.
  const blade = new THREE.ConeGeometry(0.022, 0.5, 3).translate(0, 0.25, 0), grass = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0x6d7f3a, roughness: 0.9 }), 900), o = new THREE.Object3D(), tint = new THREE.Color();
  for (let i = 0; i < 900; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 2.5, bent = r < 1.7 ? 1.15 : 0.35; o.position.set(cos(a) * r, 0, sin(a) * r); o.rotation.set((rnd() - 0.3) * bent, rnd() * 6, (rnd() - 0.5) * bent * 1.6); o.scale.set(1, 0.6 + rnd() * 0.9, 1); o.updateMatrix(); grass.setMatrixAt(i, o.matrix); grass.setColorAt(i, tint.setHSL(0.19 + rnd() * 0.07, 0.34, 0.24 + rnd() * 0.2)); }
  add(turf, new THREE.CylinderGeometry(2.55, 1.9, 0.5, 40), new THREE.MeshStandardMaterial({ color: 0x2f2c1c, roughness: 1 }), 0, -0.25); turf.add(grass);
  const set = pieces(9, uru).map(({ mesh, c }, i) => { const a = i * 2.4 + rnd(), r = 0.35 + Math.sqrt(i) * 0.33, lie = new THREE.Vector3(cos(a) * r, 0.24 + (i < 5 ? 0.3 : 0), sin(a) * r), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)); g.add(mesh); return { mesh, c, lie, q }; });
  const h = new THREE.Group(); handle(h, band); g.add(h); const whole = new THREE.Quaternion(), hq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0.5, 1.45));
  const spark = halo(g, 0x9fd0ff, 4, 0, 1.6, 0.4);
  // Asked to, the pieces remember what they were, then give up.
  return { g, update(t, k) { const p = k * k * (3 - 2 * k) * 0.86; set.forEach(({ mesh, c, lie, q }, i) => { mesh.position.lerpVectors(lie, new THREE.Vector3(c.x * 1.35, c.y * 1.35 + 1.5, c.z * 1.35), p); mesh.position.y += sin(t * 2 + i) * 0.05 * p; mesh.quaternion.slerpQuaternions(q, whole, p); }); h.position.set(1.6 * (1 - p), 0.3 + p * 1.3, 1.1 * (1 - p)); h.quaternion.slerpQuaternions(hq, whole, p); spark.set(k * 0.4); } };
}

function mended(): Arm {
  const g = new THREE.Group(), body = new THREE.Group(), uru = metal(0x969da4, 0.34, { bumpMap: worn(5), bumpScale: 1.8, flatShading: true }), hot = new THREE.MeshBasicMaterial({ color: 0x9adcff, toneMapped: false }); body.position.y = 0.9; g.add(body);
  const set = pieces(9, uru); set.forEach(({ mesh }) => body.add(mesh)); const core = new THREE.Mesh(new THREE.BoxGeometry(1.86, 1.36, 1.36), hot); body.add(core); handle(body, metal(0xb9b2a0, 0.26));
  const glow = halo(g, 0x6fc4ff, 5.4, 0, 0.9, 0.3), light = new THREE.PointLight(0x8fd0ff, 0, 12); light.position.set(0, 1, 2); g.add(light);
  return { g, update(t, k) { const beat = 0.75 + sin(t * 2.3) * 0.25, out = k * (1.1 + sin(t * 1.6) * 0.12); set.forEach(({ mesh, c }, i) => { mesh.position.copy(c).multiplyScalar(1.012 + out); mesh.rotation.set(sin(t * 1.3 + i) * k * 0.7, t * 0.5 * k, cos(t + i * 2) * k * 0.6); mesh.scale.setScalar(0.968); }); core.scale.setScalar(1 - k * 0.72); hot.color.setRGB(0.32 + beat * 0.3, 0.7 + beat * 0.15, 1); glow.set(0.16 + k * 0.4 + beat * 0.08); light.intensity = 3 + k * 26; } };
}

function swords(): Arm {
  const g = new THREE.Group(), steel = metal(0xc8cdd0, 0.2, { bumpMap: worn(15), bumpScale: 1 }), dark = metal(0x4b4f55, 0.42), red = new THREE.MeshStandardMaterial({ color: 0xa3261d, roughness: 0.62 });
  const pair = [-1, 1].map((s) => {
    const w = new THREE.Group(); add(w, slab(poly([[-0.13, 0.95], [-0.2, 1.4], [-0.16, 3.1], [0.06, 3.72], [0.17, 3.1], [0.2, 1.5], [0.13, 0.95]]), 0.04, 0.045, 1), steel); add(w, slab(poly([[-0.035, 1.1], [-0.035, 2.9], [0.035, 2.9], [0.035, 1.1]]), 0.13, 0.008, 1), dark);
    add(w, slab(poly([[-0.42, 0.82], [-0.5, 1.02], [-0.16, 0.94], [0.16, 0.94], [0.5, 1.02], [0.42, 0.82]]), 0.16, 0.03, 2), dark); add(w, new THREE.CylinderGeometry(0.075, 0.085, 0.78, 20), red, 0, 0.44); for (let i = 0; i < 9; i++) add(w, new THREE.TorusGeometry(0.084, 0.014, 8, 24).rotateX(Math.PI / 2), dark, 0, 0.12 + i * 0.08); add(w, new THREE.OctahedronGeometry(0.15), dark, 0, 0.02);
    const pivot = new THREE.Group(); w.position.y = -1.7; pivot.position.y = 1.8; pivot.add(w); g.add(pivot); return { pivot, s };
  });
  return { g, update(t, k) { pair.forEach(({ pivot, s }) => { pivot.position.x = s * k * 0.5; pivot.position.z = s * 0.12; pivot.rotation.set(0, k * s * sin(t * 2) * 0.5, s * (0.62 - k * 0.3) + sin(t * 7) * 0.05 * k); }); } };
}

function thunderbolt(): Arm {
  const g = new THREE.Group(), gold = metal(0xf0b83c, 0.2, { bumpMap: worn(31), bumpScale: 0.8, emissive: 0xff8a00, emissiveIntensity: 0.18 }), wrap = metal(0x8a5a16, 0.36, { bumpMap: plait(1), bumpScale: 2 });
  const half: [number, number][] = [[0, 0.32], [0.3, 0.42], [0.12, 0.98], [0.42, 1.02], [0.02, 1.98], [0.12, 1.28], [-0.2, 1.24], [-0.14, 0.42]], b = new THREE.Group(); b.position.y = 1.85; g.add(b);
  for (const s of [1, -1]) { const m = add(b, slab(poly(half), 0.13, 0.05, 1, 1), gold); m.rotation.z = s > 0 ? 0 : Math.PI; } add(b, new THREE.CylinderGeometry(0.17, 0.17, 0.74, 32), wrap); for (const y of [-0.36, 0.36]) add(b, new THREE.TorusGeometry(0.18, 0.05, 12, 32).rotateX(Math.PI / 2), gold, 0, y);
  const glow = halo(g, 0xffc24a, 6, 0, 1.85, 0.3), light = new THREE.PointLight(0xffd27a, 0, 12); light.position.set(0, 2, 2); g.add(light);
  return { g, update(t, k) { b.rotation.set(0, k * t * 5, 0.32 + sin(t * 0.8) * 0.06); gold.emissiveIntensity = 0.18 + k * (0.7 + sin(t * 23) * 0.25); glow.set(0.12 + k * 0.5); light.intensity = 2 + k * 30; } };
}
const vaulted = (make: () => { g: THREE.Group; update?: (t: number, k: number, dt: number) => void }, worthy = false): Arm => { const r = make(); r.g.userData.worthy = worthy; return { g: r.g, update: (t, k) => r.update?.(t, k, 0.016) }; };
export const arms: Record<string, () => Arm> = { mjolnir: () => vaulted(mjolnir, true), stormbreaker: () => vaulted(stormbreaker), swords, shards, mended, thunderbolt };
