import {loadFont} from '@remotion/fonts';
import {staticFile, delayRender, continueRender} from 'remotion';
// [family, weight, file stem, style]
const FILES: [string, string, string, string][] = [
  ['Anton', '400', 'anton-latin-400', 'normal'], ['VT323', '400', 'vt323-latin-400', 'normal'],
  ['Space Grotesk', '500', 'space-grotesk-latin-500', 'normal'], ['Space Grotesk', '700', 'space-grotesk-latin-700', 'normal'],
  ['Fraunces', '700', 'fraunces-latin-700', 'normal'], ['Fraunces', '600', 'fraunces-latin-600', 'italic'],
  ['Caveat', '600', 'caveat-latin-600', 'normal'],
  ['Nunito', '600', 'nunito-latin-600', 'normal'], ['Nunito', '800', 'nunito-latin-800', 'normal'],
];
const h = delayRender('fonts');
Promise.all(FILES.map(([family, weight, f, style]) => loadFont({family, weight, style, url: staticFile(`fonts/${f}-${style}.woff2`)})))
  .then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
