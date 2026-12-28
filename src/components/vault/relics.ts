import * as THREE from "three";
import { paints, roundShield } from "@/components/cap/shieldScene";
import { paint } from "@/lib/three/stage";

/** `k` runs from 0 (at rest) to 1 (doing its trick). `base` is the plinth top. */
export type Relic = { g: THREE.Group; update?: (t: number, k: number, dt: number) => void };
const TURN = Math.PI * 2, { sin, cos, max, min } = Math, ease = THREE.MathUtils.smoothstep;
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const poly = (pts: number[][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
export const slab = (s: THREE.Shape, depth: number, bevel = 0.03, segments = 3, curve = 48) => new THREE.ExtrudeGeometry(s, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: segments, curveSegments: curve }).translate(0, 0, -depth / 2);
const rounded = (w: number, h: number, r: number) => { const o = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; o.absarc(x, y, r, 0, TURN / 4, false); o.absarc(-x, y, r, TURN / 4, TURN / 2, false); o.absarc(-x, -y, r, TURN / 2, TURN * 0.75, false); o.absarc(x, -y, r, TURN * 0.75, TURN, false); return o; };
export const add = (to: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, shade = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = shade; to.add(o); return o; };

/** Hammer marks, pits and fine scratches. */
export const worn = (seed: number, marks = 900) => { const rnd = dice(seed), t = paint(512, 512, (g) => {
  g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < marks; i++) { const x = rnd() * 512, y = rnd() * 512, r = 4 + rnd() * 26, s = g.createRadialGradient(x, y, 0, x, y, r), c = rnd() > 0.5 ? "255,255,255" : "0,0,0"; s.addColorStop(0, `rgba(${c},${rnd() * 0.14})`); s.addColorStop(1, `rgba(${c},0)`); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 130; i++) { g.strokeStyle = `rgba(0,0,0,${rnd() * 0.45})`; g.lineWidth = 0.5 + rnd(); const x = rnd() * 512, y = rnd() * 512, a = rnd() * 6.3, l = 8 + rnd() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * l, y + sin(a) * l); g.stroke(); }
}, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** A plaited border that repeats, for engraving. */
export const plait = (repeat: number) => { const t = paint(512, 128, (g) => {
  g.fillStyle = "#777"; g.fillRect(0, 0, 512, 128); g.lineCap = "round";
  for (let pass = 0; pass < 2; pass++) for (let s = 0; s < 3; s++) for (let i = 0; i < 8; i++) {
    if ((i + s) % 2 !== pass) continue;
    const y = (x: number) => 64 + sin((x / 512) * TURN * 2 + (s * TURN) / 3) * 36;
    for (const [w, c] of [[26, "#000"], [17, "#fff"], [5, "#777"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let x = i * 64 - 3; x <= i * 64 + 67; x += 4) g.lineTo(x, y(x)); g.stroke(); }
  }
  g.fillStyle = "#000"; g.fillRect(0, 0, 512, 7); g.fillRect(0, 121, 512, 7);
}, false); t.wrapS = THREE.RepeatWrapping; t.repeat.set(repeat, 1); return t; };
export const metal = (color: number, roughness: number, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness, ...extra });
/** Adds light without darkening the wall behind: the canvas is see-through, so its own opacity must not change. */
const shine = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } as const;
export const leather = (color = 0x4b2a17) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, bumpMap: worn(8), bumpScale: 1.4 });

const glowMap = () => paint(128, 128, (g) => { const s = g.createRadialGradient(64, 64, 0, 64, 64, 64); s.addColorStop(0, "rgba(255,255,255,1)"); s.addColorStop(0.22, "rgba(255,255,255,.42)"); s.addColorStop(0.55, "rgba(255,255,255,.09)"); s.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = s; g.fillRect(0, 0, 128, 128); });
/** A soft halo that always faces the viewer. */
export function halo(to: THREE.Object3D, color: number, size: number, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowMap(), color, ...shine, toneMapped: false }));
  m.position.set(x, y, z); m.scale.setScalar(size); to.add(m);
  const q = new THREE.Quaternion();
  m.onBeforeRender = (_r, _s, cam) => { m.parent!.getWorldQuaternion(q).invert(); m.quaternion.copy(q.multiply(cam.quaternion)); m.updateMatrixWorld(); };
  return { m, set(o: number, s = size) { m.material.opacity = o; m.scale.setScalar(s); m.visible = o > 0.004; } };
}

