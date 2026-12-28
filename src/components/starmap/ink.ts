import * as THREE from "three";

/** Light comes from the upper left of the page, the way a penciller would place it. */
export const shared = { uT: { value: 0 }, uDot: { value: 6 }, uSun: { value: new THREE.Vector3(-0.55, 0.62, 0.56).normalize() } };
const NOISE = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+3.)*.3+n3(p*4.3+7.)*.15;}`;

export const kinds = ["flat", "blobs", "bands", "cracks", "storm", "city", "map"] as const;
export type Look = { kind?: (typeof kinds)[number]; a: string; b: string; c?: string; scale?: number; map?: THREE.Texture; glow?: number };
const raw = (hex: string) => { const n = parseInt(hex.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };

/** Flat printed colour, a hard shadow, and dots where the two meet. Colours are written as they should appear on screen. */
export function ink({ kind = "flat", a, b, c = "#ffffff", scale = 2, map, glow = 0 }: Look) {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uA: { value: raw(a) }, uB: { value: raw(b) }, uC: { value: raw(c) }, uS: { value: scale }, uMap: { value: map ?? null }, uGlow: { value: glow } },
    defines: { KIND: kinds.indexOf(kind) },
    vertexShader: "varying vec3 vN,vP,vV;varying vec2 vU;void main(){vP=normalize(position)*length(position);vU=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader: `varying vec3 vN,vP,vV;varying vec2 vU;uniform vec3 uA,uB,uC,uSun;uniform float uS,uT,uDot,uGlow;uniform sampler2D uMap;${NOISE}
      float dots(float k){vec2 p=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/uDot;return step(length(fract(p)-.5),k*.72);}
      void main(){vec3 n=normalize(vN),p=normalize(vP),col=uA;float l=dot(n,uSun);
      #if KIND==1
        float v=fb(p*uS);col=v>.56?uB:uA;col=v>.7?uC:col;if(abs(v-.56)<.012)col*=.25;
      #elif KIND==2
        float v=sin(p.y*uS*5.+fb(p*2.4+uT*.02)*5.);col=v>.1?uB:uA;col=v>.82?uC:col;if(abs(v-.1)<.07)col*=.3;
      #elif KIND==3
        float v=abs(fb(p*uS)-.5);col=v<.018?uC:(v<.036?vec3(.05,.02,.08):(fb(p*uS*.6+9.)>.52?uB:uA));
      #elif KIND==4
        vec3 q=p*uS;q+=vec3(fb(q+uT*.03),fb(q.zxy),0.)*1.8;float v=fb(q);col=v>.5?uB:uA;col=v>.64?uC:col;if(abs(v-.5)<.013)col*=.3;
      #elif KIND==5
        float v=fb(p*uS*.7);col=v>.5?uB:uA;vec2 g=vec2(atan(p.z,p.x)*9.,p.y*16.);vec2 f=fract(g);float w=h3(vec3(floor(g),3.));if(v>.5&&f.x>.2&&f.y>.25&&w>.55)col=uC;if(abs(v-.5)<.012)col*=.25;
      #elif KIND==6
        float v=texture2D(uMap,vU).r;col=mix(uA,uB,step(.5,v));if(v>.12&&v<.5)col=vec3(.03,.04,.12);if(v>.9&&fb(p*5.)>.6)col=uC;
      #endif
        float shade=smoothstep(.34,-.12,l);vec3 dark=col*vec3(.3,.2,.46);
        col=mix(col,dark,max(step(.98,shade),dots(shade)));
        float shine=smoothstep(.86,.99,l);col=mix(col,vec3(1.),dots(shine*.75)*step(.01,shine)*.8);
        col=mix(col,uA,uGlow);float rim=1.-max(dot(n,normalize(vV)),0.);if(rim>.72&&l<.1)col=mix(col,vec3(1.,.16,.55),.85);
        gl_FragColor=vec4(col,1.);}`,
  });
}
/** The pen line: the same shape in black, slightly larger, seen from the inside. */
export const line = (w = 0.05) => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uW: { value: w } }, vertexShader: "uniform float uW;void main(){vec4 m=modelMatrix*vec4(position,1.);m.xyz+=normalize(mat3(modelMatrix)*normal)*uW;gl_Position=projectionMatrix*viewMatrix*m;}", fragmentShader: "void main(){gl_FragColor=vec4(.035,.015,.07,1.);}" });

/** Flat colour with no shading. */
export const flat = (hex: string) => { const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uA: { value: raw(hex) } }, vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform vec3 uA;void main(){gl_FragColor=vec4(uA,1.);}" }); return m; };

/** Drawn once into a cube: swathes of poster colour, stars, and the black bubbles that comics use for raw cosmic energy. */
export function sky(renderer: THREE.WebGLRenderer) {
  const target = new THREE.WebGLCubeRenderTarget(1024, { generateMipmaps: false }), scene = new THREE.Scene(), box = new THREE.BoxGeometry(10, 10, 10);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 v;${NOISE}
      float bub(vec3 p,float grow){vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 o=vec3(x,y,z),q=i+o;vec3 c=o+vec3(h3(q),h3(q+5.),h3(q+11.))*.8+.1;d=min(d,length(f-c)-grow*(.25+.75*h3(q+2.)));}return d;}
      void main(){vec3 d=normalize(v);float n=fb(d*1.7+vec3(2.,0.,4.))+.16*(n3(d*7.)-.5);n+=.1*exp(-pow((d.y+d.x*.3)*2.4,2.))-.05;
        vec3 c=vec3(.055,.02,.16);if(n>.47)c=vec3(.2,.04,.42);if(n>.55)c=vec3(.62,.05,.5);if(n>.62)c=vec3(.98,.14,.42);if(n>.69)c=vec3(1.,.55,.2);if(n>.75)c=vec3(1.,.9,.35);
        float far=fb(d*2.3+20.);if(n<.47&&far>.6)c=vec3(.03,.2,.42);if(n<.47&&far>.68)c=vec3(.06,.5,.72);
        float edge=smoothstep(.1,0.,abs(n-.6)),b=min(bub(d*9.,edge*.62),bub(d*19.+4.,edge*.66));if(b<0.&&edge>.05)c=vec3(.035,.015,.07);
        float e2=smoothstep(.07,0.,abs(far-.64))*step(n,.47);if(bub(d*14.+9.,e2*.55)<0.&&e2>.05)c=vec3(.035,.015,.07);
        vec3 g=d*42.,gi=floor(g);float s=h3(gi);if(s>.955&&n<.55){vec3 q=abs(fract(g)-.5);float r=.05+.16*fract(s*171.);if(q.x+q.y+q.z<r)c=fract(s*91.)>.7?vec3(1.,.93,.45):vec3(1.);}
        gl_FragColor=vec4(c,1.);}` });
  scene.add(new THREE.Mesh(box, m)); const cam = new THREE.CubeCamera(0.1, 50, target); cam.update(renderer, scene); m.dispose();
  const ball = new THREE.Mesh(new THREE.BoxGeometry(400, 400, 400), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uSky: { value: target.texture } }, vertexShader: "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);}", fragmentShader: "varying vec3 v;uniform samplerCube uSky;void main(){gl_FragColor=vec4(textureCube(uSky,vec3(-v.x,v.y,v.z)).rgb,1.);}" }));
  ball.frustumCulled = false; ball.renderOrder = -10; box.dispose();
  return { ball, dispose: () => target.dispose() };
}
