import * as THREE from "three";
import { createStage, studio, type SceneOptions, type SceneView } from "@/lib/three/stage";
import { buildMask, buildSwinger, looks } from "./spiderModel";

const sky = `
vec3 skyAt(vec3 d){
  float h=clamp(d.y,-.1,1.);
  vec3 c=mix(vec3(1.,.55,.26),vec3(.86,.27,.33),smoothstep(0.,.16,h));
  c=mix(c,vec3(.29,.17,.42),smoothstep(.12,.42,h));c=mix(c,vec3(.05,.08,.24),smoothstep(.38,.95,h));
  float s=max(dot(d,normalize(vec3(.05,.085,-1.))),0.);
  return c+vec3(1.,.62,.3)*pow(s,22.)*.7+vec3(1.,.86,.62)*smoothstep(.9988,.9993,s)*2.2;
}`;
/** Printed dots that grow as the picture gets darker. */
const print = `
float dots(float lum){vec2 p=mat2(.79,-.61,.61,.79)*gl_FragCoord.xy/uDot;float d=length(fract(p)-.5);float r=clamp(.62-lum*1.25,0.,.62);return smoothstep(r+.1,r-.1,d)*step(.02,r);}
vec3 ink(vec3 c){float l=dot(c,vec3(.3,.6,.1));return mix(c,c*vec3(.42,.36,.72),dots(l)*.62);}`;

const buildingVertex = `
attribute vec3 aLook;varying vec3 vW,vN,vLook;varying vec2 vFace;varying float vTop;
void main(){vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vN=normal;vLook=aLook;
  vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vFace=vec2((abs(normal.x)>.5?position.z*s.z:position.x*s.x),(position.y+.5)*s.y);vTop=s.y;
  gl_Position=projectionMatrix*viewMatrix*w;}`;
