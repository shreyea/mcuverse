import * as THREE from "three";
import { metal, mjolnir, poly, worn } from "@/components/vault/relics";
import { createStage, studio, type SceneOptions, type SceneView } from "@/lib/three/stage";
import { createBolts, createRain, createSky } from "./storm";

const go = THREE.MathUtils.smoothstep, { sin, cos, max, min } = Math;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** T, H, O, R as a rune-cutter would do them: straight strokes only. */
const letters: { edge: number[][]; hole?: number[][] }[] = [
  { edge: [[-1.15, 3], [1.15, 3], [1.35, 2.28], [0.98, 2.4], [0.36, 2.4], [0.36, 0.2], [0, -0.12], [-0.36, 0.2], [-0.36, 2.4], [-0.98, 2.4], [-1.35, 2.28]] },
  { edge: [[-1.05, 0], [-1.05, 3], [-0.38, 3], [-0.38, 1.98], [0.38, 1.62], [0.38, 3], [1.05, 3], [1.05, 0], [0.38, 0], [0.38, 0.96], [-0.38, 1.32], [-0.38, 0]] },
  { edge: [[-0.5, 3], [0.5, 3], [1.18, 2.2], [1.18, 0.8], [0.5, 0], [-0.5, 0], [-1.18, 0.8], [-1.18, 2.2]], hole: [[0, 2.42], [0.52, 1.5], [0, 0.58], [-0.52, 1.5]] },
  { edge: [[-1.05, 0], [-1.05, 3], [0.45, 3], [1.08, 2.38], [1.08, 1.7], [0.52, 1.24], [1.2, 0], [0.42, 0], [-0.12, 1.02], [-0.38, 1.02], [-0.38, 0]], hole: [[-0.38, 2.42], [0.2, 2.42], [0.42, 2.18], [0.42, 1.88], [0.18, 1.64], [-0.38, 1.64]] },
];

