import {loadFont} from '@remotion/fonts';
import {staticFile, delayRender, continueRender} from 'remotion';
const FILES: [string, string, string][] = [
  ['Anton', '400', 'anton-latin-400'], ['VT323', '400', 'vt323-latin-400'],
  ['Space Grotesk', '500', 'space-grotesk-latin-500'], ['Space Grotesk', '700', 'space-grotesk-latin-700'],
];
const h = delayRender('fonts');
Promise.all(FILES.map(([family, weight, f]) => loadFont({family, weight, url: staticFile(`fonts/${f}-normal.woff2`)})))
  .then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
