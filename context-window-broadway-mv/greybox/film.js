// The film: 36 shots, one function each. Everything is a function of song time.
import {T,clamp,lerp,seg,ease,ss,mix,rnd,outBack,BEAT,hold} from './kit.js';
import {lampAt,scene,S,C,all,couples,dancers,hemi,sun,spot,glow,rain,growPark,laptop} from './sets.js';
import {tick,ghost,change,hologram,solid,dissolve,scatter,noise} from './holo.js';
import {P} from './shapes.js';
for(const f of[P.man,...P.pair.flat()])noise(f);
const q=new URLSearchParams(location.search),W=+q.get('w')||1280,H=+q.get('h')||720,NOLABEL=!!window.PREVIS&&!q.has('labels');let CLEAN=NOLABEL;
const out=document.getElementById('c');out.width=W;out.height=H;const ctx=out.getContext('2d');
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});gl.setPixelRatio(1);gl.setSize(W,H,false);gl.outputColorSpace=T.SRGBColorSpace;
const cam=new T.PerspectiveCamera(40,W/H,.02,400),rtc=new T.PerspectiveCamera(40,1,.05,400);
const V=(...a)=>new T.Vector3(...a);
const aim=(c,p,l,mm,roll=0)=>{c.position.set(...p);c.up.set(Math.sin(roll),Math.cos(roll),0);c.lookAt(...l);c.fov=2*Math.atan(36/c.aspect/2/mm)*180/Math.PI;c.updateProjectionMatrix()};
let A=cam;const shoot=(p,l,mm,r)=>{aim(A,p,l,mm,r)};   // A is swapped when a shot is drawn onto a phone or TV
const PI=Math.PI,beat=t=>t/BEAT;
const bg=c=>scene.background=c?new T.Color(c):null;
const light=(h,s,dir=[4,8,6],sky='#ffffff',gr='#8a8a99')=>{hemi.intensity=h;sun.intensity=s;sun.position.set(...dir);hemi.color.set(sky);hemi.groundColor.set(gr)};
const show=(...n)=>{for(const k of n)S[k].visible=true};
const SETS=['piano','darkFloor','sparks','park','wallL','wallR','bits','night','phone','rain','bar','street','car','tower','tvwall','club','stage','fan','room','parkExt','parkSide','lights','dshadow'];

// sung words, seconds: drives the mouth
const SUNG=[[14.5,16.4],[18,19.8],[21.1,23.2],[23.9,26.2],[29.9,33],[35.6,37.5],[38.7,39.9],[44.1,47.1],[49.5,53.8],[55.6,57.8],[59.3,65.3],[65.8,68.1],[70.7,71.9],[74.2,76],[77.2,79],[82.3,86.3],[87.9,89.5],[92.7,93.2],[99.1,100.4],[101.4,104.1],[106.2,107.6],[108.9,111.5],[113.3,115.3],[115.7,118.5],[120.1,125],[126.3,128.9],[130.9,132.3],[134.1,135.7],[139.1,142.6],[144,148.9],[151,153.8],[156.9,158.6],[160,162],[164.1,168.6]];
const sing=(f,t)=>{const on=SUNG.some(([a,b])=>t>=a&&t<=b);f.mouth.scale.y=on?.5+.75*Math.abs(Math.sin(t*9.5)):.25};
const play=(f,t)=>{f.at(0,0,0,PI/2).sit(.46,.06);const k=i=>Math.sin(beat(t)*PI+i)*.05;f.arms(.16,-1.0+k(0),.16,-1.0+k(1.6),-.52+k(2)*.6,-.52+k(4)*.6)};
// ballroom step for the park couples: four beats across, four beats back, a half turn at the end of each pass, rise and fall on the beat
const waltz=(A,B,x,z,t,o={})=>{const{amp=.6,ph=0,dir=1.35}=o,b=beat(t)*.5+ph,q=b-.75*Math.sin(b*2*PI)/(2*PI),w=PI/4,n=Math.floor((q+1)/4),e=ss(q+1-n*4,0,2.2),yaw=dir+PI*(n+e)+.12*Math.sin(b*w),
    off=-amp*Math.cos(q*w),v=Math.sin(q*w),dx=Math.sin(dir),dz=Math.cos(dir);
  hold(A,B,x+dx*off,z+dz*off*.8+.16*Math.sin(q*w*2),yaw,t,.4,0);
  const along=v*Math.cos(yaw-dir),st=Math.sin(b*PI),rise=.035*(1-Math.cos(b*2*PI))/2;
  for(const[f,k]of[[A,1],[B,-1]]){f.g.position.y+=rise;f.lR.rotation.x=.5*st*along*k;f.lL.rotation.x=-f.lR.rotation.x;f.body.rotation.x=-.05*along*k;f.body.rotation.z=.09*Math.sin(b*PI/2)*k}};
const couple=(i,x,z,t)=>waltz(couples[i][0],couples[i][1],x,z,t,{ph:[0,.5,1][i],dir:[1.35,1.75,1.45][i]});
const parkLight=()=>{light(1.9,1.7,[-3,8,7],'#ffffff','#b8c0a0');bg('#05060a')};
const manBench=(t,x=2.75,down=1)=>{const m=C.mPark;m.at(x,0,-.02,-.12).sit(.45,.18*down);m.look(-.05,.42*down);m.arms(.02,-.75,.02,-.75,-.55,-.55);m.aR.rotation.z=.12;m.aL.rotation.z=-.12;return m};
const allCouples=t=>{couple(0,-1.1,-3.4,t);couple(1,1.0,-3.0,t);couple(2,2.9,-4.6,t)};

// spline through timed keys (camera paths)
const path=(keys,t)=>{const n=keys.length;let i=0;while(i<n-2&&t>keys[i+1][0])i++;const k0=keys[i],k1=keys[i+1],h=k1[0]-k0[0],u=clamp((t-k0[0])/h);
  const tan=j=>k0[1].map((_,d)=>j<=0?0:j>=n-1?0:(keys[j+1][1][d]-keys[j-1][1][d])/(keys[j+1][0]-keys[j-1][0]));const m0=tan(i),m1=tan(i+1),u2=u*u,u3=u2*u;
  return k0[1].map((a,d)=>(2*u3-3*u2+1)*a+(u3-2*u2+u)*h*m0[d]+(-2*u3+3*u2)*k1[1][d]+(u3-u2)*h*m1[d])};

const M=new T.Matrix4(),D=new T.Object3D();
function sparks(t){show('sparks');for(let i=0;i<S.sparks.count;i++){const[x,y,z]=S.tree[i],b=21.3+(y-1.3)*2.6+rnd(i)*1.2,u=ease(seg(t,b,b+1.6));D.position.set(lerp(1.0+rnd(i+3)*.9,x+.35,u),lerp(1.0,y,u)+Math.sin(t*2+i)*.015,lerp(-.4+rnd(i+9)*.7,z,u));D.scale.setScalar(t<b?1e-4:1+.5*Math.sin(t*5+i));D.updateMatrix();S.sparks.setMatrixAt(i,D.matrix)}S.sparks.instanceMatrix.needsUpdate=true}
function tvs(fn){for(const v of S.tvs)v.s.material.color.set(fn(v))}
const tvLive=t=>v=>['#5d7186','#74899c','#4c5f73','#8296a6'][(v.n*5+Math.floor(beat(t)/2)*3)%4];
function stage(t,o={}){show('stage');S.pieces.forEach(p=>{p.o.visible=true;p.o.position.copy(p.home);p.o.scale.set(1,1,1)});S.beams.children.forEach(b=>b.visible=true);S.fan.visible=false;S.cone.visible=S.pool.visible=!!o.spot;S.beams.visible=!o.spot;S.house.visible=true;S.crowd.visible=!o.empty;S.balc.visible=!!o.balc;S.riser.visible=!!o.riser;
  if(o.spot){light(.42,.3,[0,6,8],'#9fb0d8','#0a0a10');spot.intensity=5.5;spot.position.set(0,9,1.6);spot.target.position.set(0,0,0);spot.angle=.21;bg('#040406');tvs(()=>'#0d0f14')}
  else{light(1.25,1.5,[2,8,9],'#ffd9c0','#5a2a18');bg('#120807');tvs(o.tv||tvLive(t))}}
