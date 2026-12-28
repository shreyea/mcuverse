import * as THREE from "three";
import { createStage, paint, studio, type SceneOptions, type SceneView } from "@/lib/three/stage";

const TURN = Math.PI * 2, R = 2.75;
/** Sent while someone turns the dial by hand; the detail is the number at the pointer. */
export const DIAL = "vault:dial";

const disc = (r: number, hole = 0) => { const o = new THREE.Shape().absarc(0, 0, r, 0, TURN, false) as THREE.Shape; if (hole) o.holes.push(new THREE.Path().absarc(0, 0, hole, 0, TURN, true)); return o; };
const slab = (s: THREE.Shape, depth: number, bevel = 0.04, curve = 96) => new THREE.ExtrudeGeometry(s, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: curve });
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const swirl = () => paint(256, 256, (g) => {
  const d = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const a = Math.atan2(127.5 - y, x - 127.5) + Math.PI / 2, i = (y * 256 + x) * 4; d.data[i] = 127.5 + Math.cos(a) * 127; d.data[i + 1] = 127.5 + Math.sin(a) * 127; d.data[i + 2] = 255; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
}, false);

function dialFace(font: string) {
  return paint(1024, 1024, (g) => {
    g.fillStyle = "#0d0f0f"; g.fillRect(0, 0, 1024, 1024); g.translate(512, 512);
    for (let i = 0; i < 100; i++) {
      g.save(); g.rotate((i / 100) * TURN); g.fillStyle = "#f3ead2";
      const long = i % 10 === 0 ? 74 : i % 5 === 0 ? 54 : 34; g.fillRect(i % 10 ? -2.5 : -4.5, -494, i % 10 ? 5 : 9, long);
      if (i % 10 === 0) { g.font = `600 74px ${font}`; g.textAlign = "center"; g.fillText(String(i), 0, -350); }
      g.restore();
    }
  });
}

/** Rows of deposit boxes, for the walls of the room behind the door. */
const boxes = (font: string) => paint(1024, 512, (g) => {
  const rnd = dice(5); g.fillStyle = "#3b2a12"; g.fillRect(0, 0, 1024, 512);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) {
    const k = 150 + rnd() * 50, l = x * 85.33 + 3, t = y * 64 + 3, s = g.createLinearGradient(l, t, l + 79, t + 58);
    s.addColorStop(0, `rgb(${k + 40},${k + 4},${k - 62})`); s.addColorStop(1, `rgb(${k - 34},${k - 62},${k - 108})`);
    g.fillStyle = s; g.fillRect(l, t, 79, 58); g.fillStyle = "#1c1306"; g.beginPath(); g.arc(l + 60, t + 34, 5, 0, 7); g.fill();
    g.font = `600 19px ${font}`; g.fillText(String(y * 12 + x + 101), l + 9, t + 24);
  }
});

