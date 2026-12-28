import * as THREE from "three";
import { createStage, paint, studio, type SceneOptions, type SceneView } from "@/lib/three/stage";

const go = THREE.MathUtils.smoothstep, { sin, cos, min, max, PI } = Math;
type P = [number, number];
const dice = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** Cuts a rectangle into cracked plates, small near the middle and large at the edges: each plate is every point closest to one seed. */
function shatter(w: number, h: number, n: number, rnd: () => number): { at: P; edge: P[] }[] {
  const seeds: P[] = Array.from({ length: n }, () => { const a = rnd() * PI * 2, r = rnd() ** 1.25; return [cos(a) * r * w * 0.62, sin(a) * r * h * 0.66]; });
  return seeds.map((s, i) => {
    let edge: P[] = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
    for (let j = 0; j < n && edge.length; j++) {
      if (j === i) continue;
      const o = seeds[j], nx = o[0] - s[0], ny = o[1] - s[1], c = (o[0] ** 2 + o[1] ** 2 - s[0] ** 2 - s[1] ** 2) / 2, side = (p: P) => p[0] * nx + p[1] * ny - c, out: P[] = [];
      edge.forEach((a, k) => { const b = edge[(k + 1) % edge.length], da = side(a), db = side(b); if (da <= 0) out.push(a); if (da * db < 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } });
      edge = out;
    }
    return { at: s, edge };
  }).filter((c) => c.edge.length > 2).map(({ edge }) => ({ edge, at: [edge.reduce((n, p) => n + p[0], 0) / edge.length, edge.reduce((n, p) => n + p[1], 0) / edge.length] as P }));
}