// The dance: one 16-beat phrase of four long shapes that melt into each other (sweep one way, rise, sweep back, turn).
// Nobody stops on a shape. Elbows and head arrive late, the phrase runs down the line like a wave, and everyone is a little different.
const SHAPES=[ // out R, elbow R, out L, elbow L, forward R, forward L, lean, twist, travel, knees, head turn, head tilt
  [1.45,-.25,.35,-.75,-.15,-1.15,-.20,-.42,-.42,.16,-.45,.02],
  [2.35,-.55,2.55,-.55,-.25,-.25,.03,0,-.05,.02,0,-.28],
  [.35,-.75,1.45,-.25,-1.15,-.15,.20,.42,.42,.16,.45,.02],
  [.55,-1.15,.55,-1.15,-.75,-.75,0,0,.05,.09,0,.12]];
const shape=(b,k)=>{const n=((b/4)%4+4)%4,i=Math.floor(n),u=n-i,p=j=>SHAPES[(i+j+4)%4][k],m1=(p(1)-p(-1))/2,m2=(p(2)-p(0))/2;return(2*u**3-3*u*u+1)*p(0)+(u**3-2*u*u+u)*m1+(3*u*u-2*u**3)*p(1)+(u**3-u*u)*m2};
function danceMove(d,t,i,side=1,delay=0){const a=.9+.2*rnd(i+61),b=beat(t)-delay-.5*rnd(i+17),v=(k,late=0)=>shape(b-late,k)*a,R=side>0?[0,1,2,3,4,5]:[2,3,0,1,5,4],kn=v(9);
  d.arms(v(R[0]),v(R[1],.55),v(R[2]),v(R[3],.55),v(R[4]),v(R[5]));
  // Nobody leaves their spot: both feet stay where they are and the hips move over them. Weight rolls from one foot to the
  // other through bent knees; now and then the free foot is picked up and put down again in the same place.
  const sh=side*v(8)*.3,c=((b%8)+8)%8,tap=u=>u>0&&u<1?Math.sin(PI*u)**2*.07:0,l=tap((c-2.6)/1.3),q=tap((c-6.6)/1.3);
  d.body.rotation.z=side*v(6)*.8;d.body.rotation.y=side*v(7,.2);d.head.rotation.set(v(11,.4),side*v(10,.7),-side*v(6)*.4);
  d.body.position.set(sh,.845-v(9)*.45,0);plant(d,[-.23,q,0],[.23,l,.03]);shade(d,.42,.26)}
// legs reach from the hips to two given spots for the soles, knees forward, shoes flat
const pA=new T.Vector3(),pX=new T.Vector3(),pY=new T.Vector3(),pZ=new T.Vector3(),pM=new T.Matrix4(),pQ=new T.Quaternion(),pR=new T.Quaternion(),EX=new T.Vector3(1,0,0);
function plant(d,R,L,yaw=[-.3,.3],pitch=[0,0]){pQ.copy(d.body.quaternion).invert();[[d.lR,d.kR,R],[d.lL,d.kL,L]].forEach(([leg,knee,p],i)=>{
  pA.set(...p).sub(d.body.position).applyQuaternion(pQ).sub(leg.position);const D=clamp(pA.length(),.3,.879),L1=.43,L2=.45;
  pY.copy(pA).normalize().negate();pZ.set(Math.sin(yaw[i]),0,Math.cos(yaw[i])).applyQuaternion(pQ);pX.crossVectors(pY,pZ).normalize();pZ.crossVectors(pX,pY);
  leg.quaternion.setFromRotationMatrix(pM.makeBasis(pX,pY,pZ)).multiply(pR.setFromAxisAngle(EX,-Math.acos(clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1))));
  knee.rotation.set(PI-Math.acos(clamp((L1*L1+L2*L2-D*D)/(2*L1*L2),-1,1)),0,0);
  const shoe=knee.children[knee.children.length-1];shoe.quaternion.copy(d.body.quaternion).multiply(leg.quaternion).multiply(knee.quaternion).invert().multiply(pR.setFromAxisAngle(pA.set(0,1,0),yaw[i])).multiply(new T.Quaternion().setFromAxisAngle(EX,pitch[i]));
  shoe.position.set(0,0,.05).applyQuaternion(shoe.quaternion);shoe.position.y-=.415})}
function shade(d,w,h){S.dshadow.visible=true;d.shadow.position.set(d.g.position.x,.008,d.g.position.z);d.shadow.scale.set(w,h,1);d.shadow.visible=true}
const chorus=t=>dancers.forEach((d,i)=>{const row=i<12?0:1,k=i%12,side=k<6?-1:1;d.at(side*(2.0+(k%6)*1.12+row*.56),0,-2.6-row*1.5,0);danceMove(d,t,i,side,(k%6)*.45+row*.8)});
const gown=(t,x,z,yaw=0)=>{const g=C.cGown;g.at(x,0,z,yaw);sing(g,t);g.skirt.rotation.z=Math.sin(beat(t)*PI/2)*.04;return g};

const noir=(h=1.3,s=1.1,dir=[-4,7,4])=>{light(h*1.55,s*1.5,dir,'#ffffff','#4a4a4a');bg('#0b0b0c')};
function barScene(t,yaw=1.35){show('bar');noir(1.15,1.2,[2,8,5]);hold(C.cNoir,C.mNoir,-.35,-.7,yaw,t,.36,.06);sing(C.cNoir,t);C.cNoir.look(-.35,-.05)}
function streetScene(t,wet=1){show('street');noir(1.0,1.2,[-3,8,8]);S.sideL.position.x=S.sideR.position.x=0;S.row.visible=true;S.stDoor.rotation.y=0;S.back.visible=false}
const STAGECAM=t=>{const u=t-164.1,d=5.0+u*.16;return[[0,1.45+u*.02,d+.0],[0,1.02+u*.012,0],35]};
function heroStage(t){stage(t,{spot:1,empty:1});spot.target.position.set(0,0,0);const g=gown(t,0,0),u=ss(t,164.1,166.5),b=ss(t,172,176);g.arms(lerp(.1,1.35,u)-b*.9,-.15,lerp(.1,1.35,u)-b*.9,-.15);g.look(0,-.16*u*(1-b));if(t>168.6)g.look(0,.12*b)}
const TVc=[1.9,1.01,-2.2855];                                      // centre of the TV screen
function roomScene(t){show('room');light(1.35,1.0,[-6,5,4],'#b4c4ea','#4a3a2c');bg('#050505');
  const on=t<179.0,z=seg(t,179.0,179.75);S.tvScr.visible=on;S.zap.visible=!on&&z<1;
  if(S.zap.visible){const sy=Math.max(.012,1-ease(seg(z,0,.3))),sx=Math.max(.012,1-ease(seg(z,.38,.8)));S.zap.scale.set(sx,sy,1)}
  glow.position.set(1.9,1.05,-1.7);glow.color.set('#bcd0ff');glow.intensity=on?2.2:(1-z)*4;laptop(!CLEAN)}
function phoneScene(){show('night','phone');light(1.9,1.5,[-6,9,5],'#b4c6ee','#4a4a58');bg('#141a2b');
  const m=C.mPark;m.at(0,0,0,PI).sit(.45,.1);m.look(-.12,.3);m.arms(.05,-1.25,.05,-1.5,-.62,-.3);m.aR.rotation.z=.22;m.aL.rotation.z=-.05}
const PH=[.13,1.02,-.44];
const oneMove=t=>{const p=path([[77,[PH[0],PH[1],PH[2]+.0695]],[78.2,[.17,1.12,-.25]],[79.2,[.27,1.33,-.06]],[81.2,[.42,1.42,.55]],[84,[.42,1.62,1.75]],[88,[.25,2.7,4.3]],[92,[.1,7.2,9.4]],[96,[0,18.5,20.5]],[99.3,[0,28,29]]],t),l=path([[77,PH],[78.2,PH],[79.2,PH],[81.2,[.1,1.02,-.4]],[84,[.02,.95,-.5]],[88,[0,.8,-.6]],[92,[0,.5,-1]],[96,[0,0,-1.5]],[99.3,[0,0,-1.5]]],t);shoot(p,l,35)};

