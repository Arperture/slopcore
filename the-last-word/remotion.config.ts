import {Config} from '@remotion/cli/config';
import fs from 'node:fs';
import os from 'node:os';
// Claude cloud sessions ship a headless Chromium under /opt/pw-browsers: use it instead of downloading one.
// Anywhere else (a Mac, say) nothing is set and Remotion fetches its own browser on first render.
const dir = '/opt/pw-browsers';
const shell = fs.existsSync(dir)
  ? fs.readdirSync(dir).filter((d) => d.startsWith('chromium_headless_shell-')).map((d) => `${dir}/${d}/chrome-headless-shell-linux64/chrome-headless-shell`).find((p) => fs.existsSync(p))
  : undefined;
if (shell) { Config.setBrowserExecutable(shell); Config.setChromiumOpenGlRenderer('swangle'); }
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setConcurrency(Math.max(1, Math.min(4, os.cpus().length)));
