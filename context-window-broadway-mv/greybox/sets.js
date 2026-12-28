// Every set, built once at the origin and switched on per shot.
import {T,mat,add,box,cyl,sph,ico,plane,grp,bar,rnd,seg,outBack,figure} from './kit.js';
export const scene=new T.Scene();
export const S={};const set=n=>S[n]=grp(scene);
export const hemi=new T.HemisphereLight('#ffffff','#8a8a99',1),sun=new T.DirectionalLight('#ffffff',1),spot=new T.SpotLight('#ffffff',0,0,.3,.4,0),glow=new T.PointLight('#ffb060',0,0,1.4);
sun.position.set(4,8,6);scene.add(hemi,sun,sun.target,spot,spot.target,glow);

// ---------- piano (she sits at the origin facing +X)
{const g=set('piano'),k='#23232b';
 const sh=new T.Shape();sh.moveTo(0,-.74);sh.lineTo(.55,-.74);sh.lineTo(1.95,-.74);sh.bezierCurveTo(2.15,-.7,2.12,-.3,1.8,-.15);sh.bezierCurveTo(1.3,.1,1.2,.72,.5,.74);sh.lineTo(0,.74);sh.closePath();
 const body=add(g,new T.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false,curveSegments:16}),mat(k,{two:1}),.55,.98,0);body.rotation.x=Math.PI/2;
 const strings=add(g,new T.ShapeGeometry(sh),mat('#b98238',{two:1}),.62,.985,0);strings.rotation.x=Math.PI/2;strings.scale.set(.93,.93,1);
 const lid=add(g,new T.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false}),mat('#33333d',{two:1}),0,0,0);const lg=grp(g,.55,1.0,-.74);lid.position.set(0,0,.74);lid.rotation.x=Math.PI/2;lg.add(lid);lg.rotation.x=-.72;
 bar(g,[1.0,1.0,.55],[1.0,1.86,.18],.012,'#666');
 box(g,.3,.12,1.46,k,.45,.68,0);box(g,.17,.025,1.24,'#f2f2ee',.4,.755,0);for(let i=0;i<34;i++)if(![2,6].includes(i%7))box(g,.1,.02,.02,'#111',.44,.775,-.6+i*.0355);
 for(const[x,z]of[[.7,-.6],[.7,.6],[2.2,-.55]])cyl(g,.05,.035,.68,k,x,.34,z);
 const st=S.stand=box(g,.02,.24,.6,'#f4efdc',.8,1.11,0);st.rotation.z=-.3;
 bar(g,[.95,1,-.5],[.95,1.5,-.5],.01,'#999');bar(g,[.95,1.5,-.5],[.78,1.55,-.42],.01,'#999');S.lamp=box(g,.1,.05,.16,mat('#ffd58a',{glow:1}),.75,1.53,-.4);
 box(g,.36,.08,.7,'#4a4a55',-.02,.44,0);for(const[x,z]of[[-.16,-.3],[-.16,.3],[.12,-.3],[.12,.3]])box(g,.04,.42,.04,'#333',x,.2,z);
 S.darkFloor=add(scene,new T.CircleGeometry(40,48),mat('#1d2230'),0,-.005,0);S.darkFloor.rotation.x=-Math.PI/2;
 // sparks forming a tree
 const N=260,tr=[];const branch=(p,d,l,n)=>{for(let i=0;i<=8;i++)tr.push([p[0]+d[0]*l*i/8,p[1]+d[1]*l*i/8,p[2]+d[2]*l*i/8]);if(!n)return;const e=[p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l];for(const a of[-.65,.05,.6]){const c=Math.cos(a),s=Math.sin(a);branch(e,[d[0]*c-d[1]*s,d[0]*s+d[1]*c,d[2]+(rnd(l*99+a)-.5)*.5],l*.66,n-1)}};
 branch([1.25,1.35,-.1],[0,1,0],.62,3);
 S.sparks=new T.InstancedMesh(new T.OctahedronGeometry(.018),new T.MeshBasicMaterial(),Math.min(360,tr.length));S.tree=tr;const cs=['#ff9ad0','#7fe7ff','#b7ff9a','#ffd58a'];for(let i=0;i<S.sparks.count;i++)S.sparks.setColorAt(i,new T.Color(cs[i%4]));S.sparks.frustumCulled=false;scene.add(S.sparks)}

