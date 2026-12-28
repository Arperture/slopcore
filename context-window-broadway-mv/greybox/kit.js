// Greybox kit: simple shapes, a poseable figure, film-camera helpers. Metres, seconds, 36 mm sensor.
import * as T from 'three';
export { T };
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,u)=>a+(b-a)*u;
export const seg=(t,a,b)=>clamp((t-a)/(b-a)), ease=u=>u*u*(3-2*u), ss=(t,a,b)=>ease(seg(t,a,b));
export const outBack=u=>u<=0?0:u>=1?1:1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2);
export const mix=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
export const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export const BEAT=60/134.5;
const mats={};
export const mat=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]??=(o.glow?new T.MeshBasicMaterial({color:c,transparent:!!o.op,opacity:o.op||1,depthWrite:!o.op,side:T.DoubleSide,blending:o.add?T.AdditiveBlending:T.NormalBlending}):new T.MeshLambertMaterial({color:c,flatShading:!!o.flat,side:o.two?T.DoubleSide:T.FrontSide}))};
const geos={},G=(k,f)=>geos[k]??=f();
export function add(par,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,typeof m==='object'?m:mat(m));o.position.set(x,y,z);par.add(o);return o}
export const box=(p,w,h,d,c,x,y,z)=>add(p,G(`b${w},${h},${d}`,()=>new T.BoxGeometry(w,h,d)),c,x,y,z);
export const cyl=(p,r1,r2,h,c,x,y,z,n=20)=>add(p,G(`c${r1},${r2},${h},${n}`,()=>new T.CylinderGeometry(r1,r2,h,n)),c,x,y,z);
export const sph=(p,r,c,x,y,z)=>add(p,G(`s${r}`,()=>new T.SphereGeometry(r,20,14)),c,x,y,z);
export const ico=(p,r,c,x,y,z)=>add(p,G(`i${r}`,()=>new T.IcosahedronGeometry(r,1)),mat(c,{flat:1}),x,y,z);
export const plane=(p,w,h,c,x,y,z)=>add(p,G(`p${w},${h}`,()=>new T.PlaneGeometry(w,h)),c,x,y,z);
export const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
export function bar(p,a,b,r,c){const A=new T.Vector3(...a),B=new T.Vector3(...b),m=cyl(p,1,1,1,c,0,0,0,8);m.position.copy(A).lerp(B,.5);m.scale.set(r,A.distanceTo(B),r);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return m}

