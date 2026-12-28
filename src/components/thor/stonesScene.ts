import * as THREE from "three";
import { worn } from "@/components/vault/relics";
import { createStage, paint, studio, type SceneOptions, type SceneView } from "@/lib/three/stage";
import { carve, signs } from "./runes";
import { createBolts, createRain, createSky } from "./storm";

const W = 512, H = 900, { sin, cos, max, min } = Math, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** The carving on one stone: a serpent round the edge with his name for the power along its back, and a picture in the middle. */
function engrave(g: CanvasRenderingContext2D, name: string, sign: string, color: string) {
  g.strokeStyle = color; g.lineCap = "butt"; g.lineJoin = "miter";
  const path = new Path2D("M96 862V260C96 110 180 66 256 66S416 110 416 260V862"), inner = new Path2D("M168 862V270C168 170 214 140 256 140S344 170 344 270V862"); g.lineWidth = 9; g.stroke(path); g.stroke(inner); g.stroke(new Path2D("M96 862L132 822L168 862M344 862L380 822L416 862"));
  const { marks, length } = carve(name), scale = min(7.4, 1500 / length), line = [[132, 800], [132, 262], [256, 103], [380, 262], [380, 800]];
  // Runes follow the snake: up the left side, over the top and down the right.
  const total = 538 + 400 + 538, at = (d: number): [number, number, number] => { if (d < 538) return [132, 800 - d, -Math.PI / 2]; if (d > 938) return [380, 262 + d - 938, Math.PI / 2]; const a = Math.PI - ((d - 538) / 400) * Math.PI; return [256 + cos(a) * 124, 262 - sin(a) * 159, Math.PI / 2 - a]; };
  void line; const start = (total - length * scale) / 2; g.lineWidth = 9 / scale;
  for (const m of marks) { const [x, y, r] = at(start + m.x * scale); g.save(); g.translate(x, y); g.rotate(r); g.scale(scale * 0.86, scale * 0.86); g.translate(0, -4); g.stroke(new Path2D(m.d)); g.restore(); }
  g.save(); g.translate(180, 330); g.scale(1.52, 1.52); g.lineWidth = 6; g.stroke(new Path2D(sign)); g.restore();
  g.lineWidth = 8; g.stroke(new Path2D("M200 560L256 620L312 560M200 640L256 700L312 640M200 720L256 780L312 720"));
}