/** Lit from within: walks through the solid and gathers drifting light. `box` is half its width, or 0 for a ball of radius `r`. */
function lightInside(color: number, core: number, box: number, r: number, shape?: THREE.BufferGeometry) {
  const u = { uT: { value: 0 }, uK: { value: 0 }, uA: { value: new THREE.Color(color) }, uB: { value: new THREE.Color(core) }, uBox: { value: box }, uR: { value: r }, uEye: { value: new THREE.Vector3() } };
  const m = new THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>(shape ?? (box ? new THREE.BoxGeometry(box * 2, box * 2, box * 2) : new THREE.SphereGeometry(r, 48, 32)), new THREE.ShaderMaterial({
    uniforms: u, ...shine,
    vertexShader: "varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 vP;uniform float uT,uK,uBox,uR;uniform vec3 uA,uB,uEye;
      float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float f(vec3 p){return n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3)*.15;}
      void main(){
        vec3 d=normalize(vP-uEye);float s=uBox>0.?uBox:uR,far;
        if(uBox>0.){vec3 q=(sign(d)*uBox-vP)/d;far=min(q.x,min(q.y,q.z));}else{far=-2.*dot(vP,d);}
        float st=max(far,0.)/18.,sum=0.,hot=0.;
        for(int i=0;i<18;i++){vec3 p=(vP+d*st*(float(i)+.5))/s;
          float w=f(p*2.2+vec3(0,-uT*.25,uT*.13)+f(p*1.6+uT*.1)*1.6);
          float c=smoothstep(.46,.78,w);sum+=c;hot+=exp(-dot(p,p)*(7.-uK*4.))*(.5+w);}
        float g=st/s;vec3 col=uA*(sum*g*(1.5+uK*2.)+.06)+uB*hot*g*(1.1+uK*3.2);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.onBeforeRender = (_r, _s, cam) => { m.worldToLocal(u.uEye.value.setFromMatrixPosition(cam.matrixWorld)); };
  return { m, u };
}
/** Clear crystal: only its reflections are drawn, over whatever is inside. */
const crystal = () => new THREE.MeshPhysicalMaterial({ color: 0x020203, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, ...shine, flatShading: true });
function gem(color: number, r: number) {
  const g = new THREE.Group(), cut = new THREE.LatheGeometry([[0, -1], [0.62, -0.55], [1, 0], [0.94, 0.16], [0.6, 0.5], [0, 0.52]].map(([x, y]) => new THREE.Vector2(x * r, y * r)), 10).toNonIndexed(); cut.computeVertexNormals();
  const c = new THREE.Color(color), m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.06, metalness: 0.7, clearcoat: 1, clearcoatRoughness: 0.02, flatShading: true, emissive: c, emissiveIntensity: 0.3 });
  add(g, cut, m); return { g, m, glow: halo(g, color, r * 5) };
}

export function mjolnir(): Relic {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const uru = metal(0x8f969c, 0.36, { bumpMap: worn(3), bumpScale: 2.2 }), etched = metal(0x757c83, 0.34, { bumpMap: plait(1), bumpScale: 5 }), band = metal(0xb9b2a0, 0.26);
  const c = 0.24, h = 0.6, face = (k: number) => poly([[-h + c, -h], [h - c, -h], [h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c], [-h, -h + c]].map(([x, y]) => [x * k, y * k]));
  // The block, cut back to a smaller striking face at each end.
  const head = slab(face(1), 1.25, 0.2, 1, 1).rotateY(Math.PI / 2); add(body, head, uru, 0, 0.82, 0);
  for (const x of [-0.7, 0.7]) add(body, slab(face(1.345), 0.09, 0.02, 2, 1).rotateY(Math.PI / 2), band, x, 0.82, 0);
  for (const s of [-1, 1]) { const p = add(body, new THREE.PlaneGeometry(1.2, 0.5), etched, 0, 0.82, s * 0.806); if (s < 0) p.rotation.y = Math.PI; }
  for (const s of [-1, 1]) { const ring = add(body, new THREE.TorusGeometry(0.3, 0.035, 12, 64).rotateY(Math.PI / 2), band, s * 0.835, 0.82); ring.scale.set(1, 1, 1); }
  add(body, new THREE.CylinderGeometry(0.24, 0.3, 0.16, 48), band, 0, 1.68);
  add(body, new THREE.CylinderGeometry(0.13, 0.145, 1.35, 40), leather(), 0, 2.36);
  const wrap = new THREE.CatmullRomCurve3(Array.from({ length: 150 }, (_, i) => new THREE.Vector3(cos(i * 0.5) * 0.145, 1.78 + (i / 149) * 1.18, sin(i * 0.5) * 0.145)));
  add(body, new THREE.TubeGeometry(wrap, 500, 0.028, 6), leather(0x6b3d20));
  add(body, new THREE.CylinderGeometry(0.2, 0.17, 0.2, 48), band, 0, 3.08); add(body, new THREE.TorusGeometry(0.17, 0.04, 12, 40), band, 0, 3.26);
  // Lightning: five ready-made strikes, shown a flicker at a time.
  const rnd = dice(41), white = new THREE.MeshBasicMaterial({ color: 0xd6ecff, toneMapped: false }), bolts = Array.from({ length: 5 }, () => {
    const b = new THREE.Group(); let x = 0;
    for (let y = 1; y < 9; y += 0.45) { const nx = x + (rnd() - 0.5) * 0.7, seg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, Math.hypot(nx - x, 0.45) + 0.02, 5), white); seg.position.set((x + nx) / 2, y + 0.22, 0); seg.rotation.z = -Math.atan2(nx - x, 0.45); b.add(seg); x = nx; }
    b.rotation.y = rnd() * 6; b.visible = false; g.add(b); return b;
  });
  const flash = halo(g, 0x9fd0ff, 7, 0, 1, 0.6), light = new THREE.PointLight(0xa8d4ff, 0, 14); light.position.set(0, 3.2, 1.5); g.add(light);
  g.userData.worthy = false;
  return { g, update(t, k) {
    const up = g.userData.worthy as boolean;
    body.position.set(up ? 0 : sin(t * 71) * 0.006 * k, up ? k * 0.95 : 0, 0); body.rotation.set(up ? sin(t * 1.4) * 0.06 * k : 0, 0, up ? sin(t * 1.1) * 0.09 * k : sin(t * 53) * 0.004 * k);
    const n = Math.floor(t * 14), on = up && k > 0.25 && (n * 7) % 11 < 6; bolts.forEach((b, i) => { b.visible = on && n % 5 === i; b.position.y = body.position.y; });
    flash.set(up ? k * (on ? 0.55 : 0.24) : 0); light.intensity = up ? k * (on ? 60 : 16) : 0;
  } };
}

