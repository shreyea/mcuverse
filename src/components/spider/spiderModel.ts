import * as THREE from "three";
import { loadModel } from "@/lib/three/models";

export type SuitLook = { main: number; second: number; line: number; lens: number; frame: number; webs: number; metal: number; rough: number; eyes: "lens" | "goggles" };

export const looks: Record<string, SuitLook> = {
  homemade: { main: 0xa3161d, second: 0x27477e, line: 0x3a0508, lens: 0x0b0b0d, frame: 0x55585e, webs: 0, metal: 0, rough: 0.92, eyes: "goggles" },
  stark: { main: 0xb3101a, second: 0x1f3f96, line: 0x120203, lens: 0xf4f7fa, frame: 0x08080a, webs: 1, metal: 0, rough: 0.55, eyes: "lens" },
  "iron-spider": { main: 0x8f0a12, second: 0x14264f, line: 0xc8973a, lens: 0xdff4ff, frame: 0xb98528, webs: 0.8, metal: 0.86, rough: 0.27, eyes: "lens" },
  stealth: { main: 0x17181b, second: 0x202227, line: 0x0a0a0b, lens: 0x07080a, frame: 0x3a3c42, webs: 0, metal: 0, rough: 0.86, eyes: "goggles" },
  upgraded: { main: 0xb5121b, second: 0x111216, line: 0x0b0203, lens: 0xf4f7fa, frame: 0x08080a, webs: 1, metal: 0.05, rough: 0.48, eyes: "lens" },
  "new-day": { main: 0xb8121d, second: 0x173c9e, line: 0x10030a, lens: 0xffffff, frame: 0x070708, webs: 1, metal: 0.06, rough: 0.44, eyes: "lens" },
  swing: { main: 0xcb1420, second: 0x1450c4, line: 0x16040a, lens: 0xffffff, frame: 0x070708, webs: 1, metal: 0.12, rough: 0.36, eyes: "lens" },
};

/** Fabric with two colours split by the mesh's `tag`, and webbing worked out per pixel. */
export function fabric(look: SuitLook, kind: "mask" | "body") {
  const m = new THREE.MeshPhysicalMaterial({ roughness: look.rough, metalness: look.metal, sheen: look.metal > 0.5 ? 0 : 0.5, sheenRoughness: 0.45, sheenColor: new THREE.Color(look.main).lerp(new THREE.Color(0xffffff), 0.4), clearcoat: look.metal > 0.5 ? 1 : 0, clearcoatRoughness: 0.12 });
  const u = { uMain: { value: new THREE.Color(look.main) }, uSecond: { value: new THREE.Color(look.second) }, uLine: { value: new THREE.Color(look.line) }, uWebs: { value: look.webs } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float tag;varying float vTag;varying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvTag=tag;vP=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying float vTag;varying vec3 vP;uniform vec3 uMain,uSecond,uLine;uniform float uWebs;
      float ridge(float x,float w){float d=abs(fract(x-.5)-.5);float f=fwidth(x);return (1.-smoothstep(w,w+f*1.5+.002,d))*(1.-smoothstep(.35,.8,f));}
      float webbing(){
        ${kind === "mask"
          ? "vec3 q=normalize(vP-vec3(0.,.02,-.25));float th=acos(clamp(q.z,-1.,1.));float ph=atan(q.x,q.y-.06)/6.28318*22.;"
          : "vec3 q=vP;float th=vP.y*3.2;float ph=atan(vP.x,vP.z)/6.28318*18.+vP.x*2.;"}
        float sag=pow(abs(sin(ph*3.14159)),.7);
        return max(ridge(ph,.035/max(.35,${kind === "mask" ? "sin(th)" : "1."})),ridge(th*${kind === "mask" ? "4.6" : "3."}+sag*.34,.05));
      }`).replace("#include <color_fragment>", `#include <color_fragment>
      float red=smoothstep(-.012,.012,vTag);float w=webbing()*red*uWebs;
      vec2 kn=${kind === "mask" ? "vP.xy*34." : "vP.xy*90."};float knit=.94+.06*sin(kn.x+sin(kn.y)*.6)*sin(kn.y*1.7);
      diffuseColor.rgb=mix(mix(uSecond,uMain,red)*knit,uLine,w);`).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      {float h=webbing()*smoothstep(-.012,.012,vTag)*uWebs*${kind === "mask" ? ".012" : ".002"};vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);normal=normalize(abs(det)*normal-sign(det)*(dFdx(h)*r1+dFdy(h)*r2));}`);
  };
  m.customProgramCacheKey = () => `suit-${kind}`;
  return Object.assign(m, { recolour(l: SuitLook) { u.uMain.value.set(l.main); u.uSecond.value.set(l.second); u.uLine.value.set(l.line); u.uWebs.value = l.webs; m.roughness = l.rough; m.metalness = l.metal; m.clearcoat = l.metal > 0.5 ? 1 : 0; m.sheen = l.metal > 0.5 ? 0 : 0.5; } });
}

export async function buildMask(look: SuitLook) {
  const part = await loadModel("mask");
  const g = new THREE.Group();
  const cloth = fabric(look, "mask");
  g.add(new THREE.Mesh(part.cloth, cloth));
  const lensMat = new THREE.MeshPhysicalMaterial({ color: look.lens, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, emissive: look.lens, emissiveIntensity: 0.12 });
  const frameMat = new THREE.MeshPhysicalMaterial({ color: look.frame, roughness: 0.38, metalness: look.metal, clearcoat: 0.6 });
  const pair = (...parts: [THREE.BufferGeometry, THREE.Material][]) => {
    const both = new THREE.Group();
    for (const side of [1, -1]) for (const [shape, material] of parts) { const o = new THREE.Mesh(shape, material); o.scale.x = side; both.add(o); }
    g.add(both);
    return both;
  };
  const lens = pair([part.frame, frameMat], [part.lens, lensMat]), goggles = pair([part.rim, frameMat], [part.glass, lensMat]);
  const wear = (l: SuitLook) => {
    cloth.recolour(l);
    lensMat.color.set(l.lens); lensMat.emissive.set(l.lens); frameMat.color.set(l.frame); frameMat.metalness = l.eyes === "goggles" ? 0.8 : l.metal;
    lens.visible = l.eyes === "lens"; goggles.visible = !lens.visible;
  };
  wear(look);
  return { group: g, wear };
}

export async function buildSwinger() {
  const part = await loadModel("swinger");
  return new THREE.Mesh(part.body, fabric(looks.swing, "body"));
}