const buildingFragment = `
varying vec3 vW,vN,vLook;varying vec2 vFace;varying float vTop;uniform float uDot;${sky}${print}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bar(float x,float a,float b){float f=fwidth(x)+.0001;return smoothstep(a-f,a+f,x)*(1.-smoothstep(b-f,b+f,x));}
void main(){
  vec3 V=normalize(vW-cameraPosition);float seed=vLook.x,style=vLook.y;
  vec3 wall=style<.45?mix(vec3(.34,.13,.09),vec3(.42,.24,.16),seed):style<.75?mix(vec3(.5,.43,.36),vec3(.4,.36,.36),seed):vec3(.07,.09,.13);
  vec3 sun=normalize(vec3(.05,.2,-1.));
  float side=.3+.24*abs(vN.x)+max(dot(vN,sun),0.)*1.2;
  vec3 col;
  if(vN.y>.5){col=vec3(.12,.1,.12)*(.7+.6*step(.5,fract(vW.x*.3))*.2);}
  else{
    vec2 size=style<.45?vec2(2.6,3.6):style<.75?vec2(3.2,4.):vec2(1.9,3.3);
    vec2 q=vFace/size,c=floor(q),f=fract(q);float fw=max(fwidth(q.x),fwidth(q.y));
    vec2 lo=style<.75?vec2(.27,.22):vec2(.05,.08),hi=style<.75?vec2(.73,.8):vec2(.95,.94);
    float win=bar(f.x,lo.x,hi.x)*bar(f.y,lo.y,hi.y);
    float pane=1.-bar(f.x,.485,.515)-bar(f.y,.5,.53)*step(style,.74);
    float brick=style<.45?1.-.16*max(step(.86,fract(vFace.y*3.2)),step(.93,fract(vFace.x*1.5+.5*step(.5,fract(vFace.y*1.6))))):1.-.12*step(.97,fract(vFace.y*.5));
    brick=mix(brick,.95,smoothstep(.02,.1,fw));
    vec3 face=wall*side*brick*(.86+.28*h1(floor(vFace*vec2(.7,.25))+seed*9.));
    face+=vec3(1.,.5,.28)*.16*abs(vN.x)*smoothstep(0.,60.,vFace.y);
    // sills catch light, lintels cast shade
    face*=1.+.5*bar(f.x,lo.x-.05,hi.x+.05)*bar(f.y,lo.y-.06,lo.y)*step(style,.74);
    face*=1.-.45*bar(f.x,lo.x-.03,hi.x+.03)*bar(f.y,hi.y,hi.y+.07);
    float r=h1(c+seed*71.),lit=step(.66,r);
    vec3 R=reflect(V,vN);R.xz+=(h1(c+3.)-.5)*.08;
    vec3 glass=skyAt(normalize(R))*(.32+.5*pow(1.-abs(dot(V,vN)),2.))*step(-.25,R.y)+.02;
    float blind=step(f.y,mix(.5,.95,h1(c+17.)));
    vec3 room=mix(vec3(1.,.66,.3),vec3(1.,.86,.6),h1(c+5.))*(.5+.9*f.y)*(.55+.45*blind)*1.15;
    vec3 g=mix(glass,room,lit*.88)*mix(.5,1.,pane);
    g*=.72+.28*smoothstep(lo.x,lo.x+.12,f.x);
    vec3 far=mix(face,mix(glass,room,.3),(hi.x-lo.x)*(hi.y-lo.y));
    col=mix(mix(face,g,win),far,smoothstep(.3,.8,fw));
    col*=1.+.35*bar(vFace.y,vTop-1.6,vTop-.2);
    col*=mix(.45,1.,smoothstep(0.,26.,vFace.y));
    col+=vec3(1.,.5,.2)*.22*exp(-vFace.y*.16);
  }
  float d=length(vW-cameraPosition);
  vec3 hz=skyAt(normalize(vec3(V.x,.045,V.z)))*.9;
  col=mix(ink(col),hz,1.-exp(-pow(d/235.,1.7)));
  gl_FragColor=vec4(col,1.);
}`;
const streetFragment = `
varying vec3 vW;uniform float uDot;uniform float uTime;${sky}${print}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec3 V=normalize(vW-cameraPosition);float a=abs(vW.x);
  vec3 c=vec3(.075,.07,.09)*(1.+.25*h1(floor(vW.xz*3.)));
  c=mix(c,vec3(.26,.22,.22),smoothstep(11.8,12.,a));
  c+=vec3(.75,.55,.2)*(1.-smoothstep(.1,.22,abs(a-.35)));
  c+=vec3(.55)*(1.-smoothstep(.08,.2,abs(a-6.)))*step(.5,fract(vW.z/9.))*.8;
  float cross_=step(.88,fract(vW.z/90.));c+=vec3(.55)*cross_*step(.5,fract(vW.x/1.6))*step(a,11.5)*.5;
  c+=skyAt(normalize(vec3(V.x,.06,V.z)))*pow(1.-abs(V.y),4.)*.75;
  // traffic: tail lights going away, headlights coming back
  for(int i=0;i<4;i++){float fi=float(i),lane=(fi<2.?1.:-1.)*(2.4+3.4*mod(fi,2.));float z=vW.z+uTime*(fi<2.?9.:-11.)+fi*13.;
    float cell=floor(z/24.);float on=step(.35,h1(vec2(cell,fi)));vec2 p=vec2(abs(vW.x-lane)-.75,(fract(z/24.)-.5)*24.);
    vec3 t=fi<2.?vec3(1.,.1,.05):vec3(1.,.9,.7);c+=t*on*(exp(-dot(p,p)*5.)*2.4+exp(-dot(p*vec2(1.,.22),p*vec2(1.,.22))*.8)*.3);
    c*=1.-.8*on*step(abs(vW.x-lane),1.)*step(abs(p.y-(fi<2.?2.4:-2.4)),2.2);}
  float d=length(vW-cameraPosition);
  gl_FragColor=vec4(mix(ink(c),skyAt(normalize(vec3(V.x,.045,V.z)))*.9,1.-exp(-pow(d/235.,1.7))),1.);
}`;