function shield(): Relic {
  const g = new THREE.Group(), s = roundShield(), tilt = new THREE.Group(); s.wear(paints.vibranium); s.g.scale.setScalar(0.78); tilt.add(s.g); tilt.position.y = 1.62; g.add(tilt);
  s.g.traverse((o) => { o.castShadow = true; });
  const post = metal(0x9da3a6, 0.3); for (const x of [-0.55, 0.55]) { const p = add(g, new THREE.CylinderGeometry(0.035, 0.035, 0.75, 20), post, x, 0.34, 0.14); p.rotation.x = 0.2; add(g, new THREE.SphereGeometry(0.06, 20, 14), post, x, 0.7, 0.22); }
  const rings = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.014, 8, 120), new THREE.MeshBasicMaterial({ color: 0x3b5cb8, transparent: true, depthWrite: false })); m.position.set(0, 1.62, 0.1); g.add(m); return m; });
  let since = 9;
  return { g, update(_t, k, dt) {
    since = k > 0.02 ? since > 8 ? 0 : since + dt : 9;
    const f = since < 8 ? Math.exp(-since * 1.7) : 0; tilt.rotation.set(-0.1 + sin(since * 46) * 0.05 * f, sin(since * 39) * 0.07 * f, 0);
    rings.forEach((m, i) => { const p = since - i * 0.16, on = since < 8 && p > 0 && p < 1.3; m.visible = on; if (on) { m.scale.setScalar(1 + p * 1.5); m.material.opacity = (1 - p / 1.3) * 0.7; } });
  } };
}

