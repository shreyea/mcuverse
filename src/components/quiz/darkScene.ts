import * as THREE from "three";
import { createStage, type SceneFactory } from "@/lib/three/stage";

/**
 * The Dark Dimension, and what lives there: a face the size of a planet, drawn as one height map
 * so that ink lines, light and cracks all follow its shape.
 * `set` takes "mood|n": mood is wait, ask, right, wrong or gone; n is how many cracks he has, 0 to 10.
 */
const FRAG = /* glsl */ `
precision highp float;
varying vec2 v; uniform float uT,uAspect,uCrack,uKill,uBack,uGone,uMouth,uGlow,uHit; uniform vec2 uLook,uAt; uniform float uSize;
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float ns(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float g(float x,float w){return exp(-x*x/(w*w));}
float eyeAt(vec2 p){vec2 e=rot(.42)*(vec2(abs(p.x),p.y)-vec2(.27,.1));e.y+=e.x*e.x*1.1;return length(e/vec2(.185,.062));}
float mouthAt(vec2 p){p.y+=.47-p.x*p.x*.55;return length(p/vec2(.27+uMouth*.02,.035+uMouth*.15));}
float skull(vec2 p){vec2 q=p;q.x/=.72+.12*smoothstep(-.3,.5,p.y)-.2*smoothstep(-.35,-1.,p.y);q.y/=.98;return length(q);}
float relief(vec2 p){float ax=abs(p.x),r=skull(p);
  float h=sqrt(max(0.,1.-min(r*r,1.)))*1.15;
  h+=.42*g(p.y-(.17+ax*.42),.075)*smoothstep(.72,.3,ax)*smoothstep(-.02,.1,ax);
  h+=.34*g(ax,.055+max(0.,-p.y)*.16)*smoothstep(-.3,-.16,p.y)*smoothstep(.36,.05,p.y);
  h+=.26*g(length(vec2(ax,p.y)-vec2(.43,-.16)),.16);
  h+=.2*g(p.y-(.52+ax*.3),.05)*smoothstep(.6,.2,ax)+.14*g(p.y-(.68+ax*.2),.04)*smoothstep(.5,.1,ax);
  h+=.16*g(ax-(.23+(-.2-p.y)*.35),.035)*smoothstep(-.62,-.3,p.y)*smoothstep(-.12,-.24,p.y);
  h+=.24*g(length((vec2(ax,p.y)-vec2(0.,-.78))/vec2(1.5,1.)),.1);
  h-=.5*smoothstep(1.5,.5,eyeAt(p));h-=.6*smoothstep(1.35,.6,mouthAt(p));return h;}
vec2 crack(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;
  for(int n=0;n<9;n++){vec2 o=vec2(float(n%3)-1.,float(n/3)-1.),r=o+h2(i+o)-f;float d=length(r);if(d<a){b=a;a=d;id=h1(i+o);}else b=min(b,d);}
  return vec2((b-a)*.62,id);}
vec3 deep(vec2 p){float t=uT*.05;vec2 q=vec2(fb(p*1.3+t),fb(p*1.3+vec2(5.2,1.3)-t)),r=vec2(fb(p*1.1+3.*q+vec2(1.7,9.2)+t*1.6),fb(p*1.1+3.*q+vec2(8.3,2.8)-t));float f=fb(p+2.6*r);
  vec3 c=mix(vec3(.035,.01,.11),vec3(.2,.03,.42),smoothstep(.2,.6,f));c=mix(c,vec3(.0,.42,.52),smoothstep(.52,.74,q.x)*.85);c=mix(c,vec3(.92,.08,.5),smoothstep(.56,.78,r.y)*.75);c=mix(c,vec3(1.,.55,.18),smoothstep(.7,.84,f)*.7);
  float k=fract(f*11.-uT*.06),w=fwidth(f*11.);c*=1.-.55*(1.-smoothstep(w,w*2.4,min(k,1.-k)))*step(w,.4);return c;}
void orb(inout vec3 c,vec2 p,vec2 o,float r,vec3 a,vec3 b){vec2 d=(p-o)/r;float l=length(d);float aa=fwidth(l)*1.5;if(l>1.+aa)return;float z=sqrt(max(0.,1.-l*l)),li=dot(normalize(vec3(d,z)),normalize(vec3(-o*1.4+vec2(0.,.4),.5)));vec3 k=mix(a*.22,a,step(.05,li));k=mix(k,b,step(.62,li));float sp=ns(d*3.4+o*9.);k*=.72+.5*step(.5,sp);k=mix(k,vec3(.02,.0,.06),smoothstep(.86,.95,l));c=mix(k,c,smoothstep(1.-aa,1.,l));}
void main(){
  vec2 s=(v-.5)*vec2(uAspect,1.)*2.;float shake=uKill+uHit*.4;s+=vec2(sin(uT*71.),cos(uT*63.))*.022*shake;
  float sl=length(s-uAt);vec2 sw=s-uAt;sw=rot(uBack*1.6*exp(-sl*.7))*sw;
  vec3 c=deep(sw*1.05+uAt-uLook*.05);
  orb(c,s-uLook*.05,vec2(-uAspect*.82,.62),.2,vec3(.1,.55,.62),vec3(.6,1.,.95));orb(c,s-uLook*.07,vec2(uAspect*.86,.5),.13,vec3(.85,.2,.5),vec3(1.,.72,.75));orb(c,s-uLook*.06,vec2(-uAspect*.58,.86),.07,vec3(.9,.42,.15),vec3(1.,.86,.5));orb(c,s-uLook*.08,vec2(uAspect*.62,-.12),.055,vec3(.35,.2,.8),vec3(.75,.65,1.));
  float size=uSize*mix(1.,.16,uGone)*(1.+uKill*.42);vec2 p=(sw-uLook*.035)/size;p.x+=uLook.x*.09*(1.-p.y*p.y);p.y-=uLook.y*.05*(1.-p.x*p.x);
  float r=skull(p),t=uT,an=abs(atan(p.x,p.y))+.3*ns(p*2.6+t*.2);
  // a mane of dark fire, streaming outwards
  float fl=fb(vec2(an*3.2,r*2.4-t*.75))+.45*fb(vec2(an*8.,r*4.-t*1.5)),mane=smoothstep(.0,.3,fl-.18-(r-1.)*.92)*smoothstep(1.95,1.05,r);
  vec3 fire=mix(vec3(.16,.02,.36),vec3(.95,.1,.55),smoothstep(.35,.95,fl-(r-1.)*.5));fire=mix(fire,vec3(.25,.95,1.),smoothstep(.82,1.12,fl-(r-1.)*.35));
  float al=mane*(1.-uGone*.8);c=mix(c,fire*(.75+.25*step(.62,fl)),al*step(.0,r-.9));
  float edge=1.+.035*(fb(vec2(an*5.,t*.4))-.5),aa=fwidth(r)*1.4,body=1.-smoothstep(edge-aa,edge+aa,r);
  if(body>0.){vec2 w=p+.018*vec2(sin(p.y*17.+t*1.3),cos(p.x*15.-t*1.1))*(1.+uMouth);float e=.007,h=relief(w);
    vec3 n=normalize(vec3(h-relief(w+vec2(e,0)),h-relief(w+vec2(0,e)),e*1.3));
    float key=dot(n,normalize(vec3(-.55,.75,.55))),under=dot(n,normalize(vec3(.35,-.9,.35))),side=dot(n,normalize(vec3(.95,.1,.2)));
    vec3 f=vec3(.075,.025,.2);f=mix(f,vec3(.27,.07,.52),smoothstep(.22,.26,key));f=mix(f,vec3(.52,.16,.82),smoothstep(.6,.64,key));f=mix(f,vec3(.82,.55,1.),smoothstep(.9,.93,key));
    f=mix(f,vec3(.95,.1,.46),smoothstep(.55,.6,under)*.9);f=mix(f,vec3(.1,.82,.9),smoothstep(.78,.82,side)*.85);
    // ripples of ink, running out from the middle of the face
    float q=h*8.+fb(w*3.)*1.3+t*.32,k=fract(q),fw=fwidth(q);f=mix(f,vec3(.02,.0,.07),(1.-smoothstep(.09,.09+fw*1.5,min(k,1.-k)))*.92*smoothstep(1.2,.3,fw));
    float m=mouthAt(w),y=eyeAt(p);
    float mk=1.-smoothstep(1.-fwidth(m)*1.5,1.,m);vec3 maw=mix(vec3(.3,.0,.25),vec3(1.,.5,.75),smoothstep(1.,.0,m)*(.25+uKill+uMouth*.35));f=mix(f,maw,mk);
    f=mix(f,vec3(.02,.0,.06),(1.-smoothstep(1.32,1.4,y))*(1.-mk));
    vec2 ep=rot(.42)*(vec2(abs(p.x),p.y)-vec2(.27,.1)-vec2(uLook.x*sign(p.x),uLook.y)*.05);
    float yk=1.-smoothstep(.96,1.02,y);vec3 ey=mix(vec3(1.,.25,.42),vec3(1.,.86,.5),smoothstep(.95,.35,y));ey=mix(ey,vec3(1.),smoothstep(.55,.2,y));ey=mix(ey,vec3(.1,.0,.12),(1.-smoothstep(.95,1.1,length(ep/vec2(.013,.05))))*(1.-uKill));f=mix(f,ey*(1.+uGlow*.3),yk);
    vec2 cr=crack(p*3.1+.09*vec2(ns(p*9.),ns(p*9.+4.)));float on=step(length(p-vec2(.12,.3))*.62+cr.y*.32,uCrack*1.25-.12+uHit*.1),ck=1.-smoothstep(.012,.055,cr.x);f=mix(f,mix(vec3(.12,1.,.5),vec3(.92,1.,.9),1.-smoothstep(.0,.022,cr.x)),ck*on*(1.-yk));f+=vec3(.05,.5,.24)*on*exp(-cr.x*11.)*(.75+uHit);
    c=mix(c,f,body*(1.-smoothstep(.75,1.,uGone)));
    c=mix(c,vec3(.02,.0,.06),smoothstep(edge-.045,edge-.02,r)*body*(1.-uGone));}
  float ey2=eyeAt(p);c+=vec3(1.,.28,.4)*exp(-max(0.,ey2-1.)*1.25)*.34*(1.+uGlow+uKill*3.)*(1.-uGone)*step(r,1.6);
  // killed: everything goes to white and pink from his mouth outwards
  float d=length(s-uAt+vec2(0.,.47*size));c=mix(c,mix(vec3(1.,.96,.98),vec3(1.,.2,.6),smoothstep(.0,.5,fract(d*1.3-uT*1.5))),smoothstep(uKill*3.2-.35,uKill*3.2-.9,d)*step(.02,uKill));
  // rewound: green rings close in
  float rg=fract(sl*3.4+uT*1.8),fr=fwidth(sl*3.4)*1.5,l1=1.-smoothstep(.05,.05+fr,abs(rg-.5)),dash=step(.32,fract((atan(s.x-uAt.x,s.y-uAt.y)/6.2832+floor(sl*3.4+uT*1.8)*.13)*24.));c=mix(c,vec3(.45,1.,.62),l1*dash*uBack);c=mix(c,c*vec3(.5,1.25,.75),uBack*.6);
  vec3 dawn=mix(vec3(1.,.72,.42),vec3(.93,.36,.5),smoothstep(-1.,-.35,s.y));dawn=mix(dawn,vec3(.16,.42,.72),smoothstep(-.5,.35,s.y));dawn=mix(dawn,vec3(.04,.14,.36),smoothstep(.2,1.1,s.y));dawn+=vec3(.6,.9,.8)*exp(-sl*5.)*.8;dawn+=step(.9975,h1(h2(floor(s*150.)*.731)*97.))*smoothstep(.1,.8,s.y);c=mix(c,dawn,uGone);
  gl_FragColor=vec4(c,1.);}`;