export function createDoor(canvas: HTMLCanvasElement, { still, pick }: SceneOptions): SceneView {
  const font = getComputedStyle(document.documentElement).getPropertyValue("--f-ui").trim() || "sans-serif";
  let value = 0, shown = 0, open = pick === "open" ? 1 : 0, goal = open, fallen = 0, aimX = 0, aimY = 0, tiltX = 0, tiltY = 0;
  const steel = new THREE.MeshPhysicalMaterial({ color: 0xb9bfc0, metalness: 1, roughness: 0.32, anisotropy: 0.8, anisotropyMap: swirl() });
  const bright = new THREE.MeshStandardMaterial({ color: 0xe2e4e3, metalness: 1, roughness: 0.14 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd8a648, metalness: 1, roughness: 0.22 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x232829, metalness: 0.8, roughness: 0.45 });
  const enamel = new THREE.MeshPhysicalMaterial({ color: 0x86a596, roughness: 0.42, metalness: 0.1, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const rig = new THREE.Group(), leaf = new THREE.Group(), hinge = new THREE.Group();
  const add = (to: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };

  // The wall: enamelled plates with a round mouth, a brass collar and a ring of rivets.
  const plate = new THREE.Shape([[-40, -24], [40, -24], [40, 24], [-40, 24]].map(([x, y]) => new THREE.Vector2(x, y)));
  plate.holes.push(new THREE.Path().absarc(0, 0, R + 0.12, 0, TURN, true));
  add(rig, slab(plate, 0.5, 0.05), enamel, 0, 0, -0.6);
  add(rig, slab(disc(R + 0.62, R + 0.1), 0.14, 0.06), brass, 0, 0, 0);
  add(rig, slab(disc(R + 0.14, R - 0.08), 1.5, 0.02), steel, 0, 0, -1.6);
  const rivet = new THREE.SphereGeometry(0.075, 20, 10, 0, TURN, 0, Math.PI / 2).rotateX(Math.PI / 2);
  const rivets = new THREE.InstancedMesh(rivet, bright, 24 + 60), at = new THREE.Matrix4();
  for (let i = 0; i < 24; i++) rivets.setMatrixAt(i, at.makeTranslation(Math.cos((i / 24) * TURN) * (R + 0.37), Math.sin((i / 24) * TURN) * (R + 0.37), 0.2));
  for (let i = 0; i < 60; i++) rivets.setMatrixAt(24 + i, at.makeTranslation((i % 2 ? 1 : -1) * 4.7, -9 + Math.floor(i / 2) * 0.62, -0.05));
  rig.add(rivets);
  for (const x of [-4.7, 4.7]) add(rig, new THREE.BoxGeometry(0.42, 40, 0.08), enamel, x, 0, -0.09);

  // The room behind it.
  const box = boxes(font); box.wrapS = box.wrapT = THREE.RepeatWrapping; box.repeat.set(1, 1);
  const lit = new THREE.MeshBasicMaterial({ map: box, color: 0xb98a4a }), room = new THREE.Group();
  for (const [x, turn] of [[-3.1, Math.PI / 2], [3.1, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), lit); m.position.set(x, 0, -7); m.rotation.y = turn; room.add(m); }
  const end = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6), new THREE.MeshBasicMaterial({ map: paint(256, 256, (g) => { const s = g.createRadialGradient(128, 150, 0, 128, 150, 170); s.addColorStop(0, "#fff0c4"); s.addColorStop(0.45, "#e2a850"); s.addColorStop(1, "#5a3512"); g.fillStyle = s; g.fillRect(0, 0, 256, 256); }) })); end.position.z = -12; room.add(end);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: paint(4, 256, (g) => { const s = g.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, "#ffe2a0"); s.addColorStop(1, "#3a2410"); g.fillStyle = s; g.fillRect(0, 0, 4, 256); }) })); floor.position.set(0, -2.1, -7); const roof = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 10).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4a2f12 })); roof.position.set(0, 2.9, -7); room.add(floor, roof);
  // A plinth at the far end, waiting.
  for (const [w, h, y] of [[1.1, 1.7, -1.25], [0.62, 0.62, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshBasicMaterial({ color: h > 1 ? 0x2a1a0a : 0x2f7dff })); m.position.set(0, y, -9.5); m.rotation.y = 0.6; room.add(m); }
  const cold = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: paint(128, 128, (g) => { const s = g.createRadialGradient(64, 64, 0, 64, 64, 64); s.addColorStop(0, "rgba(190,226,255,.95)"); s.addColorStop(0.25, "rgba(70,150,255,.5)"); s.addColorStop(1, "rgba(40,110,255,0)"); g.fillStyle = s; g.fillRect(0, 0, 128, 128); }) })); cold.position.set(0, 0, -8.9); room.add(cold);
  // Brown shadow around it, so no gap ever shows daylight.
  const dusk = new THREE.Mesh(new THREE.BoxGeometry(16, 9, 14), new THREE.MeshBasicMaterial({ color: 0x3a240e, side: THREE.BackSide })); dusk.position.z = -8.7; rig.add(room, dusk);

  // The door itself, in three steps, with bolts that reach into the frame.
  add(leaf, slab(disc(R - 0.12), 0.9, 0.06), steel, 0, 0, -0.95);
  add(leaf, slab(disc(R - 0.14, 2.05), 0.1, 0.05), bright, 0, 0, 0);
  add(leaf, slab(disc(2.02), 0.04, 0.03), steel, 0, 0, 0);
  add(leaf, slab(disc(1.36, 1.24), 0.12, 0.03), brass, 0, 0, 0.05);
  const bolts = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TURN + TURN / 24, g = new THREE.Group(); g.rotation.z = a; const b = add(g, new THREE.CylinderGeometry(0.15, 0.15, 0.95, 32).rotateZ(Math.PI / 2), bright, 2.42, 0, 0.12); add(g, slab(new THREE.Shape([[-0.18, -0.24], [0.18, -0.24], [0.18, 0.24], [-0.18, 0.24]].map(([x, y]) => new THREE.Vector2(x, y))), 0.24, 0.03, 8), brass, 2.3, 0, 0.05); leaf.add(g); return b; });
  const wheel = new THREE.Group(); wheel.position.z = 0.42;
  add(wheel, new THREE.TorusGeometry(1.62, 0.07, 20, 120), brass);
  for (let i = 0; i < 4; i++) { const s = new THREE.Group(); s.rotation.z = (i / 4) * TURN + Math.PI / 4; add(s, new THREE.CylinderGeometry(0.05, 0.07, 0.62, 20).rotateZ(Math.PI / 2), brass, 1.42); add(s, new THREE.CapsuleGeometry(0.1, 0.26, 8, 20).rotateZ(Math.PI / 2), dark, 1.88); wheel.add(s); }
  leaf.add(wheel);
  const dial = new THREE.Group(); dial.position.z = 0.16;
  const face = add(dial, new THREE.CylinderGeometry(1.08, 1.14, 0.16, 96).rotateX(Math.PI / 2), dark);
  const print = add(dial, new THREE.CircleGeometry(1.06, 96), new THREE.MeshPhysicalMaterial({ map: dialFace(font), roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.12 }), 0, 0, 0.085);
  add(dial, new THREE.CylinderGeometry(0.4, 0.48, 0.36, 64).rotateX(Math.PI / 2), bright, 0, 0, 0.24);
  const knurl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.05, 0.3), steel, 40), q = new THREE.Object3D();
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TURN; q.position.set(Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0.24); q.rotation.z = a; q.updateMatrix(); knurl.setMatrixAt(i, q.matrix); }
  dial.add(knurl); leaf.add(dial); face.castShadow = print.castShadow = false;
  add(leaf, new THREE.ConeGeometry(0.1, 0.22, 3).rotateX(Math.PI), new THREE.MeshStandardMaterial({ color: 0xd3202a, roughness: 0.4 }), 0, 1.19, 0.3);
  const lamps = [-0.34, 0, 0.34].map((a) => { const m = new THREE.MeshStandardMaterial({ color: 0x31120c, roughness: 0.3, emissive: 0x000000 }); add(leaf, new THREE.SphereGeometry(0.085, 24, 16), m, Math.sin(a) * -2.0 * -1, -Math.cos(a) * 1.98, 0.1); return m; });
  hinge.position.set(R + 0.1, 0, 0); leaf.position.x = -R - 0.1; hinge.add(leaf);
  for (const y of [-1.05, 1.05]) { add(rig, new THREE.CylinderGeometry(0.2, 0.2, 0.85, 32), bright, R + 0.32, y, 0.32); add(rig, new THREE.CylinderGeometry(0.24, 0.24, 0.1, 32), brass, R + 0.32, y + 0.45, 0.32); }
  rig.add(hinge);

  const stage = createStage(canvas, still, (dt) => {
    const near = (a: number, b: number, k: number) => (still ? b : a + (b - a) * (1 - Math.exp(-dt * k)));
    shown = near(shown, value, 16); dial.rotation.z = (shown / 100) * TURN;
    open = still ? goal : goal > open ? Math.min(goal, open + dt / 3.4) : Math.max(goal, open - dt / 2);
    const unwind = THREE.MathUtils.smootherstep(open, 0, 0.34), pull = THREE.MathUtils.smootherstep(open, 0.12, 0.38), go = THREE.MathUtils.smootherstep(open, 0.34, 1);
    wheel.rotation.z = unwind * TURN * 1.25; bolts.forEach((b) => { b.position.x = 2.42 - pull * 0.36; });
    hinge.rotation.y = go * 1.95; room.visible = dusk.visible = open > 0.3;
    lamps.forEach((m, i) => { const on = i < fallen || goal === 1; m.emissive.set(on ? 0x2dff8a : 0x5a0d06); m.emissiveIntensity = on ? 2.4 : 0.8; });
    tiltX = near(tiltX, aimX, 4); tiltY = near(tiltY, aimY, 4); rig.rotation.set(tiltX * 0.04, tiltY * 0.07, 0);
  }, (aspect) => {
    const wide = aspect > 1.2;
    stage.camera.fov = 30; stage.camera.position.set(0, 0, wide ? 15 : Math.max(15, 13.6 / aspect));
    const half = stage.camera.position.z * 0.268;
    rig.position.set(wide ? Math.min(3.9, half * aspect - 3.7) : 0, wide ? -0.15 : half * -0.07, 0);
    // The corridor points straight away from whoever is looking.
    room.rotation.y = -Math.atan(rig.position.x / stage.camera.position.z);
  });
  const { scene, renderer, camera } = stage;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  scene.environment = studio(renderer, [[-7, 8, 9, 9, 4, 9, 0xffffff], [10, 3, 6, 2.4, 12, 6, 0xffe3b8], [-11, -2, 4, 2, 11, 4, 0xd2f0e4], [0, -10, 7, 14, 3, 2.4, 0xffffff], [2, 3, 15, 8, 2, 2, 0xffffff]], 0x38423e);
  const key = new THREE.DirectionalLight(0xfff3df, 2); key.position.set(-5, 7, 10); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); key.shadow.radius = 4; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 2, far: 26 }); rig.add(key, key.target); scene.add(rig);

  // Turning the dial by hand.
  let held: number | null = null;
  const centre = new THREE.Vector3(), edge = new THREE.Vector3();
  const polar = (e: { clientX: number; clientY: number }) => {
    const b = canvas.getBoundingClientRect(); dial.getWorldPosition(centre); edge.copy(centre).setX(centre.x + 1.25); centre.project(camera); edge.project(camera);
    const x = e.clientX - b.left - ((centre.x + 1) / 2) * b.width, y = e.clientY - b.top - ((1 - centre.y) / 2) * b.height;
    return { a: Math.atan2(-y, x), on: goal === 0 && Math.hypot(x, y) < ((edge.x - centre.x) / 2) * b.width };
  };
  const down = (e: PointerEvent) => { const p = polar(e); if (!p.on) return; held = p.a; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; };
  const move = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect(); aimY = ((e.clientX - b.left) / b.width - 0.5) * 2; aimX = ((e.clientY - b.top) / b.height - 0.5) * 2;
    const p = polar(e);
    if (held === null) { canvas.style.cursor = p.on ? "grab" : ""; return; }
    let d = p.a - held; if (d > Math.PI) d -= TURN; else if (d < -Math.PI) d += TURN;
    held = p.a; value += (d / TURN) * 100;
    canvas.dispatchEvent(new CustomEvent(DIAL, { bubbles: true, detail: ((Math.round(value) % 100) + 100) % 100 })); if (still) stage.draw();
  };
  const up = () => { if (held === null) return; held = null; value = Math.round(value); canvas.style.cursor = ""; };
  const touch = (e: TouchEvent) => { if (e.touches.length === 1 && polar(e.touches[0]).on) e.preventDefault(); };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("touchstart", touch, { passive: false });

  return {
    /** Turns the dial to a number the short way round. */
    progress(n) { const d = ((((n - value) % 100) + 150) % 100) - 50; value = Math.round(value + d); if (still) stage.draw(); },
    set(id) { if (id === "open") goal = 1; else if (id === "shut") { goal = 0; fallen = 0; } else fallen = Number(id.slice(1)) || 0; if (still) stage.draw(); },
    dispose: () => { rivets.dispose(); knurl.dispose(); stage.dispose(); },
  };
}