function tesseract(): Relic {
  const g = new THREE.Group(), cube = new THREE.Group(), L = lightInside(0x1767ff, 0xbfe6ff, 0.78, 0); cube.position.y = 1.55; g.add(cube); cube.add(L.m);
  const shell = add(cube, slab(rounded(1.56, 1.56, 0.05), 1.5, 0.03, 2, 6), crystal(), 0, 0, 0, false); shell.renderOrder = 2;
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.6, 1.6, 1.6)), new THREE.LineBasicMaterial({ color: 0x8fc8ff, transparent: true, opacity: 0.5 })); cube.add(edge);
  const glow = halo(g, 0x2a78ff, 5, 0, 1.55, -0.6), light = new THREE.PointLight(0x4a96ff, 8, 12); light.position.set(0, 1.4, 1.3); g.add(light);
  // The far side: a well of stars that opens behind the cube.
  const u = { uT: { value: 0 }, uK: { value: 0 } }, gate = new THREE.Mesh(new THREE.CircleGeometry(2.7, 96), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: "varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v;uniform float uT,uK;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){float r=length(v),a=atan(v.y,v.x),w=max(uK,.001);r/=w*(.9+.07*n(vec2(cos(a),sin(a))*3.+uT));if(r>1.)discard;
        float s=a+log(r+.05)*2.4+uT*.5;float c=n(vec2(cos(s),sin(s))*(2.+r*3.)+uT*.2);
        vec2 q=vec2(s*4.5,log(r+.04)*7.-uT*.8);float star=step(.965,h(floor(q*3.)))*smoothstep(.5,.1,length(fract(q*3.)-.5));
        vec3 col=mix(vec3(.01,.02,.09),vec3(.05,.32,1.),c*c*r*1.5)+vec3(.55,.8,1.)*pow(r,9.)*1.5+star*vec3(.9,.95,1.);
        gl_FragColor=vec4(col,smoothstep(1.,.93,r)*min(1.,uK*3.));}` })); gate.position.set(0, 1.55, -1.7); g.add(gate);
  return { g, update(t, k) { L.u.uT.value = t; L.u.uK.value = k; u.uT.value = t; u.uK.value = k; gate.visible = k > 0.01; cube.position.y = 1.55 + sin(t * 0.8) * 0.05; cube.rotation.set(sin(t * 0.5) * 0.08 + k * 0.5, k * t * 0.6, k * 0.3); glow.set(0.4 + k * 0.4 + sin(t * 2.3) * 0.04, 5 + k * 2.5); light.intensity = 9 + k * 26; } };
}

function scepter(): Relic {
  const g = new THREE.Group(), gold = metal(0xd9a441, 0.2), worn1 = metal(0xc08a30, 0.32, { bumpMap: plait(2), bumpScale: 4 }), dark = metal(0x2b2723, 0.42);
  const staff = new THREE.Group(); g.add(staff); staff.rotation.z = -0.13; staff.position.y = 0.05;
  add(staff, new THREE.CylinderGeometry(0.075, 0.055, 1.9, 32), dark, 0, 0.95); for (const [y, h] of [[0.12, 0.24], [0.8, 0.14], [1.2, 0.09], [1.72, 0.4]]) add(staff, new THREE.CylinderGeometry(0.105, 0.095, h, 40), worn1, 0, y);
  // A long blade that sweeps up and forward, and a shorter one curling beneath the gem.
  const long = new THREE.Shape(); long.moveTo(-0.08, 1.8); long.bezierCurveTo(-0.62, 2.2, -0.62, 2.9, 0.42, 3.95); long.bezierCurveTo(0.02, 3.2, -0.12, 2.78, 0.0, 2.52); long.bezierCurveTo(0.06, 2.3, 0.1, 2, 0.1, 1.8);
  const short = new THREE.Shape(); short.moveTo(0.02, 1.8); short.bezierCurveTo(0.62, 1.95, 0.82, 2.4, 0.66, 3.0); short.bezierCurveTo(0.52, 2.6, 0.36, 2.42, 0.14, 2.24); short.closePath();
  add(staff, slab(long, 0.05, 0.05, 2), gold); add(staff, slab(short, 0.04, 0.04, 2), gold);
  const spine = new THREE.CatmullRomCurve3([[-0.02, 1.7, 0.06], [-0.34, 2.3, 0.07], [-0.22, 2.95, 0.06], [0.16, 3.52, 0.03]].map((p) => new THREE.Vector3(...(p as [number, number, number])))); for (const z of [1, -1]) { const s = add(staff, new THREE.TubeGeometry(spine, 60, 0.028, 8), dark); s.scale.z = z; }
  const stone = new THREE.Group(); stone.position.set(0.12, 2.46, 0); staff.add(stone); const L = lightInside(0x1a7dff, 0xe6f7ff, 0, 0.2); stone.add(L.m); add(stone, new THREE.IcosahedronGeometry(0.215, 1), crystal(), 0, 0, 0, false); add(stone, new THREE.TorusGeometry(0.225, 0.035, 12, 48), gold);
  const glow = halo(stone, 0x3b9cff, 1.6), light = new THREE.PointLight(0x4aa8ff, 4, 9); light.position.z = 0.7; stone.add(light);
  add(g, new THREE.CylinderGeometry(0.26, 0.36, 0.22, 48), dark, 0, 0.11);
  return { g, update(t, k) { L.u.uT.value = t; L.u.uK.value = 0.35 + k; glow.set(0.38 + k * 0.5 + sin(t * 2) * 0.05, 1.4 + k * 4.5); light.intensity = 1.6 + k * 16; } };
}

function orb(): Relic {
  const g = new THREE.Group(), all = new THREE.Group(); all.position.y = 1.42; g.add(all);
  const rnd = dice(17), lines = (bump: boolean) => paint(1024, 512, (c) => {
    c.fillStyle = bump ? "#aaa" : "#9b9790"; c.fillRect(0, 0, 1024, 512);
    // Looping channels cut into the metal, never crossing the seam.
    for (let i = 0; i < 26; i++) { c.strokeStyle = bump ? "#000" : "#3a3440"; c.lineWidth = 5 + (i % 3) * 3; c.beginPath(); const y = 40 + rnd() * 420, a = 14 + rnd() * 42, f = 1 + Math.floor(rnd() * 5), p = rnd() * 6; for (let x = 0; x <= 1024; x += 8) c.lineTo(x, y + sin((x / 1024) * TURN * f + p) * a); c.stroke(); }
    for (let i = 0; i < 18; i++) { const x = rnd() * 1024, y = 60 + rnd() * 390; c.lineWidth = 6; for (const r of [16, 32, 48]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); } }
  }, !bump);
  const skin = metal(0xffffff, 0.34, { map: lines(false), bumpMap: lines(true), bumpScale: 4, side: THREE.DoubleSide }), trim = metal(0xc9c4b8, 0.2), hollow = new THREE.MeshStandardMaterial({ color: 0x140b1c, roughness: 0.7, side: THREE.BackSide });
  const halves = [0, 1].map((i) => { const h = new THREE.Group(); add(h, new THREE.SphereGeometry(1.12, 96, 48, 0, TURN, i ? Math.PI / 2 : 0, Math.PI / 2), skin); add(h, new THREE.SphereGeometry(1.03, 48, 24, 0, TURN, i ? Math.PI / 2 : 0, Math.PI / 2), hollow, 0, 0, 0, false); add(h, new THREE.TorusGeometry(1.085, 0.05, 16, 120).rotateX(Math.PI / 2), trim, 0, i ? -0.03 : 0.03); all.add(h); return h; });
  const s = gem(0x9a2bff, 0.34); all.add(s.g); const beam = halo(all, 0xa64dff, 6), light = new THREE.PointLight(0xb05cff, 0, 14); light.position.z = 0.4; all.add(light);
  const rays = new THREE.Group(); all.add(rays); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.16, 3.2, 4, 1, true).translate(0, -1.6, 0).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8a35ff, ...shine, opacity: 0.12, side: THREE.DoubleSide })); m.rotation.y = (i / 14) * TURN + (i % 3) * 0.13; rays.add(m); }
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TURN + 0.5, p = add(g, new THREE.CapsuleGeometry(0.06, 0.34, 6, 16), trim, cos(a) * 0.62, 0.2, sin(a) * 0.62); p.rotation.set(sin(a) * 0.35, 0, -cos(a) * 0.35); }
  return { g, update(t, k) { const w = ease(k, 0, 0.5), o = ease(k, 0.4, 1); halves[0].rotation.y = w * 2.2; halves[0].position.y = o * 0.72; halves[0].rotation.z = o * -0.22; halves[1].position.y = -o * 0.04; s.g.visible = k > 0.3; s.g.position.y = o * 0.38; s.g.rotation.y = t; s.m.emissiveIntensity = 0.6 + o * 1.6; s.glow.set(o); beam.set(o * (0.6 + sin(t * 9) * 0.05), 6.5); beam.m.position.y = rays.position.y = o * 0.36; light.intensity = o * 50; rays.visible = o > 0.02; rays.rotation.y = t * 0.25; rays.scale.setScalar(max(0.01, o * (0.86 + sin(t * 7) * 0.08))); } };
}

function eye(): Relic {
  const g = new THREE.Group(), a = new THREE.Group(); a.position.y = 1.62; g.add(a);
  const brass = metal(0xb98a3e, 0.3, { bumpMap: worn(6), bumpScale: 1.4 }), bright = metal(0xe0b45c, 0.18), cord = leather(0x2c1a10);
  const band = (r: number, w: number, repeat: number) => { const geo = new THREE.RingGeometry(r - w, r, 128, 1), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (i % 129) / 128, Math.hypot(p.getX(i), p.getY(i)) > r - w / 2 ? 1 : 0); return add(a, geo, metal(0xa87a34, 0.34, { bumpMap: plait(repeat), bumpScale: 5 }), 0, 0, 0.125); };
  const back = new THREE.Shape().absarc(0, 0, 1.22, 0, TURN, false) as THREE.Shape; add(a, slab(back, 0.14, 0.04, 4, 96), brass); band(1.2, 0.24, 7);
  for (const r of [1.22, 0.94]) add(a, new THREE.TorusGeometry(r, 0.032, 12, 128), bright, 0, 0, 0.12);
  // An almond frame, the stone behind it, and two lids that part.
  const almond = (w: number, h: number) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.quadraticCurveTo(0, h * 2, w, 0); s.quadraticCurveTo(0, -h * 2, -w, 0); return s; };
  const frame = almond(0.95, 0.52); frame.holes.push(new THREE.Path(almond(0.8, 0.4).getPoints(40).reverse())); add(a, slab(frame, 0.14, 0.035, 3), bright, 0, 0, 0.2);
  add(a, new THREE.ShapeGeometry(almond(0.82, 0.42), 40), new THREE.MeshStandardMaterial({ color: 0x07140c, roughness: 0.6 }), 0, 0, 0.125, false);
  const s = gem(0x18e06a, 0.3); s.g.rotation.x = Math.PI / 2; s.g.position.z = 0.2; a.add(s.g);
  const lids = [1, -1].map((d) => { const l = new THREE.Shape(); l.moveTo(-0.8, 0); l.quadraticCurveTo(0, d * 0.82, 0.8, 0); l.closePath(); const m = add(a, slab(l, 0.03, 0.012, 2), brass, 0, 0, 0.25); return m; });
  for (let i = 0; i < 8; i++) { const q = (i / 8) * TURN + TURN / 16; add(a, new THREE.SphereGeometry(0.06, 20, 14), bright, cos(q) * 1.08, sin(q) * 1.08, 0.15); }
  const loop = new THREE.CatmullRomCurve3([[-0.86, 0.86, 0], [-0.8, 1.5, -0.12], [0, 1.95, -0.2], [0.8, 1.5, -0.12], [0.86, 0.86, 0]].map((p) => new THREE.Vector3(...(p as [number, number, number])))); add(a, new THREE.TubeGeometry(loop, 80, 0.045, 10), cord);
  add(g, slab(rounded(0.16, 3.1, 0.07), 0.06, 0.02), metal(0x4b4338, 0.4), 0, 1.75, -0.24);
  // Green rings of drawn light, turning against each other.
  const seal = (n: number) => paint(512, 512, (c) => { c.translate(256, 256); c.strokeStyle = "#fff"; c.lineWidth = 3; for (const r of [246, 214]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } for (let i = 0; i < n * 4; i++) { c.rotate(TURN / (n * 4)); c.lineWidth = i % 4 ? 2 : 5; c.beginPath(); c.moveTo(0, -214); c.lineTo(0, i % 4 ? -226 : -246); c.stroke(); } for (let j = 0; j < 2; j++) { c.beginPath(); for (let i = 0; i <= n; i++) { const q = ((i * 2) / n) * TURN + j; c.lineTo(cos(q) * 210, sin(q) * 210); } c.stroke(); } });
  const seals = [[1.75, 7, 0.5], [2.35, 9, 0.62], [1.15, 5, 0.75]].map(([r, n, z]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: seal(n), color: 0x35ff8c, ...shine, side: THREE.DoubleSide, toneMapped: false })); m.position.z = z; a.add(m); return m; });
  const glow = halo(a, 0x25ff80, 5, 0, 0, 0.5), light = new THREE.PointLight(0x3dff94, 0, 12); light.position.z = 1.5; a.add(light);
  return { g, update(t, k) { lids.forEach((l, i) => { const d = i ? -1 : 1; l.position.y = d * k * 0.3; l.scale.y = 1 - k * 0.72; }); s.m.emissiveIntensity = 0.5 + k * 1.6; s.glow.set(k); seals.forEach((m, i) => { m.visible = k > 0.02; m.rotation.z = (i % 2 ? 1 : -1) * t * (0.35 + i * 0.12); m.scale.setScalar(max(0.01, k)); m.material.opacity = k * 0.8; }); glow.set(k * 0.45); light.intensity = k * 22; a.rotation.y = sin(-t * 0.6) * 0.1 * k; } };
}

export function stormbreaker(): Relic {
  const g = new THREE.Group(), axe = new THREE.Group(); g.add(axe); axe.rotation.z = 0.07;
  const uru = metal(0x9aa2a8, 0.3, { bumpMap: worn(12), bumpScale: 1.8 }), edge = metal(0xe6ebee, 0.12), wood = new THREE.MeshStandardMaterial({ color: 0x6e4a2b, roughness: 0.86, bumpMap: worn(9, 400), bumpScale: 3 }), leaf = new THREE.MeshStandardMaterial({ color: 0x6f9a35, roughness: 0.6, side: THREE.DoubleSide });
  // Three living strands wound into one handle.
  for (let s = 0; s < 3; s++) add(axe, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 26 }, (_, i) => { const y = i / 25, a = y * 7 + (s * TURN) / 3, r = 0.075 + sin(y * 9 + s) * 0.018; return new THREE.Vector3(cos(a) * r + sin(y * 5) * 0.05, y * 3.05, sin(a) * r); })), 160, 0.085, 12), wood);
  for (const [x, y, a] of [[0.17, 1.15, -0.7], [-0.14, 1.75, 0.8]]) { const p = new THREE.Shape(); p.moveTo(0, 0); p.quadraticCurveTo(0.09, 0.1, 0, 0.26); p.quadraticCurveTo(-0.09, 0.1, 0, 0); const m = add(axe, new THREE.ShapeGeometry(p, 12), leaf, x, y, 0.08); m.rotation.set(0.4, 0.4, a); }
  const blade = new THREE.Shape(); blade.moveTo(0.1, 2.35); blade.bezierCurveTo(-0.5, 2.36, -0.8, 2.2, -1.12, 1.62); blade.bezierCurveTo(-1.62, 2.3, -1.62, 3.05, -1.2, 3.62); blade.bezierCurveTo(-0.85, 3.2, -0.5, 3.04, 0.1, 3.02);
  add(axe, slab(blade, 0.1, 0.09, 2), uru);
  const rim = new THREE.CatmullRomCurve3([[-1.14, 1.56, 0], [-1.46, 2.1, 0], [-1.56, 2.62, 0], [-1.47, 3.14, 0], [-1.21, 3.68, 0]].map((p) => new THREE.Vector3(...(p as [number, number, number])))); const r = add(axe, new THREE.TubeGeometry(rim, 80, 0.06, 4), edge); r.scale.z = 0.7;
  add(axe, slab(poly([[-0.05, -0.36], [0.62, -0.36], [0.8, -0.22], [0.8, 0.22], [0.62, 0.36], [-0.05, 0.36]]), 0.42, 0.06, 1, 1), uru, 0.02, 2.69); add(axe, slab(rounded(0.5, 0.84, 0.05), 0.5, 0.03, 2), metal(0x6b7278, 0.35, { bumpMap: worn(4), bumpScale: 2 }), 0, 2.69);
  for (const z of [0.29, -0.29]) for (const y of [2.42, 2.96]) add(axe, new THREE.SphereGeometry(0.05, 18, 12), edge, 0, y, z);
  // The rainbow bridge, coming down like weather.
  const u = { uT: { value: 0 }, uK: { value: 0 } }, beam = [1.9, 1.35, 0.8].map((w) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 14, 64, 1, true).translate(0, 7, 0), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v;uniform float uT,uK;float h(float x){return fract(sin(x*91.7)*4375.5);}void main(){float c=v.x*46.+v.y*3.,i=floor(c),f=fract(c);float s=h(i)*smoothstep(0.,.3,f)*smoothstep(1.,.6,f);float run=.5+.5*sin(v.y*26.+uT*(16.+h(i+3.)*14.)+h(i)*20.);vec3 col=.5+.5*cos(6.283*(h(i+7.)+v.y*.35-uT*.2+vec3(0.,.33,.67)));gl_FragColor=vec4(col*1.15+.12,min(1.,s*run*1.1+.07))*smoothstep(1.-uK,1.-uK+.12,v.y+.001)*uK;}` })); g.add(m); return m; });
  const glow = halo(g, 0xffffff, 8, 0, 0.2, 0.5), light = new THREE.PointLight(0xffffff, 0, 16); light.position.set(0, 3.5, 2); g.add(light); const hue = new THREE.Color();
  return { g, update(t, k) { u.uT.value = t; u.uK.value = k; beam.forEach((m, i) => { m.visible = k > 0.01; m.rotation.y = t * (i % 2 ? 0.5 : -0.35); }); glow.set(k * 0.3); light.intensity = k * 45; light.color.copy(hue.setHSL((t * 0.25) % 1, 0.8, 0.65)); axe.position.y = k * 0.28 + sin(t * 1.6) * 0.03 * k; } };
}

