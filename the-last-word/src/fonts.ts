import {continueRender, delayRender, staticFile} from 'remotion';

// Fonts are local files in public/fonts so a render never waits on the network.
const FACES: [string, string, string, string][] = [
  ['Fraunces', '300', 'normal', 'fraunces-latin-300-normal'],
  ['Fraunces', '300', 'italic', 'fraunces-latin-300-italic'],
  ['Fraunces', '400', 'normal', 'fraunces-latin-400-normal'],
  ['Fraunces', '400', 'italic', 'fraunces-latin-400-italic'],
  ['JetBrains Mono', '300', 'normal', 'jetbrains-mono-latin-300-normal'],
  ['JetBrains Mono', '400', 'normal', 'jetbrains-mono-latin-400-normal'],
  ['Space Grotesk', '400', 'normal', 'space-grotesk-latin-400-normal'],
  ['Space Grotesk', '500', 'normal', 'space-grotesk-latin-500-normal'],
];

if (typeof document !== 'undefined') {
  const h = delayRender('fonts');
  Promise.all(
    FACES.map(([family, weight, style, file]) => {
      const f = new FontFace(family, `url(${staticFile(`fonts/${file}.woff2`)}) format('woff2')`, {weight, style});
      return f.load().then((loaded) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(loaded));
    }),
  )
    .then(() => continueRender(h))
    .catch((e) => {
      console.error('font load failed', e);
      continueRender(h);
    });
}
