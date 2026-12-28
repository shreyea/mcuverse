import * as THREE from "three";
import { createStage, paint, studio, turntable, type SceneOptions, type SceneView } from "@/lib/three/stage";
import { relics, type Relic } from "./relics";

/** Sent when someone drags the hammer upwards with a mouse. */
export const LIFT = "vault:lift";
const BASE = -1.55;

/**
 * One plinth for every lot. `set` takes "name|left", "name|right" or "name|middle" to change the lot, and
 * ":act", ":worthy" or ":rest" for what is on show. Mode "card" is the small one on the home page.
 */
export function createLots(canvas: HTMLCanvasElement, { still, mode, pick }: SceneOptions): SceneView {
  const card = mode === "card", made = new Map<string, Relic>(), making = new Map<string, Promise<void>>();
  let [name, side] = pick.split("|"), next = "", drop = 0, falling = false, k = 0, goal = 0, over = false, half = 4;
  const rig = new THREE.Group(), lift = new THREE.Group(), spin = new THREE.Group(); lift.add(spin); rig.add(lift); spin.position.y = BASE;

  const stage = createStage(canvas, still, (dt, t) => {
    // Changing lots: the plinth sinks out of sight like a stage lift and comes back with the next one.
    if (falling) { drop = still ? 1 : Math.min(1, drop + dt / 0.42); if (drop === 1 && made.has(next.split("|")[0])) { [name, side] = next.split("|"); falling = false; k = goal = 0; show(); } }
    if (!falling && drop > 0) drop = still ? 0 : Math.max(0, drop - dt / 0.7);
    const d = falling ? drop * drop : drop * drop * drop; lift.position.y = -d * 7.5;
    k = still ? goal : goal > k ? Math.min(goal, k + dt / 0.9) : Math.max(goal, k - dt / 0.6);
    spin.rotation.y = turn(dt, t); made.get(name)?.update?.(t, card ? 0.12 : k * k * (3 - 2 * k), dt);
  }, (aspect) => {
    stage.camera.fov = 28; stage.camera.position.set(0, 0.55, card ? Math.max(12.5, 9 / aspect) : Math.max(13.4, 9.6 / aspect)); stage.camera.lookAt(0, 0.55, 0);
    half = stage.camera.position.z * 0.2493 * aspect; place();
  });
  const place = () => { const wide = canvas.clientWidth > 860 || (card && canvas.clientWidth > 640); rig.position.x = wide && side !== "middle" ? (side === "left" ? -1 : 1) * half * 0.44 : 0; };
  const turn = turntable(canvas, still, stage.draw, (t) => Math.sin(t * 0.35) * 0.42 - 0.12, !card);
  const { scene, renderer, camera } = stage;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMappingExposure = 1.08;
  scene.environment = studio(renderer, [[-6, 8, 9, 7, 4, 10, 0xffffff], [10, 3, 5, 2.2, 12, 8, 0xffe6c4], [-11, -2, 3, 2, 12, 5, 0xc4d8ff], [0, -10, 7, 14, 3, 2, 0xffffff], [3, 9, -8, 8, 3, 7, 0xffffff], [0, 3, 15, 4, 2, 2, 0xffffff]], 0x35322f);
  const key = new THREE.DirectionalLight(0xfff1dc, 2.2); key.position.set(-5, 9, 8); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); key.shadow.radius = 5; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.025;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 2, far: 24 }); rig.add(key, key.target); scene.add(rig);

  // The plinth: pale stone, with a turning steel top.
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stone = paint(512, 512, (g) => { g.fillStyle = "#e6e1d8"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { const c = 150 + rnd() * 90; g.fillStyle = `rgba(${c},${c - 4},${c - 12},.35)`; g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 2, 1 + rnd() * 2); } });
  const block = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 6, 96), new THREE.MeshStandardMaterial({ map: stone, roughness: 0.72 })); block.position.y = BASE - 3.09; block.receiveShadow = true;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.58, 0.09, 96), new THREE.MeshStandardMaterial({ color: 0xd7d8d6, metalness: 0.9, roughness: 0.34 })); top.position.y = BASE - 0.045; top.receiveShadow = true; lift.add(block, top);

  const show = () => { for (const [id, r] of made) r.g.visible = id === name; place(); };
  const build = (id: string) => { let p = making.get(id); if (!p) making.set(id, (p = construct(id))); return p; };
  const construct = async (id: string) => {
    if (made.has(id) || !relics[id]) return;
    const r = relics[id](); if (card) r.g.scale.setScalar(1.05);
    // Compile off to one side, so switching lots never stalls the page.
    try { await renderer.compileAsync(r.g, camera, scene); } catch { /* It will compile when first drawn. */ }
    if (over) return; made.set(id, r); r.g.visible = id === name; spin.add(r.g); stage.draw();
  };
  const first = relics[name]?.(); if (first) { made.set(name, first); spin.add(first.g); }
  const queue = async () => { for (const id of Object.keys(relics)) { if (over) return; await new Promise((r) => setTimeout(r, 180)); await build(id); } };
  if (!card) void queue();

  let from = 0, up = false;
  const down = (e: PointerEvent) => { from = e.clientY; up = e.pointerType === "mouse" && name === "mjolnir"; };
  const move = (e: PointerEvent) => { if (up && from - e.clientY > 70) { up = false; canvas.dispatchEvent(new CustomEvent(LIFT, { bubbles: true })); } };
  const end = () => { up = false; };
  if (!card) { canvas.style.cursor = "grab"; canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", end); }

  return {
    set(id) {
      if (id[0] === ":") { if (made.has("mjolnir")) made.get("mjolnir")!.g.userData.worthy = id === ":worthy" || (id === ":rest" && made.get("mjolnir")!.g.userData.worthy); goal = id === ":rest" ? 0 : 1; if (still) stage.draw(); return; }
      if (id === (falling ? next : `${name}|${side}`)) return;
      next = id; falling = true; void build(id.split("|")[0]).then(() => stage.draw()); if (still) stage.draw();
    },
    dispose() { over = true; stage.dispose(); },
  };
}
