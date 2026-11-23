// stills.mjs <name> <times in seconds, comma-separated> [cols] [composition] [scale] : renders QA stills at song times and tiles them.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path';
const [name, timesArg, colsArg, compArg, scaleArg] = process.argv.slice(2);
const times = timesArg.split(',').map(Number), cols = Number(colsArg ?? 5);
const exe = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const dir = path.resolve(`../renders/tmp/${name}`); fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
const bdir = path.resolve('../renders/tmp/bundle-' + name);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), outDir: bdir, publicDir: path.resolve('public')});
const browser = await openBrowser('chrome', {browserExecutable: exe, chromiumOptions: {gl: 'swangle'}});
const composition = await selectComposition({serveUrl, id: compArg ?? 'Window', puppeteerInstance: browser, browserExecutable: exe});
let i = 0;
for (const t of times) {
  const out = path.join(dir, `${String(i++).padStart(3, '0')}_${t}.jpg`);
  try { await renderStill({composition, serveUrl, output: out, frame: Math.round(t * 30), scale: Number(scaleArg ?? 0.4), imageFormat: 'jpeg', jpegQuality: 85, puppeteerInstance: browser, browserExecutable: exe, timeoutInMilliseconds: 90000}); }
  catch (e) { console.error(`t=${t} FAILED: ${String(e.message).slice(0, 500)}`); }
}
await browser.close({silent: true});
const n = fs.readdirSync(dir).length, rows = Math.ceil(n / cols);
if (n) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-pattern_type', 'glob', '-i', `${dir}/*.jpg`, '-vf', `tile=${cols}x${rows}:padding=6:color=white`, '-q:v', '3', path.resolve(`../renders/qa/${name}.jpg`)]);
console.log(`${n}/${times.length} stills -> renders/qa/${name}.jpg`);
fs.rmSync(bdir, {recursive: true, force: true});