// ---------- Technicolor park diorama: x -9..9, z -11..5
{const g=set('park');S.grow=[];const reg=(o,x,z)=>{S.grow.push({o,x,z});return o};
 for(let i=0;i<9;i++)for(let j=0;j<8;j++){const x=-8+i*2,z=-10+j*2,q=reg(grp(g,x,0,z),x,z);box(q,2,.1,2,(i+j)%2?'#58b04a':'#61ba52',0,-.05,0)}
 for(let i=0;i<18;i++){const x=-8.5+i,q=reg(grp(g,x,0,-11),x,-9),h=9;box(q,1,h,.1,mat('#5fb9ec',{glow:1}),0,h/2,0);box(q,1,2+Math.sin(i*.8)*.5,.12,mat('#3f8f58',{glow:1}),0,1,.05);if(i%6===2)for(const d of[0,1])box(q,1,.7-d*.2,.12,mat('#ffffff',{glow:1}),0,5.6+d*.45,.04)}
 for(let i=0;i<26;i++){const u=i/25,x=-7+u*13,z=2.2-Math.sin(u*2.6)*1.0-(u<.35?(.35-u)*14:0);const q=reg(grp(g,x,0,z),x,z);const s=cyl(q,.72,.72,.03,'#d9c19a',0,.012+i*.0004,0,9);s.rotation.y=i}
 S.trees=[];const tree=(x,z,s)=>{const q=reg(grp(g,x,0,z),x,z);S.trees.push({o:q,x,z,s});cyl(q,.13*s,.22*s,2.2*s,'#7a4a2a',0,1.1*s,0);for(const[a,b,c,r]of[[0,2.9,0,1.0],[-.8,2.5,.1,.75],[.85,2.6,-.1,.8],[.2,3.4,.2,.75],[-.4,3.2,-.4,.7]])ico(q,r,r>.8?'#ff9fc4':'#ff86b4',a*s,b*s,c*s).scale.setScalar(s)};
 tree(4.4,-2.2,1.35);tree(-5.6,-4.5,1.1);tree(-1.6,-9.3,.9);tree(6.6,-7,1.1);tree(1.9,-9.6,.85);tree(-8,-8.5,1);
 const wat=reg(grp(g,-1,0,-7.6),-1,-7.6);box(wat,13,.04,1.5,'#3aa0c8',1,.01,0);
 const br=reg(grp(g,-2.6,0,-6.6),-2.6,-6.6);for(let i=0;i<9;i++){const u=(i-4)/4,y=.5*(1-u*u);box(br,.42,.08,1.5,'#e9e4d8',u*1.7,y,0);for(const z of[-.72,.72]){box(br,.06,.75,.06,'#ffffff',u*1.7,y+.4,z);const r=box(br,.46,.07,.07,'#ffffff',u*1.7,y+.78,z);r.rotation.z=-u*.5}}
 const bush=(x,z,c)=>{const q=reg(grp(g,x,0,z),x,z);ico(q,.55,'#2f7a3c',0,.3,0);for(let i=0;i<6;i++)sph(q,.1,c,Math.cos(i)*.45,.35+.2*rnd(i),Math.sin(i)*.45)};
 bush(-4.6,2.6,'#ffc0d8');bush(-3.9,3.4,'#ff7aa8');bush(5.6,-.2,'#ffe25a');bush(-6.4,-1.5,'#ffe25a');bush(1.2,-6.2,'#ff5a5a');bush(3.4,-6.6,'#fff0f0');
 S.bench=reg(grp(g,2.3,0,0),2.3,0);const w='#fbfbf6';for(let i=0;i<4;i++)box(S.bench,2,.05,.1,w,0,.45,-.18+i*.13);for(let i=0;i<3;i++)box(S.bench,2,.1,.04,w,0,.6+i*.15,-.3);for(const x of[-.85,.85]){box(S.bench,.07,.45,.45,w,x,.22,0);box(S.bench,.07,.5,.05,w,x,.7,-.33)}
 S.frame=grp(g);const o=[-9,-.1,-11.1],e=[9,9,5];for(const y of[0,1])for(const z of[0,1])bar(S.frame,[o[0],y?e[1]:o[1],z?e[2]:o[2]],[e[0],y?e[1]:o[1],z?e[2]:o[2]],.07,mat('#ffb25a',{glow:1}));for(const x of[0,1])for(const z of[0,1])bar(S.frame,[x?e[0]:o[0],o[1],z?e[2]:o[2]],[x?e[0]:o[0],e[1],z?e[2]:o[2]],.07,mat('#ffb25a',{glow:1}));for(const x of[0,1])for(const y of[0,1])bar(S.frame,[x?e[0]:o[0],y?e[1]:o[1],o[2]],[x?e[0]:o[0],y?e[1]:o[1],e[2]],.07,mat('#ffb25a',{glow:1}));
 S.wallL=grp(scene);S.wallR=grp(scene);for(const q of[S.wallL,S.wallR]){box(q,.12,5,3,mat('#bfefff',{glow:1,op:.4}),0,2.4,0);for(const z of[-1.5,1.5])box(q,.13,5,.03,mat('#ffe2a0',{glow:1}),0,2.4,z)}
 S.bits=new T.InstancedMesh(new T.BoxGeometry(.05,.05,.05),new T.MeshBasicMaterial(),360);S.bits.frustumCulled=false;scene.add(S.bits)}
// ---------- one-take park: the lawn and sky carry on past the diorama, and every tree has a twin made of lights
{const g=set('parkExt');S.growX=[];const reg=(o,x,z)=>{S.growX.push({o,x,z});return o};
 for(let i=0;i<20;i++)for(let j=0;j<10;j++){const x=-22+i*2,z=-10+j*2;if(x>=-8&&x<=8&&z<=4)continue;const q=reg(grp(g,x,0,z),x,z);box(q,2,.1,2,(i+j)%2?'#58b04a':'#61ba52',0,-.05,0)}
 for(let i=-14;i<27;i++){if(i>=0&&i<18)continue;const x=-8.5+i,q=reg(grp(g,x,0,-11),x,-9),h=9;box(q,1,h,.1,mat('#5fb9ec',{glow:1}),0,h/2,0);box(q,1,2+Math.sin(i*.8)*.5,.12,mat('#3f8f58',{glow:1}),0,1,.05);if((i+18)%6===2)for(const d of[0,1])box(q,1,.7-d*.2,.12,mat('#ffffff',{glow:1}),0,5.6+d*.45,.04)}
 S.treesX=[];for(const[x,z,s]of[[-10.6,-5.6,1.15],[-13.5,-9.2,1],[9.8,-8.8,1]]){const q=reg(grp(g,x,0,z),x,z);S.treesX.push({o:q,x,z,s});cyl(q,.13*s,.22*s,2.2*s,'#7a4a2a',0,1.1*s,0);for(const[a,b,c,r]of[[0,2.9,0,1.0],[-.8,2.5,.1,.75],[.85,2.6,-.1,.8],[.2,3.4,.2,.75],[-.4,3.2,-.4,.7]])ico(q,r,r>.8?'#ff9fc4':'#ff86b4',a*s,b*s,c*s).scale.setScalar(s)}
 const pts=[];const branch=(p,d,l,n,k,s)=>{for(let i=0;i<=8;i++)pts.push([p[0]+d[0]*l*i/8,p[1]+d[1]*l*i/8,p[2]+d[2]*l*i/8,k,s]);if(!n)return;const e=[p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l];for(const a of[-.65,.05,.6]){const c=Math.cos(a),q=Math.sin(a);branch(e,[d[0]*c-d[1]*q,d[0]*q+d[1]*c,d[2]+(rnd(l*99+a+k)-.5)*.5],l*.68,n-1,k,s)}};
 S.allTrees=[...S.trees,...S.treesX].sort((a,b)=>Math.hypot(a.x+4.2,a.z+1)-Math.hypot(b.x+4.2,b.z+1));
 S.allTrees.forEach((t,k)=>branch([t.x,.05,t.z],[0,1,0],1.32*t.s,3,k,t.s));S.lpts=pts;
 S.lights=new T.InstancedMesh(new T.OctahedronGeometry(.034),new T.MeshBasicMaterial(),pts.length);const cs=['#ff9ad0','#7fe7ff','#b7ff9a','#ffd58a'];for(let i=0;i<pts.length;i++)S.lights.setColorAt(i,new T.Color(cs[i%4]));S.lights.frustumCulled=false;scene.add(S.lights)}
