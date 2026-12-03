// stills.mjs <name> "<times in seconds, comma-separated>" [cols=5] [composition=Main] [scale=0.4]
// Renders stills at song times and tiles them into renders/qa/<name>.jpg. This is the main way to check the edit:
// bundle once, render many (running several `remotion still` processes at once hangs).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path';
const [name, timesArg, colsArg, compArg, scaleArg] = process.argv.slice(2);
if (!name || !timesArg) { console.error('usage: node stills.mjs <name> "<t1,t2,...>" [cols] [composition] [scale]'); process.exit(1); }
const times = timesArg.split(',').map(Number), cols = Number(colsArg ?? 5);
const pw = '/opt/pw-browsers';
const exe = fs.existsSync(pw) ? fs.readdirSync(pw).filter((d) => d.startsWith('chromium_headless_shell-')).map((d) => `${pw}/${d}/chrome-headless-shell-linux64/chrome-headless-shell`).find((p) => fs.existsSync(p)) : undefined;
const bx = exe ? {browserExecutable: exe} : {};
const gl = exe ? {chromiumOptions: {gl: 'swangle'}} : {};
const dir = path.resolve(`renders/tmp/${name}`); fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
fs.mkdirSync(path.resolve('renders/qa'), {recursive: true});
const bdir = path.resolve('renders/tmp/bundle-' + name);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), outDir: bdir, publicDir: path.resolve('public')});
const browser = await openBrowser('chrome', {...bx, ...gl});
const composition = await selectComposition({serveUrl, id: compArg ?? 'Main', puppeteerInstance: browser, ...bx});
let i = 0;
for (const t of times) {
  const out = path.join(dir, `${String(i++).padStart(3, '0')}_${t}.jpg`);
  try { await renderStill({composition, serveUrl, output: out, frame: Math.min(composition.durationInFrames - 1, Math.round(t * composition.fps)), scale: Number(scaleArg ?? 0.4), imageFormat: 'jpeg', jpegQuality: 85, puppeteerInstance: browser, ...bx, timeoutInMilliseconds: 90000}); }
  catch (e) { console.error(`t=${t} FAILED: ${String(e.message).slice(0, 500)}`); }
}
await browser.close({silent: true});
const n = fs.readdirSync(dir).length, rows = Math.ceil(n / cols);
if (n) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-pattern_type', 'glob', '-i', `${dir}/*.jpg`, '-vf', `tile=${cols}x${rows}:padding=6:color=white`, '-q:v', '3', path.resolve(`renders/qa/${name}.jpg`)]);
console.log(`${n}/${times.length} stills -> renders/qa/${name}.jpg`);
fs.rmSync(bdir, {recursive: true, force: true});