// ---------- shots 4 to 6 as ONE take, 0:21 to 0:38: piano, the park grows around it, she walks round behind the bench and leans in over him, push in
const PX=-4.9,PZ=-1;
// ballroom glide: a long slow loop, one full turn every ten seconds, a step every two beats, no stops and no bounce
const glide=(i,x,z,t,amp=.6)=>{const[A,B]=couples[i],w=2*PI/(BEAT*24),p=t*w+i*2.1,d=i===1?-1:1,yaw=[.4,2.2,4.1][i]+d*p,st=Math.sin(t*PI/(2*BEAT)+i);
  hold(A,B,x+amp*Math.sin(p),z+.38*Math.sin(p*2),yaw,t,.4,0);
  for(const[f,k]of[[A,1],[B,-1]]){f.g.position.y+=.012*(1+Math.cos(t*PI/BEAT+i));f.lR.rotation.x=.24*st*k;f.lL.rotation.x=-.24*st*k;f.kR.rotation.x=.14*Math.max(0,st*k);f.kL.rotation.x=.14*Math.max(0,-st*k);f.body.rotation.z=.035*Math.sin(p)*k;f.body.rotation.x=0}
  A.skirt.rotation.z=-.07*d+.03*Math.sin(t*PI/(2*BEAT));return[A,B]};
const WALK=[[27.0,[-4.85,-.98]],[27.7,[-4.98,-.3]],[28.45,[-4.35,.42]],[29.4,[-3.3,.74]],[31.2,[-1.3,.72]],[32.5,[.1,.3]],[33.4,[.72,-.42]],[34.3,[1.25,-.84]],[35.4,[1.85,-.84]],[36.2,[2.02,-.84]]];
const wlen=(()=>{const a=[0];let p=path(WALK,27);for(let i=1;i<=300;i++){const q=path(WALK,27+i*9.2/300);a.push(a[i-1]+Math.hypot(q[0]-p[0],q[1]-p[1]));p=q}return t=>{const u=clamp((t-27)/9.2)*300,i=Math.min(299,Math.floor(u));return lerp(a[i],a[i+1],u-i)}})();
const unsit=(f,u,seat,lean)=>{f.sit(seat,lean);f.body.position.y=lerp(seat+.09,.9,u);f.body.rotation.x=lean*(1-u)+.32*Math.sin(u*PI);for(const j of[f.lR,f.lL,f.kR,f.kL])j.rotation.x*=1-u;if(f.skirt){f.skirt.rotation.x*=1-u;f.skirt.scale.set(lerp(.95,1,u),1,lerp(.45,1,u))}};
const CAMK=[[21,[-3.95,1.15,2.3,-3.95,1.05,-1,35]],[23.4,[-3.8,1.75,3.4,-3.85,1.85,-1,33]],[25.8,[-3.5,1.95,5.5,-3.6,1.95,-1,28]],[27.6,[-3.55,1.75,5.7,-3.6,1.5,-.6,28]],[29.4,[-2.75,1.55,5.6,-2.6,1.25,-.2,29]],[31.2,[-.75,1.5,5.4,-.5,1.2,-.1,31]],[32.8,[1.05,1.45,5.1,1.3,1.12,-.1,33]],[34.2,[1.95,1.42,4.7,2.1,1.12,0,35]],[36,[2.3,1.36,3.6,2.32,1.12,0,38]],[38.15,[2.36,1.32,2.95,2.4,1.12,0,42]]];
// two-link reach: put a hand on a world point (side 'R' or 'L'), blended in by w
const IKv=new T.Vector3(),IKq=new T.Quaternion(),IKd=new T.Vector3();
function reach(f,side,p,w=1){if(w<=0)return;const a=f['a'+side],e=f['e'+side];f.g.updateMatrixWorld(true);IKd.set(...p);f.body.worldToLocal(IKd).sub(a.position);const L=.28,d=Math.min(IKd.length(),L*1.995),th=2*Math.acos(d/(2*L));IKv.set(0,-L-L*Math.cos(th),L*Math.sin(th)).normalize();IKq.setFromUnitVectors(IKv,IKd.normalize());a.quaternion.slerp(IKq,w);e.rotation.x=lerp(e.rotation.x,-th,w)}
const RAIL=[.965,-.31];
// she stands behind the bench, hands on its top rail, leaning in over him. lean 0..1; hx: where the hands rest, left and right of her
function behind(t,x,o={}){const{lean=1,yaw=0,step=0,ph=0,hR=x-.24,hL=x+.24,wR=1,wL=1}=o,c=C.cPark;c.at(x,0,-.84,yaw);if(step)c.walk(ph,.3*step);c.body.rotation.x=.1+.34*lean;c.lR.rotation.x-=c.body.rotation.x;c.lL.rotation.x-=c.body.rotation.x;c.skirt.rotation.x=-c.body.rotation.x*.9;c.skirt.scale.set(1.02,1,.82);const b=.012*Math.sin(beat(t)*PI/2);c.body.rotation.z=b;sing(c,t);
  reach(c,'R',[clamp(hR,1.32,3.3),...RAIL],wR);reach(c,'L',[clamp(hL,1.32,3.3),...RAIL],wL);return c}
function lights(t){show('lights');const L=S.lights,fade=1-.82*ss(t,26.6,29);for(let i=0;i<S.lpts.length;i++){const[x,y,z,k]=S.lpts[i],b=21.25+k*.16+y*.4+rnd(i)*.7,u=ease(seg(t,b,b+1.5)),arc=Math.sin(u*PI)*(.5+rnd(i+77));
    D.position.set(lerp(PX+1.0+rnd(i+3)*.9,x,u),lerp(1.0,y,u)+arc+Math.sin(t*2+i)*.012,lerp(PZ-.4+rnd(i+9)*.7,z+.25*S.allTrees[k].s,u));D.scale.setScalar(t<b?1e-4:(1+.45*Math.sin(t*4+i))*fade*(u<1?.75:1));D.updateMatrix();L.setMatrixAt(i,D.matrix)}L.instanceMatrix.needsUpdate=true}