// ---------- the park seen along the bench, looking left (only the 0:38 profile shot sees this side)
{const g=set('parkSide');for(let i=0;i<30;i++){const z=-14+i;box(g,.1,9,1,mat('#5fb9ec',{glow:1}),-21,4.5,z);box(g,.12,2.3+Math.sin(i*.8)*.4,1,mat('#3f8f58',{glow:1}),-20.9,1.1,z)}
 for(let i=0;i<14;i++)for(let j=0;j<3;j++){const x=-22+i*2,z=10+j*2;box(g,2,.1,2,(i+j)%2?'#58b04a':'#61ba52',x,-.05,z)}
 for(const[x,z,s]of[[-12,3.4,1.2],[-7.5,6.2,1.05],[-15,-2.6,1.1]]){const q=grp(g,x,0,z);cyl(q,.13*s,.22*s,2.2*s,'#7a4a2a',0,1.1*s,0);for(const[a,b,c,r]of[[0,2.9,0,1.0],[-.8,2.5,.1,.75],[.85,2.6,-.1,.8],[.2,3.4,.2,.75],[-.4,3.2,-.4,.7]])ico(q,r,r>.8?'#ff9fc4':'#ff86b4',a*s,b*s,c*s).scale.setScalar(s)}}
export function growPark(front,cut=-99){for(const{o,x,z}of S.grow){const d=Math.hypot(x+3.4,z)*.9,u=front===Infinity?1:outBack(seg(front-d,0,2.2));o.scale.setScalar(x<cut?1e-4:Math.max(1e-4,u))}}

// ---------- the real park at night (he faces -Z on the bench at the origin)
{const g=set('night');const gr=add(g,new T.CircleGeometry(150,48),mat('#4b4a3a'),0,-.01,0);gr.rotation.x=-Math.PI/2;
 const path=(a,b,w)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),m=box(g,L,.02,w,'#6d7686',(a[0]+b[0])/2,.005,(a[1]+b[1])/2);m.rotation.y=-Math.atan2(dz,dx)};
 path([-40,6],[-6,-2.2],2.4);path([-6.6,-2.2],[8,-2.2],2.4);path([7,-2.4],[34,-20],2.4);path([-4,-2.4],[-22,-34],2.2);path([10,-4],[-10,-40],2.2);path([12,-5],[40,8],2.2);
 const w='#6a4426';for(let i=0;i<4;i++)box(g,2,.05,.1,w,0,.45,-.2+i*.13);for(let i=0;i<3;i++)box(g,2,.1,.04,w,0,.6+i*.15,.3);for(const x of[-.85,.85]){box(g,.07,.45,.45,'#222',x,.22,0);box(g,.07,.5,.05,'#222',x,.7,.33)}
 const tree=(x,z,s)=>{const q=grp(g,x,0,z);q.scale.setScalar(s);bar(q,[0,0,0],[0,2.6,0],.17,'#3a2c26');for(let i=0;i<7;i++){const a=i*2.4,y=1.8+i*.16,r=1.5+rnd(i+x)*.8,e=[Math.cos(a)*r,y+1.6,Math.sin(a)*r];bar(q,[0,y,0],e,.06,'#3a2c26');for(const k of[-.5,.5])bar(q,e,[e[0]*1.35+k,e[1]+.8,e[2]*1.35-k],.03,'#3a2c26')}};
 tree(-5,-7,1.3);tree(7,-9,1.4);tree(-13,-3,1.3);tree(13,2,1.4);tree(-9,-18,1.5);tree(4,-22,1.4);tree(20,-13,1.5);tree(-22,-16,1.4);tree(-3.4,-15,1.2);tree(16,-30,1.5);tree(-7,8,1.2);tree(9,9,1.2);
 S.lampsN=[];for(const[x,z]of[[-3.6,-4],[9,-6.5],[-15,1.5],[-13,-24],[20,-9]]){cyl(g,.05,.07,3.6,'#20222a',x,1.8,z);sph(g,.2,mat('#ffdf9a',{glow:1}),x,3.7,z);const d=add(g,new T.CircleGeometry(2.6,24),mat('#ffdf9a',{glow:1,op:.14}),x,.02,z);d.rotation.x=-Math.PI/2}
 for(let i=0;i<18;i++){const h=9+rnd(i)*12;box(g,7,h,6,i%2?'#23283a':'#2b3044',-68+i*8,h/2,-70);for(let k=0;k<5;k++)box(g,.8,1.1,.1,mat('#ffcf80',{glow:1}),-70+i*8+rnd(i*9+k)*4.5,2+rnd(i*7+k)*(h-4),-66.9)}
 S.phone=grp(scene,.13,1.02,-.44);S.phone.rotation.x=-.0;box(S.phone,.078,.162,.009,'#0b0b0e',0,0,-.006);
 S.phoneC=document.createElement('canvas');S.phoneT=new T.CanvasTexture(S.phoneC);S.phoneT.colorSpace=T.SRGBColorSpace;S.phoneScr=add(S.phone,new T.PlaneGeometry(.072,.152),new T.MeshBasicMaterial({map:S.phoneT}),0,0,.0)}
// rain
{const N=900,p=new Float32Array(N*6);S.rainG=new T.BufferGeometry();S.rainG.setAttribute('position',new T.BufferAttribute(p,3));S.rain=new T.LineSegments(S.rainG,new T.LineBasicMaterial({color:'#c4cedd',transparent:true,opacity:.55}));S.rain.frustumCulled=false;scene.add(S.rain)}
export function rain(t,cx,cy,cz,W,H,L,frac=1){const a=S.rainG.attributes.position;S.rain.visible=true;for(let i=0;i<900;i++){const on=i<900*frac,x=cx+(rnd(i)-.5)*W,z=cz+(rnd(i+5000)-.5)*W,y=on?cy+H/2-(((rnd(i+9000)*H+t*H*1.1)%H)):-99;a.setXYZ(i*2,x,y,z);a.setXYZ(i*2+1,x+L*.08,y+L,z)}a.needsUpdate=true}