/** Scrolling calls the hammer: out of the rock, up through the storm, and down on his name. Mode "card" is the last moment, on a loop. */
export function createCall(canvas: HTMLCanvasElement, { still, mode }: SceneOptions): SceneView {
  const card = mode === "card"; let p = still || card ? 1 : 0, was = p, hit = 0, lit = 0, wait = 1.2, spark = 0, tall = false;
  const stage = createStage(canvas, still, (dt, t) => {
    const rise = go(p, 0.14, 0.3), leave = go(p, 0.3, 0.46), name = go(p, 0.52, 0.72), drop = go(p, 0.755, 0.8);
    // The rock drops away, then his name comes up through the cloud.
    ground.position.y = -2.35 - leave * 22; ground.visible = leave < 1; sky.u.uSwirl.value = go(p, 0.05, 0.6) * 1.1; sky.u.uRush.value = -leave * 2.4 - name * 0.7; sky.u.uWarm.value = 1 - leave * 0.55;
    word.visible = name > 0; word.position.set(0, tall ? -1.15 : -0.95, (1 - name) * -46); word.rotation.x = (1 - name) * -0.5; hit = p > 0.8 ? min(1, hit + dt * (still ? 99 : 3)) : 0; trim.emissiveIntensity = hit * (0.35 + lit * 1.8);
    const shake = (1 - rise) * go(p, 0.03, 0.13) * 0.03, fall = 1 - drop, up = p < 0.7;
    if (up) { hammer.position.set(sin(t * 61) * shake + leave * 1.2, -3.35 + rise * 2.6 + leave * 1.4 + go(p, 0.46, 0.58) * 15, rise * 1.4 + leave * 3.4); hammer.rotation.set(leave * p * 34 + (1 - rise) * 0.16, rise * 0.5, (1 - rise) * -0.2 + sin(t * 53) * shake + rise * 0.25); }
    else { hammer.position.set(0, -3.05 + fall * 15, tall ? 3 : 2.6); hammer.rotation.set(0.04, 0.42 + sin(t * 0.4) * 0.05, fall * 9 - 0.08); }
    hammer.scale.setScalar(up ? 1 : tall ? 0.66 : 0.82); hammer.visible = !(p > 0.6 && p < 0.7);
    if (!still && was < 0.795 && p >= 0.795) { const at = V(0, -1.4, 2.6); for (const x of [-7, 1, 8]) bolts.strike(V(x, 14, -5), at, stage.camera.position, x === 1 ? 1.5 : 0.8, 1); for (const l of letterSpots) bolts.strike(at, l.clone().add(word.position), stage.camera.position, 0.8, 0.8, 0.8); }
    was = p; spark += dt; wait -= dt;
    if (!still && spark > 0.16 && ((p > 0.05 && p < 0.42) || p > 0.8) && Math.random() > (p > 0.8 ? 0.86 : 0.5)) { spark = 0; const c = hammer.position, r = () => (Math.random() - 0.5) * 2.4; bolts.strike(V(c.x + r(), c.y + 1 + r(), c.z + 0.9), V(c.x + r(), c.y + 0.9 + r() * 0.7, c.z + 0.9), stage.camera.position, 0.5, 0.16, 0.6); }
    if (!still && wait < 0) { wait = 1.6 + Math.random() * 3.4; const x = (Math.random() - 0.5) * 34, z = -26 - Math.random() * 12; bolts.strike(V(x, 17, z), V(x + (Math.random() - 0.5) * 9, -5, z), stage.camera.position, 0.45, 0.7, 0.8); }
    lit = still ? 0.6 : bolts.tick(dt); sky.u.uFlash.value.set(bolts.last.x, max(5, bolts.last.y), min(-8, bolts.last.z), still ? 0.7 : lit * 0.8); key.intensity = 0.7 + lit * 5; rain.u.uT.value = t; rain.u.uLit.value = lit;
    const kick = hit < 1 && p > 0.8 ? (1 - hit) * 0.16 : 0; stage.camera.position.set(sin(t * 90) * kick, 0.2 + cos(t * 77) * kick, 12); stage.camera.lookAt(0, 0.35 + leave * (1 - name) * 1.4, 0); sky.render(stage.camera, t);
  }, (aspect) => {
    tall = aspect < 0.95; const w = 2 * 12 * Math.tan((18 * Math.PI) / 180) * aspect, size = tall ? min(1, (w * 0.9) / 5.2) : min(1.62, (w * 0.86) / 10.6);
    word.scale.setScalar(size); word.children.forEach((l, i) => { l.position.set(tall ? (i % 2 ? 1.32 : -1.32) : (i - 1.5) * 2.68, tall ? (i < 2 ? 3.45 : 0) : 0, 0); });
    letterSpots.length = 0; word.children.forEach((l) => letterSpots.push(l.position.clone().multiplyScalar(size).add(V(0, 1.7 * size, 0.6))));
  });
  const { scene, renderer } = stage, letterSpots: THREE.Vector3[] = []; renderer.toneMappingExposure = 1.05;
  scene.environment = studio(renderer, [[-7, 9, 6, 9, 5, 7, 0xbfd8f2], [9, 2, 6, 3, 12, 5, 0x8fb6de], [0, -5, -9, 30, 2.4, 6, 0xffc98a], [0, 12, -2, 14, 5, 3, 0xdce9f7], [-10, 0, 2, 2, 10, 3, 0xffd6a4]], 0x141b23);
  const key = new THREE.DirectionalLight(0xcfe3ff, 0.7); key.position.set(-3, 8, 5); scene.add(key);
  const sky = createSky(renderer, { low: "#557793", high: "#0a131f", glow: "#f2a55a" }), bolts = createBolts(scene, 9), rain = createRain(card ? 260 : 620); scene.add(sky.show, rain.m);

  const word = new THREE.Group(), face = metal(0x7e8891, 0.42, { bumpMap: worn(63, 1300), bumpScale: 5 }), trim = metal(0xaeb9c2, 0.22, { emissive: 0x58aaff, emissiveIntensity: 0 });
  for (const { edge, hole } of letters) {
    const l = new THREE.Group(), shape = poly(edge); if (hole) shape.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y))));
    const solid = new THREE.ExtrudeGeometry(shape, { depth: 0.62, bevelSize: 0.09, bevelThickness: 0.14, bevelSegments: 1 }).translate(0, 0, -0.3); l.add(new THREE.Mesh(solid, [face, trim]));
    word.add(l);
  }
  scene.add(word);

  // Wet black rock with a crater where it landed.
  const ground = new THREE.Group(), land = new THREE.PlaneGeometry(60, 40, 150, 100).rotateX(-Math.PI / 2), a = land.attributes.position;
  const n = (x: number, z: number) => sin(x * 1.7 + cos(z * 1.3) * 2) * 0.16 + sin(z * 2.9 + x * 0.7) * 0.1 + sin(x * 6.1 + z * 4.7) * 0.055 + sin(x * 13 - z * 9) * 0.03;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), r = Math.hypot(x, z * 1.15); a.setY(i, n(x, z) * (0.6 + r * 0.09) - 0.9 * Math.exp(-r * r * 0.42) + 0.62 * Math.exp(-((r - 2.5) ** 2) * 1.6) + max(0, r - 12) * 0.05); }
  land.computeVertexNormals(); const rock = new THREE.MeshStandardMaterial({ color: 0x2b3036, roughness: 0.46, metalness: 0.12, bumpMap: worn(91, 1500), bumpScale: 6, flatShading: true }); rock.bumpMap!.repeat.set(16, 11); ground.add(new THREE.Mesh(land, rock));
  for (let i = 0; i < 46; i++) { const r = 2 + (i % 9) * 0.5, q = i * 2.4, m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 + (i % 5) * 0.07), rock); m.position.set(cos(q) * r, 0.24 - (i % 3) * 0.08, sin(q) * r * 0.9); m.rotation.set(i, i * 2, 0); ground.add(m); }
  ground.position.z = 0.6; scene.add(ground); const relic = mjolnir(), hammer = new THREE.Group(); hammer.add(relic.g); scene.add(hammer);
  return { progress(v) { if (!still && !card) p = v; }, dispose() { sky.dispose(); stage.dispose(); } };
}