export const createDark: SceneFactory = (canvas, { still, pick }) => {
  const u = { uT: { value: 12 }, uAspect: { value: 1 }, uCrack: { value: 0 }, uKill: { value: 0 }, uBack: { value: 0 }, uGone: { value: 0 }, uMouth: { value: 0.12 }, uGlow: { value: 0 }, uHit: { value: 0 }, uLook: { value: new THREE.Vector2() }, uAt: { value: new THREE.Vector2(0, 0.3) }, uSize: { value: 0.66 } };
  let mood = "wait", cracks = 0, since = 9; const aim = new THREE.Vector2();
  const stage = createStage(canvas, still, (dt) => {
    if (still) { u.uCrack.value = cracks; u.uGone.value = mood === "gone" ? 1 : 0; u.uMouth.value = mood === "wrong" ? 0.9 : 0.12; u.uGlow.value = mood === "wrong" ? 1 : 0; return; }
    since += dt; u.uT.value += dt; const near = (k: { value: number }, to: number, speed: number) => { k.value += (to - k.value) * (1 - Math.exp(-dt * speed)); };
    const kill = mood === "wrong" ? (since < 0.55 ? (since / 0.55) ** 2 : Math.max(0, 1 - (since - 0.55) / 0.28)) : 0, talk = mood === "ask" && since < 1.8 ? 0.24 + 0.3 * Math.abs(Math.sin(since * 9) * Math.sin(since * 5.3)) : 0.1 + Math.sin(u.uT.value * 0.8) * 0.03;
    u.uKill.value = kill; u.uBack.value = mood === "wrong" && since > 0.6 && since < 2.1 ? Math.sin(((since - 0.6) / 1.5) * Math.PI) : 0;
    near(u.uCrack, cracks, 3); near(u.uGone, mood === "gone" ? 1 : 0, 1.1); near(u.uMouth, mood === "wrong" && since < 0.8 ? 1 : mood === "right" && since < 0.9 ? 0.7 : talk, 14); near(u.uGlow, mood === "wrong" ? 1 : 0, 5); u.uHit.value = mood === "right" ? Math.exp(-since * 3) : 0;
    u.uLook.value.lerp(aim, 1 - Math.exp(-dt * 3));
  }, (aspect) => { u.uAspect.value = aspect; const tall = aspect < 0.9; u.uAt.value.set(0, tall ? 0.6 : 0.42); u.uSize.value = tall ? Math.min(0.42, aspect * 0.7) : 0.54; });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: FRAG })); wall.frustumCulled = false; stage.scene.add(wall);
  const set = (id: string) => { const [m, n] = id.split("|"); if (m !== mood || +n / 10 !== cracks) since = 0; mood = m; cracks = Math.min(1, (+n || 0) / 10); stage.draw(); };
  const move = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); aim.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2).clampScalar(-1, 1); };
  if (!still) window.addEventListener("pointermove", move);
  if (pick) set(pick);
  return { set, dispose() { window.removeEventListener("pointermove", move); stage.dispose(); } };
};