// ---------- noir bar
{const g=set('bar');box(g,14,.1,12,'#4d4d4d',0,-.05,0);for(let i=0;i<14;i++)box(g,.02,.012,12,'#3a3a3a',-6.5+i,.002,0);
 box(g,14,4,.2,'#7d7d7d',0,2,-4);box(g,14,1.1,.24,'#4a4a4a',0,.55,-3.98);
 for(const x of[-2.0,-.1]){box(g,1.0,1.7,.1,'#2c2c2c',x,1.9,-3.86);for(let i=0;i<13;i++)box(g,.86,.07,.05,mat('#e8e8e8',{glow:1}),x,1.18+i*.12,-3.78)}
 const j=grp(g,-2.35,0,-1.9);j.rotation.y=.35;box(j,.95,1.05,.6,'#2a2a2a',0,.52,0);const top=cyl(j,.475,.475,.6,'#2a2a2a',0,1.05,0);top.rotation.x=Math.PI/2;for(const x of[-.38,.38])box(j,.1,1.05,.03,mat('#ffffff',{glow:1}),x,.55,.31);const ring=add(j,new T.TorusGeometry(.38,.05,8,24,Math.PI),mat('#ffffff',{glow:1}),0,1.07,.31);box(j,.5,.35,.03,'#9a9a9a',0,.92,.31);sph(j,.17,mat('#cccccc',{glow:1}),0,.45,.26);
 S.counter=grp(g,2.7,0,-1.7);box(S.counter,2.6,1.02,.7,'#383838',.2,.51,0);box(S.counter,2.8,.07,.9,'#a0a0a0',.2,1.05,0);box(S.counter,.7,1.02,2.2,'#383838',1.4,.51,-1);for(const x of[-.7,.1,.9]){cyl(S.counter,.2,.2,.08,'#5e5e5e',x,.74,.85);cyl(S.counter,.03,.16,.72,'#222',x,.36,.85)}for(let i=0;i<5;i++)cyl(S.counter,.05,.05,.28,i%2?'#ddd':'#888',-.6+i*.35,1.22,-.15);
 for(const[x,z]of[[-.9,-3],[.7,-3.1]]){cyl(g,.38,.38,.04,'#6a6a6a',x,.74,z);cyl(g,.04,.2,.74,'#333',x,.37,z)}
 const l=grp(g,1.0,0,-.9);bar(l,[0,2.75,0],[0,4.2,0],.012,'#222');cyl(l,.08,.36,.2,'#bcbcbc',0,2.65,0);sph(l,.1,mat('#ffffff',{glow:1}),0,2.55,0);
 S.exitWall=grp(g,1.95,0,0);const q=S.exitWall;box(q,.16,4,3.4,'#6e6e6e',0,2,-2.3);box(q,.16,1.6,1.3,'#6e6e6e',0,3.2,.05);box(q,.16,4,2.6,'#6e6e6e',0,2,2.0);for(const z of[-.6,.7])box(q,.22,2.4,.08,'#1c1c1c',0,1.2,z);
 S.barDoor=grp(q,.05,0,-.56);box(S.barDoor,.06,2.35,1.2,'#2b2b2b',0,1.18,.6);box(S.barDoor,.07,1.1,.8,mat('#9fa6ad',{glow:1}),0,1.55,.6);
 box(q,.1,5,9,'#555',4,2.5,0);cyl(q,.04,.05,3,'#111',1.7,1.5,-.9);sph(q,.16,mat('#ffffff',{glow:1}),1.7,3.0,-.9);box(q,4,.05,9,'#3c4046',2,-.02,0)}

// ---------- noir street: bar front at z=0 facing +Z, right-hand row at z=4 from x=7
{const g=set('street');box(g,120,.1,60,'#3d4148',0,-.1,10);for(let i=0;i<30;i++)box(g,120,.01,.04,'#30343a',0,-.045,2.2+i*.7);
 const win=(p,x,y,z,lit)=>{box(p,1.0,1.7,.08,'#1f1f1f',x,y,z);for(let i=0;i<9;i++)box(p,.82,.11,.05,mat(lit?'#e6e6e6':'#4c5056',{glow:1}),x,y-.68+i*.17,z+.05)};
 S.front=grp(g);const F=S.front;box(F,7,.18,2.2,'#6b6f75',0,-.01,1.1);
 box(F,2.85,3.2,.5,'#6a6a6a',-2.08,1.6,-.25);box(F,2.85,3.2,.5,'#6a6a6a',2.08,1.6,-.25);box(F,7,4,.5,'#6a6a6a',0,5.0,-.25);box(F,1.3,.9,.5,'#6a6a6a',0,2.8,-.25);box(F,7.3,.25,.7,'#8a8a8a',0,3.45,-.2);win(F,-2.1,1.75,.03,1);win(F,2.1,1.75,.03,1);for(const x of[-2.2,0,2.2])win(F,x,5,.03,x===0);
 box(F,1.3,2.4,.06,mat('#c9c9c9',{glow:1}),0,1.2,-1.2);S.stDoor=grp(F,.63,0,-.45);box(S.stDoor,.06,2.35,1.2,'#262626',0,1.18,-.6);box(F,.3,.4,.3,mat('#ffffff',{glow:1}),0,2.75,.25);box(F,1.7,.14,.6,'#7b7f85',0,.14,.35);
 const flat=(p,x0,x1,z)=>{const w=x1-x0;box(p,w,9,.4,'#565656',(x0+x1)/2,4.5,z-.2);for(let x=x0+1.2;x<x1-.6;x+=2.3)for(const y of[1.8,5])win(p,x,y,z+.03,rnd(x*3+y)>.72);for(let x=x0+2.3;x<x1-1;x+=4.6){box(p,2.4,.08,1,'#232323',x,3.6,z+.5);box(p,2.4,.05,.05,'#232323',x,4.5,z+1);bar(p,[x-1,3.6,z+1],[x+1,6.4,z+.5],.04,'#232323')}};
 S.sideL=grp(g);flat(S.sideL,-15,-4.2,-1.4);S.sideR=grp(g);flat(S.sideR,4.2,15,-1.4);for(const q of[[S.sideL,-4.4],[S.sideR,4.4]])for(const k of[0,3,6])bar(q[0],[q[1]+Math.sign(q[1])*k,6,-1.9],[q[1]+Math.sign(q[1])*k,0,-4],.05,'#b98a50');
 S.row=grp(g);flat(S.row,7,48,4);box(S.row,42,.18,1.9,'#6b6f75',28,-.01,4.9);for(const x of[9.5,17,25,34]){cyl(S.row,.05,.09,3.3,'#17181a',x,1.65,5.6);box(S.row,.32,.45,.32,mat('#ffffff',{glow:1}),x,3.45,5.6)}
 const far=grp(g);box(far,1,10,30,'#4a4a4a',52,5,12);
 S.back=grp(g);box(S.back,40,14,.2,'#2a1a14',0,7,-12);for(const x of[-9,-7,-5.6,5.6,7,9])bar(S.back,[x,0,-7],[x,14,-7],.04,'#c8a06a');for(const x of[-10,-8,-6.3,6.3,8,10])box(S.back,.5,.5,.4,mat('#ff7a2a',{glow:1}),x,5.5+rnd(x)*2,-8);
 S.car=grp(scene);const c=S.car,k='#2b2f36';box(c,4.4,.62,1.7,k,0,.62,0);box(c,2.3,.62,1.5,k,-.25,1.2,0);box(c,2.32,.4,1.36,'#8b939d',-.25,1.22,0);box(c,2.0,.42,1.52,'#8b939d',-.25,1.22,0);for(const x of[-1.35,1.35])for(const z of[-.8,.8]){const w=cyl(c,.36,.36,.24,'#0e0e0e',x,.36,z);w.rotation.x=Math.PI/2}for(const z of[-.6,.6]){sph(c,.14,mat('#ffffff',{glow:1}),2.2,.75,z);box(c,.06,.26,.07,mat('#777777',{glow:1}),-2.23,.76,z*1.32)}sph(c,.13,'#2a2624',-.35,1.22,-.36);box(c,.75,.2,1.5,'#23262c',-1.8,.99,0);box(c,.05,.04,.34,'#9aa0a8',-2.2,.98,0);box(c,.05,.17,.42,'#b9bdc2',-2.23,.6,0);box(c,.16,.13,1.8,'#7d838b',-2.3,.38,0);for(const z of[-.6,.6]){const b=box(c,5.5,.012,1.15,mat('#c9c9c9',{glow:1}),5.2,.02,z);b.material=b.material.clone();b.material.transparent=true;b.material.opacity=.28}S.carDoor=grp(c,.55,.55,-.86);box(S.carDoor,1.0,.95,.06,'#50565f',-.5,.3,0)}

