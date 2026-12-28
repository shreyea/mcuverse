import * as THREE from "three";
import { films } from "@/lib/films";
import { createStage, type SceneOptions, type SceneView } from "@/lib/three/stage";

const TAU = Math.PI * 2, blue = light(0x4fcfff), red = light(0xff5236);
/** These shaders write straight to the screen, so the colour is taken exactly as it is. */
function light(hex: number) { return new THREE.Color().setHex(hex, THREE.LinearSRGBColorSpace); }

/** Flat pieces of rings, gathered into one shape. `glow` is how bright each is, `id` which piece it is. */
function pieces() {
  const at: number[] = [], glow: number[] = [], ids: number[] = [], ends: number[] = [];
  const add = (r0: number, r1: number, a0: number, a1: number, g = 1, id = 0) => {
    const steps = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 0.035));
    for (let i = 0; i < steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps, b = a0 + ((a1 - a0) * (i + 1)) / steps;
      for (const [r, t, e] of [[r0, a, 0], [r1, a, 1], [r1, b, 1], [r0, a, 0], [r1, b, 1], [r0, b, 0]]) { at.push(Math.sin(t) * r, Math.cos(t) * r, 0); glow.push(g); ids.push(id); ends.push(e); }
    }
  };
  const done = () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute("aGlow", new THREE.Float32BufferAttribute(glow, 1));
    g.setAttribute("aId", new THREE.Float32BufferAttribute(ids, 1));
    g.setAttribute("aEnd", new THREE.Float32BufferAttribute(ends, 1));
    return g;
  };
  return { add, done };
}

/**
 * J.A.R.V.I.S. as Iron Man's helmet shows him: an arc reactor inside rings that float at different depths.
 * The bars around the core follow his voice. The blocks in the wide ring are the films, lit once seen.
 * `pick` is "0110…|3,17|alert": which films are lit, which he is citing, and whether he is guarding a spoiler.
 * set() also takes "think", "speak", "idle" and "loud 0.4".
 */
