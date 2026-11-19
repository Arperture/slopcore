// stills.mjs <Main|Vertical> <name> <frames a,b,c> [cols] : bundle once, render many stills, tile into ../renders/qa/<name>.jpg
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const [comp, name, framesArg, colsArg] = process.argv.slice(2);
const frames = framesArg.split(',').map(Number), cols = Number(colsArg ?? 3);
const exe = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const dir = path.resolve(`../renders/tmp/${name}`); fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
const bdir = path.resolve('../renders/tmp/bundle-' + name);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), outDir: bdir, webpackOverride: (c) => c});
const browser = await openBrowser('chrome', {browserExecutable: exe, chromiumOptions: {gl: 'swangle'}});
const composition = await selectComposition({serveUrl, id: comp, puppeteerInstance: browser, browserExecutable: exe});
let i = 0;
for (const f of frames) {
  const out = path.join(dir, `${String(i++).padStart(3, '0')}_${f}.jpg`);
  try { await renderStill({composition, serveUrl, output: out, frame: f, scale: comp === 'Vertical' ? 0.4 : 0.5, imageFormat: 'jpeg', jpegQuality: 85, puppeteerInstance: browser, browserExecutable: exe, timeoutInMilliseconds: 60000}); }
  catch (e) { console.error(`frame ${f} FAILED: ${String(e.message).slice(0, 600)}`); }
}
await browser.close({silent: true});
const n = fs.readdirSync(dir).length, rows = Math.ceil(n / cols);
if (n) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-pattern_type', 'glob', '-i', `${dir}/*.jpg`, '-vf', `tile=${cols}x${rows}:padding=6:color=white`, '-q:v', '3', path.resolve(`../renders/qa/${name}.jpg`)]);
console.log(`${n}/${frames.length} stills -> renders/qa/${name}.jpg`);
fs.rmSync(bdir, {recursive: true, force: true});