/** A factory wall in Rio: two coats of old paint, a safety sign, and somebody counting the days. */
function wallPaint(w: number, h: number, tall: boolean, stencil: string, hand: string) {
  const k = tall ? 170 : 150, rnd = dice(77);
  return paint(w * k, h * k, (g) => {
    const W = w * k, H = h * k, line = H * (tall ? 0.7 : 0.66);
    g.fillStyle = "#e8dfc4"; g.fillRect(0, 0, W, H); g.fillStyle = "#7d9a86"; g.fillRect(0, line, W, H); g.fillStyle = "#2c3a33"; g.fillRect(0, line - k * 0.05, W, k * 0.1);
    for (let i = 0; i < 2600; i++) { const x = rnd() * W, y = rnd() * H, r = rnd() ** 4 * k * 0.5 + 1; g.globalAlpha = 0.05 + rnd() * 0.05; g.fillStyle = rnd() > 0.5 ? "#5a4c33" : "#fffbe9"; g.beginPath(); g.ellipse(x, y, r, r * (0.4 + rnd()), rnd() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 26; i++) { const x = rnd() * W, y = rnd() * H * 0.4, l = (0.6 + rnd() * 2.4) * k, d = g.createLinearGradient(0, y, 0, y + l); d.addColorStop(0, "#6b542d"); d.addColorStop(1, "#6b542d00"); g.globalAlpha = 0.16; g.fillStyle = d; g.fillRect(x, y, (0.02 + rnd() * 0.12) * k, l); }
    g.globalAlpha = 1;
    // The sign.
    const u = tall ? k * 0.6 : k, sw = 6.6 * u, sh = 5 * u, x = W / 2 - sw / 2, y = H * (tall ? 0.41 : 0.47) - sh / 2;
    g.fillStyle = "#0004"; g.fillRect(x + u * 0.09, y + u * 0.12, sw, sh); g.fillStyle = "#f6f2e2"; g.fillRect(x, y, sw, sh); g.fillStyle = "#1f6b3a"; g.fillRect(x, y, sw, u * 1.02); g.lineWidth = u * 0.09; g.strokeStyle = "#1c2620"; g.strokeRect(x, y, sw, sh);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.font = `700 ${u * 0.62}px ${stencil}`; g.fillText("SAFETY FIRST", W / 2, y + u * 0.55, sw * 0.9);
    g.fillStyle = "#1c2620"; g.font = `700 ${u * 0.5}px ${stencil}`; g.fillText("DAYS WITHOUT INCIDENT", W / 2, y + u * 4.42, sw * 0.9);
    [1, 5, 8].forEach((n, i) => { const bx = W / 2 + (i - 1) * u * 1.75 - u * 0.78, by = y + u * 1.4; g.fillStyle = "#20291f"; g.fillRect(bx, by, u * 1.56, u * 2.5); g.fillStyle = "#f6f2e2"; g.font = `700 ${u * 2.3}px ${stencil}`; g.fillText(String(n), bx + u * 0.78, by + u * 1.32); g.fillStyle = "#0007"; g.fillRect(bx, by + u * 1.24, u * 1.56, u * 0.03); });
    // 158 pencil marks, in fives, and a reminder to himself.
    g.strokeStyle = "#3b4038"; g.lineCap = "round"; g.lineWidth = k * 0.032;
    const mark = (n: number, mx: number, my: number) => { g.beginPath(); for (let i = 0; i < min(4, n); i++) { g.moveTo(mx + i * k * 0.1 + rnd() * 5, my + rnd() * 6); g.lineTo(mx + i * k * 0.1 + rnd() * 8, my + k * 0.36 + rnd() * 6); } if (n > 4) { g.moveTo(mx - k * 0.07, my + k * 0.29); g.lineTo(mx + k * 0.4, my + k * 0.05); } g.stroke(); };
    const cols = tall ? 8 : 4, x0 = tall ? W / 2 - k * 2.45 : W / 2 + k * 3.8, y0 = tall ? H * 0.61 : H * 0.23; for (let i = 0; i < 32; i++) mark(i < 31 ? 5 : 3, x0 + (i % cols) * k * 0.63, y0 + Math.floor(i / cols) * k * 0.5);
    g.save(); g.translate(tall ? W / 2 : W / 2 - k * 5.3, tall ? H * 0.17 : H * 0.36); g.rotate(-0.035); g.fillStyle = "#fffdf2"; const pw = tall ? 2.5 : 2.3, ph = tall ? 1.6 : 2.9; g.fillRect((-pw / 2) * k, (-ph / 2) * k, pw * k, ph * k); g.fillStyle = "#4e2a82"; g.font = `400 ${k * 0.44}px ${hand}`; ["breathe in", "(count to 4)", "breathe out", "think of cows"].slice(0, tall ? 3 : 4).forEach((l, i) => g.fillText(l, 0, (i * 0.5 - (tall ? 0.48 : 0.72)) * k, (pw - 0.3) * k)); g.fillStyle = "#c73b2e"; g.beginPath(); g.arc(0, (-ph / 2 + 0.12) * k, k * 0.08, 0, 7); g.fill(); g.restore();
  });
}

/** Behind the wall: a comic explosion in purple and green. */
const burst = () => paint(1024, 1024, (g) => {
  const c = g.createRadialGradient(512, 512, 40, 512, 512, 720); c.addColorStop(0, "#c8a2ff"); c.addColorStop(0.16, "#8a43d6"); c.addColorStop(0.4, "#4d1f86"); c.addColorStop(1, "#160527"); g.fillStyle = c; g.fillRect(0, 0, 1024, 1024);
  const r = dice(5); for (let i = 0; i < 64; i++) { const a = (i / 64) * PI * 2 + r() * 0.05, w = 0.012 + r() * 0.036, q = 110 + r() * 150; g.fillStyle = i % 2 ? "#b8f23c" : "#8a43d6"; g.globalAlpha = 0.16 + r() * 0.3; g.beginPath(); g.moveTo(512 + cos(a) * q, 512 + sin(a) * q); g.lineTo(512 + cos(a - w) * 900, 512 + sin(a - w) * 900); g.lineTo(512 + cos(a + w) * 900, 512 + sin(a + w) * 900); g.fill(); }
  g.fillStyle = "#12041f"; for (let y = 0; y < 1024; y += 15) for (let x = 0; x < 1024; x += 15) { const d = Math.hypot(x - 512, y - 512); g.globalAlpha = 0.5; g.beginPath(); g.arc(x + ((y / 15) % 2) * 7.5, y, max(0, min(6.4, (d - 260) / 66)), 0, 7); g.fill(); }
});

const letters: { edge: P[]; hole?: P[] }[] = [
  { edge: [[-1.25, 0], [-1.32, 3.1], [-0.42, 3.2], [-0.4, 2.02], [0.4, 1.98], [0.38, 3.12], [1.3, 3.2], [1.22, 0], [0.36, -0.08], [0.38, 1.1], [-0.38, 1.14], [-0.4, 0.02]] },
  { edge: [[-1.3, 3.18], [-0.42, 3.1], [-0.38, 1.05], [-0.2, 0.78], [0.2, 0.78], [0.38, 1.05], [0.42, 3.16], [1.3, 3.1], [1.24, 0.66], [0.7, 0], [-0.7, -0.06], [-1.24, 0.66]] },
  { edge: [[-1.1, 3.14], [-0.2, 3.2], [-0.16, 0.94], [1.1, 1], [1.16, -0.02], [-1.14, 0.03]] },
  { edge: [[-1.2, 0], [-1.26, 3.2], [-0.4, 3.12], [-0.36, 2.02], [0.36, 3.16], [1.36, 3.12], [0.46, 1.74], [1.42, -0.04], [0.4, 0], [-0.2, 1.12], [-0.38, 0.86], [-0.36, -0.03]] },
];
/** Skin of green rock, cracked where the light gets out. */
function hide() {
  const cells = shatter(512, 512, 60, dice(41)), lines = (g: CanvasRenderingContext2D, w: number) => { g.lineWidth = w; g.lineJoin = "round"; for (const c of cells) { g.beginPath(); c.edge.forEach(([x, y], i) => (i ? g.lineTo(x + 256, y + 256) : g.moveTo(x + 256, y + 256))); g.closePath(); g.stroke(); } };
  const rnd = dice(9), bump = paint(512, 512, (g) => { g.fillStyle = "#888"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1500; i++) { g.globalAlpha = 0.1; g.fillStyle = rnd() > 0.5 ? "#fff" : "#000"; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, rnd() ** 3 * 34, 0, 7); g.fill(); } g.globalAlpha = 1; g.strokeStyle = "#111"; lines(g, 9); }, false);
  const glow = paint(512, 512, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#2c6b00"; lines(g, 7); g.strokeStyle = "#c8ff3a"; lines(g, 2.2); });
  for (const t of [bump, glow]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(0.3); }
  return new THREE.MeshStandardMaterial({ color: 0x3f8a22, roughness: 0.62, metalness: 0.05, bumpMap: bump, bumpScale: 7, emissive: 0xffffff, emissiveMap: glow, emissiveIntensity: 1.2 });
}

