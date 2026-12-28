import * as THREE from "three";
import { paint } from "@/lib/three/stage";
import { drawLand } from "./globe";
import { flat, ink, line, type Look } from "./ink";

export type World = { at: THREE.Vector3; r: number; g: THREE.Group; tick?: (t: number) => void };
const TURN = Math.PI * 2, { sin, cos } = Math;
export const EARTH = 1.9;
const P = (g: THREE.BufferGeometry, look: Look, to: THREE.Object3D, x = 0, y = 0, z = 0, w = 0.045) => { const m = new THREE.Mesh(g, ink(look)), o = new THREE.Mesh(g, line(w)); m.position.set(x, y, z); m.add(o); to.add(m); return m; };
const ball = (r: number) => new THREE.SphereGeometry(r, 56, 36);
const chunk = (r: number) => new THREE.IcosahedronGeometry(r, 0);

/** A long red body that thins toward the tail, white fins down the back, and a horned, whiskered head. */
function dragon(path: THREE.CatmullRomCurve3, to: THREE.Object3D) {
  const red: Look = { a: "#ff3b3b", b: "#ff3b3b" }, white: Look = { a: "#fff4e0", b: "#fff4e0" }, up = new THREE.Vector3(0, 1, 0), body = new THREE.TubeGeometry(path, 110, 0.13, 10), at = body.attributes.position, uv = body.attributes.uv, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < at.count; i++) { const k = uv.getX(i); path.getPointAt(k, c); v.fromBufferAttribute(at, i).sub(c).multiplyScalar(Math.min(1.1, 0.12 + k * 2.2)).add(c); at.setXYZ(i, v.x, v.y, v.z); }
  P(body, red, to, 0, 0, 0, 0.035);
  for (let i = 2; i < 25; i++) { const k = i / 26, s = Math.min(1, 0.3 + k * 1.6); path.getPointAt(k, c); P(new THREE.ConeGeometry(0.06 * s, 0.24 * s, 4), white, to, c.x, c.y + 0.17 * s, c.z, 0.018); }
  const head = new THREE.Group(); head.position.copy(path.getPointAt(1)); head.lookAt(c.copy(head.position).add(path.getTangentAt(1).setY(0.12))); head.scale.setScalar(1.25); to.add(head);
  P(ball(0.21), red, head, 0, 0.03, 0.03, 0.03).scale.set(1, 0.9, 1.1); P(new THREE.CapsuleGeometry(0.115, 0.2, 6, 14).rotateX(Math.PI / 2), red, head, 0, -0.02, 0.27, 0.03); P(new THREE.CapsuleGeometry(0.08, 0.18, 6, 12).rotateX(Math.PI / 2 + 0.35), white, head, 0, -0.17, 0.2, 0.025);
  for (const s of [-1, 1]) {
    P(ball(0.06), white, head, s * 0.12, 0.15, 0.17, 0.018); const eye = new THREE.Mesh(ball(0.028), flat("#0a0412")); eye.position.set(s * 0.14, 0.16, 0.222); head.add(eye);
    const horn = [[0.1, 0.16, -0.02], [0.2, 0.38, -0.16], [0.17, 0.56, -0.38]].map(([x, y, z]) => new THREE.Vector3(x * s, y, z)); P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(horn), 14, 0.032, 7), white, head, 0, 0, 0, 0.018);
    const hair = [[0.09, -0.01, 0.38], [0.34, 0.1, 0.42], [0.52, -0.06, 0.16], [0.6, 0.06, -0.12]].map(([x, y, z]) => new THREE.Vector3(x * s, y, z)); P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hair), 20, 0.017, 6), white, head, 0, 0, 0, 0.014);
    for (let i = 0; i < 3; i++) { const m = P(new THREE.ConeGeometry(0.07, 0.3, 4), white, head, s * 0.18, 0.1 - i * 0.11, -0.14, 0.018); m.quaternion.setFromUnitVectors(up, v.set(s * 0.8, 0.35 - i * 0.35, -0.8).normalize()); }
  }
}