const treeSet=new Map(S.allTrees.map((o,k)=>[o.o,k]));
function growAround(t){for(const{o,x,z}of[...S.grow,...S.growX]){const k=treeSet.get(o),d=Math.hypot(x-(PX+1.2),(z-PZ)*1.05),b=k!==undefined?23.6+k*.18:o===S.bench?25.2:z<=-8.9&&o.children.length>1&&!treeSet.has(o)&&Math.abs(o.position.z+11)<.01?24.3+Math.abs(x+3.7)*.05:22.3+d*.27,u=ease(seg(t,b,b+(k!==undefined?2:1.5)));const v=Math.max(1e-4,u);if(Math.abs(o.position.z+11)<.01)o.scale.set(1,v,1);else o.scale.setScalar(v)}}
function oneTake(t){show('piano','park','parkExt');S.darkFloor.visible=t<30;S.piano.position.set(PX,0,PZ);
  const g=ss(t,23.2,27);light(lerp(1.5,1.9,g),lerp(1.6,1.7,g),mix([3,5,5],[-3,8,7],g),'#ffffff',g>.5?'#b8c0a0':'#8a8a99');bg('#07080c');
  growAround(t);lights(t);
  [[-1.75,-3.7],[.95,-4.1],[3.6,-4.7]].forEach(([x,z],i)=>{const k=ss(t,25.3+i*.35,26.7+i*.35);for(const f of glide(i,x,z,t))f.g.scale.multiplyScalar(Math.max(k,.001))});
  manBench(t).g.scale.multiplyScalar(S.bench.scale.x);
  const up=ss(t,26.15,27.1),swap=27.0;let c;
  if(t<swap){c=C.cPiano;c.at(PX,0,PZ,PI/2);unsit(c,up,.46,.06);const k=i=>Math.sin(beat(t)*PI+i)*.05*(1-up),q=1-up;c.arms(.16,-1.0*q-.12*up+k(0),.16,-1.0*q-.12*up+k(1.6),-.52*q+k(2)*.6,-.52*q+k(4)*.6);c.look(-.1-.5*ss(t,24.2,25.6),lerp(.1,-.38,ss(t,22,24.4))*(1-.7*up))}
  else{const p=path(WALK,t),n=path(WALK,Math.min(36.2,t+.22)),m=path(WALK,Math.max(27,t-.22)),head=Math.atan2(n[0]-m[0],n[1]-m[1]);
    const mv=ss(t,27.0,27.5)*(1-ss(t,35.5,36.2)),turn=ss(t,34.3,35.6),lean=ss(t,35.0,36.4),s=Math.sin(wlen(t)*PI/.66);let yaw=t<27.5?lerp(PI/2,head,ss(t,27,27.5)):t<35?head:PI/2;yaw=lerp(yaw,.12,turn);
    c=C.cPark;c.at(p[0],0,p[1],yaw);c.walk(wlen(t)*PI/.66,.42*mv*(1-.4*turn));c.arms(.3,-.3,.3,-.3,-s*.3*mv,s*.3*mv);c.body.rotation.x=.38*lean;c.lR.rotation.x-=.38*lean;c.lL.rotation.x-=.38*lean;c.skirt.rotation.z=.05*s*mv;c.skirt.rotation.x=.07*mv*(1-lean)-.34*lean;c.skirt.scale.set(1.05,1,lerp(1.05,.82,ss(t,33.2,34)));
    reach(c,'R',[clamp(p[0]+.05-.24*turn,1.32,3.3),...RAIL],ss(t,33.7,34.5));reach(c,'L',[clamp(p[0]+.27,1.32,3.3),...RAIL],ss(t,34.8,35.7));
    c.look(.12*Math.sin((t-27)*.9)*mv*(1-turn)+.45*lean,.03+.16*lean)}
  sing(c,t);
  // a ribbon of the same lights wraps her as she stands: blazer out, yellow dress in
  const r=seg(t,26.3,28.1);if(r>0&&r<1){S.bits.visible=true;for(let i=0;i<360;i++){const a=i/360,h=clamp(r*2.2-a*.9),on=h>0&&h<1,th=a*40+t*5,R=.42+.1*Math.sin(i)+.25*Math.max(0,r-.6);D.position.set(c.g.position.x+Math.cos(th)*R,.1+h*1.65,c.g.position.z+Math.sin(th)*R);D.rotation.set(0,th,0);D.scale.setScalar(on?.9*Math.sin(h*PI):1e-4);D.updateMatrix();S.bits.setMatrixAt(i,D.matrix);S.bits.setColorAt(i,new T.Color(['#ffe07a','#ff9ad0','#fff6cf'][i%3]))}D.rotation.set(0,0,0);S.bits.instanceMatrix.needsUpdate=S.bits.instanceColor.needsUpdate=true}
  const k=path(CAMK,t);shoot(k.slice(0,3),k.slice(3,6),k[6])}

// shot 11: the whole park is a hologram cube in black space. Pull out, it turns, push back in while it comes apart and she walks round the bench
const TURN={trees:64.3,treeSpan:2.3,sky:65.6,ground:68.3,bench:69.0},GONE=[64.5,65.7,66.8],MANGO=68.3,GX=2.3;
const CUBEWALK=[[0,[3.36,-.84]],[1,[2.75,-.88]],[2,[1.85,-.92]],[3,[1.1,-.92]],[4,[.66,-.6]],[5,[.6,.05]],[6,[.95,.72]],[7,[1.5,.95]],[8,[GX,1.0]]];
// one even stroll: position by distance walked, so she never rushes and never waits
const cubePath=(()=>{const pts=[],a=[0];for(let i=0;i<=800;i++){pts.push(path(CUBEWALK,i/100));if(i)a.push(a[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))}
  const L=a[800],at=s=>{s=clamp(s,0,L);let i=0;while(i<799&&a[i+1]<s)i++;const k=(s-a[i])/((a[i+1]-a[i])||1);return mix(pts[i],pts[i+1],clamp(k))};return{L,at}})();
const WALK0=62.7,WALK1=69.6,RAMP=.7,strolled=t=>{const D=WALK1-WALK0,x=clamp(t-WALK0,0,D),v=cubePath.L/(D-RAMP);return x<RAMP?v*x*x/2/RAMP:x>D-RAMP?cubePath.L-v*(D-x)**2/2/RAMP:v*(x-RAMP/2)};
// camera: distance, height, target. Far out only while the cube is the picture, then close enough to see people
const CUBECAM=[[59.5,[4.4,1.5,2.5,1.15,0]],[60.1,[14,3.4,1.6,2.0,-1.2]],[60.8,[33,8,.3,3.6,-2.7]],[61.5,[40,10,0,4.0,-3]],[62.2,[33,8,.3,3.6,-2.6]],[63.1,[14,3.6,1.3,2.0,-1.2]],[64.0,[7.6,2.05,1.75,1.25,-.5]],[65.2,[5.7,1.65,1.6,1.12,-.2]],[67.2,[5.1,1.55,1.75,1.05,0]],[68.8,[5.1,1.55,2.1,1.05,.3]],[70.3,[5.2,1.55,2.35,1.05,.4]]];
function cube(t){show('park');parkLight();growPark(Infinity);S.frame.visible=true;bg('#000000');hologram(t,TURN);
  // couples: two plain shapes close together, turning slowly on their spot
  [[-1.1,-3.4],[1.0,-3.0],[2.9,-4.6]].forEach(([x,z],i)=>{const a=[.4,2.2,4.1][i]+(i===1?-1:1)*(t-59.5)*.55,sway=.05*Math.sin(beat(t)*PI/2+i),dx=Math.sin(a)*.19,dz=Math.cos(a)*.19;
    P.pair[i].forEach((f,j)=>{const k=j?-1:1;f.at(x+dx*k+.15*Math.sin(a*.7),0,z+dz*k,a);f.body.rotation.z=sway*k;dissolve(f,seg(t,GONE[i],GONE[i]+1.3))})});
  P.man.at(2.75,0,-.02,-.12);P.man.body.rotation.x=.02+.012*Math.sin(t*1.6);dissolve(P.man,seg(t,MANGO,MANGO+1.2));
  scatter(t,[[-1.1,-3.4,GONE[0],['#ff7d66','#79b4ee']],[1.0,-3.0,GONE[1],['#b98ae6','#8f6fc4']],[2.9,-4.6,GONE[2],['#ffb18a','#f08f5a']],[2.75,0,MANGO,['#4b5a34','#3d5a86','#a9adb3']]]);
  // she turns from us to face left, strolls round the bench, and turns to us at the end
  const s=strolled(t),p=cubePath.at(s),n=cubePath.at(s+.18),q=cubePath.at(s-.18),mv=ss(t,WALK0,WALK0+.7)*(1-ss(t,WALK1-.7,WALK1)),turn=ss(t,68.8,69.9);let head=Math.atan2(n[0]-q[0],n[1]-q[1]);if(head>PI*.75)head-=2*PI;
  const yaw=lerp(lerp(-.08,head,ss(t,62.5,63.5)),-.15,turn),step=s*PI/.6;
  P.lady.at(p[0],.018*Math.abs(Math.sin(step))*mv,p[1],yaw);P.lady.body.rotation.z=.03*Math.sin(step)*mv;P.lady.body.rotation.x=.05*mv+.12*(1-ss(t,62,62.9));
  const k=path(CUBECAM,t),az=lerp(.55,-.42,seg(t,59.5,70.3));shoot([k[2]+Math.sin(az)*k[0],k[1],k[4]+Math.cos(az)*k[0]],[k[2],k[3],k[4]],28)}

// the noir bar: the ex and the man dance, Claudia sings on the little stage, and the memory is wiped line by line
const DX=1.4,DZ=-.8,GONECAM=[[120,[0,1.55,4.3,0,1.3,-.5]],[122.5,[0,1.65,5.2,0,1.4,-.5]],[124.3,[0,1.8,6.2,0,1.75,-.5]],[125.3,[0,2.1,7.4,0,2.2,-.6]],[127.2,[0,3.1,12.4,0,3.4,-1.2]],[129,[0,4.0,18.0,0,4.1,-2]]];
function club(t){show('club');noir(1.05,1.25,[2,8,6]);bg('#000000');S.clubDoor.rotation.y=0;S.clubBits.forEach(b=>b.o.visible=true);S.clubLamps.forEach(o=>o.visible=false);S.clubRings.forEach(o=>o.visible=false);
  S.moments.forEach((m,i)=>{m.visible=i===2;m.position.y=0})}
