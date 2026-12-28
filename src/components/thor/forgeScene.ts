import * as THREE from "three";
import { createStage, studio, turntable, type SceneOptions, type SceneView } from "@/lib/three/stage";
import { arms, type Arm } from "./arms";

const { sin, cos, min, max } = Math;
/** Nidavellir: a star behind iron rings. A new weapon is always the last one, heated white and let cool. `set` takes a weapon's name, ":act" or ":rest". */
export function createForge(canvas: HTMLCanvasElement, { still, pick }: SceneOptions): SceneView {
  const made = new Map<string, { arm: Arm; box: THREE.Group; mats: { m: THREE.MeshStandardMaterial; e: THREE.Color; i: number }[] }>();
  let now = pick, next = "", heat = 0, k = 0, goal = 0, over = false, burst = 9; const HOT = new THREE.Color(), base = { shards: -0.6 } as Record<string, number>;
  const stage = createStage(canvas, still, (dt, t) => {
    if (next) { heat = still ? 1 : min(1, heat + dt / 0.5); if (heat >= 1 && made.has(next)) { now = next; next = ""; k = goal = 0; burst = 0; for (const [id, x] of made) x.box.visible = id === now; if (still) heat = 0; } } else heat = still ? 0 : max(0, heat - dt / 1.9);
    k += max(-dt / 0.7, min(dt / 0.9, goal - k)); if (still) k = goal; burst += dt;
    const x = made.get(now); if (x) { x.arm.update?.(t, k * k * (3 - 2 * k)); const h = heat * heat; HOT.setRGB(1.5 * h + 0.6 * heat, 1.15 * h * heat, 0.7 * h * h * heat); if (heat > 0 || x.box.userData.hot) for (const { m, e, i } of x.mats) { if (heat > 0.004) { m.emissive.copy(HOT); m.emissiveIntensity = 1.5; } else { m.emissive.copy(e); m.emissiveIntensity = i; } } x.box.userData.hot = heat > 0.004; x.box.rotation.y = spin(dt, t); }
    u.uT.value = t; u.uHeat.value = heat; glow.intensity = 14 + heat * 60 + sin(t * 9) * 1.5; rings.forEach((r, i) => { r.rotation.z = (still ? 1 : t) * (i % 2 ? -0.05 : 0.07) + i; }); su.uT.value = burst; sparks.visible = burst < 1.6 && !still;
  }, (aspect) => { const w = canvas.clientWidth, h = canvas.clientHeight; if (w > 860) stage.camera.setViewOffset(w, h, -w * 0.17, 0, w, h); else stage.camera.clearViewOffset(); stage.camera.position.set(0, 0.4, max(11, 7.6 / aspect)); stage.camera.lookAt(0, 0.1, 0); });
  const spin = turntable(canvas, still, stage.draw, (t) => sin(t * 0.4) * 0.5 - 0.3), { scene, renderer, camera } = stage; canvas.style.cursor = "grab"; renderer.toneMappingExposure = 1.02;
  scene.environment = studio(renderer, [[-7, 5, 7, 5, 6, 6, 0xffe2bd], [8, 6, 6, 3, 9, 6, 0xbcd4ff], [0, 0, -12, 16, 16, 5, 0xff8a30], [0, -8, 5, 12, 3, 2.4, 0xff7a2a], [1, 4, 14, 5, 3, 2, 0xffffff]], 0x1c1512);
  const glow = new THREE.PointLight(0xff8a3a, 14, 30); glow.position.set(0, 0.5, -4); scene.add(glow); const key = new THREE.DirectionalLight(0xfff0de, 1.6); key.position.set(-4, 6, 8); scene.add(key);
  const u = { uT: { value: 0 }, uHeat: { value: 0 } }, star = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: "varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v;uniform float uT,uHeat;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float r=length(v),R=.3;vec2 q=v*9./(.35+sqrt(max(0.,1.-r*r/(R*R))));float c=n(q+uT*.2)*.6+n(q*2.3-uT*.3)*.4;vec3 col=mix(vec3(1.,.36,.05),vec3(1.,.9,.62),smoothstep(.3,.72,c));float in_=smoothstep(R,R-.012,r);float a=atan(v.y,v.x),ray=.7+.3*n(vec2(a*5.,r*4.-uT*.6));float halo=(exp(-(r-R)*7.)*.8+exp(-(r-R)*2.4)*.2)*ray*(.8+uHeat*.5)*smoothstep(1.,.6,r);gl_FragColor=vec4(mix(vec3(1.,.42,.1),col,in_),max(in_,halo));}` }));
  star.position.z = -9; star.renderOrder = -2; scene.add(star);
  const iron = new THREE.MeshStandardMaterial({ color: 0x3b3532, metalness: 0.85, roughness: 0.55 }), rings = [4.7, 5.9, 7.3].map((r, i) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.24, 6, 72), iron)); for (let j = 0; j < 18; j++) { const a = (j / 18) * Math.PI * 2, b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.8), iron); b.position.set(cos(a) * r, sin(a) * r, 0); b.rotation.z = a; g.add(b); } const tilt = new THREE.Group(); tilt.rotation.set([1.05, -0.7, 0.35][i], [0.3, 0.7, -0.5][i], 0); tilt.position.z = -8.5; tilt.add(g); scene.add(tilt); return g; });
  const N = 170, v: number[] = []; for (let i = 0; i < N; i++) { const a = Math.random() * 6.283, s = 2 + Math.random() * 6; v.push(cos(a) * s, 1.5 + Math.random() * 6, sin(a) * s * 0.6 + 1.5); } const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); const su = { uT: { value: 9 }, uDot: { value: renderer.getPixelRatio() } };
  const sparks = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: su, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "uniform float uT,uDot;varying float a;void main(){vec3 p=position*uT;p.y-=5.5*uT*uT;a=1.-uT/1.6;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=uDot*46.*a/-m.z;gl_Position=projectionMatrix*m;}", fragmentShader: "varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.72,.3,a*smoothstep(.5,.1,d));}" })); sparks.frustumCulled = false; scene.add(sparks);

  const build = async (id: string) => {
    if (made.has(id) || !arms[id] || over) return; const arm = arms[id](), box = new THREE.Group(); arm.g.scale.setScalar(1.12); arm.g.position.y = base[id] ?? -1.9; if (id === "shards") arm.g.rotation.x = 0.36; box.add(arm.g); arm.update?.(0, 0); box.visible = false;
    const mats = new Map<THREE.MeshStandardMaterial, { m: THREE.MeshStandardMaterial; e: THREE.Color; i: number }>(); arm.g.traverse((o) => { const m = (o as THREE.Mesh).material; if (m instanceof THREE.MeshStandardMaterial && m.metalness > 0.5) mats.set(m, { m, e: m.emissive.clone(), i: m.emissiveIntensity }); });
    box.visible = id === now; if (id !== now) { box.visible = true; try { await renderer.compileAsync(box, camera, scene); } catch { /* It compiles when first drawn. */ } box.visible = false; } if (over) return; made.set(id, { arm, box, mats: [...mats.values()] }); scene.add(box); stage.draw();
  };
  void build(now).then(async () => { for (const id of Object.keys(arms)) { await new Promise((r) => setTimeout(r, 160)); await build(id); } });
  return { set(id) { if (id[0] === ":") goal = id === ":act" ? 1 : 0; else if (id !== (next || now)) { next = id; void build(id); } if (still) stage.draw(); }, dispose() { over = true; stage.dispose(); } };
}