// ---------- tower of lit rooms
{const g=set('tower');box(g,60,.1,60,'#34383e',0,-.05,0);const im=new T.InstancedMesh(new T.BoxGeometry(1,1,.2),new T.MeshBasicMaterial(),700),d=new T.Object3D();let n=0;for(let f=0;f<34;f++){const w=17-f*.33,y=.2+f*2.6;box(g,w,.25,7,'#26282c',0,y+2.45,-13);box(g,w-.5,2.4,6,'#3b3e44',0,y+1.2,-13.3);const k=Math.max(3,Math.round(w/2.4));for(let i=0;i<k;i++){d.position.set((i-(k-1)/2)*(w/k),y+1.2,-10.2);d.scale.set(w/k*.78,1.7,1);d.updateMatrix();im.setMatrixAt(n,d.matrix);const v=.35+.6*rnd(f*13+i);im.setColorAt(n++,new T.Color(v,v,v))}}im.count=n;g.add(im);for(const s of[-1,1])box(g,5,16,22,'#4a4d52',s*10.8,8,-3).rotation.y=s*-.18}

// ---------- black-and-white TV wall for the profile shot; every picture rolls on one shared strip
{const g=set('tvwall');const c=Object.assign(document.createElement('canvas'),{width:512,height:2048}),x=c.getContext('2d');
 for(let i=0;i<8;i++){const y=i*256,v=[200,120,170,90,215,140,100,185][i],k=q=>`rgb(${q},${q},${q})`;x.fillStyle=k(v);x.fillRect(0,y,512,250);x.fillStyle=k(v>150?60:225);const b=(a,h,w,z)=>x.fillRect(a,y+h,w,z),o=(a,h,r)=>{x.beginPath();x.arc(a,y+h,r,0,7);x.fill()};
  if(i%4===0){o(215,80,28);o(290,70,28);b(190,105,50,120);b(265,95,50,130);b(230,120,60,20)}else if(i%4===1){b(200,60,112,170);x.fillStyle=k(240);o(256,80,40)}else if(i%4===2){b(110,150,290,24);b(130,170,20,60);b(360,170,20,60);o(300,80,26);b(278,104,46,60)}else{b(246,120,22,110);o(256,90,70)}x.fillStyle='#0a0a0a';x.fillRect(0,y+246,512,10)}
 S.roll=new T.CanvasTexture(c);S.roll.colorSpace=T.SRGBColorSpace;S.roll.wrapS=S.roll.wrapT=T.RepeatWrapping;const m=new T.MeshBasicMaterial({map:S.roll});
 for(let r=0;r<7;r++)for(let q=0;q<9;q++){const n=r*9+q,X=(q-4)*.62+(rnd(n)-.5)*.05,Y=.22+r*.5;box(g,.6,.48,.4,'#2a2a2a',X,Y,-1.9+(rnd(n+9)-.5)*.2);const geo=new T.PlaneGeometry(.48,.36),uv=geo.attributes.uv,k0=Math.floor(rnd(n+77)*8);for(let i=0;i<4;i++)uv.setY(i,(k0+uv.getY(i))/8);const p=new T.Mesh(geo,m);p.position.set(X,Y,-1.9+(rnd(n+9)-.5)*.2+.205);g.add(p)}
 box(g,14,.1,8,'#333',0,-.05,0)}

