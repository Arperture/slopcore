import {loadFont} from '@remotion/fonts';
import {staticFile, delayRender, continueRender} from 'remotion';
const FILES: [string, string, string][] = [
  ['DynaPuff', '500', 'dynapuff-latin-500'], ['DynaPuff', '700', 'dynapuff-latin-700'],
  ['VT323', '400', 'vt323-latin-400'], ['Anton', '400', 'anton-latin-400'],
  ['Gaegu', '400', 'gaegu-latin-400'], ['Gaegu', '700', 'gaegu-latin-700'],
  ['Space Grotesk', '500', 'space-grotesk-latin-500'], ['Space Grotesk', '700', 'space-grotesk-latin-700'],
  ['Pixelify Sans', '500', 'pixelify-sans-latin-500'], ['Pixelify Sans', '700', 'pixelify-sans-latin-700'],
  ['Bagel Fat One', '400', 'bagel-fat-one-latin-400'], ['Rubik Glitch', '400', 'rubik-glitch-latin-400'],
];
const h = delayRender('fonts');
Promise.all(FILES.map(([family, weight, f]) => loadFont({family, weight, url: staticFile(`fonts/${f}-normal.woff2`)})))
  .then(() => continueRender(h))
  .catch((e) => { console.error(e); continueRender(h); });