/** Six standing stones on a headland. `pick` lists the powers' names; `set` takes a number to bring lightning down on that stone, or "all". */
export function createStones(canvas: HTMLCanvasElement, { still, pick }: SceneOptions): SceneView {
  const names = pick.split("|"), lit = names.map(() => 0), on = names.map(() => false); let wait = 2, over = -1, flash = 0;
  const stage = createStage(canvas, still, (dt, t) => {
    wait -= dt; if (!still && wait < 0) { wait = 2.4 + Math.random() * 4; const x = (Math.random() - 0.5) * 40; bolts.strike(V(x, 18, -34), V(x + 3, -2, -34), stage.camera.position, 0.4, 0.6, 0.7); }
    flash = still ? 0 : bolts.tick(dt); sky.u.uFlash.value.set(bolts.last.x, max(6, bolts.last.y), -16, flash * 0.62); key.intensity = 1 + flash * 4.5; rain.u.uT.value = t; rain.u.uLit.value = flash;
    stones.forEach((s, i) => { lit[i] += ((on[i] ? 1 : 0) - lit[i]) * min(1, dt * (still ? 99 : 5)); s.m.emissiveIntensity = lit[i] * (1.5 + sin(t * 2 + i) * 0.25) + (over === i ? 0.45 : 0); s.light.intensity = lit[i] * 5; });
    stage.camera.position.set(still ? 0 : sin(t * 0.17) * 0.5, eyeY, far); stage.camera.lookAt(0, lookY, 0); sky.render(stage.camera, t);
  }, (aspect) => {
    const tall = aspect < 1.05; far = tall ? max(13.5, 10.8 / aspect) : max(11.4, 19.4 / aspect); eyeY = tall ? 3 : 1.75; lookY = tall ? 2.3 : 1.95;
    stones.forEach((s, i) => { const c = tall ? (i % 3) - 1 : i - 2.5, back = tall && i < 3; s.g.position.set(tall ? c * 2.25 : c * 2.2, back ? 1.9 : 0, tall ? (back ? -3.2 : 0.6) : Math.abs(c) * 0.42 - 0.6); s.g.rotation.y = -c * 0.09; s.g.scale.setScalar(tall ? 0.86 : 1); });
    ledge.visible = tall;
  });
  let far = 12, eyeY = 1.7, lookY = 1.9; const { scene, renderer } = stage;
  scene.environment = studio(renderer, [[-7, 9, 7, 9, 5, 6, 0xc4d8ee], [9, 3, 6, 3, 12, 4, 0xa3bfdf], [0, 1, -10, 30, 3, 5, 0xffcf9a], [0, 6, 12, 8, 4, 2.4, 0xe3ecf5]], 0x222a32);
  const key = new THREE.DirectionalLight(0xdbe8f8, 1); key.position.set(-5, 8, 7); scene.add(key); const sky = createSky(renderer, { low: "#74838d", high: "#1b2630", glow: "#e8c08a" }), bolts = createBolts(scene, 5), rain = createRain(420); scene.add(sky.show, rain.m);
  let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stones = names.map((name, i) => {
    const map = paint(W, H, (g) => { g.fillStyle = ["#7d8380", "#86847c", "#767f82", "#8a8780", "#7b827c", "#828486"][i]; g.fillRect(0, 0, W, H); for (let k = 0; k < 7000; k++) { const c = 70 + rnd() * 120; g.fillStyle = `rgba(${c},${c + 2},${c},.2)`; g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 3, 1 + rnd() * 3); } for (let k = 0; k < 34; k++) { const x = rnd() * W, y = rnd() * H, r = 8 + rnd() * 34; g.fillStyle = rnd() > 0.5 ? "rgba(196,190,140,.2)" : "rgba(60,74,62,.24)"; g.beginPath(); for (let q = 0; q < 9; q++) { const a = (q / 9) * 6.283, b = r * (0.6 + rnd() * 0.6); g.lineTo(x + cos(a) * b, y + sin(a) * b); } g.fill(); } engrave(g, name, signs[i], "#9c2f1c"); });
    const cut = paint(W, H, (g) => { g.fillStyle = "#8a8a8a"; g.fillRect(0, 0, W, H); for (let k = 0; k < 4000; k++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.12)"; g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 6, 2 + rnd() * 6); } engrave(g, name, signs[i], "#101010"); }, false);
    const glow = paint(W, H, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.filter = "blur(9px)"; engrave(g, name, signs[i], "#3f86d8"); g.filter = "none"; engrave(g, name, signs[i], "#e4f3ff"); });
    const o = new THREE.Shape(), w = 0.88, h = 3.1 + (i % 3) * 0.12, j = () => (rnd() - 0.5) * 0.09; [[-w * 0.94, -0.4], [w * 0.94, -0.4], [w + j(), 0.9], [w + j(), 1.9], [w * 0.86, 2.5 + j()], [w * 0.52, h - 0.14], [0.05 + j(), h], [-w * 0.5, h - 0.1], [-w * 0.88, 2.45 + j()], [-w + j(), 1.8], [-w + j(), 0.8]].forEach(([x, y]) => o.lineTo(x, y)); o.closePath();
    const geo = new THREE.ExtrudeGeometry(o, { depth: 0.34, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 2 }).translate(0, 0, -0.17), uv = geo.attributes.uv, pos = geo.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, (pos.getX(k) + w) / (2 * w), (pos.getY(k) + 0.05) / (h + 0.05));
    const m = new THREE.MeshStandardMaterial({ map, bumpMap: cut, bumpScale: 7, roughness: 0.66, emissive: 0xffffff, emissiveMap: glow, emissiveIntensity: 0 }), side = new THREE.MeshStandardMaterial({ color: 0x5f6664, roughness: 0.72, bumpMap: worn(40 + i, 500), bumpScale: 5 });
    const mesh = new THREE.Mesh(geo, [m, side]), g = new THREE.Group(), light = new THREE.PointLight(0x8cc6ff, 0, 5); light.position.set(0, 0.5, 1.2); g.add(mesh, light); mesh.userData.i = i; scene.add(g); return { g, m, mesh, light, h };
  });
  const turf = new THREE.MeshStandardMaterial({ color: 0x39422a, roughness: 0.96, bumpMap: worn(17, 1500), bumpScale: 9 }); turf.bumpMap!.repeat.set(20, 14);
  const land = new THREE.PlaneGeometry(70, 34, 90, 44).rotateX(-Math.PI / 2), q = land.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i); q.setY(i, sin(x * 0.7 + z) * 0.08 + sin(x * 2.3 - z * 1.9) * 0.05 - max(0, -z - 5) * 0.35); } land.computeVertexNormals(); const floor = new THREE.Mesh(land, turf); floor.position.set(0, -0.06, -1); scene.add(floor);
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(14, 2.6, 4.4), turf); ledge.position.set(0, 0.6, -4.4); scene.add(ledge);
  const blade = new THREE.ConeGeometry(0.02, 0.42, 3).translate(0, 0.2, 0), grass = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), 5200), o = new THREE.Object3D(), tint = new THREE.Color();
  for (let i = 0; i < 5200; i++) { o.position.set((rnd() - 0.5) * 21, -0.05, -2.6 + rnd() * 9.4); o.rotation.set((rnd() - 0.5) * 0.7, rnd() * 6, -0.35 - rnd() * 0.5); o.scale.setScalar(0.5 + rnd()); o.updateMatrix(); grass.setMatrixAt(i, o.matrix); grass.setColorAt(i, tint.setHSL(0.17 + rnd() * 0.08, 0.3, 0.13 + rnd() * 0.17)); } scene.add(grass);

  const ray = new THREE.Raycaster(), xy = new THREE.Vector2();
  const find = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); xy.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2); ray.setFromCamera(xy, stage.camera); return (ray.intersectObjects(stones.map((s) => s.mesh))[0]?.object.userData.i as number | undefined) ?? -1; };
  let sx = 0, sy = 0; const down = (e: PointerEvent) => { sx = e.clientX; sy = e.clientY; }, move = (e: PointerEvent) => { const i = find(e); if (i !== over) { over = i; canvas.style.cursor = i < 0 ? "" : "pointer"; if (still) stage.draw(); } };
  const up = (e: PointerEvent) => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 9) return; const i = find(e); if (i >= 0) canvas.dispatchEvent(new CustomEvent("thor:stone", { bubbles: true, detail: i })); }, out = () => { over = -1; };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointerleave", out);
  return {
    set(id) { if (id === "all") on.fill(true); const i = Number(id); if (stones[i]) { on[i] = true; if (!still) { const s = stones[i], top = s.g.localToWorld(V(0, s.h, 0)); bolts.strike(V(top.x + (Math.random() - 0.5) * 5, 13, top.z - 2), top, stage.camera.position, 1.25, 0.85, 1.1); wait = 3; } } if (still) stage.draw(); },
    dispose() { sky.dispose(); stage.dispose(); },
  };
}