function stones(): Relic {
  const g = new THREE.Group(), colors = [0x1f6bff, 0xffc21a, 0xff1f2e, 0x9a2bff, 0x18e06a, 0xff7a14], set = colors.map((c) => { const s = gem(c, 0.36); g.add(s.g); return s; });
  const cradle = metal(0xb99a5a, 0.25); add(g, new THREE.TorusGeometry(1.05, 0.04, 12, 96).rotateX(Math.PI / 2), cradle, 0, 0.05); add(g, new THREE.TorusGeometry(0.55, 0.03, 12, 96).rotateX(Math.PI / 2), cradle, 0, 0.05);
  const burst = halo(g, 0xffffff, 9, 0, 1.7, 0.6), light = new THREE.PointLight(0xffffff, 0, 16); light.position.set(0, 1.7, 1.6); g.add(light);
  return { g, update(t, k) { const flash = ease(k, 0.6, 0.92) * (1 - ease(k, 0.93, 1) * 0.6), r = 1.28 * (1 - ease(k, 0, 1) * 0.68); set.forEach((s, i) => { const a = (i / 6) * TURN + TURN / 12 + t * 0.12 + k * k * TURN * 1.5; s.g.position.set(cos(a) * r, 1.72 + sin(a) * r * 1.02 + sin(t * 1.3 + i) * 0.04, sin(t * 0.7 + i * 2) * 0.12); s.g.rotation.set(0.5 + sin(t * 0.4 + i) * 0.3, t * 0.5 + i, 0); s.m.emissiveIntensity = 0.3 + k * 0.5 + sin(t * 1.7 + i) * 0.08; s.glow.set(0.55 + k * 0.3); }); burst.set(flash * 0.8, 3 + flash * 8); light.intensity = flash * 30; } };
}

