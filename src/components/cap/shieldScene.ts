import * as THREE from "three";
import { createStage, paint, studio, turntable, type SceneOptions, type SceneView } from "@/lib/three/stage";

export type Paint = { outer: string; ring: string; field: string; star: string; marks?: "claws" | "broken"; wear: number };
export const paints: Record<string, Paint> = {
  vibranium: { outer: "#a3151c", ring: "#c9ccd0", field: "#173a86", star: "#d9dce0", wear: 0.5 },
  stealth: { outer: "#1c2f55", ring: "#8d949e", field: "#1c2f55", star: "#a9b0b9", wear: 0.5 },
  scratched: { outer: "#96141b", ring: "#bfc3c8", field: "#16346f", star: "#ced2d7", marks: "claws", wear: 1 },
  broken: { outer: "#86121a", ring: "#aeb1b5", field: "#142d60", star: "#bfc2c6", marks: "broken", wear: 1.6 },
  sam: { outer: "#b8121b", ring: "#e2e5e8", field: "#1546a8", star: "#f1f3f5", wear: 0.12 },
};
const S = 1024, R = 512;

function starPath(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * 0.382 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.closePath();
}

function faceMaps(p: Paint) {
  let seed = 5;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const scratches = Array.from({ length: Math.round(150 * p.wear) }, () => [rnd() * S, rnd() * S, rnd() * 6.28, 14 + rnd() * 90, rnd()]);
  const breakLine = (g: CanvasRenderingContext2D) => { g.beginPath(); g.moveTo(S, -10); [[640, 0], [690, 130], [600, 210], [690, 330], [610, 430], [700, 540], [600, 640], [660, 760], [560, 850], [620, 1034], [1034, 1034]].forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); };
  const draw = (bump: boolean) => (g: CanvasRenderingContext2D) => {
    const ring = (r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(R, R, r, 0, 7); g.fill(); };
    if (bump) { ring(R, "#999"); for (const r of [505, 394, 282, 176]) { g.strokeStyle = "#111"; g.lineWidth = 7; g.beginPath(); g.arc(R, R, r, 0, 7); g.stroke(); g.strokeStyle = "#eee"; g.lineWidth = 3; g.beginPath(); g.arc(R, R, r - 6, 0, 7); g.stroke(); } }
    else { ring(R, p.outer); ring(394, p.ring); ring(282, p.outer); ring(176, p.field); }
    // Spun metal: thousands of fine circular tool marks.
    for (let i = 0; i < 420; i++) { const r = rnd() * R, k = rnd() > 0.5 ? 255 : 0; g.strokeStyle = `rgba(${k},${k},${k},${bump ? 0.12 : 0.05})`; g.lineWidth = 0.5 + rnd() * 1.4; g.beginPath(); const a = rnd() * 6.28; g.arc(R, R, r, a, a + 1 + rnd() * 5); g.stroke(); }
    if (bump) { g.fillStyle = "#e8e8e8"; g.strokeStyle = "#111"; g.lineWidth = 6; } else g.fillStyle = p.star;
    starPath(g, R, R, 168); g.fill(); if (bump) g.stroke();
    for (const [x, y, a, l, k] of scratches) { g.strokeStyle = bump ? `rgba(0,0,0,${0.3 + k * 0.4})` : `rgba(${k > 0.5 ? "235,238,242" : "20,16,18"},${0.18 + k * 0.3})`; g.lineWidth = 0.6 + k * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    if (p.marks === "claws") for (let i = 0; i < 4; i++) for (const [w, c] of bump ? [[13, "#000"]] as const : [[13, "#e6e9ec"], [5, "#54585e"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(330 + i * 62, 190 + i * 14); g.quadraticCurveTo(500 + i * 56, 440, 560 + i * 62, 780 - i * 20); g.stroke(); }
    if (p.marks === "broken") { breakLine(g); g.strokeStyle = bump ? "#fff" : "#f2f4f6"; g.lineWidth = 16; g.stroke(); g.save(); g.globalCompositeOperation = "destination-out"; breakLine(g); g.fill(); g.restore(); }
  };
  return { map: paint(S, S, draw(false)), bump: paint(S, S, draw(true), false) };
}

/** Direction of the tool marks at every point, so highlights fan out like they do on spun metal. */
const grain = () => paint(256, 256, (g) => {
  const d = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const a = Math.atan2(127.5 - y, x - 127.5) + Math.PI / 2, i = (y * 256 + x) * 4; d.data[i] = 127.5 + Math.cos(a) * 127; d.data[i + 1] = 127.5 + Math.sin(a) * 127; d.data[i + 2] = 255; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
}, false);

export function roundShield() {
  const g = new THREE.Group(), prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 48; i++) { const r = (i / 48) * 2; prof.push(new THREE.Vector2(r, 0.44 * (1 - (r / 2) ** 2))); }
  const shell = new THREE.LatheGeometry(prof, 128).rotateX(Math.PI / 2);
  const pos = shell.attributes.position, uv = shell.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 4 + 0.5, pos.getY(i) / 4 + 0.5);
  const metal = new THREE.MeshPhysicalMaterial({ metalness: 0.92, roughness: 0.34, anisotropy: 0.85, anisotropyMap: grain(), clearcoat: 0.35, clearcoatRoughness: 0.2, bumpScale: 3, alphaTest: 0.5, side: THREE.DoubleSide });
  const inside = new THREE.MeshStandardMaterial({ color: 0x6d7074, metalness: 0.9, roughness: 0.48, alphaTest: 0.5, side: THREE.DoubleSide });
  const back = new THREE.Mesh(shell.clone().translate(0, 0, -0.05), inside);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2, 0.032, 14, 160), new THREE.MeshPhysicalMaterial({ color: 0xa3151c, metalness: 0.95, roughness: 0.25 }));
  const leather = new THREE.MeshStandardMaterial({ color: 0x4a2a16, roughness: 0.75 });
  const straps = new THREE.Group();
  for (const x of [-0.5, 0.45]) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 10, 40, Math.PI), leather); o.position.set(x, 0, -0.02); o.rotation.set(0, Math.PI / 2, -Math.PI / 2, "XYZ"); o.scale.z = 2.2; straps.add(o); }
  g.add(new THREE.Mesh(shell, metal), back, rim, straps);
  return { g, wear(p: Paint) {
    metal.map?.dispose(); metal.bumpMap?.dispose();
    const m = faceMaps(p);
    metal.map = m.map; metal.bumpMap = m.bump; metal.roughness = 0.28 + Math.min(1, p.wear) * 0.12; metal.needsUpdate = true;
    inside.alphaMap = null; inside.map = p.marks === "broken" ? m.map : null; inside.needsUpdate = true;
    rim.visible = p.marks !== "broken"; straps.visible = p.marks !== "broken";
    (rim.material as THREE.MeshPhysicalMaterial).color.set(p.outer);
  } };
}

