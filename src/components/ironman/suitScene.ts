import * as THREE from "three";
import { adaptive } from "@/lib/three/stage";
import { buildArmour } from "./armour";

export type Finish = { main: number; trim: number; glow: number; rough?: number; coat?: number; /** Sides of the chest light; round if missing. */ core?: 3 | 5 | 6; /** Drawn broader, for the Hulkbusters. */ bulk?: boolean };
export const finishes: Record<string, Finish> = {
  "mark-1": { main: 0x75726c, trim: 0x5a4c3d, glow: 0xffd9a0, rough: 0.62, coat: 0 },
  "mark-2": { main: 0xc4ccd1, trim: 0x9aa4aa, glow: 0x9beeff, rough: 0.2, coat: 0.3 },
  "mark-3": { main: 0x9c0d12, trim: 0xd99a2e, glow: 0x9beeff },
  "mark-5": { main: 0xa81317, trim: 0xb9c0c5, glow: 0xa5f0ff },
  "mark-4": { main: 0xa50f15, trim: 0xcf9330, glow: 0x9beeff },
  "mark-6": { main: 0x98090f, trim: 0xd29a35, glow: 0xb8f6ff, core: 3 },
  "mark-7": { main: 0x8d0a10, trim: 0xc88f2b, glow: 0x9beeff, rough: 0.34 },
  "mark-17": { main: 0x8c1013, trim: 0xb98a35, glow: 0xd8fbff, rough: 0.36 },
  "mark-33": { main: 0xa8141b, trim: 0xccd2d6, glow: 0x9beeff },
  "mark-38": { main: 0x23508c, trim: 0xaeb6bd, glow: 0xb6f4ff, rough: 0.42, bulk: true },
  "mark-43": { main: 0x9a0c12, trim: 0xdca53c, glow: 0xb6f4ff, rough: 0.24 },
  "mark-44": { main: 0x8b0f13, trim: 0xb8862c, glow: 0xc9f8ff, rough: 0.4, bulk: true },
  "mark-45": { main: 0x970a11, trim: 0x8a1a16, glow: 0xb6f4ff, rough: 0.2, core: 6 },
  "mark-46": { main: 0x8f0b11, trim: 0xb9a37a, glow: 0xb6f4ff, rough: 0.24, core: 5 },
  "mark-47": { main: 0xb4bbc1, trim: 0xb0261d, glow: 0xb6f4ff, rough: 0.24, core: 5 },
  "mark-48": { main: 0x861016, trim: 0xb4bac0, glow: 0x9beeff, rough: 0.32, bulk: true },
  "mark-42": { main: 0xd9a441, trim: 0x8f0d13, glow: 0xb6f4ff },
  "mark-50": { main: 0x7e0a12, trim: 0xa8701f, glow: 0x7fe2ff, rough: 0.2 },
  "mark-85": { main: 0x860b13, trim: 0xe6ad3a, glow: 0xa9f3ff, rough: 0.2 },
};

/** Order the parts lock in: boots first, faceplate last. */
const sequence = ["boot", "shin", "knee", "thigh", "thigh-plate", "hips", "abs-3", "abs-2", "abs-1", "neck", "chest", "arm", "shoulder", "forearm", "hand", "skull", "face", "eyes"];
const clamp = THREE.MathUtils.clamp;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** A dark studio with long softboxes: what makes car paint look like car paint. */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  const box = new THREE.Mesh(new THREE.BoxGeometry(30, 20, 30), new THREE.MeshBasicMaterial({ color: 0x17191d, side: THREE.BackSide }));
  room.add(box);
  const lamp = (w: number, h: number, x: number, y: number, z: number, power: number, tint = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  lamp(3, 15, -11, 3, 7, 9); lamp(2, 15, 12, 2, 5, 7, 0xffe9d2); lamp(14, 3, 0, 9.5, 3, 8); lamp(1.2, 14, -5, 1, 13, 3.5); lamp(6, 12, 9, 2, -12, 4.5, 0xffd9c0); lamp(6, 12, -9, 2, -12, 4.5, 0xffd9c0); lamp(20, 6, 0, -9, 4, 0.8, 0xff9a70);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.02);
  pmrem.dispose();
  room.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
  return target;
}

function haloTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.18, "rgba(255,255,255,.55)"); r.addColorStop(0.5, "rgba(255,255,255,.12)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export type SuitView = {
  /** 0 is a scattered blueprint, 1 is a finished suit with the lights on. */
  progress: (p: number) => void;
  finish: (id: string, animate: boolean) => void;
  dispose: () => void;
};

