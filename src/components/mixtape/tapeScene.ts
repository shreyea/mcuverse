import { site } from "@/lib/site";
import * as THREE from "three";
import { getFilm } from "@/lib/films";
import { createStage, paint, studio, type SceneOptions, type SceneView } from "@/lib/three/stage";

/** Sizes in units of 20 mm, taken from a real compact cassette. */
const W = 5.02, H = 3.19, HUB = 1.06, EMPTY = 0.55, FULL = 1.16;
/** Far thicker than real tape, so the whole reel is about twelve turns rather than hundreds. */
const TAPE = 0.05;
const TURN = Math.PI * 2;
/** What the page listens for while someone turns a reel by hand. */
export const WIND = "tape:wind";

const supply = (p: number) => Math.sqrt(EMPTY ** 2 + (FULL ** 2 - EMPTY ** 2) * (1 - p));
const takeup = (p: number) => supply(1 - p);

function roundRect(o: THREE.Path, x: number, y: number, w: number, h: number, r: number) {
  o.moveTo(x + r, y); o.lineTo(x + w - r, y); o.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  o.lineTo(x + w, y + h - r); o.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  o.lineTo(x + r, y + h); o.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  o.lineTo(x, y + r); o.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return o;
}
const box = (w: number, h: number, r: number, y = 0) => roundRect(new THREE.Shape(), -w / 2, y - h / 2, w, h, r) as THREE.Shape;
const cut = (w: number, h: number, r: number, x = 0, y = 0) => roundRect(new THREE.Path(), x - w / 2, y - h / 2, w, h, r);
const round = (x: number, y: number, r: number) => new THREE.Path().absarc(x, y, r, 0, TURN, true);
const slab = (shape: THREE.Shape, depth: number, bevel = 0.02, segments = 3) => new THREE.ExtrudeGeometry(shape, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: segments, curveSegments: 32 });
/** Spreads a texture once across a flat shape. */
function flatUv(geo: THREE.BufferGeometry, w: number, h: number, y = 0) {
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, (pos.getY(i) - y) / h + 0.5);
  return geo;
}
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

type Label = { title: string; colors: readonly string[] };
const LW = 4.5, LH = 2.2, LY = 0.38;

function label({ title, colors: [ground, , accent] }: Label, hand: string, print: string) {
  const w = 1536, h = Math.round((w * LH) / LW), rnd = dice(11);
  return paint(w, h, (g) => {
    g.fillStyle = "#efe6cf"; g.fillRect(0, 0, w, h);
    const mix = (t: number) => `#${new THREE.Color(ground).lerp(new THREE.Color(accent), t).getHexString()}`;
    // Five printed bands that run behind the window, dark to bright.
    [0, 0.28, 0.55, 0.8, 1].forEach((t, i) => { g.fillStyle = mix(t); g.fillRect(0, 262 + i * 62, w, 62); });
    g.fillStyle = "#efe6cf"; g.fillRect(0, 572, w, 14);
    g.fillStyle = "#26221c"; g.fillRect(0, 586, w, h - 586);
    g.strokeStyle = "#5c7aa0"; g.lineWidth = 3;
    for (const y of [140, 226]) { g.beginPath(); g.moveTo(190, y); g.lineTo(w - 60, y); g.stroke(); }
    g.fillStyle = "#26221c"; g.beginPath(); roundRect2(g, 48, 58, 108, 150, 16); g.fill();
    g.fillStyle = "#efe6cf"; g.font = `120px ${print}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("A", 102, 138);
    // Ballpoint, fitted to the line and never quite level.
    g.fillStyle = "#1c2c66"; g.textAlign = "left"; g.textBaseline = "alphabetic";
    let size = 118; do { g.font = `${size}px ${hand}`; size -= 4; } while (g.measureText(title).width > w - 280 && size > 44);
    g.save(); g.translate(200, 132); g.rotate(-0.008); g.fillText(title, 0, 0); g.restore();
    g.fillStyle = "#26221c"; g.font = `34px ${print}`; g.fillText(site.name.toUpperCase(), 200, 214); g.textAlign = "right"; g.fillText("NORMAL BIAS", w - 64, 214);
    // Paper fibres, thumb marks and a worn edge.
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? "70,50,20" : "255,250,235"},${rnd() * 0.12})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 5, 1); }
    for (let i = 0; i < 5; i++) { const x = rnd() * w, y = rnd() * h, r = 90 + rnd() * 160, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, "rgba(90,62,24,.1)"); s.addColorStop(1, "rgba(90,62,24,0)"); g.fillStyle = s; g.fillRect(0, 0, w, h); }
    g.strokeStyle = "rgba(255,250,238,.55)"; g.lineWidth = 5; g.strokeRect(0, 0, w, h);
  });
}
function roundRect2(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/** Tangent directions, so light fans across the wound tape the way it does on a record. */
const wound = () => paint(256, 256, (g) => {
  const d = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const a = Math.atan2(127.5 - y, x - 127.5) + Math.PI / 2, i = (y * 256 + x) * 4; d.data[i] = 127.5 + Math.cos(a) * 127; d.data[i + 1] = 127.5 + Math.sin(a) * 127; d.data[i + 2] = 255; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
}, false);
const layers = () => { const rnd = dice(3); return paint(1024, 1024, (g) => {
  g.fillStyle = "#3b2217"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 240; i++) { g.strokeStyle = `rgba(${rnd() > 0.45 ? "18,9,5" : "120,78,54"},${0.08 + rnd() * 0.24})`; g.lineWidth = 0.6 + rnd() * 2; g.beginPath(); g.arc(512, 512, 200 + rnd() * 312, 0, 7); g.stroke(); }
  // Uneven winding: faint spokes that make the turning easy to see.
  for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(176,122,88,${0.05 + rnd() * 0.09})`; g.lineWidth = 6 + rnd() * 26; const a = rnd() * 6.28; g.beginPath(); g.moveTo(512 + Math.cos(a) * 230, 512 + Math.sin(a) * 230); g.lineTo(512 + Math.cos(a + 0.12) * 512, 512 + Math.sin(a + 0.12) * 512); g.stroke(); }
}); };

