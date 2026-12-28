// Thumbnails and Short covers. Usage: node thumbs.js SRC_DIR OUT_DIR (SRC_DIR holds the source frames and fonts, see final/README.md)
const {chromium}=require('playwright'),fs=require('fs');const [,,S,O]=process.argv;
const b=(f)=>`data:${f.endsWith('ttf')?'font/ttf':f.endsWith('woff2')?'font/woff2':'image/png'};base64,`+fs.readFileSync(`${S}/${f}`).toString('base64');
const css=`@font-face{font-family:L;src:url(${b('Limelight-Regular.ttf')})}*{margin:0;box-sizing:border-box}body{position:relative;overflow:hidden;background:#000;font-family:L;color:#fff6e8}
.abs{position:absolute;inset:0}.t{position:absolute;line-height:.98;text-shadow:0 0 26px #000c,0 5px 0 #000a}.o{color:#ff8a4f;text-shadow:0 0 34px #d9775799,0 5px 0 #000a}`;
// Marquee bulbs round the frame, leaving out the corner where YouTube prints the length.
const bulbs=(w,h,m,gap,r,skip)=>{let s='';const put=(x,y,i)=>{if(!skip||!skip(x,y))s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${i%2?'#ffb27d':'#fff0d6'}"/>`};
 const nx=Math.round((w-2*m)/gap),ny=Math.round((h-2*m)/gap);for(let i=0;i<=nx;i++){const x=m+(w-2*m)*i/nx;put(x,m,i);put(x,h-m,i)}for(let i=1;i<ny;i++){const y=m+(h-2*m)*i/ny;put(m,y,i);put(w-m,y,i)}
 return `<svg class="abs" width="${w}" height="${h}" style="filter:drop-shadow(0 0 7px #ff8a4f) drop-shadow(0 0 16px #d97757)">${s}</svg>`};
const J=[];
J.push(['thumb-16x9-a-ai-goes-broadway',1280,720,`<img src="${b('a.png')}" style="position:absolute;width:1800px;left:40px;top:-150px"><div class="abs" style="background:linear-gradient(90deg,#0a0402f2 0,#0a0402d0 34%,#0a040200 60%)"></div>
<div class="t" style="left:72px;top:140px;font-size:150px">AI<br>GOES<br><span class="o" style="font-size:122px">BROADWAY</span></div>${bulbs(1280,720,26,42,8,(x,y)=>x>1080&&y>600)}`]);
const pan=(f,i,w,x,y)=>`<div style="position:absolute;left:${i*430}px;top:0;width:420px;height:720px;overflow:hidden"><img src="${b(f)}" style="position:absolute;width:${w}px;left:${x}px;top:${y}px"></div>`;
J.push(['thumb-16x9-b-three-acts-no-memory',1280,720,pan('p1.png',0,1750,-745,-40)+pan('p2.png',1,1500,-505,-10)+pan('p3.png',2,1240,-425,-10)+`<div class="abs" style="background:linear-gradient(180deg,#0000 52%,#0a0402e8 78%)"></div>
<div class="t" style="left:0;width:1280px;text-align:center;top:535px;font-size:112px;white-space:nowrap">3 ACTS. <span class="o">NO MEMORY.</span></div>`]);
// The 2% Left variant: same background, orange Anton instead of Limelight.
J.push(['thumb-16x9-c-2-percent-left',1280,720,`<style>@font-face{font-family:A;src:url(${b('Anton-Regular.woff2')})}</style>`+pan('p1.png',0,1750,-745,-40)+pan('p2.png',1,1500,-505,-10)+pan('p3.png',2,1240,-425,-10)+`<div class="abs" style="background:linear-gradient(180deg,#0000 52%,#0a0402e8 78%)"></div>
<div class="t o" style="font-family:A;left:0;width:1280px;text-align:center;top:438px;line-height:1;font-size:236px;letter-spacing:4px;white-space:nowrap;-webkit-text-stroke:14px #0a0402;paint-order:stroke fill">2% Left</div>`]);
const V=(n,f,a,c,fs,y=1210)=>J.push([n,1080,1920,`<img src="${b(f)}" class="abs"><div class="abs" style="background:linear-gradient(180deg,#0000 48%,#0a0402d8 72%,#0a0402e8)"></div><div class="t" style="left:0;width:1080px;text-align:center;top:${y}px;font-size:${fs}px">${a}<br><span class="o">${c}</span></div>${bulbs(1080,1920,34,54,10)}`]);
V('cover-9x16-full','v0.png','AI GOES','BROADWAY',150);V('cover-short-1','v1.png','SHE HEARD','EVERYTHING',136);V('cover-short-2','v2.png','YOUR','FAVORITE SONG',112,1290);V('cover-short-3','v3.png','RUNNING OUT','OF ROOM',122);V('cover-short-4','v4.png','HI.','IT’S ME.',190,1190);
(async()=>{const br=await chromium.launch();for(const [n,w,h,html] of J){const p=await br.newPage({viewport:{width:w,height:h}});await p.setContent(`<style>${css}body{width:${w}px;height:${h}px}</style>${html}`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`${O}/${n}.jpg`,type:'jpeg',quality:93});await p.close()}await br.close()})();