// ---------- the big stage: floor y=0, z -9..4.6; house from z=6
export const lampAt=x=>123.3+Math.abs(x)/1.6*.17;
{const g=set('stage'),dk='#1b1517',or='#d9561c';box(g,24,.3,14,'#2a2426',0,-.15,-2.3);box(g,24,1.4,.2,'#16100f',0,-.7,4.7);
 for(const r of[2.05,3.2,4.35]){const t=add(g,new T.TorusGeometry(r,.035,6,64),mat('#ff7a33',{glow:1}),0,.012,-.5);t.rotation.x=Math.PI/2}
 box(g,24,12,.3,or,0,6,-9);for(const s of[-1,1]){box(g,.3,12,13,'#b8440f',s*10.4,6,-2.5);for(const y of[2.9,5.8]){box(g,2.6,.14,11,dk,s*8.9,y,-3);for(let i=0;i<8;i++)bar(g,[s*7.7,y,-8+i*1.4],[s*7.7,y+.9,-8+i*1.4],.03,dk);box(g,.05,.05,11,dk,s*7.7,y+.9,-3)}for(let i=0;i<5;i++)bar(g,[s*7.7,0,-8+i*2.6],[s*7.7,9,-8+i*2.6],.07,dk)}
 S.beams=grp(g);for(let i=0;i<9;i++){const x=-6.4+i*1.6;box(g,.3,.35,.3,dk,x,8.4,-1);sph(g,.14,mat('#ffb27a',{glow:1}),x,8.2,-1);const b=cyl(S.beams,.1,1.05,9.4,mat('#ff9a55',{glow:1,op:.055}),x*.82,3.6,-1.2,14);b.rotation.z=x*.045}
 S.tvs=[];const cols=['#ff9fc4','#61ba52','#5fb9ec','#ffd23a','#f3f3f3','#ff7a33','#a98bff'];let n=0;for(let r=0;r<6;r++)for(let c=0;c<8;c++){const w=1.12,h=.88,x=(c-3.5)*1.16,y=.5+r*.92,z=-6.6; // 8 across, 6 high, all the same size, no gaps, the same in every shot of act 3
  box(g,w,h,.7,'#2e2b30',x,y,z);const s=plane(g,w*.82,h*.78,new T.MeshBasicMaterial({color:cols[n%7]}),x,y,z+.36);S.tvs.push({s,r,c,n,col:cols[Math.floor(rnd(n+7)*7)]});n++}
 box(g,9.26,5.48,.1,'#1b191c',0,2.8,-6.98); // dark back of the wall, so nothing shows through between the sets
 box(g,2.6,.4,2.2,'#3a3236',0,.2,-3.4);S.riser=g.children.at(-1);
 for(const s of[-1,1])box(g,3.4,14,.8,'#7a2410',s*9.9,6,4.4);box(g,23,3.4,.8,'#7a2410',0,10.6,4.4);for(const s of[-1,1])box(g,.25,9.4,.9,'#e0a050',s*8.15,4.3,4.42);box(g,16.5,.25,.9,'#e0a050',0,8.95,4.42);
 // house
 S.house=grp(g);const H=S.house;box(H,30,.2,24,'#1c1719',0,-1.5,18);const seat=new T.InstancedMesh(new T.BoxGeometry(.5,.75,.14),mat('#8a2a1c'),900),d=new T.Object3D();let k=0;const rowS=(y,z,n)=>{for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.62;if(Math.abs(x)<.5)continue;d.position.set(x,y,z+Math.abs(x)*Math.abs(x)*-.02);d.updateMatrix();if(k<900)seat.setMatrixAt(k++,d.matrix)}};for(let r=0;r<14;r++)rowS(-1+r*.1,6.6+r*1.0,26);
 S.balc=grp(H);for(const b of[0,1,2]){const y=3+b*3;box(S.balc,26,.9,.4,'#b07a3a',0,y,20+b);for(const s of[-1,1])box(S.balc,.4,.9,13,'#b07a3a',s*12.4,y,14);for(let r=0;r<3;r++)rowS(y+.6+r*.4,21+b+r*.9,34);for(let i=0;i<9;i++)sph(S.balc,.1,mat('#ffcf8a',{glow:1}),-10+i*2.5,y,19.7+b)}box(S.balc,30,16,.3,'#3a1a14',0,6,27);seat.count=k;H.add(seat);
 S.crowd=new T.InstancedMesh(new T.SphereGeometry(.15,10,8),mat('#120d0e'),400);k=0;for(let r=0;r<14;r++)for(let i=0;i<26;i++){const x=(i-12.5)*.62;d.position.set(x+(rnd(i+r*30)-.5)*.1,-.5+r*.1+rnd(i*3+r)*.08,6.7+r);d.updateMatrix();S.crowd.setMatrixAt(k++,d.matrix)}S.crowd.count=k;H.add(S.crowd);
 S.cone=add(g,new T.CylinderGeometry(.15,1.5,9,32,1,true),new T.MeshBasicMaterial({color:'#dfe8ff',transparent:true,opacity:.1,depthWrite:false,side:T.BackSide}),0,4.5,0);S.pool=add(g,new T.CircleGeometry(1.5,40),mat('#cfd8ee',{glow:1,op:.3}),0,.02,0);S.pool.rotation.x=-Math.PI/2;
 S.fan=grp(scene,0,.75,-.5);for(let i=0;i<16;i++){const w=add(S.fan,new T.CylinderGeometry(.12,1.25,.7,3,1,true,i*Math.PI/8,Math.PI/8),mat(i%2?'#17171b':'#ff6a2b',{two:1,flat:1}),0,-.36,0)}
 // when each piece of the theatre turns up as it builds itself around her (shot 23): floor circles, lamps, floor, televisions from the middle out, scaffolding, walls, arch and house
 const scr=new Map(S.tvs.map(v=>[v.s,v]));let tv=0;
 S.pieces=g.children.map((o,i)=>{const p=o.position,k=rnd(i*3+1),type=o.geometry?.type,P=o.geometry?.parameters||{};let at=125.6,far=0;
  if(o===S.cone||o===S.pool||o===S.riser)at=Infinity;else if(o===S.beams)at=0;else if(o===S.house)at=125.5;
  else if(type==='TorusGeometry')at=123.15+(P.radius-2.05)/1.15*.22;
  else if(p.z===-1&&p.y>8)at=lampAt(p.x);
  else if(P.width===24&&P.depth===14)at=123.45;else if(P.width===24&&P.height===1.4)at=124.6;
  else if(scr.has(o)||P.depth===.7&&P.height===.88){const v=scr.get(o)||S.tvs[tv++];at=123.75+Math.hypot(v.c-3.5,(v.r-1.5)*.9)*.33+rnd(v.n+3)*.25+(scr.has(o)?.22:0);far=v.n+1}
  else if(Math.abs(p.x)>=7&&Math.abs(p.x)<9.2&&p.z<4){at=124.3+k*1.0;far=100+i}
  else if(p.z===-9||Math.abs(p.x)===10.4)at=125.05+k*.3;
  return{o,at,far,home:p.clone(),floor:P.width===24&&P.depth===14}})}

