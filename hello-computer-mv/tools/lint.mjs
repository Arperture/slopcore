// Check the cut list before rendering.   node tools/lint.mjs
// Finds the mistakes that stills do not show and that cost a full render to discover: gaps or overlaps between
// shots, a cut list that stops before the song does, footage that is missing or too short for its shot, and
// lip-sync shots that start before or run past the audio window their clip was generated from.
import {buildSync} from 'esbuild';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';

const out = 'renders/tmp/lint.mjs';
fs.mkdirSync('renders/tmp', {recursive: true});
fs.writeFileSync('renders/tmp/lint-entry.ts', `export {SHOTS, WIDE_SHOTS, POOL} from '../../src/shots'; export {bar, barAt, DURATION, D, LINES, SECTIONS} from '../../src/data'; export {WIDE} from '../../src/wide.config'; export {QUIET, SKIP, EMPH} from '../../src/lyrics';`);
buildSync({entryPoints: ['renders/tmp/lint-entry.ts'], bundle: true, format: 'esm', outfile: out, loader: {'.json': 'json'}, logLevel: 'error'});
const {SHOTS, WIDE_SHOTS, POOL, bar, barAt, DURATION, LINES, SECTIONS, WIDE, EMPH, QUIET, SKIP} = await import(`${process.cwd()}/${out}?${Date.now()}`);
const man = JSON.parse(fs.readFileSync('public/manifest.json', 'utf8'));
const have = {img: new Set(man.img), clips: new Set(man.clips), inserts: new Set(man.inserts), key: new Set(man.key)};
const lipWin = fs.existsSync('audio/clips.json') ? Object.fromEntries(JSON.parse(fs.readFileSync('audio/clips.json', 'utf8')).map((c) => [c.id, c])) : {};
const durCache = {};
const clipDur = (n) => durCache[n] ??= Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `public/clips/${n}.mp4`]).toString().trim());

const errs = [], warns = [], missing = new Set();
const E = (m) => errs.push(m), Wn = (m) => warns.push(m);
const need = (kind, name) => { if (name && !have[kind].has(name)) missing.add(`${kind}/${name}`); };

const check = (shots, label) => {
  if (!shots.length) return E(`${label}: the cut list is empty`);
  if (shots[0].a > 0.01) E(`${label}: the first shot starts at bar ${shots[0].a}, not 0`);
  shots.forEach((sh, i) => {
    const where = `${label} shot ${i} (bars ${sh.a}-${sh.b}, ${sh.kind} ${sh.src ?? sh.id ?? ''})`;
    if (sh.b <= sh.a) E(`${where}: ends before it starts`);
    const nx = shots[i + 1];
    if (nx && Math.abs(nx.a - sh.b) > 1e-6) E(`${where}: ${nx.a > sh.b ? 'gap' : 'overlap'} before the next shot, which starts at bar ${nx.a}`);
    const ta = bar(sh.a), tb = bar(sh.b), len = tb - ta;
    if (sh.kind === 'img') need('img', sh.src);
    if (sh.kind === 'insert') { need('inserts', sh.src); if (sh.clip) need('clips', sh.clip); }
    if (sh.kind === 'grid') (sh.vids ?? []).forEach(([c, from]) => { need('clips', c); if (!have.clips.has(c) && from + len > 10) Wn(`${where}: grid tile ${c} needs ${(from + len).toFixed(1)} s; a generated clip is usually 10 s`); if (have.clips.has(c) && from + len > clipDur(c) + 0.05) E(`${where}: grid tile ${c} runs out (${clipDur(c).toFixed(1)} s long, needs ${(from + len).toFixed(1)} s)`); });
    if (sh.kind === 'vid') {
      need('clips', sh.src);
      if (sh.still) need('img', sh.still);
      if (sh.sync !== undefined) {
        const w = lipWin[sh.src];
        if (!w) E(`${where}: no window for "${sh.src}" in audio/clips.json, so its length cannot be checked and its audio cannot be cut. Add {"id": "${sh.src}", "s": ${sh.sync}, "d": <whole seconds 4-15>, "img": "${sh.still ?? '<still>'}"}.`);
        else need('img', w.img);
        if (w && Math.abs(w.s - sh.sync) > 0.25) Wn(`${where}: start ${sh.sync} differs from audio/clips.json (${w.s}). Fine if it is a measured sync correction, wrong otherwise.`);
        const d = have.clips.has(sh.src) ? clipDur(sh.src) : w?.d;
        const early = sh.sync - ta;
        if (early > 0.4) E(`${where}: starts ${early.toFixed(2)} s before its lip-sync window opens (${sh.sync} s): she would stand still for that long. Start the shot at bar ${Math.ceil(barAt(sh.sync) * 4) / 4} or later.`);
        else if (early > 0.04) Wn(`${where}: starts ${early.toFixed(2)} s before its lip-sync window opens; the source still holds until then.`);
        if (d && tb > sh.sync + d + 0.02) E(`${where}: runs ${(tb - sh.sync - d).toFixed(2)} s past the end of its clip (window ${sh.sync}-${(sh.sync + d).toFixed(1)} s). End the shot by bar ${Math.floor(barAt(sh.sync + d) * 4) / 4}.`);
      } else if (!have.clips.has(sh.src) && (sh.from ?? 0) + len > 10) {
        Wn(`${where}: needs ${((sh.from ?? 0) + len).toFixed(1)} s of clip; a generated clip is usually 10 s`);
      } else if (have.clips.has(sh.src) && (sh.from ?? 0) + len > clipDur(sh.src) + 0.05) {
        E(`${where}: needs ${((sh.from ?? 0) + len).toFixed(1)} s of a ${clipDur(sh.src).toFixed(1)} s clip. Lower \`from\`, shorten the shot, or split it across two clips.`);
      }
    }
  });
  const end = bar(shots[shots.length - 1].b);
  if (end < DURATION - 0.05) E(`${label}: the cut list ends at ${end.toFixed(1)} s but the song runs to ${DURATION.toFixed(1)} s (bar ${barAt(DURATION).toFixed(2)}). Extend the last shot.`);
};
check(SHOTS, '9:16');
if (JSON.stringify(SHOTS.map(({wide, ...s}) => s)) !== JSON.stringify(WIDE_SHOTS)) check(WIDE_SHOTS, '16:9');