function rings(): Relic {
  const g = new THREE.Group(), blue = metal(0x7892a6, 0.3, { bumpMap: plait(3), bumpScale: 2.5 }), lip = metal(0x93a7b5, 0.16), wood = new THREE.MeshPhysicalMaterial({ color: 0x1b0c08, roughness: 0.3, clearcoat: 0.8 });
  for (const x of [-0.82, 0.82]) { add(g, new THREE.CylinderGeometry(0.3, 0.4, 3.05, 48), wood, x, 1.55); add(g, new THREE.CylinderGeometry(0.62, 0.7, 0.16, 64), wood, x, 0.08); add(g, new THREE.SphereGeometry(0.3, 40, 20, 0, TURN, 0, Math.PI / 2), wood, x, 3.07); }
  const set = Array.from({ length: 10 }, (_, i) => { const r = new THREE.Group(), w = 0.6 - (i % 5) * 0.032; add(r, new THREE.CylinderGeometry(w, w, 0.24, 96, 1, true), blue); for (const y of [-0.12, 0.12]) add(r, new THREE.TorusGeometry(w - 0.02, 0.035, 12, 96).rotateX(Math.PI / 2), lip, 0, y); const inner = new THREE.MeshStandardMaterial({ color: 0x232c34, metalness: 1, roughness: 0.5, side: THREE.BackSide }); add(r, new THREE.CylinderGeometry(w - 0.04, w - 0.04, 0.24, 96, 1, true), inner, 0, 0, 0, false); g.add(r); return { r, m: new THREE.Vector3((i < 5 ? -1 : 1) * 0.82, 0.5 + (i % 5) * 0.52, 0), glow: halo(r, 0x59c8ff, 2.4) }; });
  const to = new THREE.Vector3(), light = new THREE.PointLight(0x6fd0ff, 0, 12); light.position.set(0, 1.8, 2); g.add(light);
  return { g, update(t, k) { set.forEach(({ r, m, glow }, i) => { const p = ease(k, (i % 5) * 0.06, 0.7 + (i % 5) * 0.06), a = (i / 10) * TURN + t * 1.1; to.set(cos(a) * 1.75, 2.15 + sin(a) * 1.35, sin(a * 2) * 0.55 + 0.7); r.position.lerpVectors(m, to, p); r.position.y += sin(p * Math.PI) * 1.2; r.rotation.set(p * (1.2 + sin(t + i) * 0.3), 0, p * (a + t)); r.scale.setScalar(1 - p * 0.25); glow.set(p * 0.42); }); light.intensity = k * 26; } };
}

