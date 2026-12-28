// Plain stand-ins for people: smooth pieces with no face, arms or legs, so a video model takes place, size, colour and facing from them, never a pose.
import {T,grp,mat,sph,box} from './kit.js';
import {scene,all} from './sets.js';
const lathe=(par,pts,c,y=0)=>{const curve=new T.SplineCurve(pts.map(p=>new T.Vector2(...p))),m=new T.Mesh(new T.LatheGeometry(curve.getPoints(40).map(p=>new T.Vector2(Math.max(0,p.x),p.y)),40),mat(c,{two:1}));m.position.y=y;par.add(m);return m};
const shape=build=>{const f={g:grp(scene)};f.body=grp(f.g);build(f.body);
  f.reset=()=>{f.g.visible=false;f.g.position.set(0,0,0);f.g.rotation.set(0,0,0);f.body.rotation.set(0,0,0);f.body.position.set(0,0,0)};
  f.at=(x,y,z,yaw=0)=>{f.g.visible=true;f.g.position.set(x,y,z);f.g.rotation.y=yaw;return f};f.reset();all.push(f);return f};
const DRESS=[[.44,.3],[.36,.6],[.2,.93],[.15,1.02],[.19,1.25],[.17,1.4],[.06,1.47],[0,1.48]],SUIT=[[.15,.03],[.17,.5],[.18,.95],[.21,1.3],[.18,1.47],[.06,1.54],[0,1.55]];
const head=(b,y,c)=>{sph(b,.115,c,0,y,0).scale.set(.9,1.15,.95)};
const lady=shape(b=>{lathe(b,DRESS,'#ffd23a');lathe(b,[[.16,.985],[.165,1.02],[.16,1.055]],'#ffffff');lathe(b,[[.1,0],[.09,.2],[.12,.5]],'#f6d9c6');head(b,1.56,'#f6d9c6');b.children.at(-1).position.z=.035;
  const h=sph(b,.14,'#0b0b0e',0,1.61,-.04);h.scale.set(1.05,1.05,.95);box(b,.29,.2,.13,'#0b0b0e',0,1.5,-.075);box(b,.04,.1,.05,'#ff6a2b',.055,1.655,.09)});
const man=shape(b=>{const t=lathe(b,[[.2,0],[.24,.25],[.23,.45],[.12,.58],[0,.61]],'#4b5a34',.45);t.scale.z=.75;
  const l=new T.Mesh(new T.CapsuleGeometry(.13,.34,8,20),mat('#3d5a86'));l.rotation.x=Math.PI/2;l.scale.x=1.5;l.position.set(0,.55,.2);b.add(l);
  const k=new T.Mesh(new T.CapsuleGeometry(.12,.28,8,20),mat('#3d5a86'));k.scale.x=1.6;k.position.set(0,.27,.42);b.add(k);head(b,1.17,'#e8c4a8');sph(b,.125,'#3a2a20',0,1.2,-.02);b.children.at(-1).position.z=-.015;b.children.at(-2).position.z=.045});
const pair=[['#ff7d66','#79b4ee'],['#b98ae6','#8f6fc4'],['#ffb18a','#f08f5a']].map(([d,s])=>[shape(b=>{lathe(b,DRESS,d);lathe(b,[[.1,0],[.1,.4]],d);head(b,1.56,d)}),shape(b=>{lathe(b,SUIT,s);head(b,1.64,s)})]);
export const P={lady,man,pair};