// ---------- living room
{const g=set('room');box(g,9,.1,9,'#5a4030',0,-.05,0);box(g,9,3.4,.1,'#6c6350',0,1.7,-3.1);box(g,.1,3.4,9,'#5f5746',-3.4,1.7,0);box(g,.1,3.4,9,'#5f5746',4,1.7,0);
 const w=grp(g,-1.5,1.8,-3.02);box(w,1.5,1.7,.06,mat('#31476b',{glow:1}),0,0,0);for(const x of[-.75,0,.75])box(w,.07,1.8,.1,'#cfc6b0',x,0,.03);for(const y of[-.85,0,.85])box(w,1.6,.07,.1,'#cfc6b0',0,y,.03);
 box(g,1.6,.5,.6,'#3b2a20',1.9,.25,-2.55);S.tv=grp(g,1.9,.95,-2.55);box(S.tv,1.0,.84,.5,'#8a8d92',0,0,0);box(S.tv,.8,.62,.02,'#2a2b2e',0,.06,.25);plane(S.tv,.72,.54,mat('#0c0f12',{glow:1}),0,.06,.262);
 S.tvC=document.createElement('canvas');S.tvT=new T.CanvasTexture(S.tvC);S.tvT.colorSpace=T.SRGBColorSpace;S.tvScr=add(S.tv,new T.PlaneGeometry(.72,.54),new T.MeshBasicMaterial({map:S.tvT}),0,.06,.2645);S.zap=plane(S.tv,.72,.54,mat('#ffffff',{glow:1}),0,.06,.266);for(let i=0;i<4;i++)box(S.tv,.05,.03,.02,'#222',.2+i*.07,-.34,.255);
 const s=grp(g,-1.0,0,.35);s.rotation.y=.35;box(s,2.3,.45,1,'#4e5e4c',0,.25,0);box(s,2.3,.55,.28,'#5a6c57',0,.65,.42);for(const x of[-1.1,1.1])box(s,.26,.65,1,'#5a6c57',x,.35,0);box(s,.6,.04,.34,'#a86a3c',.5,.94,.42);box(s,.6,.3,.03,'#a86a3c',.5,.8,.575);
 box(g,1.5,.06,.7,'#7a5230',1.35,.42,-.75);for(const x of[.7,2.0])for(const z of[-1.0,-.5])box(g,.06,.4,.06,'#5a3a22',x,.2,z);
 S.laptop=grp(g,1.45,.455,-.7);box(S.laptop,.34,.016,.23,'#aeb2b8',0,0,.12);for(let r=0;r<4;r++)for(let i=0;i<11;i++)box(S.laptop,.022,.004,.018,'#2a2c30',-.13+i*.026,.01,.07+r*.024);const l=grp(S.laptop,0,.005,0);l.rotation.x=-.16;box(l,.34,.23,.01,'#9a9ea4',0,.115,-.006);
 S.lapC=Object.assign(document.createElement('canvas'),{width:1024,height:676});S.lapT=new T.CanvasTexture(S.lapC);S.lapT.colorSpace=T.SRGBColorSpace;S.lapT.anisotropy=4;add(l,new T.PlaneGeometry(.322,.2126),new T.MeshBasicMaterial({map:S.lapT}),0,.117,.0);
 bar(g,[-3,0,-2.5],[-3,1.7,-2.5],.02,'#333');cyl(g,.12,.24,.28,'#b9a27a',-3,1.8,-2.5);box(g,.5,2,.9,'#3b2a20',3.6,1,-1.6);for(let i=0;i<8;i++)box(g,.1,.3,.8,['#a33','#357','#b93','#474'][i%4],3.32,.4+(i>>2)*.5+.1,-1.6)}
export function laptop(text){const x=S.lapC.getContext('2d');x.fillStyle='#1c2028';x.fillRect(0,0,1024,676);x.fillStyle='#3b4252';x.beginPath();x.roundRect(110,170,text?560:480,76,24);x.fill();x.fillStyle='#d97757';x.beginPath();x.roundRect(110,486,804,76,14);x.fill();x.fillStyle='#2a303b';x.beginPath();x.roundRect(110,580,804,56,14);x.fill();if(text){x.font='34px sans-serif';x.fillStyle='#fff';x.fillText("Hi. It's me. Tell me everything.",142,220);x.fillText('Your context is full. Please start a new chat.',150,536)}S.lapT.needsUpdate=true}

// ---------- cast
const SK='#f0c9ae';
export const C={},all=[];const cast=(n,o)=>{C[n]=figure(scene,o);all.push(C[n])};
const cl={skin:'#f6d9c6',hair:'#0d0d12',style:'bob',h:1.68};
cast('cPiano',{...cl,top:'#e9e2d2',under:'#141418',neck:'#141418',legs:'#1c1d24'});
cast('cPark',{...cl,top:'#ffd23a',fore:'#f6d9c6',belt:'#ffffff',legs:'#f6d9c6',shoe:'#ffffff',skirt:'#ffd23a',skirtLen:.62,skirtR:.5});
cast('cNoir',{...cl,skin:'#dcdcdc',top:'#6f757e',belt:'#4e535a',legs:'#2b2b2b',shoe:'#111',skirt:'#6f757e',skirtLen:.55,skirtR:.27});
cast('cGown',{...cl,top:'#17171b',belt:'#ff6a2b',neck:'#17171b',legs:'#17171b',skirt:'#17171b',skirtLen:.93,skirtR:.72,panel:'#ff6a2b',train:1});
cast('mPark',{skin:SK,hair:'#3a2a20',top:'#4b5a34',under:'#a9adb3',hood:'#a9adb3',legs:'#3d5a86',shoe:'#6b4a30',h:1.82,w:1.18});
cast('mNoir',{skin:'#cfcfcf',hair:'#1c1c1c',top:'#33363b',under:'#f0f0f0',legs:'#2c2f33',shoe:'#0c0c0c',h:1.82,w:1.18});
cast('exRed',{skin:SK,hair:'#a3431f',style:'long',top:'#e01c24',fore:SK,legs:SK,shoe:'#b0151c',skirt:'#e01c24',skirtLen:.62,skirtR:.45,h:1.7});
cast('exM',{skin:SK,hair:'#4a3020',top:'#b99b72',legs:'#b99b72',h:1.82,w:1.12});
for(const n of['mPast'])cast(n,{skin:'#cfcfcf',hair:'#1c1c1c',top:'#33363b',under:'#f0f0f0',legs:'#2c2f33',shoe:'#0c0c0c',h:1.82,w:1.18});
for(const n of['exPast'])cast(n,{skin:'#dedede',hair:'#4c4c4c',style:'long',top:'#c3c0ba',belt:'#a3a09a',legs:'#d0d0d0',shoe:'#0d0d0d',skirt:'#c3c0ba',skirtLen:.62,skirtR:.28,h:1.72});
cast('exNoir',{skin:'#dedede',hair:'#4c4c4c',style:'long',top:'#c3c0ba',belt:'#a3a09a',legs:'#d0d0d0',shoe:'#0d0d0d',skirt:'#c3c0ba',skirtLen:.62,skirtR:.28,h:1.72});
export const couples=[['#ff7d66','#79b4ee','#e8c25a'],['#b98ae6','#8f6fc4','#a3431f'],['#ffb18a','#f08f5a','#2a1a14']].map(([d,s,h],i)=>{cast('w'+i,{skin:SK,hair:h,style:i===2?'bun':'long',top:d,fore:SK,legs:SK,shoe:d,skirt:d,skirtLen:.62,skirtR:.46,h:1.68});cast('m'+i,{skin:SK,hair:'#2e2018',top:s,legs:s,h:1.8,w:1.1});return[C['w'+i],C['m'+i]]});
export const dancers=[];for(let i=0;i<24;i++){cast('d'+i,{skin:i%3?SK:'#8a5a3c',hair:'#17171b',style:'bun',top:'#2c2b33',belt:'#ff6a2b',legs:'#2c2b33',glove:'#ff6a2b',h:1.68+rnd(i)*.14});dancers.push(C['d'+i])}
S.dshadow=grp(scene);for(const d of dancers){const m=add(S.dshadow,new T.CircleGeometry(1,24),mat('#000000',{glow:1,op:.42}),0,.008,0);m.rotation.x=-Math.PI/2;d.shadow=m}