/** The stage-show shield: painted steel, three stars over stripes. */
function heater() {
  const o = new THREE.Shape();
  o.moveTo(-1.35, 1.6); o.quadraticCurveTo(-0.7, 1.46, 0, 1.72); o.quadraticCurveTo(0.7, 1.46, 1.35, 1.6); o.quadraticCurveTo(1.62, -0.7, 0, -2); o.quadraticCurveTo(-1.62, -0.7, -1.35, 1.6);
  const geo = new THREE.ExtrudeGeometry(o, { depth: 0.08, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 40 });
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); uv.setXY(i, x / 3.4 + 0.5, (y + 2.1) / 4); pos.setZ(i, pos.getZ(i) + 0.34 - x * x * 0.2); }
  geo.computeVertexNormals();
  const face = paint(S, S, (g) => {
    g.fillStyle = "#e4dcc6"; g.fillRect(0, 0, S, S);
    g.fillStyle = "#a81c20"; for (let i = 0; i < 9; i += 2) g.fillRect(118 + i * 88, 0, 88, S);
    g.fillStyle = "#1d3b7a"; g.fillRect(0, 0, S, 330);
    g.fillStyle = "#e9e3d2"; for (const x of [286, 512, 738]) { starPath(g, x, 218, 78); g.fill(); }
    g.strokeStyle = "#0000001c"; for (let i = 0; i < 260; i++) { const x = (i * 397) % S, y = (i * 631) % S; g.lineWidth = 1 + (i % 3); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22, y + ((i * 13) % 50) - 25); g.stroke(); }
  });
  return new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: face, metalness: 0.35, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25 }));
}