function reel(tape: THREE.Material, plastic: THREE.Material, dark: THREE.Material) {
  const g = new THREE.Group(), ring = new THREE.Shape().absarc(0, 0, 1, 0, TURN, false) as THREE.Shape;
  ring.holes.push(round(0, 0, 0.47));
  const pack = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: 0.2, bevelEnabled: false, curveSegments: 64 }).translate(0, 0, -0.1), tape);
  const face = pack.geometry.attributes, n = face.normal;
  for (let i = 0; i < face.position.count; i++) if (Math.abs(n.getZ(i)) > 0.5) face.uv.setXY(i, face.position.getX(i) / 2 + 0.5, face.position.getY(i) / 2 + 0.5);
  const o = new THREE.Shape().absarc(0, 0, EMPTY, 0, TURN, false) as THREE.Shape;
  // The bore, with six drive teeth pointing inward.
  const bore = new THREE.Path();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TURN; for (const [r, d] of [[0.27, -0.4], [0.27, -0.17], [0.17, -0.1], [0.17, 0.1], [0.27, 0.17], [0.27, 0.4]]) { const x = Math.cos(a + d) * r, y = Math.sin(a + d) * r; if (i || d !== -0.4) bore.lineTo(x, y); else bore.moveTo(x, y); } }
  bore.closePath();
  o.holes.push(bore);
  const hub = new THREE.Mesh(slab(o, 0.2, 0.012, 2).translate(0, 0, -0.1), plastic);
  // The clip that holds the end of the tape.
  const clip = new THREE.Mesh(slab(box(0.2, 0.09, 0.02, 0.45), 0.01, 0.004, 1).translate(0, 0, 0.112), dark);
  g.add(pack, hub, clip);
  for (const m of [pack, hub]) { m.castShadow = true; m.receiveShadow = true; }
  return { g, size(r: number) { pack.scale.set(r, r, 1); } };
}

