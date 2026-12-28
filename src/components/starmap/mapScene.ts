import * as THREE from "three";
import { getPlace, places, routes } from "@/lib/places";
import { createStage, type SceneOptions, type SceneView } from "@/lib/three/stage";
import { flat, ink, line, shared, sky } from "./ink";
import { buildWorlds, EARTH, surface } from "./worlds";

const UP = new THREE.Vector3(0, 1, 0), ease = (x: number) => x * x * (3 - 2 * x);

/**
 * `set` takes "place|film|stop". An empty place is the whole sky; "earth" is the globe with its pins.
 * Labels are real buttons on the page marked data-pin; the scene only moves them about.
 */
export function createMap(canvas: HTMLCanvasElement, { still, mode, pick }: SceneOptions): SceneView {
  const card = mode === "card", worlds = buildWorlds(), root = canvas.closest("[data-map]");
  const labels = [...(root?.querySelectorAll<HTMLElement>("[data-pin]") ?? [])].map((el) => ({ el, id: el.dataset.pin!, w: 0, h: 0 }));
  const spot = new Map(places.map((p) => [p.id, p.at ? surface(p.at) : worlds.get(p.id)!.at.clone()]));
  let place = "", film = "", stop = 0, onEarth = false, hop = 1, yaw = 0, pitch = 0, first = true, away = 30;
  const target = new THREE.Vector3(), dir = new THREE.Vector3(0, 0.12, 1).normalize(), aimT = new THREE.Vector3(), aimD = dir.clone(); let dist = 60, aim = 40;
  const legs: { curve: THREE.Curve<THREE.Vector3>; m: THREE.ShaderMaterial; g: THREE.Mesh }[] = [], trail = new THREE.Group();

  const stage = createStage(canvas, still, (dt, t) => {
    shared.uT.value = t; shared.uDot.value = 5.4 * stage.renderer.getPixelRatio();
    for (const w of worlds.values()) { w.tick?.(t); }
    const k = still || first ? 1 : 1 - Math.exp(-dt * 2.6); first = false;
    target.lerp(aimT, k); dir.lerp(aimD, k); if (dir.lengthSq() < 0.01) dir.copy(aimD); dir.normalize(); dist = Math.exp(THREE.MathUtils.lerp(Math.log(dist), Math.log(aim), k));
    const sway = still ? 0 : Math.sin(t * 0.12) * (card ? 0.5 : place ? 0.05 : 0.1), s = new THREE.Spherical().setFromVector3(dir); s.theta += yaw + sway; s.phi = THREE.MathUtils.clamp(s.phi - pitch, 0.25, 2.85);
    stage.camera.position.setFromSpherical(s).multiplyScalar(dist).add(target); stage.camera.up.copy(UP); stage.camera.lookAt(target); stage.camera.updateMatrixWorld();
    hop = still ? 1 : Math.min(1, hop + dt / 1.7);
    legs.forEach((l, i) => { l.m.uniforms.uOn.value = i < stop - 1 ? 1 : i === stop - 1 ? ease(hop) : 0; });
    const leg = legs[stop - 1]; ship.visible = !!leg && hop < 1; if (ship.visible) { const p = ease(hop); leg.curve.getPoint(p, ship.position); ship.quaternion.setFromUnitVectors(UP, leg.curve.getTangent(Math.min(0.999, p))); const near = stage.camera.position.distanceTo(ship.position); ship.scale.setScalar(near * 0.028); }
    pins.forEach(({ g, id }) => { g.visible = onEarth; const far = stage.camera.position.length(); g.scale.setScalar((id === place ? 1.7 : 1) * far * 0.13); });
    lay();
  }, (aspect) => {
    const w = canvas.clientWidth, h = canvas.clientHeight, wide = w > 860 && !card;
    // On a wide screen the notes sit on the left, so the view is centred in what is left.
    if (wide) stage.camera.setViewOffset(w, h, -Math.min(230, w * 0.17), 0, w, h); else stage.camera.clearViewOffset();
    stage.camera.aspect = aspect; away = card ? 31 : wide ? Math.max(40, 66 / aspect) : Math.max(46, 43 / aspect); point();
  });
  const { scene, renderer } = stage; renderer.toneMapping = THREE.NoToneMapping;
  const back = sky(renderer); scene.add(back.ball, trail); for (const w of worlds.values()) scene.add(w.g);
  const pinHead = new THREE.SphereGeometry(0.055, 20, 14), pinTail = new THREE.ConeGeometry(0.035, 0.15, 12).rotateX(Math.PI).translate(0, -0.075, 0), pens = [ink({ a: "#ff2d4f", b: "#ff2d4f" }), line(0.012)];
  const pins = places.filter((p) => p.at).map((p) => { const g = new THREE.Group(), n = spot.get(p.id)!.clone().normalize(); for (const m of pens) g.add(new THREE.Mesh(pinHead, m), new THREE.Mesh(pinTail, m)); g.children.forEach((c, i) => { c.position.y = i % 2 ? 0.15 : 0.19; }); g.position.copy(n).multiplyScalar(EARTH); g.quaternion.setFromUnitVectors(UP, n); scene.add(g); return { g, id: p.id }; });
  const ship = new THREE.Group(); { const body = new THREE.CapsuleGeometry(0.32, 0.9, 8, 20), nose = new THREE.ConeGeometry(0.34, 0.7, 20).translate(0, 1, 0), fin = new THREE.BoxGeometry(1.4, 0.5, 0.1).translate(0, -0.5, 0), fire = new THREE.ConeGeometry(0.26, 0.9, 12).rotateX(Math.PI).translate(0, -1.2, 0); for (const [g, c] of [[body, "#ffffff"], [nose, "#ff2d4f"], [fin, "#ff2d4f"]] as const) ship.add(new THREE.Mesh(g, ink({ a: c, b: c })), new THREE.Mesh(g, line(0.03))); ship.add(new THREE.Mesh(fire, flat("#ffd42a"))); scene.add(ship); ship.visible = false; }

  function point() {
    const p = getPlace(place); onEarth = place === "earth" || !!p?.at; const narrow = canvas.clientWidth <= 860;
    if (!place) { aimT.set(0.2, 1.2, -2); aimD.set(0.02, 0.1, 1); aim = away; }
    else if (p?.at) { aimT.set(0, 0, 0); aimD.copy(spot.get(place)!).normalize().add(new THREE.Vector3(0, 0.12, 0)); aim = narrow ? 8.6 : 7.4; }
    else if (place === "earth") { aimT.set(0, 0, 0); aimD.copy(surface([-28, 26], 1)); aim = narrow ? 9.6 : 8; }
    else { const w = worlds.get(place)!; aimT.copy(w.at); aimD.set(0.12, 0.2, 1); aim = w.r * (narrow ? 6.6 : 5.6); }
    aimD.normalize();
  }
  function plot() {
    for (const l of legs) { l.g.geometry.dispose(); l.m.dispose(); trail.remove(l.g); } legs.length = 0;
    const list = routes[film] ?? [];
    for (let i = 1; i < list.length; i++) {
      const a = spot.get(list[i - 1].place)!, b = spot.get(list[i].place)!, home = [list[i - 1], list[i]].every((s) => getPlace(s.place)?.at), mid = a.clone().add(b).multiplyScalar(0.5), span = a.distanceTo(b); let curve: THREE.Curve<THREE.Vector3>;
      // Over the globe a hop bends away from the ground; between worlds it swings out toward the reader.
      if (home) { const pts = Array.from({ length: 25 }, (_, k) => { const f = k / 24, v = a.clone().normalize().lerp(b.clone().normalize(), f); if (v.lengthSq() < 0.02) v.set(0, 1, 0); return v.normalize().multiplyScalar(EARTH + 0.02 + Math.sin(f * Math.PI) * Math.min(0.75, span * 0.22)); }); curve = new THREE.CatmullRomCurve3(pts); }
      else curve = new THREE.QuadraticBezierCurve3(a, mid.add(new THREE.Vector3(span * 0.05 * (i % 2 ? 1 : -1), span * 0.12, 2 + span * 0.22)), b);
      const m = new THREE.ShaderMaterial({ transparent: true, uniforms: { uOn: { value: 0 }, uN: { value: Math.max(5, Math.round(span * (home ? 9 : 1.7))) } }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 v;uniform float uOn,uN;void main(){float d=abs(fract(v.x*uN)-.5);bool on=v.x<=uOn;if(d>.34)discard;gl_FragColor=d>.26?vec4(.035,.015,.07,1.):on?vec4(1.,.89,.18,1.):vec4(1.,1.,1.,.75);}" });
      const g = new THREE.Mesh(new THREE.TubeGeometry(curve, 90, home ? 0.02 : 0.085, 8), m); trail.add(g); legs.push({ curve, m, g });
    }
  }
  const v = new THREE.Vector3(), eye = new THREE.Vector3();
  function lay() {
    if (!labels.length) return;
    const w = canvas.clientWidth, h = canvas.clientHeight, route = new Set((routes[film] ?? []).map((s) => s.place)), put: number[][] = [], cam = stage.camera; eye.copy(cam.position).normalize();
    const list = labels.map((l) => { const p = getPlace(l.id)!, at = spot.get(l.id)!; let ok = p.at ? onEarth : !onEarth; if (ok && p.at && v.copy(at).normalize().dot(eye) < EARTH / cam.position.length() + 0.06) ok = false; const r = p.at ? 0 : worlds.get(l.id)!.r; v.copy(at); if (p.at) v.multiplyScalar(1.13); else v.y -= r * 1.25; v.project(cam); if (v.z > 1) ok = false; return { l, ok, x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h, rank: l.id === place ? 0 : route.has(l.id) ? 1 : 2, z: v.z }; }).sort((a, b) => a.rank - b.rank || a.z - b.z);
    for (const o of list) {
      const { l } = o; if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
      const b = [o.x - l.w / 2, o.y, o.x + l.w / 2, o.y + l.h], left = w > 860 ? Math.min(470, w * 0.36) : 4;
      const ok = o.ok && b[0] > left && b[2] < w - 4 && b[1] > 62 && b[3] < h - 4 && !put.some((q) => b[0] < q[2] + 4 && b[2] > q[0] - 4 && b[1] < q[3] + 3 && b[3] > q[1] - 3);
      if (ok) put.push(b); l.el.style.visibility = ok ? "visible" : "hidden"; if (ok) l.el.style.transform = `translate(${b[0].toFixed(1)}px,${b[1].toFixed(1)}px)`; l.el.dataset.route = String(o.rank === 1);
    }
  }

  // Drag to look around. A press without a drag picks whatever is underneath.
  let held = false, x = 0, y = 0, moved = 0; const ray = new THREE.Raycaster(), xy = new THREE.Vector2(), hit = new THREE.Vector3(), ball = new THREE.Sphere();
  const down = (e: PointerEvent) => { held = true; moved = 0; x = e.clientX; y = e.clientY; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; };
  const move = (e: PointerEvent) => { if (!held) return; const dx = e.clientX - x, dy = e.clientY - y; x = e.clientX; y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); const s = onEarth ? 0.006 : 0.004; yaw -= dx * s; if (!onEarth) yaw = THREE.MathUtils.clamp(yaw, -1.1, 1.1); if (e.pointerType === "mouse") pitch = THREE.MathUtils.clamp(pitch + dy * s, -0.8, 0.8); if (still) stage.draw(); };
  const up = (e: PointerEvent) => {
    canvas.style.cursor = "grab"; if (!held) return; held = false; if (moved > 7 || e.type === "pointercancel") return;
    const b = canvas.getBoundingClientRect(); xy.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2); ray.setFromCamera(xy, stage.camera); let best = "", near = Infinity;
    if (onEarth) for (const { g, id } of pins) { v.copy(g.position).multiplyScalar(1.08); if (v.clone().normalize().dot(eye.copy(stage.camera.position).normalize()) < 0.25) continue; const d = ray.ray.distanceToPoint(v); if (d < 0.14 && d < near) { near = d; best = id; } }
    else for (const [id, w] of worlds) { ball.set(w.at, w.r * 1.15); if (ray.ray.intersectSphere(ball, hit)) { const d = hit.distanceTo(stage.camera.position); if (d < near) { near = d; best = id; } } }
    if (best) canvas.dispatchEvent(new CustomEvent("map:pick", { bubbles: true, detail: best }));
  };
  if (!card) { canvas.style.cursor = "grab"; canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); }

  const take = (id: string) => { const [p = "", f = "", n = "0"] = id.split("|"); if (p !== place) { yaw = pitch = 0; } if (f !== film) { film = f; plot(); hop = 1; } else if (Number(n) !== stop) hop = Number(n) === stop + 1 ? 0 : 1; place = p; stop = Number(n); point(); };
  take(pick);
  return { set(id) { take(id); if (still) stage.draw(); }, dispose() { back.dispose(); stage.dispose(); } };
}