POOL.forEach((c) => need('clips', c));
const pool = POOL.filter((c) => have.clips.has(c));
const medBar = bar(9) - bar(8);
if (WIDE.thirds && POOL.length < 2) Wn(`16:9: POOL has fewer than two clips, so choruses stay in the carousel instead of splitting into thirds`);
pool.forEach((c) => { if (clipDur(c) < 2 * medBar + 0.5) Wn(`16:9: POOL clip ${c} is ${clipDur(c).toFixed(1)} s, shorter than the two bars (${(2 * medBar).toFixed(1)} s) a side panel holds it for`); });
const secNames = new Set(SECTIONS.map(([n]) => n));
WIDE.wall.forEach((n) => { if (!secNames.has(n)) E(`wide.config.ts wall: there is no section "${n}" (sections: ${[...secNames].join(', ')})`); });
[...QUIET].forEach((n) => { if (!secNames.has(n)) E(`lyrics.ts QUIET: there is no section "${n}" (sections: ${[...secNames].join(', ')})`); });
[...SKIP].forEach((i) => { if (!LINES[i]) E(`lyrics.ts SKIP: there is no line ${i} (the lyric has ${LINES.length} lines, 0 to ${LINES.length - 1})`); });
const tiles = Object.keys(man.wall).length + man.inserts.length;
if (WIDE.wall.length && tiles < 6) Wn(`16:9: wall sections are set but only ${tiles} wall tiles and inserts exist (needs 6 or more; tools/bake.sh <name> --wall), so those sections stay in the carousel for now`);
WIDE.cutouts.forEach((c) => {
  need('key', c.src);
  const d = man.dur?.['key/' + c.src], len = bar(c.b) - bar(c.a);
  const from = c.sync !== undefined ? Math.max(0, bar(c.a) - c.sync) : (c.from ?? 0);
  if (c.sync !== undefined && bar(c.a) < c.sync - 0.04) E(`wide.config.ts cutout ${c.src} (bars ${c.a}-${c.b}): starts before its lip-sync window opens (${c.sync} s)`);
  if (d ? from + len > d + 0.05 : from + len > 15) E(`wide.config.ts cutout ${c.src} (bars ${c.a}-${c.b}): needs ${(from + len).toFixed(1)} s${d ? ` of a ${d.toFixed(1)} s cut-out` : ', longer than any generated clip'}. Use several entries.`);
});
Object.keys(EMPH).forEach((i) => { const l = LINES[i]; if (!l) E(`lyrics.ts EMPH: there is no line ${i}`); else EMPH[i].forEach((w) => { if (w >= l.words.length) E(`lyrics.ts EMPH: line ${i} has ${l.words.length} words, no word ${w}`); }); });
if (!man.song) Wn('public/song.wav is missing: renders will be silent (tools/song.sh)');

if (missing.size) console.log(`not on disk yet (drawn as placeholders): ${[...missing].sort().join(', ')}\n`);
warns.forEach((w) => console.log('warning: ' + w));
errs.forEach((e) => console.log('ERROR: ' + e));
console.log(`\n${SHOTS.length} shots, ${errs.length} errors, ${warns.length} warnings, ${missing.size} media missing`);
fs.rmSync(out, {force: true}); fs.rmSync('renders/tmp/lint-entry.ts', {force: true});
process.exit(errs.length ? 1 : 0);