// shot 23: the bar goes out piece by piece, then the theater, the gown and the dancers appear out of the black, piece by piece, where the next shot needs them
const blend=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k),blink=(t,at,s,len=.35)=>t>=at+len||t>=at&&rnd(s*17+Math.floor((t-at)*12))<(t-at)/len*.8+.2;
function goneAndBuilt(t){club(t);tick(t);S.moments.forEach(m=>m.visible=false);
  S.clubBits.forEach(({o,at},i)=>{const a=120.3+(at-120.3)*.68,k=(t-a)/.4;o.visible=k<0||(at<123.7&&k<1&&rnd(i*17+Math.floor((t-a)*12))>k*.9)});
  const c=C.cNoir,up=ss(t,125.1,126.25),pose=c=>{c.look(.45*Math.sin((t-120)*1.5)*(1-ss(t,122.6,123.2)),-.06-.1*ss(t,123.3,123.8)*(1-ss(t,124.6,125.2)));c.arms(lerp(.12,1.6,up),-.15,lerp(.12,1.6,up),-.15,-.05*(1-up),-.05*(1-up))};
  c.at(0,0,-.5,0);sing(c,t);pose(c);
  if(t>=123.1){show('stage');S.fan.visible=false;tvs(tvLive(t));
    S.pieces.forEach(({o,at,far,home,floor},i)=>{o.visible=blink(t,at,i);const e=1-Math.pow(1-seg(t,at,at+.75),3);o.position.copy(home);
      if(far){o.position.x+=(1-e)*(rnd(far*5)-.5)*5;o.position.y+=(1-e)*(rnd(far*7)-.3)*3;o.position.z+=(1-e)*(1+rnd(far*11)*3.5)}
      if(home.z===-9||Math.abs(home.x)===10.4){const s=Math.max(.001,ease(seg(t,125.0,126.1)));o.visible=t>=125.0;o.scale.set(1,s,1);o.position.y=home.y*s} // the walls rise from the floor, no flicker
      if(floor){const s=lerp(.04,1,ease(seg(t,at,at+1.1)));o.visible=t>=at;o.scale.set(s,s,s);o.position.y=home.y*s;o.position.z=lerp(-.5,home.z,s)}});
    S.balc.visible=false;S.beams.visible=true;S.beams.children.forEach((b,i)=>b.visible=blink(t,lampAt(-6.4+i*1.6)+.05,i+300));
    const k=ss(t,123.5,125.8);hemi.intensity=lerp(1.63,1.25,k);sun.intensity=lerp(1.9,1.5,k);sun.position.set(2,8,lerp(6,9,k));hemi.color.copy(blend('#ffffff','#ffd9c0',k));hemi.groundColor.copy(blend('#4a4a4a','#5a2a18',k));bg('#'+blend('#000000','#120807',k).getHexString());
    chorus(t);const list=[[0,-.5,-124.9,['#ff6a2b','#ffb27a','#17171b']]];
    dancers.forEach((d,i)=>{const s=124.0+rnd(i*5+2)*1.25,e=ease(seg(t,s,s+.95));d.shadow.visible=e>.5;list.push([d.g.position.x,d.g.position.z,-(s+.9),['#ff6a2b','#ffffff','#ff9a5a']]);dissolve(d,1-seg(t,s,s+.9))});scatter(-t,list);
    const y=lerp(-.1,2.3,seg(t,123.45,124.95)),g=gown(t,0,-.5);pose(g);if(y<2.29)change(c,g,y);else c.g.visible=false}
  const p=path(GONECAM,t);shoot(p.slice(0,3),p.slice(3,6),28)}
const smooth=(f,k)=>{f.blank.visible=k>0;f.blank.scale.set(.9*lerp(.72,1,k),1.12*lerp(.72,1,k),lerp(.8,1,k))};
function dance(t){hold(C.exNoir,C.mNoir,DX,DZ,1.9+(t-105.6)*.42,t,.42,.06);C.exNoir.look(-.3,.05);C.mNoir.look(.2,.12)}
function singer(t){const c=C.cNoir;c.at(-2.3,.35,-3.0,.35);sing(c,t);c.arms(.28,-2.15,.28,-2.15,-.45,-.45);c.body.rotation.z=.035*Math.sin(beat(t)*PI/2);c.look(.15,.02);return c}
const alone=(t,m,x,y,z)=>{hold(C.exPast,m,x,z,.45,t,.42,.03);C.exPast.g.visible=false;m.g.position.y=y;return m};
// the ex never leaves: the body turns into a digital ghost he goes on dancing with, thinner and thinner
const GH=t=>ss(t,107.65,109.2),LIFT=113.8,turnYaw=t=>.45+.42*(Math.min(t,108.7)-107.0)*ss(t,107.0,108.7)+.05*(clamp(t,108.7,LIFT)-108.7),YE=turnYaw(LIFT);
function ghostDance(t){tick(t);const x=C.exNoir,m=C.mNoir;hold(x,m,DX,DZ,turnYaw(t),t,.42,.05);smooth(x,1);ghost(x,GH(t));dissolve(x,.4*seg(t,110.2,113.5));m.look(.1,lerp(.02,.2,ss(t,111,113)))}
// each flick of the scroll carries what is left of the dance up, like an old chat: first the ghost, out of his arms, then the piece of floor he stands on
const FLICK=[LIFT,115.0,116.65,117.75,118.7],flick=(t,f)=>1-Math.pow(1-seg(t,f,f+.75),3),scroll=t=>2.4*flick(t,115.0)+FLICK.slice(2).reduce((a,f)=>a+1.2*flick(t,f),0);
function moments(t){const y=scroll(t);S.clubBits.forEach(b=>{if(b.at===123.1)b.o.visible=false});S.moments.forEach((m,i)=>{m.visible=i===2;m.position.y=y});
  if(t<LIFT)return ghostDance(t);
  tick(t);const m=C.mNoir,x=C.exNoir;hold(x,m,DX,DZ,YE,t,.42,.03);m.g.position.y+=y;m.look(0,lerp(.2,-.55,ss(t,LIFT+.1,LIFT+.7))+.75*ss(t,115.3,116.2));
  const up=2.0*flick(t,LIFT)+2.6*flick(t,LIFT+.5);x.g.position.y+=up;smooth(x,1);ghost(x,1);dissolve(x,lerp(.4,1,seg(t,LIFT+.3,LIFT+1.3)));if(t<116.4)scatter(t,[[x.g.position.x,x.g.position.z,LIFT-.05,['#ffffff','#9a9a9a','#dedede']]])}

