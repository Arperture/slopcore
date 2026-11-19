// Prints section and lyric-line timings as frames (30 fps), for picking QA stills.
import {SECTIONS, LINES} from '../remotion/src/song';
const f = (s: number) => Math.round(s * 30);
console.log('SECTIONS'); for (const s of SECTIONS) console.log(`  ${s.id.padEnd(8)} ${s.start.toFixed(2)}-${s.end.toFixed(2)}s  frames ${f(s.start)}-${f(s.end)}`);
console.log('LINES'); for (const l of Object.values(LINES)) console.log(`  ${l.id.padEnd(4)} ${l.start.toFixed(2)}s f${f(l.start)}  last word ${l.words[l.words.length - 1].s.toFixed(2)}s f${f(l.words[l.words.length - 1].s)}  "${l.words.map((w) => w.w).join(' ')}"`);