/** Modes: "throw" follows the scroll across the poster wall, "stand" is a turntable, "card" sits on the home page. */
export function createShield(canvas: HTMLCanvasElement, { still, mode, pick }: SceneOptions): SceneView {
  let goal = still ? 1 : 0, now = goal, wide = 1, flip = 1, next = "";
  const holder = new THREE.Group(), round = roundShield(), stagey = heater();
  const show = (id: string) => { stagey.visible = id === "stage"; round.g.visible = !stagey.visible; if (round.g.visible) round.wear(paints[id] ?? paints.vibranium); };
  const path = new THREE.CatmullRomCurve3([[13, 3.6, -7], [5, 1.4, -1], [-4.6, 1.2, -1.6], [-1, 2.2, 3.5], [4.9, -0.6, -1.4], [1.4, -0.4, 3.2], [0, 0, 0]].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
  const stage = createStage(canvas, still, (dt, t) => {
    if (mode === "throw") {
      now += (goal - now) * (1 - Math.exp(-dt * 8));
      const p = THREE.MathUtils.clamp(now / 0.74, 0, 1);
      path.getPoint(p, holder.position);
      holder.position.x *= wide;
      const land = THREE.MathUtils.smoothstep(p, 0.8, 1);
      holder.rotation.set((1 - land) * -1.12, (1 - land) * Math.sin(p * 14) * 0.45 + (still ? 0 : land * Math.sin(t * 0.7) * 0.16), 0);
      round.g.rotation.z = (1 - land) * (1 - land) * 34 + (land === 1 ? Math.exp(-(now - 0.74) * 30) * Math.sin(now * 160) * 0.05 : 0);
      return;
    }
    if (flip < 1) { flip = Math.min(1, flip + dt * 2.2); if (next && flip >= 0.5) { show(next); next = ""; } }
    holder.rotation.set(-0.06, turn(dt, t) + (flip < 1 ? flip * flip * (3 - 2 * flip) * Math.PI * 2 : 0), 0);
  }, (aspect) => { wide = Math.min(1.25, Math.max(0.42, aspect / 1.6)); stage.camera.position.set(0, 0, mode === "throw" ? Math.max(12.4, 8.4 / aspect) : Math.max(7.6, 7.3 / aspect)); });
  const turn = turntable(canvas, still, stage.draw, (t) => Math.sin(t * 0.55) * 0.55, mode === "stand");
  const { scene, renderer } = stage;
  renderer.toneMappingExposure = 1.12;
  scene.environment = studio(renderer, [[-6, 8, 9, 7, 5, 11, 0xffffff], [10, 3, 5, 2.4, 12, 8, 0xffe6c4], [-11, -2, 3, 2, 12, 5, 0xc4d8ff], [0, -10, 7, 14, 3, 2, 0xffffff], [0, 2, 14, 3, 3, 3, 0xffffff]], 0x34302c);
  const key = new THREE.DirectionalLight(0xfff0dc, 1.6);
  key.position.set(-4, 6, 8);
  holder.add(round.g, stagey);
  scene.add(key, holder);
  show(pick || "vibranium");
  return {
    progress(p) { if (!still) goal = p; },
    set(id) { if (still) { show(id); stage.draw(); } else { next = id; flip = 0; } },
    dispose: stage.dispose,
  };
}