export function createCore(canvas: HTMLCanvasElement, { still, pick }: SceneOptions): SceneView {
  const film = films.map(() => new THREE.Vector2(0.5, 0)), wanted = films.map(() => new THREE.Vector2(0.5, 0));
  const u = { uTime: { value: 0 }, uLoud: { value: 0 }, uStir: { value: 0 }, uTint: { value: blue.clone() }, uFilm: { value: film } };
  const tint = blue.clone();
  let stir = 0, loud = 0, tx = 0, ty = 0, booted = still ? 9 : 0;
  const rings: { o: THREE.Mesh; spin: number; z: number; late: number; fade: { value: number } }[] = [];

  const rig = new THREE.Group();
  const stage = createStage(canvas, still, (dt, t) => {
    const k = still ? 1 : 1 - Math.exp(-dt * 5);
    u.uTime.value = still ? 2 : t;
    u.uStir.value += (stir - u.uStir.value) * k;
    u.uLoud.value += (loud - u.uLoud.value) * (still ? 1 : 1 - Math.exp(-dt * 18));
    u.uTint.value.lerp(tint, k);
    film.forEach((f, i) => f.lerp(wanted[i], k));
    booted += dt;
    const open = 1 + u.uStir.value * 0.9;
    for (const r of rings) {
      // Each ring flies in from behind and locks, one after another.
      const x = Math.min(1, Math.max(0, (booted - r.late) / 0.9)), e = 1 - (1 - x) ** 4;
      r.fade.value = e;
      r.o.position.z = r.z * open - (1 - e) * 3;
      r.o.rotation.z += still ? 0 : r.spin * dt * (1 + u.uStir.value * 7) + (1 - e) * dt * 5 * Math.sign(r.spin || 1) * (r.spin ? 1 : 0);
    }
    const sway = still ? 0 : 1;
    rig.rotation.y += (-0.3 + tx * 0.32 + Math.sin(t * 0.4) * 0.05 * sway - rig.rotation.y) * (still ? 1 : k * 0.5);
    rig.rotation.x += (0.1 + ty * 0.22 + Math.cos(t * 0.33) * 0.04 * sway - rig.rotation.x) * (still ? 1 : k * 0.5);
  }, (aspect) => { stage.camera.position.set(0, 0, 8.6 / Math.min(1, aspect)); });
  stage.camera.fov = 32;
  stage.scene.add(rig);

  const ink = "uniform vec3 uTint;uniform float uFade;varying float vGlow;void main(){gl_FragColor=vec4(mix(uTint,vec3(.93,.99,1.),smoothstep(.55,1.3,vGlow)),min(1.,vGlow)*uFade);}";
  const flat = "attribute float aGlow;varying float vGlow;void main(){vGlow=aGlow;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
  const ring = (g: THREE.BufferGeometry, z: number, spin: number, late: number, vertex = flat, fragment = ink) => {
    const fade = { value: 0 };
    const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...u, uFade: fade }, vertexShader: vertex, fragmentShader: fragment }));
    o.frustumCulled = false;
    rings.push({ o, spin, z, late, fade });
    rig.add(o);
  };

  // The light itself: a white-hot heart, a soft bloom, and a wide haze that everything floats in.
  ring(new THREE.PlaneGeometry(6.4, 6.4), 0.1, 0, 0, "varying vec2 vAt;void main(){vAt=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    `uniform vec3 uTint;uniform float uFade,uTime,uLoud,uStir;varying vec2 vAt;void main(){float d=length(vAt);
      float beat=1.+sin(uTime*1.7)*.05+uLoud*.5+uStir*(.25+sin(uTime*16.)*.12);
      float heart=smoothstep(.27,.2,d),bloom=exp(-d*d*4.2)*.75*beat,haze=exp(-d*1.25)*.34*beat*smoothstep(3.2,1.6,d);
      gl_FragColor=vec4(mix(uTint,vec3(1.),clamp(heart+bloom*.35,0.,1.)),(heart*.95+bloom+haze)*uFade);}`);

  // The reactor: ten coils between two bright bands.
  const r = pieces();
  r.add(0.31, 0.345, 0, TAU, 1.2);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; r.add(0.4, 0.6, a + 0.09, a + TAU / 10 - 0.09, 0.62); r.add(0.43, 0.455, a + 0.13, a + TAU / 10 - 0.13, 0.9); r.add(0.545, 0.57, a + 0.12, a + TAU / 10 - 0.12, 0.9); r.add(0.345, 0.66, a - 0.012, a + 0.012, 0.8); }
  r.add(0.655, 0.7, 0, TAU, 1.25);
  ring(r.done(), 0.1, 0.05, 0.1);

  // His voice: bars that grow outward. Left mirrors right, as a voiceprint does.
  const v = pieces(), bars = 132;
  for (let i = 0; i < bars; i++) { const a = (i / bars) * TAU; v.add(0.8, 0.83, a, a + (TAU / bars) * 0.46, 0.85, Math.min(i, bars - i)); }
  ring(v.done(), 0.3, 0, 0.35, `attribute float aGlow,aId,aEnd;uniform float uTime,uLoud,uStir;varying float vGlow;void main(){
    float n=sin(aId*.61+uTime*9.)*.5+sin(aId*1.37-uTime*13.)*.3+sin(aId*.23+uTime*5.)*.4;
    float len=.015+uLoud*(.06+abs(n)*.36)+uStir*.07*(1.+sin(aId*.5-uTime*12.));
    vGlow=aGlow*(.55+uLoud*.6)*(1.-aEnd*.35);vec3 p=position;p.xy=normalize(p.xy)*(.8+aEnd*(.03+len));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`);

  // A measuring ring.
  const m = pieces();
  for (let i = 0; i < 180; i++) { const a = (i / 180) * TAU, big = i % 15 === 0; m.add(1.33 - (big ? 0.1 : i % 5 ? 0.028 : 0.055), 1.33, a, a + (big ? 0.012 : 0.007), big ? 1 : 0.5); }
  m.add(1.345, 1.352, 0, TAU, 0.6);
  ring(m.done(), 0.02, -0.07, 0.5);

  // The films, in release order from the top.
  const f = pieces(), slot = TAU / films.length;
  films.forEach((_, i) => { f.add(1.5, 1.64, i * slot + 0.014, (i + 1) * slot - 0.014, 1, i); });
  ring(f.done(), 0.34, 0, 0.7, `attribute float aId,aEnd;uniform vec2 uFilm[${films.length}];uniform float uTime;varying float vGlow;void main(){
    vec2 s=uFilm[int(aId+.5)];vGlow=mix(s.x,1.35,s.y);vec3 p=position;p.xy*=1.+s.y*(.05+aEnd*.05);p.z+=s.y*.16;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`);

  // Loose arcs, near and far. These give the depth when the whole thing tilts.
  const n = pieces();
  n.add(1.78, 1.85, 0.3, 1.5, 0.75); n.add(1.78, 1.85, 3.44, 4.64, 0.75); n.add(1.81, 1.818, 1.56, 3.38, 0.7); n.add(1.81, 1.818, 4.7, 6.52, 0.7);
  for (let i = 0; i < 9; i++) { n.add(1.9, 1.96, 0.34 + i * 0.05, 0.36 + i * 0.05, 0.9); n.add(1.9, 1.96, 3.48 + i * 0.05, 3.5 + i * 0.05, 0.9); }
  ring(n.done(), 0.66, 0.11, 0.85);
  const w = pieces();
  w.add(2.08, 2.09, 0.1, 2.5, 0.8); w.add(2.08, 2.09, 2.9, 5.7, 0.8); w.add(2.05, 2.12, 2.5, 2.56, 1); w.add(2.05, 2.12, 5.7, 5.76, 1); w.add(2.13, 2.16, 0.7, 1.35, 0.6); w.add(2.13, 2.16, 3.9, 4.9, 0.6);
  ring(w.done(), -0.55, -0.05, 1);
  const c = pieces();
  c.add(1.02, 1.05, 0, 0.9, 0.9); c.add(1.02, 1.05, 2.1, 3, 0.9); c.add(1.02, 1.05, 4.2, 5.1, 0.9); c.add(1.032, 1.038, 0, TAU, 0.5);
  ring(c.done(), 0.5, -0.24, 0.45);

  const show = (p: string) => {
    const [lit = "", cited = "", alert = ""] = p.split("|"), now = cited.split(",").filter(Boolean).map(Number);
    wanted.forEach((x, i) => x.set(lit ? (lit[i] === "1" ? 0.82 : 0.17) : 0.5, now.includes(i) ? 1 : 0));
    tint.copy(alert ? red : blue);
  };
  show(pick);
  const lean = (e: PointerEvent) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; };
  if (!still) window.addEventListener("pointermove", lean, { passive: true });

  return {
    set(id) {
      if (id.startsWith("loud ")) { loud = Number(id.slice(5)); if (loud) stir = 0; if (still) return; }
      else if (id === "think") { stir = 1; loud = 0; }
      else if (id === "speak" || id === "idle") { stir = 0; loud = 0; }
      else show(id);
      stage.draw();
    },
    dispose() { window.removeEventListener("pointermove", lean); stage.dispose(); },
  };
}
