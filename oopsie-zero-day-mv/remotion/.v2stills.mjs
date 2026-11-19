// usage: node stills.mjs <h|v|hv> <frame> [frame...]   (run with cwd = remotion project)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path';
const [fmt, ...frames] = process.argv.slice(2);
const root = process.cwd();
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const exe = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await openBrowser('chrome', {browserExecutable: exe, chromiumOptions: {gl: 'swangle'}});
for (const f of fmt.split('')) {
  const id = f === 'h' ? 'Main' : 'Vertical';
  const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser, browserExecutable: exe, inputProps: {muted: true}});
  for (const fr of frames) {
    const out = path.join(root, `../renders/qa/v2_${f}_${fr}.png`);
    await renderStill({composition, serveUrl, output: out, frame: Number(fr), scale: f === 'h' ? 0.5 : 0.4, puppeteerInstance: browser, inputProps: {muted: true}, chromiumOptions: {gl: 'swangle'}});
    console.log(out);
  }
}
await browser.close({silent: true});
process.exit(0);