function cassette(hand: string, print: string) {
  const g = new THREE.Group();
  // Thin clear plastic adds its reflections to whatever is behind it. Real refraction would double
  // every shader in the scene and freeze the page while they compile.
  const clear = new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.06, ior: 1.5, clearcoat: 0.5, clearcoatRoughness: 0.04, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const plastic = new THREE.MeshPhysicalMaterial({ color: 0xf1ede2, roughness: 0.38, clearcoat: 0.3, clearcoatRoughness: 0.3 });
  const smoke = new THREE.MeshPhysicalMaterial({ color: 0x2a2c30, roughness: 0.32, clearcoat: 0.4 });
  const grey = new THREE.MeshStandardMaterial({ color: 0x8d8f92, roughness: 0.5 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, metalness: 1, roughness: 0.26 });
  const tape = new THREE.MeshPhysicalMaterial({ map: layers(), roughness: 0.34, metalness: 0.25, anisotropy: 0.9, anisotropyMap: wound(), clearcoat: 0.12 });
  const paper = new THREE.MeshStandardMaterial({ roughness: 0.82 });

  const holes = () => [round(-HUB, 0, 0.29), round(HUB, 0, 0.29), round(-1.02, -1.38, 0.085), round(1.02, -1.38, 0.085), cut(0.16, 0.16, 0.02, -0.52, -1.34), cut(0.16, 0.16, 0.02, 0.52, -1.34)];
  const front = box(W, H, 0.14); front.holes.push(...holes());
  const back = box(W, H, 0.14); back.holes.push(...holes());
  const lid = new THREE.Mesh(slab(front, 0.03, 0.022, 4), clear); lid.position.z = 0.17;
  const base = new THREE.Mesh(slab(back, 0.03, 0.02, 2), smoke); base.position.z = -0.235; base.receiveShadow = true;
  // Side walls, open along the bottom where the heads reach the tape.
  const wall = box(W, H, 0.14); wall.holes.push(cut(W - 0.13, H - 0.13, 0.1));
  const rim = new THREE.Mesh(slab(wall, 0.3, 0.012, 2), smoke); rim.position.z = -0.17; rim.castShadow = true;
  // The thicker foot every cassette has.
  const foot = new THREE.Shape(); foot.moveTo(-1.72, -1.56); foot.lineTo(1.72, -1.56); foot.lineTo(1.52, -0.98); foot.lineTo(-1.52, -0.98); foot.closePath();
  foot.holes.push(...holes().slice(2));
  const step = new THREE.Mesh(slab(foot, 0.06, 0.018, 3), clear); step.position.z = 0.225;
  const ribs = new THREE.Group();
  for (let i = 0; i < 4; i++) for (const x of [-2.2, 2.2]) { const r = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.3, 4, 8).rotateZ(Math.PI / 2), smoke); r.position.set(x, -0.9 - i * 0.075, 0.225); ribs.add(r); }

  const sheet = box(LW, LH, 0.09, LY); sheet.holes.push(cut(3.62, 1.12, 0.5, 0, 0));
  const sticker = new THREE.Mesh(flatUv(new THREE.ShapeGeometry(sheet, 32), LW, LH, LY), paper); sticker.position.z = 0.228; sticker.castShadow = true; sticker.receiveShadow = true;

  const cross = new THREE.MeshStandardMaterial({ color: 0x2b2c2f, metalness: 0.7, roughness: 0.6 });
  for (const [x, y, a] of [[-2.34, 1.44, 0.4], [2.34, 1.44, 1.1], [-2.34, -1.44, 0.2], [2.34, -1.44, 0.9], [0, -1.18, 0.6]]) {
    const s = new THREE.Group(), z = y === -1.18 ? 0.305 : 0.226;
    s.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.078, 0.02, 28).rotateX(Math.PI / 2), steel));
    for (const t of [0, Math.PI / 2]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.018, 0.004), cross); c.rotation.z = t; c.position.z = 0.011; s.add(c); }
    s.position.set(x, y, z); s.rotation.z = a; g.add(s);
  }

  const left = reel(tape, plastic, smoke), right = reel(tape, plastic, smoke);
  left.g.position.x = -HUB; right.g.position.x = HUB;
  // Guide rollers and the run of tape across the open edge.
  for (const x of [-2.18, 2.18]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 32).rotateX(Math.PI / 2), grey); r.position.set(x, -1.24, 0); r.castShadow = true; g.add(r); }
  const ribbon = new THREE.MeshPhysicalMaterial({ color: 0x3a2117, roughness: 0.22, metalness: 0.3, side: THREE.DoubleSide });
  const strip = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.2).rotateX(Math.PI / 2), ribbon); g.add(m); return m; };
  const runs = [strip(), strip(), strip()];
  const lay = (m: THREE.Mesh, x1: number, y1: number, x2: number, y2: number) => { const l = Math.hypot(x2 - x1, y2 - y1); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); m.scale.x = l; m.rotation.z = Math.atan2(y2 - y1, x2 - x1); };
  lay(runs[1], -2.18, -1.37, 2.18, -1.37);
  g.add(base, rim, left.g, right.g, lid, step, ribs, sticker);

  /** Where a tape leaves its reel for the roller: the outer tangent. */
  const leave = (r: number, side: number) => { const dx = 2.31 - HUB, dy = -1.24, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + Math.acos(Math.min(1, r / d)); return [side * (HUB + Math.cos(a) * r), Math.sin(a) * r] as const; };
  return {
    g,
    wind(p: number) {
      const a = supply(p), b = takeup(p);
      left.size(a); right.size(b);
      left.g.rotation.z = (TURN * (FULL - a)) / TAPE;
      right.g.rotation.z = (TURN * (b - EMPTY)) / TAPE;
      lay(runs[0], ...leave(a, -1), -2.31, -1.24); lay(runs[2], ...leave(b, 1), 2.31, -1.24);
    },
    dress(l: Label) {
      paper.map?.dispose(); paper.map = label(l, hand, print); paper.needsUpdate = true;
    },
  };
}

