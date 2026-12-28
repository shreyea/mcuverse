import * as THREE from "three";

const NOISE = `float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}`;

/** A whole sky of storm cloud. It is soft, so it is drawn small and stretched, which keeps it cheap. */
export function createSky(renderer: THREE.WebGLRenderer, { low = "#5d6f7c", high = "#0d141d", glow = "#e0b071" } = {}) {
  const raw = (hex: string) => { const n = parseInt(hex.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };
  const target = new THREE.WebGLRenderTarget(512, 288, { type: THREE.HalfFloatType, depthBuffer: false }), scene = new THREE.Scene(), eye = new THREE.Camera(), quad = new THREE.PlaneGeometry(2, 2);
  const u = { uT: { value: 0 }, uInv: { value: new THREE.Matrix4() }, uFlash: { value: new THREE.Vector4(0, 0.4, -1, 0) }, uLow: { value: raw(low) }, uHigh: { value: raw(high) }, uGlow: { value: raw(glow) }, uSwirl: { value: 0 }, uRush: { value: 0 }, uWarm: { value: 1 } };
  const paintSky = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: "varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `varying vec2 v;uniform float uT,uSwirl,uRush,uWarm;uniform mat4 uInv;uniform vec4 uFlash;uniform vec3 uLow,uHigh,uGlow;${NOISE}
      void main(){vec4 w=uInv*vec4(v,1.,1.);vec3 d=normalize(w.xyz/w.w);float up=max(d.y,0.);vec2 p=d.xz/(up+.2)*1.15;
        vec2 c=p-vec2(0.,-1.6);float r=length(c),a=uSwirl*2.4*exp(-r*.75);p=mat2(cos(a),-sin(a),sin(a),cos(a))*c+vec2(0.,-1.6);
        p+=vec2(uT*.035,uT*.05+uRush);vec2 q=vec2(fb(p*1.1+uT*.03),fb(p*1.1+7.3));float f=fb(p+q*1.7),g=fb(p+q*1.7+vec2(.16,-.2));
        float lit=clamp((f-g)*3.4+.42,0.,1.),body=smoothstep(.25,.8,f);
        vec3 col=mix(uHigh,uLow,lit*(.35+body*.75));col=mix(col,uLow*1.25,exp(-up*5.)*.65);
        float hz=exp(-abs(d.y-.02)*11.);col+=uGlow*hz*(.35+.65*fb(vec2(atan(d.x,-d.z)*3.,uT*.05)))*uWarm;
        if(d.y<0.)col=mix(col,uHigh*.8,smoothstep(0.,-.22,d.y));
        float near=max(dot(d,normalize(uFlash.xyz)),0.);float fl=uFlash.w*(pow(near,26.)*1.5+pow(near,5.)*.45)*(.25+body*1.1+lit*.5);
        col+=vec3(.66,.8,1.)*fl;gl_FragColor=vec4(col,1.);}` });
  scene.add(new THREE.Mesh(quad, paintSky)); scene.children[0].frustumCulled = false;
  const show = new THREE.Mesh(quad, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uMap: { value: target.texture }, uT: u.uT }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.9999,1.);}", fragmentShader: "varying vec2 v;uniform sampler2D uMap;uniform float uT;void main(){float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23))+floor(uT*20.))*43758.5);gl_FragColor=vec4(texture2D(uMap,v).rgb+(g-.5)*.022,1.);}" }));
  show.frustumCulled = false; show.renderOrder = -10;
  const m = new THREE.Matrix4(), clear = new THREE.Vector3();
  return { show, u, render(camera: THREE.PerspectiveCamera, t: number) {
    u.uT.value = t; camera.updateMatrixWorld(); m.copy(camera.matrixWorld).setPosition(clear); u.uInv.value.copy(m).multiply(camera.projectionMatrixInverse);
    renderer.setRenderTarget(target); renderer.render(scene, eye); renderer.setRenderTarget(null);
  }, dispose() { target.dispose(); paintSky.dispose(); quad.dispose(); } };
}

const STEPS = 48, FORKS = 6, FORK = 20, POINTS = STEPS + FORKS * FORK;
/** One stroke of lightning: a trunk, some forks, a white core and a blue bloom. Redrawn at random every time it strikes. */
class Bolt {
  geo = new THREE.BufferGeometry(); age = 9; long = 0.6; power = 1; at = new THREE.Vector3();
  u = { uOn: { value: 0 }, uGrow: { value: 1 } };
  mesh: THREE.Mesh; private pos = new Float32Array(POINTS * 6); private side = new Float32Array(POINTS * 4);
  constructor() {
    const index: number[] = []; const link = (a: number, n: number) => { for (let i = 0; i < n - 1; i++) { const k = (a + i) * 2; index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } };
    link(0, STEPS); for (let f = 0; f < FORKS; f++) link(STEPS + f * FORK, FORK);
    this.geo.setIndex(index); this.geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); this.geo.setAttribute("aSide", new THREE.BufferAttribute(this.side, 2));
    this.mesh = new THREE.Mesh(this.geo, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: "attribute vec2 aSide;varying vec2 s;varying float e;void main(){s=aSide;e=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "varying vec2 s;uniform float uOn;void main(){float d=s.x*s.x,p=abs(s.y);float core=exp(-d*260.)*1.6,glow=exp(-d*26.)*.5+exp(-d*5.)*.16*(1.-d);gl_FragColor=vec4((vec3(1.)*core+vec3(.36,.6,1.)*max(glow,0.))*uOn*p,1.);}" }));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 5;
  }
  strike(from: THREE.Vector3, to: THREE.Vector3, eye: THREE.Vector3, wide = 1, long = 0.6, power = 1) {
    this.age = 0; this.long = long; this.power = power; this.at.copy(to);
    const len = from.distanceTo(to), view = to.clone().sub(eye).normalize(), run = to.clone().sub(from).normalize(), across = run.clone().cross(view).normalize(), deep = run.clone().cross(across), R = () => Math.random() - 0.5;
    const walk = (a: THREE.Vector3, b: THREE.Vector3, n: number, rough: number) => { const x = new Float32Array(n), z = new Float32Array(n); for (let s = n - 1, amp = rough; s > 1; s = Math.ceil(s / 2), amp *= 0.56) for (let i = 0; i < n - 1; i += s) { const l = i, r = Math.min(n - 1, i + s), mid = (l + r) >> 1; if (mid === l) continue; x[mid] = (x[l] + x[r]) / 2 + R() * amp; z[mid] = (z[l] + z[r]) / 2 + R() * amp * 0.5; } return Array.from({ length: n }, (_, i) => a.clone().lerp(b, i / (n - 1)).addScaledVector(across, x[i]).addScaledVector(deep, z[i])); };
    const put = (start: number, pts: THREE.Vector3[], w0: number, w1: number, p0: number, p1: number) => { const d = new THREE.Vector3(), o = new THREE.Vector3(); pts.forEach((p, i) => { const k = i / (pts.length - 1), w = w0 + (w1 - w0) * k, pw = p0 + (p1 - p0) * k, j = (start + i) * 2; d.subVectors(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(0, i - 1)]); o.crossVectors(d, view).normalize().multiplyScalar(w); for (const s of [-1, 1]) { const q = j + (s > 0 ? 1 : 0); this.pos[q * 3] = p.x + o.x * s; this.pos[q * 3 + 1] = p.y + o.y * s; this.pos[q * 3 + 2] = p.z + o.z * s; this.side[q * 2] = s; this.side[q * 2 + 1] = pw; } }); };
    const w = 0.055 * len * 0.55 * wide, trunk = walk(from, to, STEPS, len * 0.3); put(0, trunk, w, w * 0.8, 1, 1);
    for (let f = 0; f < FORKS; f++) { const s = trunk[3 + Math.floor(Math.random() * (STEPS - 14))], end = s.clone().addScaledVector(run, len * (0.14 + Math.random() * 0.24)).addScaledVector(across, (Math.random() > 0.5 ? 1 : -1) * len * (0.09 + Math.random() * 0.2)); put(STEPS + f * FORK, walk(s, end, FORK, len * 0.09), w * 0.6, w * 0.15, 0.6, 0); }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.aSide.needsUpdate = true; this.mesh.visible = true;
  }
  /** Returns how bright it is now. Real strokes stutter two or three times before they go. */
  tick(dt: number) { this.age += dt; const k = this.age / this.long; if (k >= 1) { this.mesh.visible = false; return (this.u.uOn.value = 0); } const beat = k < 0.16 ? 1 : k < 0.24 ? 0.25 : k < 0.44 ? 0.95 : k < 0.52 ? 0.35 : 0.8; return (this.u.uOn.value = beat * (1 - k) * 1.35 * this.power); }
}
export function createBolts(scene: THREE.Scene, count = 6) {
  const all = Array.from({ length: count }, () => { const b = new Bolt(); scene.add(b.mesh); return b; }); let next = 0;
  return { last: new THREE.Vector3(0, 8, -20), strike(from: THREE.Vector3, to: THREE.Vector3, eye: THREE.Vector3, wide = 1, long = 0.6, power = 1) { const b = all[next++ % count]; b.strike(from, to, eye, wide, long, power); this.last.copy(from); }, tick(dt: number) { let sum = 0; for (const b of all) if (b.mesh.visible) sum += b.tick(dt); return Math.min(2.2, sum); } };
}

/** Streaks of rain that wrap round the camera. */
export function createRain(count: number, box = 26) {
  const at: number[] = [], end: number[] = []; for (let i = 0; i < count; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); at.push(x, y, z, x, y, z); end.push(0, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("aEnd", new THREE.Float32BufferAttribute(end, 1));
  const u = { uT: { value: 0 }, uLit: { value: 0 }, uFall: { value: 1 }, uBox: { value: box } };
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: "attribute float aEnd;uniform float uT,uBox,uFall;varying float a;void main(){vec3 p=position;p.y=fract(p.y-uT*(1.1+.5*fract(p.x*37.))*uFall);p=(p-.5)*uBox;p.z-=uBox*.35;p.y+=aEnd*(.5+.4*fract(position.z*53.));p.x+=aEnd*.09;a=aEnd;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}", fragmentShader: "varying float a;uniform float uLit;void main(){gl_FragColor=vec4(.72,.83,.95,(.1+uLit*.4)*(1.-a*.8));}" }));
  m.frustumCulled = false; m.renderOrder = 6; return { m, u };
}
