import * as THREE from "three";

/** What a page can ask of a running scene. */
export type SceneView = { progress?: (p: number) => void; set?: (id: string) => void; dispose: () => void };
export type SceneOptions = { still: boolean; mode: string; pick: string };
export type SceneFactory = (canvas: HTMLCanvasElement, options: SceneOptions) => SceneView | Promise<SceneView>;

/** Panels of light in a dark room: position, size, brightness, colour. */
export type Lamp = [x: number, y: number, z: number, w: number, h: number, power: number, tint: number];

export function studio(renderer: THREE.WebGLRenderer, lamps: Lamp[], wall = 0x2a2a2e) {
  const room = new THREE.Scene();
  room.add(new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: wall, side: THREE.BackSide })));
  for (const [x, y, z, w, h, power, tint] of lamps) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room, 0.025);
  pmrem.dispose();
  release(room);
  return env.texture;
}

/**
 * Keeps slower graphics smooth: when frames keep arriving late, draw fewer pixels.
 * Call the result once per frame, just before rendering.
 */
export function adaptive(renderer: THREE.WebGLRenderer) {
  const full = Math.min(window.devicePixelRatio, 2), least = Math.min(full, 0.6);
  let ratio = full, late = 16, frames = 0;
  renderer.setPixelRatio(full);
  return (dt: number) => {
    // The first frames, and any single long stall, say nothing about steady speed.
    if (dt < 0.1) late += (dt * 1000 - late) * 0.1;
    if (++frames < 24 || late < 25 || ratio <= least) return;
    ratio = Math.max(least, ratio * 0.78);
    renderer.setPixelRatio(ratio);
    frames = 0;
    late = 16;
  };
}

export function release(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
      (m as THREE.Material).dispose();
    }
  });
}

export function paint(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, colour = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (colour) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/**
 * Renderer, camera, resizing, pausing off screen and tidying up.
 * `frame` runs before every draw; with reduced motion it runs only when something changes.
 */
export function createStage(canvas: HTMLCanvasElement, still: boolean, frame: (dt: number, time: number) => void, layout: (aspect: number) => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const tune = adaptive(renderer);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 600);
  let id = 0, last = 0, clock = 0, visible = false, ready = false, over = false;
  const tick = (ms: number) => {
    const dt = Math.min(0.1, Math.max(0.001, (ms - last) / 1000));
    last = ms;
    clock += dt;
    if (!still) tune(dt);
    frame(dt, clock);
    renderer.render(scene, camera);
    if (visible && !still) id = requestAnimationFrame(tick);
  };
  const draw = () => { if (!ready) return; cancelAnimationFrame(id); id = requestAnimationFrame(tick); };
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    layout(camera.aspect);
    camera.updateProjectionMatrix();
    if (ready) { draw(); return; }
    // Shaders compile in the background, so the page keeps scrolling meanwhile.
    renderer.compileAsync(scene, camera).then(() => { ready = !over; draw(); });
  });
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) draw(); else cancelAnimationFrame(id); });
  resize.observe(canvas);
  seen.observe(canvas);
  return {
    renderer, scene, camera, draw,
    dispose() {
      over = true;
      ready = false;
      cancelAnimationFrame(id);
      resize.disconnect();
      seen.disconnect();
      release(scene);
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}

/** Drag sideways to turn something; it keeps its momentum. Returns the current angle. */
export function turntable(canvas: HTMLCanvasElement, still: boolean, redraw: () => void, idle: (t: number) => number, active = true) {
  if (!active) return (_dt: number, t: number) => (still ? 0.3 : idle(t));
  let held = false, x = 0, angle = 0, speed = 0;
  const down = (e: PointerEvent) => { held = true; x = e.clientX; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (!held) return; const d = (e.clientX - x) * 0.01; x = e.clientX; angle += d; speed = d * 40; redraw(); };
  const up = () => { held = false; };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  return (dt: number, t: number) => {
    if (!held && !still) { angle += speed * dt; speed *= Math.exp(-dt * 2.4); }
    return angle + (still ? 0.3 : idle(t));
  };
}
