// The park as a hologram: figures break into digital noise, trees and sky flicker out, ground, bridge, bushes and bench fall back to a white wireframe on black.
import {T,rnd,clamp} from './kit.js';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';
import {S,C,couples,dancers} from './sets.js';
const clock={value:0};
// ---- digital noise: small cubes of the figure turn to static, then to nothing
function noisy(f){const amt={value:0},sweep={value:-99},side={value:1},ghost={value:0},seen=new Map();f.g.traverse(o=>{if(!o.isMesh)return;let m=seen.get(o.material);if(!m){m=o.material.clone();seen.set(o.material,m);m.onBeforeCompile=s=>{s.uniforms.uD=amt;s.uniforms.uT=clock;s.uniforms.uS=sweep;s.uniforms.uK=side;s.uniforms.uG=ghost;
  s.vertexShader='uniform float uG,uT;varying vec3 vW;float h1(float p){return fract(sin(p*12.9898)*43758.5453);}\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;if(uG>0.){float b=floor(vW.y*9.),n=h1(b+floor(uT*8.)*3.1);if(n>.8)gl_Position.x+=(n-.9)*.55*uG;}');
  s.fragmentShader='uniform float uD,uT,uS,uK,uG;varying vec3 vW;float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n'+s.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
  if(uG>0.){float l=fract(vW.y*26.-uT*1.6);if(l<uG*.42)discard;float k=hh(floor(vW*vec3(20.,26.,20.))+floor(uT*6.)*5.);if(k<uG*.22)discard;float g=dot(gl_FragColor.rgb,vec3(.33));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.42+g*.75+(k>.9?.4:0.)),uG);}
  if(uS>-90.){vec3 q=floor(vW*vec3(26.,32.,26.));float d=(uS-vW.y-hh(q)*.3)*uK;if(d<0.)discard;if(d<.05)gl_FragColor.rgb=hh(q+floor(uT*12.)*7.)>.5?vec3(1.,.55,.25):vec3(1.);}
  if(uD>0.){vec3 q=floor(vW*vec3(24.,30.,24.));float k=hh(q),n=hh(q+floor(uT*12.)*7.);float e=k*.8+n*.12;if(e<uD*1.12-.12)discard;if(e<uD*1.12+.16)gl_FragColor.rgb=n>.66?vec3(1.):n>.33?gl_FragColor.rgb*1.5:vec3(.04);}`)};m.customProgramCacheKey=()=>'noisy'}o.material=m});amt.sweep=sweep;amt.side=side;amt.ghost=ghost;return amt}
const NOISE=new Map([...couples.flat(),C.mPark,C.cNoir,C.cGown,C.exNoir,...dancers].map(f=>[f,noisy(f)]));
export const noise=f=>NOISE.set(f,noisy(f));
export const dissolve=(f,k)=>{NOISE.get(f).value=k;if(k>=1)f.g.visible=false};
// a figure as a projection: scan lines, slipping bands, missing cubes. k 0 solid to 1 ghost
export const ghost=(f,k)=>{NOISE.get(f).ghost.value=k};
export const tick=t=>{clock.value=t};
export const change=(from,to,y)=>{for(const[f,s]of[[from,-1],[to,1]]){const n=NOISE.get(f);n.sweep.value=y;n.side.value=s}};
// ---- cubes of static drifting off into space. list: [x, z, start, colours]
const D=new T.Object3D(),col=new T.Color();
export function scatter(t,list){S.bits.visible=true;const per=Math.floor(S.bits.count/list.length);let n=0;for(const[px,pz,go,cs]of list)for(let j=0;j<per;j++){const a=go+rnd(j)*1.0,v=clamp((t-a)/(1.1+rnd(j+50)*1.3)),h=.1+rnd(j+99)*1.7,th=rnd(j+7)*6.283,r=.12+.2*rnd(j+31),out=v*(.5+1.5*rnd(j+70));
  D.position.set(px+Math.cos(th)*(r+out),h+v*(.3+1.5*rnd(j+12)),pz+Math.sin(th)*(r+out));D.rotation.set(0,0,0);const blink=rnd(j+Math.floor(t*12)*13)>.25?1:.35;D.scale.setScalar(v>0&&v<1?(1-v)*1.25*blink:1e-4);D.updateMatrix();S.bits.setMatrixAt(n,D.matrix);S.bits.setColorAt(n++,col.set(j%3===0?'#ffffff':cs[j%cs.length]))}
  S.bits.instanceMatrix.needsUpdate=S.bits.instanceColor.needsUpdate=true}
// ---- wireframe twins
const BLACK=new T.MeshBasicMaterial({color:'#000000',side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2}),LINE=(w,c='#ffffff')=>new LineMaterial({color:c,linewidth:w});
const bold=LINE(1.9),thin=LINE(1.3,'#c8c8c8');
const segs=(par,pts,m)=>{const g=new LineSegmentsGeometry();g.setPositions(pts);const l=new LineSegments2(g,m);l.frustumCulled=false;l.visible=false;par.add(l);return l};
const treeObjs=new Set(S.trees.map(t=>t.o)),items=[];
for(const{o,x,z}of S.grow){
  const sky=Math.abs(o.position.z+11)<.01,tree=treeObjs.has(o),it={o,x,z,kind:tree?'tree':sky?'sky':'wire',mesh:[],line:[]};items.push(it);if(tree||sky)continue;
  const ms=[];o.traverse(m=>{if(m.isMesh)ms.push(m)});const stone=ms.length===1&&ms[0].geometry.type==='CylinderGeometry',tile=ms.length===1&&ms[0].geometry.type==='BoxGeometry'&&ms[0].geometry.parameters.width===2,water=ms.length===1&&!stone&&!tile;
  for(const m of ms){it.mesh.push([m,m.material]);
    if(stone){it.kind='stone';continue}
    if(tile){const p=[];for(let i=0;i<=2;i++){const a=i-1;p.push(a,.004,-1,a,.004,1,-1,.004,a,1,.004,a)}it.line.push(segs(o,p,thin));it.kind='tile';continue}
    if(m.geometry.type==='SphereGeometry'){it.hide??=[];it.hide.push(m);continue}
    const g=m.geometry.type==='IcosahedronGeometry'?new T.WireframeGeometry(m.geometry):new T.EdgesGeometry(m.geometry,20);it.line.push(segs(m,[...g.attributes.position.array],bold))}
  if(water){const p=[];for(let r=0;r<3;r++)for(let i=0;i<40;i++){const f=k=>[-5.5+k*.325,.04,-.45+r*.45+.07*Math.sin(k*1.3+r)];p.push(...f(i),...f(i+1))}it.line.push(segs(o,p,thin))}}
// the path keeps only its two edges
{const st=items.filter(i=>i.kind==='stone').sort((a,b)=>a.x-b.x),p=[];for(let i=0;i<st.length-1;i++)for(const s of[-.68,.68]){const n=k=>{const a=st[Math.max(0,k-1)],b=st[Math.min(st.length-1,k+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);return[st[k].x-dz/l*s,.02,st[k].z+dx/l*s]};p.push(...n(i),...n(i+1))}S.pathLine=segs(S.park,p,bold)}
// state of one object: 0 solid, 1 gone or wire, in between it flickers a few times
const flick=(t,b,len,s)=>t<b?0:t>=b+len?1:rnd(s*17+Math.floor((t-b)*12))<(t-b)/len*.9+.1?1:0;
// w: when each object turns. Infinity = already turned
export function hologram(t,W){clock.value=t;for(const it of items){const far=Math.hypot(it.x-2.3,it.z-.6),s=Math.abs(it.x*3.1+it.z*7.7)+1;
   const b=it.kind==='tree'?W.trees+rnd(s)*W.treeSpan:it.kind==='sky'?W.sky+rnd(s+4)*1.3:it.o===S.bench?W.bench:W.ground-Math.min(far,13)*.15+rnd(s+2)*.25;
   const on=flick(t,b,it.kind==='tree'?1.0:it.kind==='sky'?.45:.5,s)===1;
   if(it.kind==='tree'||it.kind==='sky'){it.o.visible=!on;continue}
   for(const[m,mm]of it.mesh)m.material=on?BLACK:mm;for(const l of it.line)l.visible=on;if(it.hide)for(const h of it.hide)h.visible=!on;if(it.kind==='stone')it.o.visible=!on}
  S.pathLine.visible=t>W.ground-.6}
export function solid(){for(const it of items){it.o.visible=true;for(const[m,mm]of it.mesh)m.material=mm;for(const l of it.line)l.visible=false;if(it.hide)for(const h of it.hide)h.visible=true}S.pathLine.visible=false;for(const u of NOISE.values()){u.value=0;u.ghost.value=0;u.sweep.value=-99}}