const SWINGS = 4, STRIDE = 72;

/** Four swings down an avenue at dusk, then he drops in upside down to say hello. */
export async function createSwing(canvas: HTMLCanvasElement, { still }: SceneOptions): Promise<SceneView> {
  const [mask, swinger] = await Promise.all([buildMask(looks.swing), buildSwinger()]);
  let goal = still ? 1 : 0, now = goal, tall = 1;
  const uDot = { value: 5 }, uTime = { value: 0 };
  const hero = new THREE.Group(), anchor = new THREE.Vector3(), hand = new THREE.Vector3(), eye = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0), span = new THREE.Vector3();

  /** Position on the swinging path. `s` counts swings: 0 to 4. */
  const path = (s: number, out: THREE.Vector3) => {
    const i = Math.floor(s), f = s - i, sideAt = (k: number) => (k % 2 ? 1 : -1) * 4.6;
    const e = f * f * (3 - 2 * f);
    return out.set(sideAt(i) * (1 - e) + sideAt(i + 1) * e, 41 - Math.sin(f * Math.PI) * 21, -s * STRIDE);
  };

  const stage = createStage(canvas, still, (dt, t) => {
    now += (goal - now) * (1 - Math.exp(-dt * 7));
    uTime.value = t;
    uDot.value = 4.5 * stage.renderer.getPixelRatio();
    const s = Math.min(SWINGS - 0.0001, (now / 0.76) * SWINGS), i = Math.floor(s), f = s - i, side = i % 2 ? 1 : -1;
    path(s, hero.position);
    // Tuck and roll at the top of each arc, where he lets go of one line and fires the next.
    const flip = i > 0 && f < 0.16 ? 1 - f / 0.16 : 0;
    hero.scale.set(side < 0 ? 2.3 : -2.3, 2.3, 2.3);
    hero.rotation.set((f - 0.5) * -1.5 + flip * flip * Math.PI * 2, 0, side * (0.5 - f) * 0.35);
    anchor.set(side * -16, 74, -(i + 0.62) * STRIDE);
    hero.updateMatrixWorld();
    hand.set(0.16, 2.08, -0.12).applyMatrix4(hero.matrixWorld);
    span.subVectors(anchor, hand);
    line.visible = flip < 0.6 && f < 0.94;
    line.position.copy(hand).addScaledVector(span, 0.5);
    line.quaternion.setFromUnitVectors(up, span.clone().normalize());
    line.scale.set(1, span.length(), 1);

    path(Math.max(0, s - 0.1), eye);
    const arrive = THREE.MathUtils.smoothstep(now, 0.7, 0.86);
    stage.camera.position.set(eye.x * 0.62, eye.y * 0.8 + 11, hero.position.z + 13.5 * tall + (still ? 0 : Math.sin(t * 0.7) * 0.15));
    stage.camera.lookAt(hero.position.x * 0.7, hero.position.y + 1.6 + arrive * 12, hero.position.z - 14);
    stage.camera.rotateZ(side * (f - 0.5) * 0.2 * (1 - arrive));
    dome.position.copy(stage.camera.position);
    hero.visible = arrive < 0.98;
    // The mask hangs in camera space, so it lands in the same place on every screen.
    guest.visible = arrive > 0.01;
    guest.position.copy(stage.camera.position);
    guest.quaternion.copy(stage.camera.quaternion);
    const sway = still ? 0 : Math.sin(t * 1.1) * 0.05;
    mask.group.position.set(0, 6.6 - THREE.MathUtils.smoothstep(now, 0.76, 0.94) * 6, -7.4 * Math.max(1, tall * 0.8));
    mask.group.rotation.set(0.06, -0.28 + sway * 2, Math.PI + sway);
  }, (aspect) => { tall = Math.max(1, 0.95 / aspect); stage.camera.fov = 52; });
  const { scene, renderer } = stage;
  renderer.toneMappingExposure = 1.1;

  const dome = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uDot },
    vertexShader: "varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 vD;uniform float uDot;${sky}${print}void main(){vec3 d=normalize(vD);vec3 c=skyAt(d);float b=sin(d.x*9.+d.y*40.)*sin(d.x*23.-d.y*31.+2.)*smoothstep(.02,.2,d.y)*smoothstep(.6,.2,d.y);c+=vec3(1.,.45,.35)*max(b,0.)*.22;gl_FragColor=vec4(mix(c,ink(c),.6),1.);}` }));
  dome.renderOrder = -1;

  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const m4 = new THREE.Matrix4(), blocks: { m: THREE.Matrix4; look: number[] }[] = [];
  const put = (x: number, z: number, w: number, h: number, d: number, look: number[]) => blocks.push({ m: m4.clone().makeScale(w, h, d).setPosition(x, h / 2, z), look });
  for (const row of [0, 1, 2]) for (const sideX of [-1, 1]) {
    for (let z = 40; z > -640;) {
      const d = 13 + rnd() * 17, w = 20 + rnd() * 8, h = (row ? 60 + rnd() * 100 : 34 + rnd() * 62) * (rnd() > 0.86 ? 1.5 : 1);
      const x = sideX * (16 + w / 2 + row * 32), look = [rnd(), rnd(), 0], cz = z - d / 2;
      put(x, cz, w, h, d - 0.5, look);
      // Setbacks, water tanks and cornices break up the roofline.
      if (h > 58) put(x + sideX * 2, cz, w * 0.66, h * 1.24, d * 0.62, look);
      else { put(x, cz, w + 1.3, h + 0.9, d + 0.4, [look[0], look[1], 1]); blocks[blocks.length - 1].m.makeScale(w + 1.3, 1.6, d + 0.3).setPosition(x, h, cz); if (rnd() > 0.4) put(x - sideX * 3, cz, 3.4, h + 6, 3.4, [0.2, 0.1, 0]); }
      z -= d + (rnd() > 0.8 ? 11 : 0);
    }
  }
  const boxes = new THREE.BoxGeometry(1, 1, 1);
  boxes.setAttribute("aLook", new THREE.InstancedBufferAttribute(new Float32Array(blocks.flatMap((b) => b.look)), 3));
  const city = new THREE.InstancedMesh(boxes, new THREE.ShaderMaterial({ uniforms: { uDot }, vertexShader: buildingVertex, fragmentShader: buildingFragment }), blocks.length);
  blocks.forEach((b, i) => city.setMatrixAt(i, b.m));
  city.frustumCulled = false;
  const street = new THREE.Mesh(new THREE.PlaneGeometry(260, 900).rotateX(-Math.PI / 2).translate(0, 0, -300), new THREE.ShaderMaterial({ uniforms: { uDot, uTime }, vertexShader: "varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: streetFragment }));

  scene.environment = studio(renderer, [[0, 4, -14, 18, 8, 5, 0xff9a5a], [-10, 9, 6, 8, 8, 3, 0xbcc8ff], [10, 4, 6, 3, 12, 4, 0xffd0b0], [0, -10, 2, 14, 8, 0.8, 0x7a4a8a]], 0x3a3048);
  const sun = new THREE.DirectionalLight(0xffa866, 2.4), fill = new THREE.DirectionalLight(0xc8d2ff, 1.7);
  sun.position.set(3, 6, -14);
  fill.position.set(-5, 8, 10);
  hero.add(swinger.translateY(-1.15));
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const guest = new THREE.Group();
  guest.add(mask.group);
  const face = new THREE.PointLight(0xfff0e4, 60, 14, 1.6);
  face.position.set(-1.6, 0.4, -3.2);
  guest.add(face);
  scene.add(dome, city, street, sun, sun.target, fill, fill.target, hero, line, guest);
  return { progress(p) { if (!still) goal = p; }, dispose: stage.dispose };
}