/** The machine around the tape: enamelled steel, a chrome lip, and a well with real spindles. */
function deck() {
  const g = new THREE.Group(), rnd = dice(23);
  const speckle = paint(512, 512, (c) => { c.fillStyle = "#808080"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { const k = 90 + rnd() * 80; c.fillStyle = `rgb(${k},${k},${k})`; c.fillRect(rnd() * 512, rnd() * 512, 1.6, 1.6); } }, false);
  speckle.wrapS = speckle.wrapT = THREE.RepeatWrapping; speckle.repeat.set(0.5, 0.5);
  const enamel = new THREE.MeshPhysicalMaterial({ color: 0x163a80, roughness: 0.5, metalness: 0.35, bumpMap: speckle, bumpScale: 0.35, clearcoat: 0.3, clearcoatRoughness: 0.28 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd8dade, metalness: 1, roughness: 0.16 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x17181b, metalness: 0.35, roughness: 0.62 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0d0d0e, roughness: 0.85 });
  const plate = box(60, 40, 0.1); plate.holes.push(cut(5.62, 3.86, 0.26, 0, -0.04));
  const panel = new THREE.Mesh(slab(plate, 0.4, 0.05, 5), enamel); panel.position.z = -0.52; panel.receiveShadow = true;
  const lipShape = box(5.86, 4.1, 0.36, -0.04); lipShape.holes.push(cut(5.6, 3.84, 0.25, 0, -0.04));
  const lip = new THREE.Mesh(slab(lipShape, 0.03, 0.03, 5), chrome); lip.position.z = -0.1; lip.castShadow = true; lip.receiveShadow = true;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.2), dark); floor.position.z = -0.56; floor.receiveShadow = true;
  g.add(panel, lip, floor);
  const spindles = [-HUB, HUB].map((x) => {
    const s = new THREE.Group();
    s.add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.62, 32).rotateX(Math.PI / 2), chrome));
    for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.5), chrome), a = (i / 3) * TURN; f.position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, -0.03); f.rotation.z = a; s.add(f); }
    s.position.set(x, 0, -0.24); s.traverse((m) => { m.castShadow = true; }); g.add(s); return s;
  });
  const head = new THREE.Mesh(slab(box(0.8, 0.34, 0.06), 0.3, 0.03, 3), chrome); head.position.set(0, -1.72, -0.5);
  const pinch = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.3, 32).rotateX(Math.PI / 2), rubber); pinch.position.set(1.02, -1.7, -0.36);
  g.add(head, pinch);
  return { g, spindles };
}

