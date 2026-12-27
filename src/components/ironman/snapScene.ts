import * as THREE from "three";
import { createStage, type SceneOptions, type SceneView } from "@/lib/three/stage";

const W = 1500, H = 560;

/** Paints the army in black, once. Every other dark pixel becomes a grain of dust. */
function army() {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  let seed = 9;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.fillStyle = "#000";
  g.strokeStyle = "#000";
  g.lineCap = "round";
  const shape = (pts: number[][]) => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); };
  const soldier = (x: number, y: number, k: number) => {
    const lean = (rnd() - 0.5) * 8, arm = rnd() > 0.5 ? 1 : -1;
    shape([[x - 11 * k, y], [x - 8 * k, y - 34 * k], [x - 17 * k, y - 62 * k], [x - 9 * k + lean, y - 74 * k], [x + 9 * k + lean, y - 74 * k], [x + 17 * k, y - 62 * k], [x + 8 * k, y - 34 * k], [x + 12 * k, y]]);
    // helmet with horns
    shape([[x - 7 * k + lean, y - 72 * k], [x - 8 * k + lean, y - 88 * k], [x - 13 * k + lean, y - 102 * k], [x + lean, y - 93 * k], [x + 13 * k + lean, y - 102 * k], [x + 8 * k + lean, y - 88 * k], [x + 7 * k + lean, y - 72 * k]]);
    g.lineWidth = 3.4 * k;
    const hx = x + arm * 23 * k, tilt = (rnd() - 0.5) * 26 * k;
    g.beginPath(); g.moveTo(x + arm * 13 * k, y - 60 * k); g.lineTo(hx, y - 46 * k); g.moveTo(hx - tilt, y - 4 * k); g.lineTo(hx + tilt, y - 128 * k); g.stroke();
    shape([[hx + tilt - 6 * k, y - 122 * k], [hx + tilt * 1.2, y - 152 * k], [hx + tilt + 6 * k, y - 122 * k]]);
  };
  // Leviathans overhead
  for (const [x, y, k] of [[250, 120, 1], [1120, 90, 1.25], [720, 60, 0.6]]) {
    g.beginPath(); g.moveTo(x - 170 * k, y);
    g.bezierCurveTo(x - 90 * k, y - 46 * k, x + 40 * k, y - 34 * k, x + 190 * k, y - 58 * k);
    g.bezierCurveTo(x + 70 * k, y + 8 * k, x - 40 * k, y + 32 * k, x - 170 * k, y + 14 * k); g.fill();
    for (let i = 0; i < 7; i++) { const a = x - 110 * k + i * 36 * k; shape([[a, y - 14 * k], [a + 20 * k, y - 60 * k + i * 2], [a + 22 * k, y - 16 * k]]); shape([[a, y + 6 * k], [a + 26 * k, y + 46 * k], [a + 20 * k, y + 4 * k]]); }
  }
  for (let row = 0; row < 4; row++) for (let x = -10 + row * 17; x < W + 20; x += (30 + row * 17) * (0.8 + rnd() * 0.5)) if (Math.abs(x - W * 0.5) > 60 + row * 30) soldier(x, H - 108 + row * 36 - rnd() * 10 - Math.sin(x / 210) * 16, 0.62 + row * 0.27);
  for (let x = 0; x < W; x += 4) { const y = H - 34 - Math.sin(x / 210) * 14 - rnd() * 9; g.fillRect(x, y, 5, H - y); }
  return g.getImageData(0, 0, W, H).data;
}

/** An army in silhouette. progress(1) turns it to dust, from left to right. */
export function createSnap(canvas: HTMLCanvasElement, { still }: SceneOptions): SceneView {
  let goal = 0, now = 0;
  const u = { uGone: { value: 0 }, uTime: { value: 0 }, uAspect: { value: 1 }, uSize: { value: 4 } };
  const stage = createStage(canvas, still, (dt, t) => {
    now = still ? goal : goal < now ? goal : Math.min(goal, now + dt / 6);
    u.uGone.value = now;
    u.uTime.value = t;
    u.uSize.value = Math.max(1.6, (canvas.height / (H * 1.55)) * 3.4);
  }, (aspect) => { u.uAspect.value = aspect; });
  const data = army(), at: number[] = [], look: number[] = [];
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    if (data[(y * W + x) * 4 + 3] < 120) continue;
    const edge = y < 2 || data[((y - 2) * W + x) * 4 + 3] < 120 ? 1 : 0;
    at.push((x - W / 2) / H, y / H, 0);
    look.push(Math.abs(Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1, edge);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("aLook", new THREE.Float32BufferAttribute(look, 2));
  const points = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: u,
    vertexShader: `attribute vec2 aLook;uniform float uGone,uTime,uAspect,uSize;varying float vAge,vEdge,vSeed;
      void main(){
        float reach=max(uAspect*1.55,1.);float along=clamp(position.x/reach+.5,0.,1.);
        float age=clamp((uGone*1.5-along*.62-aLook.x*.3)/.55,0.,1.);
        vAge=age;vEdge=aLook.y;vSeed=aLook.x;
        vec2 p=vec2(position.x,1.-position.y);
        p.x+=sin(uTime*1.1+position.x*9.)*.0012*(1.-age);
        float e=age*age;
        p+=vec2(e*(.75+aLook.x*.9),e*(.28+aLook.x*.55)+sin(age*7.+aLook.x*30.+p.y*12.)*.05*age);
        gl_Position=vec4(p.x/uAspect*2./1.55,p.y*2./1.55-1.,0.,1.);
        gl_PointSize=uSize*(1.-age*.55);
      }`,
    fragmentShader: `varying float vAge,vEdge,vSeed;
      void main(){
        vec3 c=mix(vec3(.055,.03,.04),vec3(.95,.42,.14),vEdge*.75);
        c=mix(c,vec3(1.,.55,.2),smoothstep(0.,.12,vAge));c=mix(c,vec3(.42,.36,.36),smoothstep(.12,.5,vAge));
        float a=1.-smoothstep(.45,1.,vAge);
        if(a<.01)discard;
        if(vAge>.02&&length(gl_PointCoord-.5)>.5)discard;
        gl_FragColor=vec4(c,a);
      }`,
  }));
  points.frustumCulled = false;
  // Points aren't meshes, so the shared clean-up doesn't know about them.
  stage.scene.add(points);
  return {
    progress(p) { goal = p; stage.draw(); },
    dispose() { g.dispose(); points.material.dispose(); stage.dispose(); },
  };
}
