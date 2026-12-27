import * as THREE from "three";
import { adaptive } from "@/lib/three/stage";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Reactor = { set: (v: { output: number; apart: number }) => void; dispose: () => void };

/** A chest reactor built from primitives. Drag turns it; it only renders while on screen. */
export function createReactor(canvas: HTMLCanvasElement, still: boolean): Reactor {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const tune = adaptive(renderer);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);

  const steel = new THREE.MeshStandardMaterial({ color: 0xaab4ba, metalness: 1, roughness: 0.28 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a3036, metalness: 0.9, roughness: 0.45 });
  const copper = new THREE.MeshStandardMaterial({ color: 0xd9793a, metalness: 1, roughness: 0.32 });
  const glow = new THREE.MeshStandardMaterial({ color: 0x0b2a33, emissive: 0x7fe9ff, roughness: 0.4 });
  const core = new THREE.MeshStandardMaterial({ color: 0x123038, emissive: 0xd4faff, roughness: 0.3 });

  const model = new THREE.Group();
  scene.add(model);
  const layers: { group: THREE.Group; z: number; spread: number }[] = [];
  const layer = (z: number, spread: number) => {
    const group = new THREE.Group();
    layers.push({ group, z, spread });
    model.add(group);
    return group;
  };
  const add = (to: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const mesh = new THREE.Mesh(geo, mat);
    to.add(mesh);
    return mesh;
  };
  const disc = (r: number, depth: number, seg = 72) => new THREE.CylinderGeometry(r, r, depth, seg).rotateX(Math.PI / 2);
  const ring = (outer: number, inner: number, depth: number) => {
    const shape = new THREE.Shape().absarc(0, 0, outer, 0, Math.PI * 2, false);
    shape.holes.push(new THREE.Path().absarc(0, 0, inner, 0, Math.PI * 2, true));
    return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 72 }).translate(0, 0, -depth / 2);
  };

  const back = layer(-0.34, -1.5);
  add(back, disc(1.62, 0.12), dark);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const bolt = add(back, new THREE.CylinderGeometry(0.06, 0.06, 0.2, 6).rotateX(Math.PI / 2), steel);
    bolt.position.set(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0.02);
  }
  const housing = layer(-0.05, -0.7);
  add(housing, ring(1.78, 1.52, 0.42), steel);

  const coils = layer(0, 0.05);
  add(coils, new THREE.TorusGeometry(1.14, 0.17, 20, 120), glow);
  for (let i = 0; i < 10; i++) {
    const wrap = new THREE.Group();
    wrap.rotation.z = (i / 10) * Math.PI * 2;
    for (let k = -3; k <= 3; k++) {
      const a = k * 0.043;
      const turn = add(wrap, new THREE.TorusGeometry(0.225, 0.026, 10, 28), copper);
      turn.position.set(Math.cos(a) * 1.14, Math.sin(a) * 1.14, 0);
      turn.rotation.set(Math.PI / 2, 0, 0);
      turn.rotateY(a);
    }
    coils.add(wrap);
  }
  const heart = layer(0.02, 0.8);
  add(heart, disc(0.4, 0.2), core);
  add(heart, ring(0.56, 0.42, 0.3), steel);

  const front = layer(0.26, 1.7);
  add(front, ring(0.8, 0.7, 0.07), dark);
  add(front, ring(1.6, 1.46, 0.08), dark);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 10;
    const spoke = add(front, new THREE.BoxGeometry(0.7, 0.09, 0.07), steel);
    spoke.position.set(Math.cos(a) * 1.13, Math.sin(a) * 1.13, 0);
    spoke.rotation.z = a;
  }

  // A soft halo stands in for bloom, at a fraction of the cost.
  const paint = document.createElement("canvas");
  paint.width = paint.height = 128;
  const g2 = paint.getContext("2d")!;
  const grad = g2.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, "rgba(215,250,255,1)");
  grad.addColorStop(0.3, "rgba(120,225,255,.4)");
  grad.addColorStop(1, "rgba(80,200,255,0)");
  g2.fillStyle = grad;
  g2.fillRect(0, 0, 128, 128);
  const haloTexture = new THREE.CanvasTexture(paint);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  heart.add(halo);
  halo.position.z = 0.3;
  const lamp = new THREE.PointLight(0x9beeff, 0, 12, 1.6);
  lamp.position.z = 1.2;
  heart.add(lamp);

  const goal = { output: 0.6, apart: 0, rx: -0.28, ry: 0.5 };
  const now = { ...goal };
  let frame = 0, visible = false, last = 0, idle = 0;

  const render = (ms: number) => {
    const dt = Math.min(0.05, (ms - last) / 1000 || 0.016);
    last = ms;
    if (!dragging && !still) { idle += dt; goal.ry = baseY + Math.sin(idle * 0.5) * 0.35; }
    const ease = still ? 1 : 1 - Math.exp(-dt * 7);
    (Object.keys(goal) as (keyof typeof goal)[]).forEach((k) => { now[k] += (goal[k] - now[k]) * ease; });
    const hum = still ? 1 : 1 + Math.sin(ms * 0.012) * 0.03 * now.output;
    model.rotation.set(now.rx, now.ry + now.apart * 0.55, 0);
    for (const l of layers) l.group.position.z = l.z + l.spread * now.apart;
    glow.emissiveIntensity = now.output * 2.6 * hum;
    core.emissiveIntensity = now.output * 3 * hum;
    lamp.intensity = now.output * 16;
    halo.scale.setScalar(0.6 + now.output * 4.6 * hum);
    halo.material.opacity = Math.min(1, now.output * 1.1);
    if (!still) tune(dt);
    renderer.render(scene, camera);
    if (visible && !still) frame = requestAnimationFrame(render);
  };
  // Nothing is drawn until the shaders have compiled in the background, so the page never freezes.
  let warm = false, over = false;
  const kick = () => { if (!warm) return; cancelAnimationFrame(frame); frame = requestAnimationFrame(render); };
  renderer.compileAsync(scene, camera).then(() => { warm = !over; kick(); });

  let dragging = false, px = 0, py = 0, baseY = goal.ry;
  const down = (e: PointerEvent) => { dragging = true; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    goal.ry += (e.clientX - px) * 0.009;
    goal.rx = Math.max(-1.2, Math.min(1.2, goal.rx + (e.clientY - py) * 0.009));
    px = e.clientX; py = e.clientY;
    if (still) kick();
  };
  const up = () => { if (dragging) { dragging = false; idle = 0; baseY = goal.ry; } };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = 8.2 / Math.min(1, camera.aspect);
    camera.updateProjectionMatrix();
    kick();
  });
  resize.observe(canvas);
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); });
  seen.observe(canvas);

  return {
    set(v) { Object.assign(goal, v); if (still) kick(); },
    dispose() {
      over = true;
      warm = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      model.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      [steel, dark, copper, glow, core, halo.material].forEach((m) => m.dispose());
      haloTexture.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
