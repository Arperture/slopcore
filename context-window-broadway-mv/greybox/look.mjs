// node look.mjs out.jpg cols w t1 t2 ...  -> contact sheet of labelled frames
import {createServer} from 'node:http';import {readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';import {execFileSync} from 'node:child_process';import {createRequire} from 'node:module';
const {chromium}=createRequire('/tmp/w/gb/x.js')('playwright-core');const [,,out,cols,w,...ts]=process.argv;const W=+w,H=Math.round(W*9/16);
const srv=createServer((q,r)=>{try{const p=q.url.split('?')[0];r.setHeader('content-type',p.endsWith('.js')?'text/javascript':'text/html');r.end(readFileSync('/tmp/w/gb'+p))}catch{r.statusCode=404;r.end()}}).listen(0);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader','--use-gl=angle']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.stack||e.message));p.on('console',m=>/error/i.test(m.type())&&console.log(m.text()));
await p.route(/three@[^/]+\/(.+)$/,r=>r.fulfill({body:readFileSync('/tmp/w/gb/node_modules/three/'+/three@[^/]+\/(.+)$/.exec(r.request().url())[1]),contentType:'text/javascript'}));
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?hold&w=${W}&h=${H}`);await p.waitForFunction('window.READY===true',null,{timeout:60000}).catch(e=>{console.log('not ready');process.exit(1)});
const d='/tmp/w/gb/.s'+process.pid;mkdirSync(d);const t0=Date.now();let i=0;for(const t of ts){const u=await p.evaluate(t=>{seek(t);return document.querySelector('#c').toDataURL('image/jpeg',.88)},+t);writeFileSync(`${d}/${String(i++).padStart(3,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))}
console.log(((Date.now()-t0)/ts.length).toFixed(0),'ms/frame');await b.close();srv.close();
execFileSync('ffmpeg',['-y','-loglevel','error','-i',`${d}/%03d.jpg`,'-vf',`tile=${cols}x${Math.ceil(ts.length/cols)}:padding=6`,'-frames:v','1','-update','1',out]);rmSync(d,{recursive:true})