const X=[
{t:0,mm:'65 mm, slow track to her face',ly:'',f(t,u){show('piano','darkFloor');light(1.5,1.6,[3,5,5]);bg('#07080c');play(C.cPiano,t);C.cPiano.look(0,.3);glow.position.set(.8,1.4,.1);glow.intensity=2;const e=ease(u);shoot([lerp(.55,.25,e),lerp(1.05,1.18,e),lerp(2.5,2.75,e)],[lerp(.42,.2,e),lerp(.95,1.12,e),0],65)}},
{t:7.2,mm:'24 mm, slow push in',ly:'',f(t,u){show('piano','darkFloor');light(1.6,1.7,[3,6,5]);bg('#07080c');play(C.cPiano,t);C.cPiano.look(0,.3);const z=lerp(9.2,7.4,ease(u));shoot([-.6,1.5,z],[-.6,1.25,0],24)}},
{t:14.3,mm:'85 mm, very slow push in',ly:"Hi / It's me",f(t,u){show('piano','darkFloor');light(1.4,1.7,[6,5,4]);bg('#07080c');play(C.cPiano,t);sing(C.cPiano,t);C.cPiano.look(0,lerp(.35,-.03,ss(t,14.3,15)));S.stand.rotation.z=-1.25;S.stand.position.y=1.03;const x=lerp(3.6,3.15,u);shoot([x,1.5,.06],[0,1.17,0],85)}},
{t:21,lab:()=>'4',mm:'35 to 28 mm, crane up and back as every tree lights up',ly:'Tell me / Everything',sub:t=>t>26.4?{mm:'same take, she stands, blazer turns into the yellow dress',ly:''}:null,f:oneTake},
{t:29.3,lab:()=>'4',mm:'same take, tracking right with her',ly:'You said you saw her at park',f:oneTake},
{t:34.6,lab:()=>'4',mm:'same take, she goes round behind the bench and leans in',ly:"You'd had a bad day",f:oneTake},
{t:37.6,mm:'45 mm, his profile at shoulder height, looking up at her, rack focus from him to her',ly:'And you said it twice',layers:t=>{const k=ss(t,38.45,39.0);return{b:lerp(8,3.2,k),l:[[[C.cPark.g],(1-k)*6],[[S.bench],lerp(2,2.5,k)],[[C.mPark.g],k*6.5]]}},f(t,u){show('park','parkExt','parkSide');parkLight();bg('#5fb9ec');growAround(Infinity);couple(0,-3.4,1.9,t);couple(1,-4.6,-5.2,t);
  const m=manBench(t,2.75,.3);m.look(.3,.1);const c=behind(t,2.12,{lean:1,yaw:.42});c.look(.5,.1);const e=ease(u);shoot([lerp(4.3,4.2,e),.98,lerp(.52,.47,e)],[2.4,1.36,lerp(-.36,-.42,e)],45)}},
{t:43.4,mm:'35 mm, slow push in, she crosses behind him with her hands on the bench',ly:'I wrote it down / I held it close',f(t,u){show('park','parkExt','bits');parkLight();growAround(Infinity);couple(0,-1.1,-3.4,t);couple(2,4.6,-5.6,t);manBench(t,2.75);
  const g=ease(seg(t,46.9,49.1)),x=lerp(2.2,3.24,g),w=ss(t,44.0,44.8)*(1-ss(t,46.7,47.4)),e=ss(t,45.5,46.4),mv=Math.sin(PI*seg(t,46.9,49.1)),c=behind(t,x,{lean:.7+.3*ss(t,48,49.1),yaw:.22*mv-.1*g,step:mv,ph:x*PI/.36,wR:1-w});
  const P=new T.Vector3(lerp(x-.36,x-.02,e),lerp(1.2,1.2,e),lerp(-.36,-.5,e));reach(c,'R',P.toArray(),w);c.look(lerp(.35,-.45,g),.2);c.g.updateMatrixWorld(true);const H=c.hR.getWorldPosition(new T.Vector3());
  for(let i=0;i<360;i++){const q=Math.min(1,i/219),on=i<220&&seg(t,43.9,45.2)>q&&q>=seg(t,46.2,47.2),a=q*PI*3,w0=Math.sin(q*PI);D.position.set(lerp(2.7,H.x,q),lerp(1.13,H.y+.04,q)+Math.sin(a+t*2)*.05*w0-.05*w0,lerp(.2,H.z+.04,q)+Math.cos(a)*.04*w0);D.scale.setScalar(on?.5:1e-4);D.updateMatrix();S.bits.setMatrixAt(i,D.matrix);S.bits.setColorAt(i,new T.Color('#fff2a0'))}S.bits.instanceMatrix.needsUpdate=S.bits.instanceColor.needsUpdate=true;
  shoot([lerp(2.2,2.5,ease(u)),1.4,lerp(5.0,4.1,ease(u))],[lerp(2.3,2.6,ease(u)),1.08,0],35)}},
{t:49.2,mm:'50 mm, push in, her hand goes through his shoulder, he feels nothing',ly:'How can I hold on right now',f(t,u){show('park','parkExt');parkLight();growAround(Infinity);couple(0,-1.1,-3.4,t);couple(1,1.2,-4.4,t);manBench(t,2.75);
  const a=ss(t,50.1,51.3),b=ss(t,51.7,53.1),k=ss(t,54.0,55.2),c=behind(t,3.24,{lean:1,yaw:-.12,wR:1-a*(1-k)});reach(c,'R',[2.98,lerp(1.24,.98,b),lerp(-.16,.02,b)],a*(1-k));c.look(-.5,.22+.1*b);
  const e=ss(t,50.2,53.2);shoot([lerp(2.85,2.95,e),1.4,lerp(3.0,2.35,e)],[lerp(2.85,2.95,e),lerp(1.2,1.16,e),-.2],50)}},
{t:55.5,mm:'85 mm, push in past his shoulder, she has run out of bench',ly:"I'm running out of room",soft:()=>({fg:[C.mPark.g],f:7,b:0}),f(t,u){show('park','parkExt');parkLight();growAround(Infinity);manBench(t,2.75);const g=ss(t,55.5,57.6),c=behind(t,lerp(3.24,3.36,g),{lean:.8,yaw:-.05,hR:lerp(3.0,3.06,g),hL:3.3});c.look(lerp(-.35,.02,ss(t,55.6,56.4)),lerp(.1,-.22,ss(t,55.6,56.4)));const e=ease(u);shoot([lerp(3.36,3.34,e),1.46,lerp(3.2,2.65,e)],[lerp(3.24,3.27,e),1.38,-.6],85)}},
{t:59.5,lab:()=>'11',mm:'28 mm, one move: pull out, the cube turns in space',ly:"The window's getting small",f:cube},
{t:62.4,lab:()=>'11',mm:'same move, back in close: she strolls round the bench as the park comes apart',ly:'Every word you give me / Pushes out another one',f:cube},
{t:70.3,mm:'40 mm, push in',ly:"I'm trying",f:glass},
{t:77,mm:'35 mm, one move: back through the glass, over his back, up',ly:'To keep you in the chat',phone:1,f(t){phoneScene();oneMove(t)}},
{t:83,mm:'35 mm, same move',ly:'If I can hold all of it / Tell me again',phone:1,f(t){phoneScene();oneMove(t)}},
{t:91.5,mm:'35 mm, same move, rising to 45 degrees',ly:'Tonight',phone:1,f(t){phoneScene();oneMove(t);const f=ss(t,93.4,97);if(f>0)rain(t,0,14,14,46,34,.55,f)}},
{t:99,mm:'28 mm, wide, slow push in',ly:'Your favorite song',f(t,u){club(t);dance(t);singer(t);const e=ease(u);shoot([lerp(-.9,-.5,e),1.65,lerp(5.4,4.6,e)],[-.25,1.25,-1.6],28)}},
{t:101.2,mm:'80 mm, on her at the microphone, the couple turning past in front',ly:'Was the first part of our exchange',soft:()=>({fg:[C.mNoir.g,C.exNoir.g],f:7,b:0}),f(t,u){club(t);dance(t);const c=singer(t);c.look(.32,.05);const e=ease(u);shoot([lerp(3.0,2.7,e),1.78,lerp(2.5,2.1,e)],[lerp(-.75,-.9,e),1.66,-2.7],80)}},
{t:105.6,mm:'65 mm, past his shoulder: the face goes, then the body turns to static',ly:"Your ex's name",f(t,u){club(t);const w=ss(t,105.7,107.0);singer(t);hold(C.exNoir,C.mNoir,DX,DZ,lerp(1.9,turnYaw(t),w),t,.42,.05);C.exNoir.look(lerp(-.5,.12,w),0);smooth(C.exNoir,ss(t,106.7,107.5));tick(t);ghost(C.exNoir,GH(t));const e=ease(u);shoot([lerp(1.05,1.12,e),1.62,lerp(2.0,1.75,e)],[lerp(1.32,1.3,e),1.52,DZ],65)}},
{t:108.7,mm:'35 mm, slow push in: he goes on dancing with a ghost',ly:'The reason you feel pain',f(t,u){club(t);singer(t);ghostDance(t);const e=ease(u);shoot([lerp(3.3,2.7,e),1.65,lerp(4.4,3.0,e)],[lerp(.45,.75,e),1.25,-1.3],35)}},
{t:113.1,mm:'25 mm, level: the ghost scrolls up out of his arms like an old chat',ly:'Is somewhere way up there',f(t,u){club(t);moments(t);const c=C.cNoir;c.at(-1.25,0,.9,1.25);sing(c,t);c.look(-.1,lerp(-.2,-.5,ss(t,113.3,114.4)));c.arms(.1,-.15,.1,-.15);const e=ease(u);shoot([-.2,lerp(2.0,2.2,e),lerp(6.3,6.0,e)],[.25,lerp(2.3,2.65,e),-.6],25)}},
{t:115.5,mm:'28 mm, from high up, looking down past him at her reaching',ly:"And I can't scroll back",f(t,u){club(t);moments(t);const c=C.cNoir,up=ss(t,115.7,116.5),dn=ss(t,118.5,119.6),j=Math.sin(clamp((t-116.6)/1.7)*PI);c.at(lerp(-.9,-.6,up),0,lerp(.6,.25,up),.35);sing(c,t);c.body.position.y+=.07*j;c.look(.12,lerp(-.75,-.1,dn));c.arms(.12,-.15,lerp(.12,.25,up*(1-dn)),-.15,-1.1*up*(1-dn),-2.75*up*(1-dn));const e=ease(u);shoot([lerp(-2.1,-1.7,e),lerp(4.5,5.0,e),lerp(4.9,3.6,e)],[lerp(.55,-.15,ss(t,116.6,118.6)),lerp(2.05,1.15,ss(t,116.6,118.6)),-.2],28)}},
{t:120,mm:'28 mm, slow pull back: the room goes out, the theater builds itself around her',ly:"It's gone, it's gone, never coming back",sub:t=>t>123.2?{mm:'same shot, stage, gown and dancers appear in space',ly:"It's gone, it's gone, never coming back"}:null,f:goneAndBuilt},
{t:126.3,mm:'28 mm, same shot: the pull back keeps going and reveals the whole stage',ly:"I'm running out of",f:goneAndBuilt},
{t:129,mm:'28 mm, track back ahead of her',ly:'The windows',f(t,u){stage(t);chorus(t);const z=lerp(-.5,1.1,u),g=gown(t,0,z);g.walk(beat(t)*PI,.3);g.arms(.25,-1.9,1.25,-.2,-.5,0);shoot([0,1.3,z+3.7],[0,1.15,z],28)}},
{t:132.5,mm:'75 mm, fast push',ly:'Every',f(t,u){stage(t);chorus(t);const g=gown(t,0,1.1);g.arms(.5,-.4,.5,-.4);g.look(0,-.12);const d=lerp(3.5,2.35,1-Math.pow(1-u,2));shoot([0,1.5,1.1+d],[0,1.45,1.1],75)}},
{t:134.7,mm:'35 mm, straight down, she spins against the dancers',ly:'Word you...',f(t,u){stage(t);S.beams.visible=false;light(1.5,1.5,[1,10,2],'#ffd9c0','#5a2a18');const a=(t-134.7)*.42;dancers.forEach((d,i)=>{const o=i<10,n=o?10:14,r=o?2.05:3.2,k=(o?i:i-10)/n*PI*2+a*(o?1.15:1);const x=Math.cos(k)*r,z=-.5-Math.sin(k)*r;const ga=.42*(o?1.15:1),St=.46,w=Math.sin(k*(o?2:3)-(t-134.7)*2.1),w2=Math.sin(k*(o?2:3)-(t-134.7)*2.1-.6),yw=Math.atan2(Math.cos(k)*0-Math.sin(k),-Math.cos(k));
    d.at(x,0,z,yw);const sc=d.g.scale.x,p=((t-134.7)*ga*r)/(2*St)+rnd(i+5),foot=j=>{const q=p+j*.5,n=Math.floor(q),u=q-n,e=ease(clamp(u*2)),off=(n+e-q-.25)*2*St/sc;return[(j?.1:-.1),u<.5?Math.sin(PI*u*2)*.07:0,off]};
    d.body.position.set(0,.85-.02*Math.cos(p*4*PI),0);d.body.rotation.set(.04,.5,.05*w2);const u0=((p%1)+1)%1;plant(d,foot(0),foot(1),[0,0]);shade(d,.3,.3);
    d.arms(1.4+.28*w,-.25-.25*w2,1.4-.28*w,-.25+.2*w2,-.1,.1);d.look(.35,-.12+.12*w)});
  const g=gown(t,0,-.5);g.skirt.visible=false;show('fan');const cw=-(t-134.7)*1.15;S.fan.rotation.y=cw;g.g.rotation.y=cw;g.arms(1.45,-.1,1.45,-.1);g.look(0,-1.15);const r=(t-134.7)*.3;A.position.set(0,8.6-u*.7,-.5);A.up.set(Math.sin(r),0,-Math.cos(r));A.lookAt(0,0,-.5);A.fov=2*Math.atan(36/A.aspect/2/35)*180/PI;A.updateProjectionMatrix()}},
{t:138.27,mm:'45 mm, push in to her face, the TVs go out behind her',ly:'Push another out',soft:t=>({fg:[C.cGown.g],f:0,b:lerp(.8,3,ss(t,139,142))}),f(t,u){
  // the wall dies from its edges inward, so the last sets to go are the ones around her head
  const off=v=>139.1+3.05*(1-clamp(Math.hypot((v.c-3.5)/4,(v.r-1.2)/4.6)))+rnd(v.n)*.3;stage(t,{tv:v=>{const o=off(v);return t>o+.07?'#0b0c10':t>o?'#e6ecf2':tvLive(t)(v)}});
  const d=ss(t,139.6,142.5);hemi.intensity=lerp(1.25,.5,d);sun.intensity=lerp(1.5,1.0,d);S.beams.visible=t<140.6;
  tick(t);chorus(t);const list=[];dancers.forEach((f,i)=>{const go=138.75+rnd(i*5+2)*1.9;list.push([f.g.position.x,f.g.position.z,go,['#ff6a2b','#2c2b33','#ff9a5a']]);dissolve(f,seg(t,go,go+.9));f.shadow.visible=t<go+.45});scatter(t,list);
  const g=gown(t,0,.4),p=ss(t,139.0,139.6)*(1-ss(t,140.6,141.6));g.arms(.35+.5*p,-.5,.35+.5*p,-.5,-.25*p,-.25*p);g.look(.05*Math.sin((t-138.3)*1.3),-.04);
  const e=ease(u);shoot([lerp(-.35,0,e),lerp(1.45,1.5,e),.4+lerp(4.0,1.02,e)],[0,lerp(1.32,1.49,e),.4],45)}},
{t:142.7,mm:'28 mm, locked',ly:'Who is it that I',f(t){stage(t,{spot:1,empty:1});const g=gown(t,0,0);g.look(0,.12);shoot([0,1.5,5.6],[0,1.55,0],28)}},
{t:147.1,mm:'85 mm, very slow push',ly:'Was talking to',f(t,u){stage(t,{spot:1,empty:1});hemi.intensity=.7;sun.intensity=.9;const g=gown(t,0,0);g.look(lerp(.15,-.15,u),.02);shoot([0,1.5,lerp(3.3,2.75,u)],[0,1.4,0],85)}},
{t:151,mm:'24 mm, crane up over her shoulder',ly:'Who is it that I was...',f(t,u){stage(t,{spot:1,empty:1,balc:1});hemi.intensity=.7;sun.intensity=.9;sun.position.set(0,6,-8);const g=gown(t,0,0);g.arms(.1,-.12,lerp(.1,1.0,ss(t,151.8,153)),-.3,0,-.2);g.look(Math.sin(t*1.4)*.35,0);const e=ease(u);shoot([lerp(0,.5,e),lerp(1.3,2.5,e),lerp(-4.0,-3.1,e)],[0,lerp(1.5,1.35,e),2],24);glitch=t>155.6?seg(t,155.6,156.9):0}},
{t:156.9,mm:'50 mm, locked',ly:"Hi / It's me",f(t){stage(t,{spot:1,empty:1});hemi.intensity=.7;sun.intensity=.9;const g=gown(t,0,0),w=ss(t,157,157.6)*(1-ss(t,162.6,163.6));g.arms(lerp(.08,.55,w),0,.08,-.12);g.eR.rotation.set(-.12,0,-w*(2.15+.28*Math.sin(t*7.5)));g.look(-.05,-.03);shoot([0,1.4,3.5],[0,1.28,0],50)}},
{t:164.1,mm:'35 mm, slow pull back',ly:'Tell me / Everything',f(t){heroStage(t);shoot(...STAGECAM(t))}},
{t:168.8,mm:'35 mm, same move, out through the TV',ly:'',tv:1,f(t,u){roomScene(t);const e=ease(seg(t,169.0,178.6));const d=lerp(.70,2.15,e);shoot([TVc[0]-.42*e,TVc[1]+.16*e,TVc[2]+d],[TVc[0]-.12*e,TVc[1]-.02*e,TVc[2]],35)}},
{t:178.6,mm:'28 mm, slow track toward the laptop',ly:'(TV zaps off)',tv:1,f(t,u){roomScene(t);const e=ease(seg(t,179.8,185));shoot([lerp(-.1,.75,e),lerp(1.5,1.2,e),lerp(2.9,1.35,e)],[lerp(.55,1.4,e),lerp(.85,.6,e),-1.6],28)}},
{t:185,mm:'65 mm, slow push, then hold',ly:'(ring out)',f(t){roomScene(t);light(1.35,1.0,[-6,5,4],'#b4c4ea','#4a3a2c');const e=ease(seg(t,185,190.5));shoot([1.45,lerp(.72,.66,e),lerp(.62,.32,e)],[1.45,lerp(.6,.585,e),-.7],65)}},
];
function glass(t){show('park','wallL','wallR');parkLight();growPark(Infinity);bg('#000000');hologram(t,{trees:0,treeSpan:0,sky:0,ground:0,bench:0});const u=seg(t,70.3,77),c=C.cPark;c.at(GX,0,1);sing(c,t);const k=ss(t,70.3,72.6),p=ss(t,72.4,77),b=Math.sin(t*22)*.012*k,o=lerp(.3,1.5,k)-p*.85+b,ez=p*1.35;c.arms(o,0,o,0);c.eR.rotation.z=-ez;c.eL.rotation.z=ez;c.eR.rotation.x=c.eL.rotation.x=-.2*p;
  const reach=(.215+.28*Math.sin(1.5-p*.85)+.31*Math.sin(1.5-p*.85+ez))*.96+.08,x=Math.max(reach,lerp(2.4,.78,ss(t,70.3,72.6)));S.wallL.position.set(GX-x,0,1);S.wallR.position.set(GX+x,0,1);c.look(0,-.05);shoot([GX,1.42,1+lerp(3.7,2.75,ease(u))],[GX,1.22,1],40)}