const family = (name: string, spare: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || spare;

/** "Title|#ground,#ink,#accent" for somebody's own tape, or a film's slug. */
export const tapeKey = (title: string, colors: readonly string[]) => `${title}|${colors.join()}`;
function read(pick: string): Label {
  if (!pick.includes("|")) { const f = getFilm(pick || "guardians"); return { title: f.title, colors: f.colors }; }
  const at = pick.lastIndexOf("|");
  return { title: pick.slice(0, at), colors: pick.slice(at + 1).split(",") };
}

/** Modes: "deck" sits in the machine and can be wound by hand, "card" floats and plays on the home page. */
export async function createTape(canvas: HTMLCanvasElement, { still, mode, pick }: SceneOptions): Promise<SceneView> {
  const hand = family("--f-hand", "cursive"), print = family("--f-stereo", "sans-serif");
  await Promise.all([document.fonts.load(`60px ${hand}`), document.fonts.load(`60px ${print}`)]).catch(() => []);
  const seated = mode === "deck";
  let goal = 0.04, now = seated ? 0.04 : 0.3, change = 1, next: Label | null = null, running = false, run = 0, greeted = false;
  let tiltX = 0, tiltY = 0, aimX = 0, aimY = 0, flick = 0, held: { reel: number; a: number; x: number } | null = null;

  // Built in steps, so the page can answer a scroll or a click in between.
  const breathe = () => new Promise((r) => setTimeout(r));
  const tape = cassette(hand, print), rig = new THREE.Group();
  await breathe();
  const body = seated ? deck() : null;
  await breathe();
  tape.dress(read(pick));
  await breathe();
  const stage = createStage(canvas, still, (dt, t) => {
    if (held === null && Math.abs(flick) > 0.0005) { move(flick * dt); flick *= Math.exp(-dt * 2.6); }
    if (seated) now = still ? goal : now + (goal - now) * (1 - Math.exp(-dt * (held ? 30 : 4.5)));
    else if (!still) now = 0.5 - Math.cos(t * 0.06 + 0.8) * 0.42;
    if (!greeted) { greeted = true; canvas.dispatchEvent(new CustomEvent("tape:ready", { bubbles: true })); }
    // While a song plays the reels creep forward, as they would.
    run = running && !still ? Math.min(0.03, run + dt * 0.0012) : run * Math.exp(-dt * 6);
    now = Math.min(1, now); const shown = Math.min(1, now + run);
    tape.wind(shown);
    if (body) { const [l, r] = [supply(shown), takeup(shown)]; body.spindles[0].rotation.z = (TURN * (FULL - l)) / TAPE; body.spindles[1].rotation.z = (TURN * (r - EMPTY)) / TAPE; }
    // Changing tapes: up out of the well, over once, and back down.
    if (change < 1) {
      change = still ? 1 : Math.min(1, change + dt / 1.15);
      if (next && change >= 0.5) { tape.dress(next); next = null; }
    }
    const lift = Math.sin(Math.min(1, change) * Math.PI), over = change * change * (3 - 2 * change);
    tiltX += (aimX - tiltX) * (1 - Math.exp(-dt * 5)); tiltY += (aimY - tiltY) * (1 - Math.exp(-dt * 5));
    if (seated) { tape.g.position.set(0, lift * 0.35, -0.2 + lift * 2.7); tape.g.rotation.set(-lift * 0.25, (over % 1) * TURN, 0); rig.rotation.set(-0.2 + tiltX * 0.05, tiltY * 0.09, 0); }
    else { tape.g.rotation.set(still ? -0.2 : -0.2 + Math.sin(t * 0.7) * 0.07, still ? -0.42 : -0.32 + Math.sin(t * 0.45) * 0.3, still ? 0.08 : 0.08 + Math.sin(t * 0.5) * 0.03); tape.g.position.y = still ? 0 : Math.sin(t * 0.9) * 0.07; }
  }, (aspect) => {
    const wide = seated && aspect > 1.35;
    stage.camera.fov = 24;
    stage.camera.position.set(0, 0, seated ? (wide ? Math.max(13.7, 25.6 / aspect) : Math.max(12, 15.4 / aspect)) : Math.max(10.6, 14.6 / aspect));
    const half = stage.camera.position.z * 0.2126;
    // On phones the deck sits under the heading and the page's own text continues below it.
    const down = canvas.clientWidth <= 760 ? 1 - (2 * (196 + canvas.clientWidth * 0.36)) / canvas.clientHeight : 0.02;
    rig.position.set(wide ? Math.min(3.4, half * aspect - 3.3) : 0, seated ? half * down : 0, 0);
  });

  const { scene, renderer } = stage;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMappingExposure = 1.05;
  scene.environment = studio(renderer, [[-7, 7, 9, 8, 3, 9, 0xfff4e2], [9, 4, 7, 2, 11, 7, 0xffd9b0], [-11, -3, 4, 2, 10, 4, 0xbcd2ff], [2, -9, 8, 12, 2, 2.4, 0xffffff], [4, 10, 4, 5, 2, 6, 0xffffff], [-3, 4, 16, 16, 3.2, 1.6, 0xffffff], [7, -4, 15, 9, 1.4, 1.5, 0xffe2c0]], 0x3a3a40);
  const key = new THREE.DirectionalLight(0xfff0da, 2.1);
  key.position.set(-4.5, 6, 9); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); key.shadow.radius = 5; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 2, far: 22 });
  rig.add(tape.g, key, key.target);
  if (body) rig.add(body.g);
  scene.add(rig);

  const move = (d: number) => { goal = THREE.MathUtils.clamp(goal + d, 0, 1); if (goal === 0 || goal === 1) flick = 0; canvas.dispatchEvent(new CustomEvent(WIND, { bubbles: true, detail: goal })); if (still) stage.draw(); };
  const off: (() => void)[] = [];
  if (seated) {
    const ray = new THREE.Raycaster(), flat = new THREE.Plane(), hit = new THREE.Vector3(), spot = new THREE.Vector2();
    const find = (e: { clientX: number; clientY: number }) => {
      const r = canvas.getBoundingClientRect();
      spot.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
      ray.setFromCamera(spot, stage.camera);
      flat.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1).transformDirection(rig.matrixWorld), rig.position);
      return ray.ray.intersectPlane(flat, hit) ? rig.worldToLocal(hit) : null;
    };
    let when = 0;
    const down = (e: PointerEvent) => {
      const at = find(e);
      if (!at || Math.abs(at.x) > 2.6 || Math.abs(at.y) > 1.7) return;
      const side = at.x < 0 ? -1 : 1;
      held = { reel: side, a: Math.atan2(at.y, at.x - side * HUB), x: at.x }; flick = 0; when = e.timeStamp;
      canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing";
    };
    const drag = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect(); aimY = ((e.clientX - r.left) / r.width - 0.5) * 2; aimX = ((e.clientY - r.top) / r.height - 0.5) * 2;
      const at = find(e);
      if (!held) { canvas.style.cursor = at && Math.abs(at.x) < 2.5 && Math.abs(at.y) < 1.6 ? "grab" : ""; return; }
      if (!at) return;
      const a = Math.atan2(at.y, at.x - held.reel * HUB); let d = a - held.a;
      if (d > Math.PI) d -= TURN; else if (d < -Math.PI) d += TURN;
      held.a = a;
      // Turning a reel by this angle adds or removes this much radius, and so this much tape.
      const radius = held.reel < 0 ? supply(goal) : takeup(goal), dp = (2 * radius * ((d * TAPE) / TURN)) / (FULL ** 2 - EMPTY ** 2);
      const secs = Math.max(0.008, (e.timeStamp - when) / 1000); when = e.timeStamp;
      flick = THREE.MathUtils.clamp(flick * 0.6 + (dp / secs) * 0.4, -0.7, 0.7);
      move(dp * 1.6);
    };
    const up = (e: PointerEvent) => { if (held && (still || e.timeStamp - when > 90)) flick = 0; held = null; canvas.style.cursor = ""; };
    const on = (n: "pointerdown" | "pointermove" | "pointerup" | "pointercancel", fn: (e: PointerEvent) => void) => { canvas.addEventListener(n, fn); off.push(() => canvas.removeEventListener(n, fn)); };
    // A finger on the cassette winds it; anywhere else still scrolls the page.
    const touch = (e: TouchEvent) => {
      const f = e.touches[0], at = f && e.touches.length === 1 ? find(f) : null;
      if (at && Math.abs(at.x) < 2.6 && Math.abs(at.y) < 1.7) e.preventDefault();
    };
    canvas.addEventListener("touchstart", touch, { passive: false }); off.push(() => canvas.removeEventListener("touchstart", touch));
    on("pointerdown", down); on("pointermove", drag); on("pointerup", up); on("pointercancel", up);
  }

  return {
    progress(p) { flick = 0; goal = THREE.MathUtils.clamp(p, 0, 1); if (still) stage.draw(); },
    set(id) {
      if (id === ":run" || id === ":stop") { running = id === ":run"; return; }
      flick = 0;
      if (still) { tape.dress(read(id)); stage.draw(); } else { if (change >= 0.5) change = 0; next = read(id); }
    },
    dispose() { off.forEach((f) => f()); stage.dispose(); },
  };
}