/** Where each world sits, how big it is, and how it is drawn. */
const plan: Record<string, [number, number, number, number, (g: THREE.Group, r: number) => ((t: number) => void) | void]> = {
  earth: [0, 0, 0, EARTH, (g, r) => {
    const map = paint(1536, 768, (c) => drawLand(c, 1536, 768), false);
    const m = P(ball(r), { kind: "map", a: "#19a8f0", b: "#4fd05a", c: "#ffe45c", map }, g, 0, 0, 0, 0.055); m.geometry.rotateY(-Math.PI / 2);
    const moon = P(ball(0.32), { kind: "blobs", a: "#f4efe2", b: "#c8c3d4", c: "#a29bb8", scale: 3 }, g); return (t) => { moon.position.set(cos(t * 0.12) * 3.4, 0.7, sin(t * 0.12) * 3.4); };
  }],
  asgard: [-4.5, 7.2, -5, 1.7, (g) => {
    P(new THREE.CylinderGeometry(1.7, 1.62, 0.16, 56), { kind: "blobs", a: "#2fb7ff", b: "#56c96a", c: "#ffffff", scale: 2.5 }, g); P(new THREE.ConeGeometry(1.5, 1.5, 9).rotateX(Math.PI), { a: "#7a5a9c", b: "#7a5a9c" }, g, 0, -0.84);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i) * 0.17, h = 1.5 - d * 1.15; P(new THREE.CylinderGeometry(0.05, 0.11, h, 10), { a: "#ffc928", b: "#ffc928" }, g, cos(a) * d, 0.08 + h / 2, sin(a) * d, 0.022); }
    // The sea goes over the edge, and the bridge goes out past it.
    for (let i = 0; i < 64; i++) { const a = (i / 64) * TURN, h = 0.34 + ((i * 7) % 11) * 0.055, f = new THREE.Mesh(new THREE.PlaneGeometry(0.19, h), flat(["#e8fbff", "#8fe2ff", "#4cc4f5"][(i * 5) % 3])); f.position.set(cos(a) * 1.71, 0.05 - h / 2, sin(a) * 1.71); f.rotation.y = -a + Math.PI / 2; g.add(f); }
    ["#ff2f6d", "#ffd42a", "#2fe08a", "#38b6ff", "#a24bff"].forEach((c, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.035, 0.07), flat(c)); b.position.set(2.2, 0.1, -0.14 + i * 0.07); g.add(b); }); P(ball(0.24), { a: "#ffc928", b: "#ffc928" }, g, 3.05, 0.16);
  }],
  jotunheim: [-9.5, 9.5, 1, 1.15, (g, r) => { P(ball(r), { kind: "cracks", a: "#5f8fd8", b: "#2f5bb0", c: "#e6fbff", scale: 2.4 }, g); for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 1 - (i / 15) * 2, q = Math.sqrt(1 - y * y), s = P(new THREE.ConeGeometry(0.16, 0.6, 5), { a: "#d9f6ff", b: "#d9f6ff" }, g, cos(a) * q * r, y * r, sin(a) * q * r, 0.025); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), s.position.clone().normalize()); } }],
  svartalfheim: [-10.5, 3.6, -7, 1.2, (g, r) => { P(ball(r), { kind: "blobs", a: "#3b3448", b: "#5a5068", c: "#8d8399", scale: 2.6 }, g); const s = P(new THREE.BoxGeometry(0.16, 2.5, 0.5), { a: "#241d30", b: "#241d30" }, g, 1.7, 0.4); s.rotation.z = 0.2; }],
  nidavellir: [5.2, 9.6, -3, 1.5, (g) => { P(ball(0.62), { a: "#fff3a0", b: "#fff3a0", glow: 1 }, g); const rings = [1.05, 1.42, 1.8].map((q, i) => { const h = new THREE.Group(); P(new THREE.TorusGeometry(q, 0.1, 8, 40), { a: i % 2 ? "#8b93a8" : "#6b7288", b: "#8b93a8" }, h); for (let k = 0; k < 10; k++) { const a = (k / 10) * TURN; const b = P(new THREE.BoxGeometry(0.2, 0.3, 0.34), { a: "#ff7a2a", b: "#ff7a2a" }, h, cos(a) * q, sin(a) * q, 0, 0.022); b.rotation.z = a; } h.rotation.set(1.2 + i * 0.5, i * 0.7, 0); g.add(h); return h; }); return (t) => rings.forEach((h, i) => { h.rotation.z = t * (0.15 - i * 0.12); }); }],
  knowhere: [9, 3.4, 1.5, 1.5, (g) => {
    const bone: Look = { kind: "cracks", a: "#e8c58a", b: "#d2a565", c: "#7a4b2a", scale: 1.5 }, black: Look = { a: "#1a0f24", b: "#1a0f24" };
    const top = P(ball(1.25), bone, g, 0, 0.3); top.scale.set(0.98, 1.06, 1.12); P(new THREE.CylinderGeometry(0.72, 0.56, 0.9, 20), bone, g, 0, -0.85, 0.42); P(new THREE.CapsuleGeometry(0.14, 1.3, 6, 16).rotateZ(Math.PI / 2), bone, g, 0, 0.42, 1.12);
    for (const s of [-1, 1]) { const e = P(ball(0.33), black, g, s * 0.46, 0.08, 1.12); e.scale.set(1.05, 0.9, 0.5); const lamp = new THREE.Mesh(ball(0.07), flat("#ffe24a")); lamp.position.set(s * 0.46, 0.06, 1.3); g.add(lamp); }
    P(new THREE.ConeGeometry(0.16, 0.36, 3), black, g, 0, -0.32, 1.22, 0.02); for (let i = 0; i < 6; i++) P(new THREE.BoxGeometry(0.15, 0.24, 0.12), { a: "#fff4d6", b: "#fff4d6" }, g, -0.42 + i * 0.168, -0.86, 1.03 - Math.abs(i - 2.5) * 0.05, 0.018);
  }],
  xandar: [13.5, 6.4, -4, 1.45, (g, r) => { P(ball(r), { kind: "city", a: "#3fa7ff", b: "#eef6ff", c: "#1d4fd0", scale: 2.6 }, g); const h = P(new THREE.TorusGeometry(2.05, 0.05, 6, 60).rotateX(1.35), { a: "#ffd42a", b: "#ffd42a" }, g); for (let i = 0; i < 7; i++) { const a = (i / 7) * TURN, s = P(new THREE.ConeGeometry(0.09, 0.34, 3).rotateX(Math.PI / 2), { a: "#ffd42a", b: "#ffd42a" }, h, cos(a) * 2.05, sin(a) * 0.45, sin(a) * -2, 0.02); s.scale.setScalar(1); } }],
  morag: [14.5, 0.6, -2, 1.15, (g, r) => { P(ball(r), { kind: "storm", a: "#14566b", b: "#1f8a8a", c: "#c9fff0", scale: 2.2 }, g); }],
  vormir: [8.5, -8.6, -3, 1.3, (g, r) => { const s = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), flat("#ffb347")); s.position.set(0.5, 0.35, -2); const d = new THREE.Mesh(new THREE.CircleGeometry(2.02, 40), flat("#0d0618")); d.position.set(0.44, 0.3, -1.95); g.add(s, d); P(ball(r), { kind: "bands", a: "#5a2a9c", b: "#8c4fd0", c: "#e2a6ff", scale: 0.8 }, g); }],
  titan: [2.8, -8.1, 1.5, 1.35, (g, r) => { P(ball(r), { kind: "cracks", a: "#e0672a", b: "#b8431f", c: "#2a1020", scale: 1.9 }, g); const bits = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TURN, m = P(chunk(0.1 + (i % 4) * 0.055), { a: "#c9562a", b: "#c9562a" }, g, cos(a) * (1.9 + (i % 3) * 0.2), sin(a) * 0.55, sin(a) * 1.9, 0.025); return m; }); return (t) => bits.forEach((m, i) => { m.rotation.set(t * 0.3 + i, t * 0.2, 0); }); }],
  sakaar: [-6.5, -7.6, -2, 1.45, (g, r) => { P(ball(r), { kind: "city", a: "#c9a24a", b: "#e85a4f", c: "#36d6c3", scale: 3.4 }, g); for (const [x, y, z, s] of [[1.9, 1.2, 0.6, 0.55], [-1.9, 1.3, 0.2, 0.42], [0.4, 2.1, -0.3, 0.7]]) { ["#ff2d55", "#ffb02a", "#1b0a26"].forEach((c, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(s * (1 - i * 0.24), 28), flat(c)); m.position.set(x, y, z + i * 0.03); m.scale.y = 0.8; g.add(m); }); } const junk = Array.from({ length: 12 }, (_, i) => P(i % 2 ? new THREE.BoxGeometry(0.2, 0.12, 0.3) : chunk(0.13), { a: ["#36d6c3", "#ffe24a", "#b9b3c9"][i % 3], b: "#ffffff" }, g, 0, 0, 0, 0.02)); return (t) => junk.forEach((m, i) => { const q = (t * 0.09 + i / 12) % 1, a = i * 2.4; m.position.set(cos(a) * (0.6 + q), 2.6 - q * 1.6, sin(a) * 0.9 + 0.7); m.rotation.set(t + i, t * 0.7, 0); }); }],
  ego: [11.5, -4.2, 2.2, 1.7, (g, r) => { P(ball(r), { kind: "storm", a: "#ff8a3c", b: "#ff4f7a", c: "#ffe45c", scale: 1.3 }, g); const h = P(new THREE.TorusGeometry(2.3, 0.06, 6, 60).rotateX(1.2), { a: "#ff4f7a", b: "#ff4f7a" }, g); h.rotation.y = 0.3; }],
  sovereign: [16.4, -8.4, -6, 1.05, (g, r) => { P(ball(r), { kind: "bands", a: "#ffc928", b: "#ffe46b", c: "#fff7c9", scale: 0.7 }, g); for (let i = 0; i < 9; i++) { const a = (i / 9) * TURN; P(ball(0.13), { a: "#ffc928", b: "#ffc928" }, g, cos(a) * 1.75, sin(a) * 0.4, sin(a) * 1.7, 0.02); } }],
  hala: [-14.6, 2.1, -7, 1.15, (g, r) => { P(ball(r), { kind: "city", a: "#12685c", b: "#1fa58a", c: "#c8ff5a", scale: 2.2 }, g); }],
  aladna: [-14.5, 6.6, -4, 1.1, (g, r) => { P(ball(r), { kind: "bands", a: "#1fc3e0", b: "#ff7fc0", c: "#ffffff", scale: 1.1 }, g); for (const q of [1.55, 1.75]) P(new THREE.TorusGeometry(q, 0.035, 6, 60).rotateX(1.3), { a: "#ff7fc0", b: "#ff7fc0" }, g, 0, 0, 0, 0.025); }],
  "counter-earth": [5.6, -1.4, -8, 1.3, (g, r) => { const map = paint(1024, 512, (c) => { c.translate(1024, 0); c.scale(-1, 1); drawLand(c, 1024, 512); }, false); P(ball(r), { kind: "map", a: "#ff7fb0", b: "#8b5bd6", c: "#ffe45c", map }, g); }],
  omnipotence: [-1, 12.6, -8, 1.5, (g) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? 0.7 + (i % 3) * 0.35 : 0; P(ball(0.45 + (i % 2) * 0.14), { a: "#fff1f7", b: "#ffffff" }, g, cos(a) * d, -0.5, sin(a) * d); } for (let i = 0; i < 7; i++) { const a = (i / 6) * TURN, d = i < 6 ? 0.85 : 0, h = i < 6 ? 0.7 : 1.4; P(new THREE.CylinderGeometry(0.2, 0.26, h, 12), { a: "#ffd42a", b: "#ffd42a" }, g, cos(a) * d, h / 2 - 0.15, sin(a) * d, 0.03); P(new THREE.SphereGeometry(0.27, 24, 12, 0, TURN, 0, Math.PI / 2), { a: "#ff9d2a", b: "#ff9d2a" }, g, cos(a) * d, h - 0.15, sin(a) * d, 0.03); } }],
  quantum: [-4.6, -2.8, 5.5, 1.2, (g) => { const c = ["#ff3fa4", "#35e0ff", "#ffe24a", "#9a5bff", "#35f09a"], b = Array.from({ length: 17 }, (_, i) => { const a = i * 2.4, y = 1 - (i / 16) * 2, q = Math.sqrt(1 - y * y), r = 0.2 + (i % 5) * 0.09; return { m: P(ball(r), { kind: i % 2 ? "bands" : "blobs", a: c[i % 5], b: c[(i + 2) % 5], scale: 2 }, g, cos(a) * q, y, sin(a) * q, 0.035), a, y, q }; }); return (t) => b.forEach(({ m, a, y, q }, i) => { const d = 0.95 + sin(t * 0.8 + i) * 0.16; m.position.set(cos(a + t * 0.1) * q * d, y * d, sin(a + t * 0.1) * q * d); }); }],
  "dark-dimension": [-15.5, -8, -7, 1.6, (g) => { const at = [[0, 0, 0, 0.75], [1.4, 0.7, 0.2, 0.36], [-1.3, 0.8, -0.3, 0.44], [0.8, -1.3, 0.3, 0.4], [-1.1, -1, 0.5, 0.32]]; at.forEach(([x, y, z, r], i) => { P(ball(r), { kind: "storm", a: "#2a0f5c", b: i % 2 ? "#e0209a" : "#6a2be0", c: "#5cffb0", scale: 2.2 }, g, x, y, z); if (i) P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(x * 0.6, y * 0.3, z + 0.3), new THREE.Vector3(x, y, z)]), 20, 0.07, 8), { a: "#5cffb0", b: "#5cffb0" }, g, 0, 0, 0, 0.025); }); }],
  "ta-lo": [-9, -0.8, 5, 1.35, (g) => { P(new THREE.CylinderGeometry(1.3, 0.5, 0.7, 11), { kind: "blobs", a: "#3fc46a", b: "#2a9a5c", c: "#ffe45c", scale: 2.4 }, g, 0, -0.5); for (const [x, z, h] of [[-0.5, -0.4, 1.3], [0.35, -0.5, 1.7], [0.75, 0.05, 1]]) P(new THREE.ConeGeometry(0.42, h, 7), { a: "#2a8f7a", b: "#2a8f7a" }, g, x, h / 2 - 0.15, z); const path = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * TURN * 1.4; return new THREE.Vector3(cos(a) * 1.65, -0.4 + i * 0.13 + sin(a * 3) * 0.14, sin(a) * 1.65); })), d = new THREE.Group(); dragon(path, d); g.add(d); return (t) => { d.rotation.y = -t * 0.2; }; }],
  void: [2.6, -5.6, -8, 1.6, (g) => { const puffs = Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, d = Math.sqrt(i) * 0.36; return P(ball(0.5 + (i % 4) * 0.13), { kind: "storm", a: "#6b4a8c", b: "#4a2f6e", c: "#b48ad6", scale: 1.6 }, g, cos(a) * d * 1.3, sin(i * 1.7) * 0.4, sin(a) * d); }); for (const x of [-0.7, 0.2, 0.9]) { const z = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [0.18, 0], [0.06, -0.45], [0.22, -0.45], [-0.1, -1.2], [0, -0.6], [-0.14, -0.6]].map(([a, b]) => new THREE.Vector2(a, b)))), flat("#ffe24a")); z.position.set(x, -0.7, 0.7); g.add(z); } return (t) => puffs.forEach((m, i) => { m.scale.setScalar(1 + sin(t * 0.7 + i) * 0.06); }); }],
};

export function buildWorlds() {
  const all = new Map<string, World>();
  for (const [id, [x, y, z, r, draw]] of Object.entries(plan)) { const g = new THREE.Group(); g.position.set(x * 0.8, y * 0.95, z); if (id !== "earth" && id !== "knowhere" && id !== "vormir") g.rotation.set(0.12, 0, 0.1); const tick = draw(g, r); all.set(id, { at: g.position, r, g, tick: tick ?? undefined }); }
  return all;
}
/** A point on the globe's surface. */
export const surface = ([lon, lat]: [number, number], r = EARTH) => { const a = (lon * Math.PI) / 180, b = (lat * Math.PI) / 180; return new THREE.Vector3(sin(a) * cos(b) * r, sin(b) * r, cos(a) * cos(b) * r); };