// ---- figure: faces +Z, stands on y=0. arms: x<0 raises forward, elbow x<0 bends forward, z opens outwards
export function figure(par,o){
  const f={o},g=f.g=grp(par);g.scale.setScalar((o.h||1.7)/1.75);
  const b=f.body=grp(g,0,.9,0);
  const w=o.w||1;
  const chest=cyl(b,.19*w,.15*w,.5,o.top,0,.27,0);chest.scale.z=.62;
  if(o.under){box(b,.13,.42,.02,o.under,0,.3,.105)}
  if(o.belt)cyl(b,.158*w,.158*w,.05,o.belt,0,.05,0).scale.z=.68;
  box(b,.26*w,.16,.2,o.legs,0,-.02,0);
  const hd=f.head=grp(b,0,.56,0);
  cyl(hd,.05,.055,.12,o.neck||o.skin,0,.02,0);
  const s=sph(hd,.115,o.skin,0,.17,0);s.scale.set(.88,1.12,.95);
  for(const x of[-.042,.042])sph(hd,.014,'#15151a',x,.18,.096);
  sph(hd,.014,o.skin,0,.155,.112);
  f.mouth=sph(hd,.024,'#7a1c1c',0,.11,.092);f.mouth.scale.set(1,.25,.5);
  const H=o.hair;
  if(o.style==='bob'){const c=sph(hd,.135,H,0,.215,-.045);c.scale.set(1,1,.98);
    box(hd,.045,.22,.17,H,-.112,.11,-.01);box(hd,.045,.22,.17,H,.112,.11,-.01);box(hd,.26,.24,.08,H,0,.11,-.085);
    box(hd,.19,.06,.03,H,0,.258,.082);box(hd,.035,.1,.045,'#ff6a2b',.055,.262,.085);
    const st=sph(hd,.02,'#ff6a2b',.13,.19,.05);st.scale.set(.5,1,1)}
  else if(o.style==='long'){sph(hd,.13,H,0,.205,-.025);box(hd,.25,.36,.09,H,0,.03,-.085);box(hd,.04,.26,.1,H,-.11,.08,-.02);box(hd,.04,.26,.1,H,.11,.08,-.02)}
  else if(o.style==='bun'){sph(hd,.125,H,0,.205,-.03);sph(hd,.06,H,0,.28,-.09)}
  else sph(hd,.124,H,0,.215,-.026).scale.set(1,1,1);
  if(o.hood){const h=sph(b,.13,o.hood,0,.53,-.06);h.scale.set(1.15,.55,1)}
  const arm=sx=>{const a=grp(b,sx*.215*w,.48,0),sl=o.sleeve||o.top;sph(a,.062,sl,0,0,0);cyl(a,.055,.045,.28,sl,0,-.14,0,12);
    const e=grp(a,0,-.28,0);cyl(e,.044,.034,.25,o.fore||sl,0,-.125,0,12);const h=sph(e,.045,o.glove||o.skin,0,-.28,0);h.scale.set(.75,1.35,.6);return[a,e,h]};
  [f.aR,f.eR,f.hR]=arm(-1);[f.aL,f.eL,f.hL]=arm(1);
  const leg=sx=>{const a=grp(b,sx*.095,-.02,0),c=o.legs;cyl(a,.08,.06,.43,c,0,-.215,0,12);const k=grp(a,0,-.43,0);cyl(k,.058,.042,.4,o.shin||c,0,-.2,0,12);box(k,.09,.07,.24,o.shoe||'#222',0,-.415,.05);return[a,k]};
  [f.lR,f.kR]=leg(-1);[f.lL,f.kL]=leg(1);
  if(o.skirt){const sk=f.skirt=grp(b,0,.04,0),len=o.skirtLen||.55,R=o.skirtR||.4;cyl(sk,.178,R,len,mat(o.skirt,{two:1,flat:1}),0,-len/2,0,18);
    if(o.panel){const p=add(sk,new T.CylinderGeometry(.182,R*1.02,len*1.0,8,1,true,-.42,.84),mat(o.panel,{two:1,flat:1}),0,-len/2,.004);}
    if(o.train){const tr=cyl(sk,.1,R*1.05,len*.98,mat(o.skirt,{two:1,flat:1}),0,-len/2-.005,-.32,18);tr.scale.z=1.25}}
  f.reset=()=>{g.visible=false;g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar((o.h||1.7)/1.75);b.position.set(0,.9,0);
    for(const j of[b,hd,f.aR,f.aL,f.eR,f.eL,f.lR,f.lL,f.kR,f.kL])j.rotation.set(0,0,0);f.mouth.scale.y=.25;
    if(f.skirt){f.skirt.rotation.set(0,0,0);f.skirt.scale.set(1,1,1)};f.arms(.05,-.12,.05,-.12)};
  // arms(outR, elbowR, outL, elbowL, fwdR, fwdL)
  f.arms=(oR,eR,oL,eL,fR=0,fL=0)=>{f.aR.rotation.set(fR,0,-oR);f.aL.rotation.set(fL,0,oL);f.eR.rotation.set(eR,0,0);f.eL.rotation.set(eL,0,0);return f};
  f.at=(x,y,z,yaw=0)=>{g.visible=true;g.position.set(x,y,z);g.rotation.y=yaw;return f};
  f.sit=(seat=.46,lean=0)=>{b.position.y=seat+.09;b.rotation.x=lean;for(const l of[f.lR,f.lL])l.rotation.x=-1.5-lean;for(const k of[f.kR,f.kL])k.rotation.x=1.45;if(f.skirt){f.skirt.rotation.x=-1.15-lean;f.skirt.scale.set(.95,1,.45)}return f};
  f.walk=(ph,a=.5)=>{const s=Math.sin(ph);f.lR.rotation.x=s*a;f.lL.rotation.x=-s*a;f.kR.rotation.x=Math.max(0,-Math.cos(ph))*a*1.3;f.kL.rotation.x=Math.max(0,Math.cos(ph))*a*1.3;f.aR.rotation.x=-s*a*.7;f.aL.rotation.x=s*a*.7;b.position.y=.9+Math.abs(Math.cos(ph))*.02-.015;return f};
  f.look=(yaw=0,pitch=0)=>{hd.rotation.set(pitch,yaw,0);return f};
  f.reset();return f}
// a couple in a slow-dance hold, turning together
export function hold(A,B,x,z,yaw,t,gap=.4,sway=.05){
  const s=Math.sin(t*Math.PI/BEAT/2)*sway,c=Math.cos(yaw),n=Math.sin(yaw);
  A.at(x-n*gap/2+c*s,0,z-c*gap/2-n*s,yaw);B.at(x+n*gap/2+c*s,0,z+c*gap/2-n*s,yaw+Math.PI);
  A.arms(.35,-1.5,1.25,-.5,-.6,-.35);B.arms(1.25,-.5,.5,-1.2,-.35,-1.0);
  for(const[f,k]of[[A,1],[B,-1]]){f.body.rotation.z=s*.6*k;f.lR.rotation.x=.12*Math.sin(t*Math.PI/BEAT/2);f.lL.rotation.x=-f.lR.rotation.x}}