function pym(): Relic {
  const g = new THREE.Group(), all = new THREE.Group(); g.add(all);
  const steel = metal(0xc6cacc, 0.2), grip = metal(0x3a3d40, 0.45), glass = new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.04, clearcoat: 1, ...shine });
  for (const [y, d] of [[0.22, 1], [2.78, -1]]) { add(all, new THREE.CylinderGeometry(0.56, 0.56, 0.36, 64), steel, 0, y); add(all, new THREE.TorusGeometry(0.56, 0.05, 14, 80).rotateX(Math.PI / 2), grip, 0, y + d * 0.2); for (let i = 0; i < 24; i++) { const a = (i / 24) * TURN; add(all, new THREE.BoxGeometry(0.05, 0.24, 0.06), grip, cos(a) * 0.56, y, sin(a) * 0.56).rotation.y = -a; } }
  const L = lightInside(0xff1420, 0xffa08a, 0, 0.44, new THREE.CylinderGeometry(0.44, 0.44, 2.1, 48)); L.m.position.y = 1.5; all.add(L.m);
  // Dark red behind the light, so it reads as fluid on a white wall.
  add(all, new THREE.CylinderGeometry(0.435, 0.435, 2.1, 48), new THREE.MeshStandardMaterial({ color: 0xa00812, roughness: 0.25, emissive: 0x5a0006 }), 0, 1.5, 0, false); add(all, new THREE.CylinderGeometry(0.5, 0.5, 2.2, 64, 1, true), glass, 0, 1.5, 0, false).renderOrder = 3;
  const bub = Array.from({ length: 14 }, (_, i) => add(all, new THREE.SphereGeometry(0.03 + (i % 4) * 0.012, 12, 10), new THREE.MeshStandardMaterial({ color: 0xff9d92, roughness: 0.2, emissive: 0xff3a30, emissiveIntensity: 0.5 }), cos(i * 2.4) * 0.445, 1, sin(i * 2.4) * 0.445, false));
  let run = 0;
  return { g, update(t, k, dt) {
    run = k > 0.02 ? run + dt : 0; const e = (a: number, b: number) => ease(run, a, b);
    // Down to almost nothing, a pause, up far too big, and back.
    const s = run ? 1 - e(0, 0.5) * 0.965 + e(2.1, 2.6) * 1.62 - e(4.2, 4.8) * 0.655 : 1; all.scale.setScalar(max(0.035, s)); all.rotation.z = run && run < 0.5 ? sin(run * 60) * 0.08 : 0;
    L.u.uT.value = t * 1.6; L.u.uK.value = 0.2 + k * 0.4; bub.forEach((b, i) => { b.position.y = 0.6 + ((t * (0.12 + (i % 5) * 0.03) + i * 0.37) % 1) * 1.8; });
  } };
}

