// Assert the actual frame plan, media names and source bounds without rendering.
// Run from the project directory: node tools/check-wide.mjs
import assert from 'node:assert/strict';
import {buildSync} from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hello-wide-check-'));
try {
  const out = path.join(dir, 'check.mjs');
  buildSync({
    stdin: {contents: `export {SHOTS, WIDE_SHOTS} from './src/shots'; export {WIDE} from './src/wide.config'; export {wideMode, panelClips, shotFrames, MOUSE_REVEAL} from './src/wide-plan'; export {FPS,DURATION,LINES,bar} from './src/data'; export {default as manifest} from './public/manifest.json';`, resolveDir: process.cwd(), loader: 'ts'},
    bundle: true, format: 'esm', outfile: out, logLevel: 'error',
  });
  const {SHOTS, WIDE_SHOTS, WIDE, wideMode, panelClips, shotFrames, MOUSE_REVEAL, FPS, DURATION, LINES, bar, manifest} = await import(pathToFileURL(out).href);
  assert.equal(WIDE_SHOTS.length, SHOTS.length);
  assert.deepEqual(WIDE_SHOTS, SHOTS.map(({wide, ...sh}) => sh), 'The Wide cut must retain the approved shots and timing');
  const have = new Set(manifest.clips), dur = manifest.dur;
  for (const [a, mode] of WIDE.layouts) {
    const sh = WIDE_SHOTS.find((sh) => sh.a === a);
    assert.ok(sh, `Layout ${mode} must start on an existing cut`);
    assert.equal(wideMode(sh), mode);
  }
  let panels = 0;
  for (const sh of WIDE_SHOTS) {
    const mode = wideMode(sh), [fa, fb] = shotFrames(sh);
    assert.ok(fb > fa);
    if (sh.kind === 'grid') {
      assert.equal(sh.vids.length, 4);
      for (const [src, from] of sh.vids) {
        assert.ok(have.has(src), src);
        assert.ok(Math.round(from * FPS) + fb - fa + 2 <= Math.floor(dur[src] * FPS), `Grid source overrun: ${src}`);
      }
    }
    if (!['thirds', 'satellites'].includes(mode) || ['grid','insert'].includes(sh.kind)) continue;
    const expected = mode === 'satellites' ? 4 : 2;
    const clips = panelClips(sh, expected, have, dur);
    assert.equal(clips.length, expected);
    assert.equal(new Set(clips.map((c) => c.src)).size, clips.length);
    for (const c of clips) {
      assert.notEqual(c.src, sh.src);
      assert.equal(c.start, fa); assert.equal(c.len, fb - fa);
      assert.ok(c.from >= 0 && c.from + c.len < Math.floor(dur[c.src] * FPS));
      panels++;
    }
  }
  for (const src of ['g_today_mouse','g_1986_mouse','place_car_redlight','place_desk_today','place_kitchen_night','place_orbspace','d_studio','d_orb','d_lab','d_kitchen']) assert.ok(manifest.img.includes(src), src);
  for (const src of ['family_speaker','fridge_post','toaster_flyer','microwave_post','mansion_ad']) assert.ok(manifest.inserts.includes(src), src);
  for (const src of ['d_studio','d_orb','d_lab','d_kitchen']) assert.ok(manifest.wall[src] > 1, src);
  const mouse = WIDE_SHOTS.find(sh => sh.a === 64.75);
  assert.equal(mouse.src, 'g_today_mouse');
  const [ma, mb] = shotFrames(mouse);
  assert.ok(Math.round(MOUSE_REVEAL.fromToday * FPS) + mb - ma + 6 <= Math.floor(dur.g_today_mouse * FPS));
  assert.ok(MOUSE_REVEAL.holdToday < dur.g_today_mouse && MOUSE_REVEAL.hold1986 < dur.g_1986_mouse);
  assert.equal(WIDE_SHOTS.find(sh => sh.a === 65.75).src, 'l10');
  assert.ok(LINES[43].words[4] >= bar(65.75) && LINES[43].words[4] < bar(66.75));
  assert.equal(WIDE_SHOTS.find(sh => sh.a === 74).src, 'l11');
  assert.ok(LINES[48].s >= bar(74) && LINES[48].e < bar(75.5));
  assert.equal(wideMode(WIDE_SHOTS.at(-1)), 'black');
  assert.ok(bar(WIDE_SHOTS.at(-1).b) >= DURATION);
  console.log(`Wide plan OK: ${WIDE_SHOTS.length} unchanged shots, ${panels} distinct duration-checked side panel instances, three native four-up grids, ${Math.ceil(DURATION * FPS)} frames at ${FPS} fps.`);
} finally { fs.rmSync(dir, {recursive:true,force:true}); }
