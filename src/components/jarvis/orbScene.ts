import * as THREE from "three";
import { createStage, type SceneOptions, type SceneView } from "@/lib/three/stage";

/** An even spread of points on a sphere. */
function sphere(n: number, r: number) {
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - ((i + 0.5) / n) * 2, a = i * Math.PI * (3 - Math.sqrt(5)), w = Math.sqrt(1 - y * y);
    return new THREE.Vector3(Math.cos(a) * w, y, Math.sin(a) * w).multiplyScalar(r);
  });
}

/**
 * A ball of golden thread. set("think" | "speak" | "idle") changes its mood,
 * and set("#rrggbb") tints it toward whatever is being discussed.
 */
export function createOrb(canvas: HTMLCanvasElement, { still }: SceneOptions): SceneView {
  const u = { uTime: { value: 0 }, uStir: { value: 0 }, uTalk: { value: 0 }, uSize: { value: 3 }, uTint: { value: new THREE.Color("#ffb44a") } };
  const tint = new THREE.Color("#ffb44a");
  let stir = 0, talk = 0, pace = 0;
  const layers: { o: THREE.Object3D; x: number; y: number }[] = [];
  const stage = createStage(canvas, still, (dt, t) => {
    const k = still ? 1 : 1 - Math.exp(-dt * 4);
    u.uStir.value += (stir - u.uStir.value) * k;
    u.uTalk.value += (talk - u.uTalk.value) * k;
    u.uTint.value.lerp(tint, k * 0.7);
    pace += dt * (1 + u.uStir.value * 5);
    u.uTime.value = still ? 2 : t;
    u.uSize.value = canvas.height / 260;
    for (const l of layers) l.o.rotation.set(l.x * pace, l.y * pace, l.x * 0.4 * pace);
  }, (aspect) => { stage.camera.position.set(0, 0, 7.4 / Math.min(1, aspect)); });
  stage.camera.fov = 32;

  const glow = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: u,
    vertexShader: "varying vec2 vAt;void main(){vAt=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform vec3 uTint;uniform float uTime,uTalk,uStir;varying vec2 vAt;void main(){float d=length(vAt)*2.;float beat=1.+sin(uTime*1.6)*.06+uTalk*sin(uTime*13.)*.12+uStir*.25;float a=(exp(-d*d*26.)*1.1+exp(-d*d*6.)*.42)*beat*smoothstep(1.,.6,d);gl_FragColor=vec4(mix(uTint,vec3(1.,.96,.86),exp(-d*d*34.)),a);}",
  }));
  stage.scene.add(glow);

  const wobble = `uniform float uTime,uStir,uTalk;
    vec3 stirred(vec3 p){vec3 n=normalize(p);
      float w=sin(n.x*4.+uTime*1.3)*sin(n.y*5.-uTime)*sin(n.z*4.+uTime*.7);
      float say=sin(n.y*14.-uTime*11.)*.5+sin(n.x*9.+uTime*7.)*.5;
      return p*(1.+w*(.07+uStir*.2)+say*uTalk*.055);}`;
  const made: { g: THREE.BufferGeometry; m: THREE.Material }[] = [];
  const keep = <T extends THREE.Points | THREE.LineSegments>(o: T, x: number, y: number) => { made.push({ g: o.geometry, m: o.material as THREE.Material }); layers.push({ o, x, y }); stage.scene.add(o); return o; };
  const material = (vertex: string, fragment: string, more = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { ...u, ...more }, vertexShader: vertex, fragmentShader: fragment });

  const dots = (n: number, r: number, size: number, heat: number, x: number, y: number) => keep(new THREE.Points(new THREE.BufferGeometry().setFromPoints(sphere(n, r)), material(
    `${wobble}uniform float uSize,uBig;varying float vNear;void main(){vec4 v=modelViewMatrix*vec4(stirred(position),1.);vNear=smoothstep(-9.4,-5.6,v.z);gl_Position=projectionMatrix*v;gl_PointSize=uSize*uBig*(.5+vNear);}`,
    `uniform vec3 uTint;uniform float uHeat;varying float vNear;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,d)*(.16+vNear*.84);gl_FragColor=vec4(mix(uTint,vec3(1.),uHeat*vNear),a);}`,
    { uBig: { value: size }, uHeat: { value: heat } })), x, y);
  dots(1100, 0.72, 2.3, 0.9, 0.3, -0.5);
  dots(1700, 1.5, 1.9, 0.6, -0.06, 0.16);

  // Threads between neighbours, like a mind drawn as a map.
  const knots = sphere(420, 1.52), ends: THREE.Vector3[] = [];
  knots.forEach((a, i) => knots.forEach((b, j) => { if (j > i && a.distanceTo(b) < 0.29 && (i * 7 + j * 3) % 5 !== 0) ends.push(a, b); }));
  const inner = sphere(60, 0.74);
  inner.forEach((a, i) => { ends.push(a, knots[(i * 7) % knots.length].clone().lerp(a, 0.15)); });
  const thread = `${wobble}varying float vNear;void main(){vec4 v=modelViewMatrix*vec4(stirred(position),1.);vNear=smoothstep(-9.4,-5.6,v.z);gl_Position=projectionMatrix*v;}`;
  const ink = `uniform vec3 uTint;uniform float uStir;varying float vNear;void main(){gl_FragColor=vec4(mix(uTint,vec3(1.,.93,.78),vNear*.55),(.08+vNear*.8)*(1.+uStir*.5));}`;
  keep(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ends), material(thread, ink)), -0.06, 0.16);

  // Broken rings, each on its own axis.
  [[1.86, 5, 0.11, 0.2], [2.02, 3, -0.17, 0.09], [2.12, 9, 0.05, -0.24]].forEach(([r, gaps, x, y], n) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 240; i++) {
      if (((i / 240) * gaps) % 1 > 0.72) continue;
      for (const lift of n === 1 ? [0, 0.05] : [0]) pts.push(...[i, i + 1].map((k) => { const a = (k / 240) * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * r, lift, Math.sin(a) * r); }));
      if (n === 2 && i % 4 === 0) { const a = (i / 240) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r), new THREE.Vector3(Math.cos(a) * (r + 0.09), 0, Math.sin(a) * (r + 0.09))); }
    }
    const ring = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), material(thread.replace("stirred(position)", "position"), ink.replace(".08+", ".35+")));
    const tilt = new THREE.Group();
    tilt.rotation.set(0.5 + n * 0.8, 0, 0.4 - n * 0.7);
    made.push({ g: ring.geometry, m: ring.material });
    layers.push({ o: ring, x: x * 0.3, y });
    tilt.add(ring);
    stage.scene.add(tilt);
  });

  return {
    set(id) {
      if (id.startsWith("#")) tint.set(id);
      else { stir = id === "think" ? 1 : 0; talk = id === "speak" ? 1 : 0; }
      stage.draw();
    },
    dispose() { made.forEach(({ g, m }) => { g.dispose(); m.dispose(); }); stage.dispose(); },
  };
}