export function createSuit(canvas: HTMLCanvasElement, opt: { still: boolean; finish: string; mode: "hero" | "bay" | "bust" }): SuitView {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const tune = adaptive(renderer);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const env = studio(renderer);
  scene.environment = env.texture;
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 80);
  const key = new THREE.DirectionalLight(0xfff1e0, 1.6);
  key.position.set(-4, 7, 8);
  const rim = new THREE.DirectionalLight(0xffb080, 1.2);
  rim.position.set(6, 4, -6);
  scene.add(key, rim);

  const paint = () => new THREE.MeshPhysicalMaterial({ metalness: 0.88, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, side: THREE.DoubleSide });
  const base = { main: paint(), trim: paint(), dark: new THREE.MeshPhysicalMaterial({ color: 0x2b2e33, metalness: 0.9, roughness: 0.42, transparent: true, side: THREE.DoubleSide }), glow: new THREE.MeshStandardMaterial({ color: 0x0a1418, emissive: 0xffffff, transparent: true, side: THREE.DoubleSide }) };
  const underMat = new THREE.MeshStandardMaterial({ color: 0x101215, metalness: 0.75, roughness: 0.55, transparent: true });
  const lineMat = new THREE.LineBasicMaterial({ color: 0xe6f3ff, transparent: true });
  const { root, body, plates } = buildArmour(base, underMat, lineMat);
  const rig = new THREE.Group();
  rig.add(root);
  scene.add(rig);

  // Chest reactor: housing, segmented ring, lens.
  const reactor = new THREE.Group();
  reactor.position.set(0, 6.0, 0.645);
  reactor.rotation.x = -0.06;
  const steel = new THREE.MeshStandardMaterial({ color: 0xb9c2c8, metalness: 1, roughness: 0.25, transparent: true });
  const light = new THREE.MeshStandardMaterial({ color: 0x0a1418, emissive: 0xffffff, transparent: true });
  const add = (g: THREE.BufferGeometry, m: THREE.Material, z = 0) => { const o = new THREE.Mesh(g, m); o.position.z = z; reactor.add(o); return o; };
  add(new THREE.TorusGeometry(0.185, 0.026, 16, 56), steel, 0.03);
  add(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 48).rotateX(Math.PI / 2), underMat, -0.01);
  for (let i = 0; i < 10; i++) add(new THREE.TorusGeometry(0.127, 0.022, 10, 10, (Math.PI * 2 / 10) * 0.74), light, 0.03).rotation.z = (i / 10) * Math.PI * 2;
  add(new THREE.TorusGeometry(0.086, 0.01, 10, 40), steel, 0.035);
  add(new THREE.CircleGeometry(0.076, 32), light, 0.034);
  const roundCore = reactor.children.slice(2);
  const shapedCores = ([3, 5, 6] as const).map((sides) => {
    const shape = new THREE.Group();
    const tip = sides === 3 ? -Math.PI / 2 : Math.PI / 2;
    for (const [r, w, m] of [[0.125, 0.026, light], [0.078, 0.012, steel], [0.04, 0.026, light]] as const) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, w, 10, sides), m); o.rotation.z = tip; o.position.z = 0.035; shape.add(o); }
    reactor.add(shape);
    return { sides, shape };
  });
  const halos = haloTexture();
  const halo = (size: number) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halos, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(size); return s; };
  const chestHalo = halo(1.9);
  chestHalo.position.z = 0.14;
  const chestLamp = new THREE.PointLight(0xffffff, 0, 3.4, 1.7);
  chestLamp.position.z = 0.45;
  reactor.add(chestHalo, chestLamp);
  root.add(reactor);
  const eyeHalos = [-1, 1].map((x) => { const h = halo(0.55); h.position.set(x * 0.2, 7.36, 0.5); root.add(h); return h; });

  const floor = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: halos, color: 0x000000, transparent: true, opacity: 0.75, depthWrite: false }));
  floor.position.y = -0.05;
  floor.scale.z = 0.7;
  rig.add(floor);

  let goal = opt.still ? 1 : opt.mode === "hero" ? 0 : 1, now = goal, tween = 1;
  let frame = 0, last = 0, visible = false, clock = 0;
  let turn = opt.mode === "bay" ? 0.45 : opt.mode === "bust" ? 0.42 : 0, turnGoal = turn, dragging = false, px = 0, idle = 0;
  const home = new THREE.Vector3();

  const paintAs = (id: string) => {
    const f = finishes[id] ?? finishes["mark-3"];
    for (const p of plates) {
      const m = p.mesh.material as THREE.MeshPhysicalMaterial;
      if (p.tone === "main" || p.tone === "trim") { m.color.setHex(f[p.tone]); m.roughness = f.rough ?? 0.28; m.clearcoat = f.coat ?? 1; }
      if (p.tone === "glow") m.emissive.setHex(f.glow);
    }
    for (const o of roundCore) o.visible = !f.core;
    for (const c of shapedCores) c.shape.visible = c.sides === f.core;
    root.scale.set(f.bulk ? 1.3 : 1, f.bulk ? 0.96 : 1, f.bulk ? 1.3 : 1);
    light.emissive.setHex(f.glow);
    for (const h of [chestHalo, ...eyeHalos]) h.material.color.setHex(f.glow);
    chestLamp.color.setHex(f.glow);
  };
  paintAs(opt.finish);

  const pose = (p: number) => {
    for (const plate of plates) {
      const order = sequence.indexOf(plate.part) / sequence.length;
      const t = clamp((p - order * 0.58) / 0.2, 0, 1);
      const e = ease(t);
      home.copy(plate.group.userData.home as THREE.Vector3);
      plate.group.position.set(home.x + plate.out.x * (1 - e), home.y + plate.out.y * (1 - e), home.z + plate.out.z * (1 - e));
      plate.group.rotation.set(0, plate.spin * (1 - e), plate.spin * 0.35 * (1 - e));
      const solid = clamp((t - 0.55) / 0.35, 0, 1);
      const m = plate.mesh.material as THREE.Material;
      m.opacity = solid;
      m.transparent = solid < 1;
      m.depthWrite = solid > 0.5;
      plate.mesh.visible = solid > 0;
      plate.lines.visible = solid < 1;
    }
    const inner = clamp((p - 0.12) / 0.5, 0, 1);
    underMat.opacity = inner;
    underMat.transparent = inner < 1;
    underMat.depthWrite = inner > 0.5;
    body.visible = inner > 0;
    const shell = clamp((p - 0.5) / 0.12, 0, 1);
    steel.opacity = light.opacity = shell;
    reactor.visible = shell > 0;
    (floor.material as THREE.MeshBasicMaterial).opacity = 0.75 * clamp((p - 0.6) / 0.3, 0, 1);
    // Stutter, then hold.
    const on = p < 0.83 ? 0 : p < 0.85 ? 0.9 : p < 0.865 ? 0.15 : clamp((p - 0.865) / 0.05, 0, 1);
    const hum = opt.still ? 1 : 1 + Math.sin(clock * 5) * 0.04;
    light.emissiveIntensity = on * 1.7 * hum;
    chestLamp.intensity = on * 2.4;
    chestHalo.material.opacity = on * hum;
    for (const h of eyeHalos) h.material.opacity = on * 0.9;
    for (const plate of plates) if (plate.tone === "glow") (plate.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = on * 1.9;
  };

  const render = (ms: number) => {
    const dt = Math.min(0.1, (ms - last) / 1000 || 0.016);
    last = ms;
    clock += dt;
    const k = opt.still ? 1 : 1 - Math.exp(-dt * 6);
    now += (goal - now) * k;
    if (tween < 1) tween = Math.min(1, tween + dt / 1.5);
    pose(opt.mode === "hero" ? now : tween);
    if (opt.mode === "hero") {
      // Starts side-on like a drawing table model, ends square to the viewer.
      const p = ease(clamp(now / 0.86, 0, 1));
      rig.rotation.y = (1 - p) * -0.85 + (opt.still ? 0 : Math.sin(clock * 0.5) * 0.05 * p) + turnGoal;
      rig.position.z = (1 - p) * -3.4;
    } else {
      if (!dragging && !opt.still) { idle += dt; turnGoal += (opt.mode === "bay" ? 0.16 : Math.cos(idle * 0.5) * 0.06) * dt; }
      turn += (turnGoal - turn) * k;
      rig.rotation.y = turn;
    }
    if (!opt.still) tune(dt);
    renderer.render(scene, camera);
    if (visible && !opt.still) frame = requestAnimationFrame(render);
  };
  // Nothing is drawn until the shaders have compiled in the background, so the page never freezes.
  let warm = false, over = false;
  const kick = () => { if (!warm) return; cancelAnimationFrame(frame); frame = requestAnimationFrame(render); };
  renderer.compileAsync(scene, camera).then(() => { warm = !over; kick(); });

  const down = (e: PointerEvent) => { dragging = true; px = e.clientX; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (opt.mode === "hero") { if (e.pointerType === "mouse") turnGoal = (e.clientX / window.innerWidth - 0.5) * 0.5; return; }
    if (!dragging) return;
    turnGoal += (e.clientX - px) * 0.011;
    px = e.clientX;
    if (opt.still) kick();
  };
  const up = () => { dragging = false; };
  if (opt.mode === "bay") canvas.addEventListener("pointerdown", down);
  if (opt.mode !== "bust") (opt.mode === "hero" ? window : canvas).addEventListener("pointermove", move as EventListener);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (opt.mode === "bust") { camera.position.set(0, 7.0, 9.6 / Math.min(1, camera.aspect * 0.95)); camera.lookAt(0, 6.55, 0); }
    else { camera.position.set(0, 4.5, Math.max(20.6, 12.6 / camera.aspect)); camera.lookAt(0, 4.02, 0); }
    camera.updateProjectionMatrix();
    kick();
  });
  resize.observe(canvas);
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); else cancelAnimationFrame(frame); });
  seen.observe(canvas);

  return {
    progress(p) { if (!opt.still) goal = p; },
    finish(id, animate) { paintAs(id); if (animate && !opt.still) tween = 0; kick(); },
    dispose() {
      over = true;
      warm = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      canvas.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move as EventListener);
      canvas.removeEventListener("pointermove", move as EventListener);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
        if (o instanceof THREE.Sprite) o.material.dispose();
      });
      halos.dispose();
      env.dispose();
      renderer.dispose();
    },
  };
}