/** Scrolling raises his heart rate. At 200 the wall goes, and what was behind it comes out. Mode "card" is the moment after, with the plates still in the air. */
export async function createWall(canvas: HTMLCanvasElement, { still, mode }: SceneOptions): Promise<SceneView> {
  const card = mode === "card", tall = canvas.clientWidth / Math.max(1, canvas.clientHeight) < 0.95, css = getComputedStyle(document.body), face = (v: string, d: string) => css.getPropertyValue(v).trim() || d;
  const stencil = face("--f-stencil", "serif"), hand = face("--f-hand", "cursive"); if (!card) await Promise.all([document.fonts.load(`700 40px ${stencil}`), document.fonts.load(`400 40px ${hand}`)]).catch(() => {});
  let p = still || card ? 1 : 0; const W = tall ? 7 : 20, H = 10, rnd = dice(1962);
  const stage = createStage(canvas, still, (dt, t) => {
    const bpm = 60 + go(p, 0.04, 0.46) * 140, beat = still || card ? 0 : max(0, sin(t * (bpm / 60) * PI * 2)) ** 12, reach = go(p, 0.05, 0.47) * 9, strain = go(p, 0.2, 0.48), blown = max(0, p - 0.48) / 0.52, fly = card ? 0.62 : blown;
    for (const c of plates) {
      const near = max(0, min(1, (reach - c.d) / 1.6)), late = max(0, fly - c.d * 0.006), out = 1 - (1 - min(1, late * 1.5)) ** 2, drift = card && !still ? sin(t * 0.6 + c.k * 9) * 0.12 : 0;
      c.m.visible = card ? c.k > 0.45 : late < 0.98; c.m.scale.setScalar(1 - near * (0.012 + strain * 0.03));
      c.m.position.set(c.x + c.dx * out * 11, c.y + c.dy * out * 8 - late * late * 9 * (card ? 0.4 : 1) + drift, near * (strain * 0.34 * c.k + beat * 0.12 * (1 + strain)) + out * (2.5 + c.k * 12));
      c.m.rotation.set(near * strain * (c.k - 0.5) * 0.22 + c.rx * late * 9, near * strain * (c.dx * 0.12) + c.ry * late * 9 + drift, c.rz * late * 5);
    }
    // The name comes at you, then stands there breathing.
    const come = card ? 1 : go(p, 0.47, 0.6), hit = still || card ? 0 : max(0, 1 - Math.abs(p - 0.6) / 0.07), breath = still ? 0 : sin(t * 1.7) * 0.014;
    name.position.z = -15 + come * 15.4; name.scale.setScalar(size * (1 + breath)); name.visible = p > 0.4; name.rotation.x = (1 - come) * 0.5; name.rotation.y = still ? 0 : sin(t * 0.5) * 0.05; skin.emissiveIntensity = 0.9 + (still ? 0.2 : max(0, sin(t * 3.4)) ** 6 * 1.6);
    back.material.opacity = 1; back.rotation.z = still ? 0.1 : t * 0.02; inner.intensity = 30 + strain * 220 + beat * 120; glow.intensity = 1.1 + strain * 1.5;
    const shake = (still || card ? 0 : 1) * (strain * (1 - go(p, 0.6, 0.72)) * 0.05 + hit * 0.16); stage.camera.position.set(sin(t * 83) * shake, cos(t * 71) * shake, 12 - strain * 0.5 * (1 - come)); stage.camera.lookAt(0, 0, 0);
    dust.forEach((d, i) => { const a = go(p, 0.47, 0.54) * (card ? 0.55 : 1 - go(p, 0.58, 0.95) * 0.72); d.material.opacity = a * d.userData.a; const q = 1 + blown * 1.6; d.scale.setScalar(d.userData.s * q); d.position.set(d.userData.x * q, d.userData.y * q, -1.6 + (i % 4)); d.material.rotation = d.userData.r + (still ? 0 : t * 0.05 * (i % 2 ? 1 : -1)); });
  }, (aspect) => { const w = 2 * 12 * Math.tan(PI / 10) * aspect; size = aspect < 0.95 ? min(1.05, (w * 0.86) / 5.8) : min(1.5, (w * 0.8) / 11.6); name.children.forEach((l, i) => (aspect < 0.95 ? l.position.set(i % 2 ? 1.5 : -1.5, i < 2 ? 0.2 : -3.4, 0) : l.position.set((i - 1.5) * 2.86, -1.58, 0))); });
  const { scene, renderer } = stage; let size = 1; renderer.toneMappingExposure = 1.1;
  scene.environment = studio(renderer, [[-8, 9, 8, 9, 7, 5, 0xfff2d8], [10, 3, 5, 3, 12, 6, 0xb06cff], [-11, -2, 3, 2.5, 11, 5, 0x9dff5a], [0, 12, 0, 16, 5, 3, 0xffffff]], 0x20242a);
  const sun = new THREE.DirectionalLight(0xfff0d0, 1.6); sun.position.set(-5, 7, 9); const inner = new THREE.PointLight(0x9dff3a, 30, 30); inner.position.set(0, 0, -1.5); const glow = new THREE.DirectionalLight(0xa060ff, 1.2); glow.position.set(7, -2, 2); scene.add(sun, inner, glow);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), new THREE.MeshBasicMaterial({ map: burst(), toneMapped: false, transparent: true })); back.position.z = -17; back.renderOrder = -2; scene.add(back);

  const front = new THREE.MeshLambertMaterial({ color: 0xffffff }), core = new THREE.MeshLambertMaterial({ color: 0x9a9484 }); scene.add(new THREE.HemisphereLight(0xfff6e4, 0x6a5a80, 1.5));
  if (card) front.color.set(0xd9d0b4); else { const map = wallPaint(W, H, tall, stencil, hand); map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping; map.repeat.set(1 / W, 1 / H); map.offset.set(0.5, 0.5); front.map = map; }
  const plates = shatter(W, H, card ? 70 : tall ? 120 : 190, rnd).map(({ at, edge }) => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(edge.map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.42, bevelEnabled: false }).translate(-at[0], -at[1], -0.42), m = new THREE.Mesh(geo, [front, core]), d = Math.hypot(...at), a = Math.atan2(at[1], at[0]) + (rnd() - 0.5) * 0.7;
    scene.add(m); return { m, x: at[0], y: at[1], d, k: rnd(), dx: cos(a), dy: sin(a), rx: rnd() - 0.5, ry: rnd() - 0.5, rz: rnd() - 0.5 };
  });

  const name = new THREE.Group(), skin = hide(), side = new THREE.MeshStandardMaterial({ color: 0x1f5213, roughness: 0.75, bumpMap: skin.bumpMap, bumpScale: 5 });
  letters.forEach(({ edge }, i) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(edge.map(([x, y]) => new THREE.Vector2(x, y))), { depth: 1.1, bevelSize: 0.11, bevelThickness: 0.16, bevelSegments: 2 }).translate(0, 0, -0.9), l = new THREE.Mesh(g, [skin, side]); l.rotation.z = [0.035, -0.03, 0.02, -0.045][i]; name.add(l); });
  scene.add(name);
  const puff = paint(256, 256, (g) => { const r = dice(3); for (let i = 0; i < 40; i++) { const a = r() * 7, q = r() * 66, x = 128 + cos(a) * q, y = 128 + sin(a) * q, s = 18 + r() * 40, c = g.createRadialGradient(x, y, 0, x, y, s); c.addColorStop(0, "#ffffff30"); c.addColorStop(1, "#ffffff00"); g.fillStyle = c; g.fillRect(0, 0, 256, 256); } });
  const dust = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * PI * 2, far = 3 + rnd() * 3.4, d = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: i % 3 ? 0xd8cfb8 : 0xa88bd0, transparent: true, depthWrite: false, opacity: 0 })); d.userData = { x: cos(a) * far * (tall ? 0.5 : 1.3), y: sin(a) * far * 0.8 - 0.8, s: 4 + rnd() * 3, r: rnd() * 6, a: 0.5 + rnd() * 0.4 }; scene.add(d); return d; });
  return { progress(v) { if (!still && !card) p = v; }, dispose() { puff.dispose(); dust.forEach((d) => d.material.dispose()); stage.dispose(); } };
}