function carrier(): Relic {
  const g = new THREE.Group(), all = new THREE.Group(); g.add(all);
  const shell = new THREE.MeshPhysicalMaterial({ color: 0xe9e2d2, roughness: 0.5, clearcoat: 0.2, bumpMap: worn(21), bumpScale: 0.5 }), base = new THREE.MeshPhysicalMaterial({ color: 0x3c6f86, roughness: 0.55 }), wire = metal(0xc3c7c9, 0.24), black = new THREE.MeshStandardMaterial({ color: 0x050405, roughness: 0.95 });
  // A shell with a real mouth, so there is a dark inside to look into.
  const rim = (w: number, h: number) => { const o = rounded(w, h, 0.32); o.holes.push(new THREE.Path(rounded(w - 0.5, h - 0.5, 0.2).getPoints(12).reverse())); return o; };
  add(all, slab(rounded(2.3, 1.9, 0.34), 1.7, 0.05), shell, 0, 1.08, -0.3); add(all, slab(rim(2.34, 1.94), 0.22, 0.05), shell, 0, 1.08, 0.72); add(all, slab(rounded(2.42, 0.62, 0.2), 2.1, 0.05), base, 0, 0.38, -0.16);
  add(all, new THREE.PlaneGeometry(1.86, 1.46), black, 0, 1.08, 0.62, false);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) add(all, new THREE.CapsuleGeometry(0.035, 0.42, 4, 10), black, s * 1.2, 1.3, -0.9 + i * 0.28);
  const arc = new THREE.CatmullRomCurve3([[-0.5, 2, -0.2], [-0.42, 2.34, -0.2], [0.42, 2.34, -0.2], [0.5, 2, -0.2]].map((p) => new THREE.Vector3(...(p as [number, number, number])))); add(all, new THREE.TubeGeometry(arc, 40, 0.07, 12), base);
  const door = new THREE.Group(); door.position.set(-0.88, 1.12, 0.9); all.add(door); for (let i = 0; i < 9; i++) add(door, new THREE.CylinderGeometry(0.022, 0.022, 1.34, 8), wire, 0.1 + i * 0.195, 0); for (const y of [-0.62, 0, 0.62]) add(door, new THREE.CylinderGeometry(0.028, 0.028, 1.72, 8).rotateZ(Math.PI / 2), wire, 0.88, y);
  const lit = new THREE.MeshBasicMaterial({ color: 0xffc94a, toneMapped: false }), eyes = [-0.2925, 0.2925].map((x) => { const e = new THREE.Group(); e.position.set(x, 1.12, 0.66); const ball = new THREE.Mesh(new THREE.CircleGeometry(0.13, 32), lit), slit = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), black); slit.scale.x = 0.28; slit.position.z = 0.005; e.add(ball, slit); all.add(e); return e; });
  const flesh = new THREE.MeshPhysicalMaterial({ color: 0xc4436a, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.15 });
  const arms = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TURN, spread = 0.9 + (i % 3) * 0.45, path = new THREE.CatmullRomCurve3([[0, 0, 0], [cos(a) * 0.35, sin(a) * 0.25, 0.8], [cos(a) * spread, sin(a) * spread * 0.9, 1.25], [cos(a + 0.6) * spread * 1.35, sin(a + 0.6) * spread * 1.15, 1.7], [cos(a + 1.5) * spread * 1.1, sin(a + 1.5) * spread, 1.95]].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
    const geo = new THREE.TubeGeometry(path, 70, 0.15, 14), p = geo.attributes.position, c = new THREE.Vector3(); for (let j = 0; j <= 70; j++) { path.getPointAt(j / 70, c); const w = 1 - (j / 70) * 0.9; for (let q = 0; q <= 14; q++) { const n = j * 15 + q; p.setXYZ(n, c.x + (p.getX(n) - c.x) * w, c.y + (p.getY(n) - c.y) * w, c.z + (p.getZ(n) - c.z) * w); } } geo.computeVertexNormals();
    return add(all, geo, flesh, 0, 1.1, 0.5); });
  return { g, update(t, k) { const o = ease(k, 0, 0.35), b = ease(k, 0.3, 1); door.rotation.y = -o * 2.1; all.rotation.z = sin(t * 40) * 0.012 * (k > 0.02 && k < 0.98 ? 1 : 0) + (Math.floor(t * 0.4) % 3 === 0 && k < 0.02 ? sin(t * 34) * 0.006 : 0); const blink = t % 4.3 < 0.14 ? 0.08 : 1; eyes.forEach((e) => { e.scale.y = blink; e.visible = b < 0.2; }); arms.forEach((m, i) => { m.visible = b > 0.01; const s = b * (0.94 + sin(t * 3 + i) * 0.06); m.scale.set(max(0.01, s), max(0.01, s), max(0.01, min(1, b * 1.2))); m.rotation.z = sin(t * 2.2 + i * 1.7) * 0.18; }); } };
}

export const relics: Record<string, () => Relic> = { mjolnir, shield, tesseract, scepter, orb, eye, stormbreaker, stones, rings, pym, carrier };
