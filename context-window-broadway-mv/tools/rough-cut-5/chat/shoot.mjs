// node shoot.mjs OUT_DIR SCALE t1 t2 ...
import {createRequire} from 'node:module';import {mkdirSync} from 'node:fs';const {chromium}=createRequire('/tmp/gb5/x.js')('playwright-core');
const [,,out,sc,...ts]=process.argv;mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1040,height:648},deviceScaleFactor:+sc});p.on('pageerror',e=>console.log(e.message));await p.goto(new URL('chat.html',import.meta.url).href);await p.evaluate(()=>document.fonts.ready);
let i=0;for(const t of ts){await p.evaluate(t=>seek(t),+t);await p.screenshot({path:`${out}/${String(i++).padStart(4,'0')}.png`})}await b.close();