// ---------- the noir bar as one memory: a room that can go out piece by piece, and a stack of moments that scrolls up like an old chat
{const g=set('club');S.clubBits=[];const it=(at,x=0,y=0,z=0)=>{const o=grp(g,x,y,z);S.clubBits.push({o,at});return o},W=(o)=>mat('#f2f2f2',{glow:1,...o});
 let q=it(124.35);box(q,13,.1,11,'#454545',0,-.05,.4);for(let i=0;i<13;i++)box(q,.02,.012,11,'#343434',-6+i,.002,.4);
 q=it(124.0);box(q,13,4.4,.2,'#707070',0,2.2,-4.3);box(q,13,1.1,.24,'#424242',0,.55,-4.27);
 q=it(123.8);box(q,.2,4.4,9,'#5c5c5c',-6.4,2.2,.1);box(q,.2,4.4,9,'#5c5c5c',6.4,2.2,.1);
 // little stage with a curtain and a microphone
 q=it(123.4,-2.3,0,-3.1);box(q,3.0,.35,1.9,'#2d2d2d',0,.175,0);box(q,3.0,.04,.06,W(),0,.33,.96);for(let i=0;i<15;i++)cyl(q,.11,.13,3.3,i%2?'#3c3c3c':'#4b4b4b',-1.4+i*.2,2.0,-.95,10);box(q,3.2,.3,.3,'#262626',0,3.65,-.95);
 S.mic=it(120.9,-2.3,.35,-2.62);cyl(S.mic,.15,.17,.03,'#111',0,.02,0);cyl(S.mic,.012,.012,1.36,'#cfcfcf',0,.7,0,8);sph(S.mic,.045,'#e0e0e0',0,1.42,0);
 for(const[x,t]of[[.55,121.3],[4.95,121.0]]){q=it(t,x,0,-4.12);box(q,1.1,1.8,.1,'#262626',0,2.1,0);for(let i=0;i<13;i++)box(q,.94,.075,.05,W(),0,1.33+i*.128,.07)}
 // the door out
 q=it(122.9,2.75,0,-4.14);box(q,1.35,2.5,.1,'#1b1b1b',0,1.25,0);S.clubGlow=box(q,1.1,2.3,.04,W(),0,1.17,.05);S.clubDoor=grp(q,-.55,0,.09);box(S.clubDoor,1.1,2.3,.06,'#333333',.55,1.17,0);sph(S.clubDoor,.04,'#ccc',.98,1.1,.06);
 q=it(120.3,5.3,0,-1.6);box(q,.8,1.02,3.4,'#363636',0,.51,0);box(q,1.0,.07,3.6,'#9a9a9a',0,1.05,0);for(let i=0;i<6;i++)cyl(q,.05,.05,.28,i%2?'#ddd':'#888',.1,1.22,-1.3+i*.5);for(const z of[-1.1,0,1.1]){cyl(q,.2,.2,.08,'#5e5e5e',-.85,.74,z);cyl(q,.03,.16,.72,'#222',-.85,.36,z)}
 for(const[x,z,t]of[[-4.6,-.9,121.9],[-4.2,1.5,122.3],[4.4,2.0,122.6]]){q=it(t,x,0,z);cyl(q,.42,.42,.04,'#777',0,.74,0);cyl(q,.04,.22,.74,'#2c2c2c',0,.37,0);sph(q,.07,W(),0,.83,0);cyl(q,.13,.13,.4,'#4a4a4a',.62,.2,0);cyl(q,.13,.13,.4,'#4a4a4a',-.62,.2,0)}
 for(const[x,z,t]of[[1.4,-.8,123.1],[-3.4,.3,121.6],[4.4,.4,122.1]]){q=it(t,x,0,z);bar(q,[0,3.3,0],[0,4.4,0],.012,'#222');cyl(q,.08,.36,.2,'#bcbcbc',0,3.2,0);sph(q,.1,W(),0,3.1,0)}
 // moments, oldest on top
 S.moments=[0,1,2].map(()=>{const o=grp(g,1.4,0,-.8);const sh=new T.Shape(),w=1.5,h=1.15,r=.35;sh.moveTo(-w+r,-h);sh.lineTo(w-r,-h);sh.quadraticCurveTo(w,-h,w,-h+r);sh.lineTo(w,h-r);sh.quadraticCurveTo(w,h,w-r,h);sh.lineTo(-w+r,h);sh.quadraticCurveTo(-w,h,-w,h-r);sh.lineTo(-w,-h+r);sh.quadraticCurveTo(-w,-h,-w+r,-h);const m=add(o,new T.ExtrudeGeometry(sh,{depth:.09,bevelEnabled:false}),'#8d8d8d',0,.02,0);m.rotation.x=Math.PI/2;m.position.y=.03;return o});
 // theatre lamps and floor circles, exactly where the finale has them
 S.clubLamps=[];for(let i=0;i<9;i++){const x=-6.4+i*1.6,o=grp(g,x,8.4,-1);box(o,.3,.35,.3,'#1b1517');sph(o,.17,mat('#ff9a50',{glow:1}),0,-.2,0);cyl(o,.1,.9,7.6,mat('#ff8a40',{glow:1,op:.07}),-x*.18,-3.9,-.2,14).rotation.z=x*.045;S.clubLamps.push(o)}
 S.clubRings=[2.05,3.2,4.35].map(r=>{const t=add(g,new T.TorusGeometry(r,.035,6,64),mat('#ff7a33',{glow:1}),0,.012,-.5);t.rotation.x=Math.PI/2;return t})}
// the ex's face can go smooth: nobody left to remember
for(const n of['exNoir','exPast']){const f=C[n],b=f.blank=sph(f.head,.121,'#dedede',0,.165,.012);b.scale.set(.9,1.12,1.0);b.visible=false}