let glitch=0;
// the ex's keys
{const k=new T.Group();const m=new T.MeshBasicMaterial({color:'#ffffff'});for(let i=0;i<3;i++){const b=new T.Mesh(new T.BoxGeometry(.018,.09,.012),m);b.position.set((i-1)*.02,-.07,0);b.rotation.z=(i-1)*.3;k.add(b)}k.position.y=-.32;k.scale.setScalar(1.7);C.exNoir.eR.add(k);S.keys=k}
export const DUR=193;const T0=X.map(s=>s.t);
const idx=t=>{let i=0;while(i<X.length-1&&t>=T0[i+1]-1e-6)i++;return i};
function reset(){solid();for(const n of SETS)S[n].visible=false;for(const f of all){f.reset();if(f.blank)f.blank.visible=false}S.piano.position.set(0,0,0);S.frame.visible=false;S.keys.visible=false;S.exitWall.visible=S.counter.visible=true;spot.intensity=0;glow.intensity=0;glow.color.set('#ffb060');C.cGown.skirt.visible=true;S.barDoor.rotation.y=0;glitch=0;scene.overrideMaterial=null;S.riser.visible=false;S.stand.rotation.z=-.3;S.stand.position.y=1.11}
function apply(i,t){reset();const s=X[i],e=i<X.length-1?T0[i+1]:DUR;s.f(t,clamp((t-s.t)/(e-s.t)))}
const small=document.createElement('canvas'),sc=small.getContext('2d');small.width=W/4;small.height=H/4;
let phoneKey=null;
window.seek=function(t){t=clamp(t,0,DUR-1e-4);const i=idx(t),s=X[i];
  // pictures inside pictures: the phone shows the end of 13, the TV shows the stage
  if(s.phone&&phoneKey!=='p'){phoneKey='p';A=rtc;rtc.aspect=360/760;reset();glass(76.96);const wide=2*Math.atan(18/40)*180/PI;{const a=2*Math.atan(Math.tan(wide/2*PI/180)/rtc.aspect)*180/PI;rtc.fov=a;rtc.updateProjectionMatrix()}gl.setSize(900,1900,false);gl.render(scene,rtc);S.phoneC.width=900;S.phoneC.height=1900;S.phoneC.getContext('2d').drawImage(gl.domElement,0,0);S.phoneT.needsUpdate=true;gl.setSize(W,H,false);A=cam}
  if(s.tv&&t<179.02){A=rtc;rtc.aspect=4/3;reset();heroStage(t);shoot(...STAGECAM(Math.min(t,172)));const vw=Math.round(H*4/3);gl.setViewport(0,0,vw,H);gl.render(scene,rtc);gl.setViewport(0,0,W,H);if(S.tvC.width!==vw){S.tvC.width=vw;S.tvC.height=H}S.tvC.getContext('2d').drawImage(gl.domElement,0,0,vw,H,0,0,vw,H);S.tvT.needsUpdate=true;A=cam}
  A=cam;apply(i,t);gl.render(scene,cam);
  ctx.globalAlpha=1;ctx.filter='none';
  const so=s.layers?s.layers(t):s.soft&&s.soft(t);if(so&&!so.l)so.l=[[so.fg,so.f]];
  if(so){ // depth of field: subject and background drawn apart, either can be soft (pixels at 1280 wide)
    const pass=px=>{const v=px*W/1280;if(v>.05)ctx.filter=`blur(${v}px)`;ctx.drawImage(gl.domElement,-W*.012,-H*.012,W*1.024,H*1.024);ctx.filter='none'};
    const lay=so.l,every=lay.flatMap(x=>x[0]);every.forEach(o=>o.visible=false);gl.render(scene,cam);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);pass(so.b);
    const keep=scene.background;scene.background=null;gl.setClearColor(0,0);
    for(const[fg,px]of lay){fg.forEach(o=>o.visible=true);const hid=[];const hide=p=>{for(const o of p.children){if(!o.visible||o.isLight||fg.includes(o))continue;let has=false;o.traverse(x=>{if(fg.includes(x))has=true});if(has)hide(o);else{o.visible=false;hid.push(o)}}};hide(scene);gl.render(scene,cam);pass(px);hid.forEach(o=>o.visible=true);fg.forEach(o=>o.visible=false)}
    every.forEach(o=>o.visible=true);scene.background=keep}
  else ctx.drawImage(gl.domElement,0,0);
  if(!CLEAN)overlay(t,i,s);
};
function overlay(t,i,s){
    if(glitch>0){const n=Math.floor(t*24);for(let j=0;j<7;j++){const y=rnd(n+j*7)*H,h=8+rnd(n*3+j)*40*W/1280,dx=(rnd(n*5+j)-.5)*90*glitch*W/1280;ctx.drawImage(gl.domElement,0,y,W,h,dx,y,W,h)}}
    const r=W/1280;ctx.textBaseline='alphabetic';ctx.shadowColor='#000';ctx.shadowBlur=6*r;ctx.fillStyle='#ff9a6a';ctx.font=`600 ${26*r}px sans-serif`;let lab=s.lab?s.lab(t):String(i+1);if(s.sub&&s.sub(t))s={...s,...s.sub(t)};ctx.fillText(lab,26*r,44*r);const w=ctx.measureText(lab).width;ctx.fillStyle='#fff';ctx.font=`${17*r}px sans-serif`;ctx.fillText(s.mm,26*r+w+14*r,43*r);const m=Math.floor(t/60);ctx.textAlign='right';ctx.fillText(m+':'+(t-m*60).toFixed(1).padStart(4,'0'),W-26*r,43*r);ctx.textAlign='center';ctx.font=`${22*r}px sans-serif`;if(s.ly)ctx.fillText(s.ly,W/2,H-28*r);ctx.textAlign='left';ctx.shadowBlur=0}
// both versions of one frame: clean for the video model, labelled for people
window.both=function(t){const g=()=>out.toDataURL('image/jpeg',.93).split(',')[1];CLEAN=true;window.seek(t);const a=g();if(t>=T0[34]){CLEAN=false;window.seek(t)}else{const i=idx(t);overlay(t,i,X[i])}CLEAN=NOLABEL;return[a,g()]};
window.SHOTS=T0;window.DURATION=DUR;window.seek(0);window.READY=true;
if(!window.PREVIS&&!q.has('hold')){const s=performance.now();(function f(){window.seek(((performance.now()-s)/1000)%DUR);requestAnimationFrame(f)})()}
