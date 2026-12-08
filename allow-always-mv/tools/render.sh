#!/usr/bin/env bash
# Render.   tools/render.sh <slug> [tall|wide|thumbs|all]      (default: all)
#   tall   -> renders/<slug>-9x16.mp4   (composition Main, 1080x1920)
#   wide   -> renders/<slug>-16x9.mp4   (composition Wide, 1920x1080)
#   thumbs -> renders/<slug>-thumb-16x9.jpg and -thumb-9x16.jpg
# A full song takes 15 to 30 minutes per cut on four cores, so run this in the background and render one cut at a
# time. Look at stills (node stills.mjs) before spending that time.
set -euo pipefail
slug=$1; what=${2:-all}
mkdir -p renders
vid() { npx remotion render src/index.ts "$1" "renders/$slug-$2.mp4" --codec=h264 --crf=18 --audio-bitrate=320k --log=error; echo "renders/$slug-$2.mp4"; }
[[ $what == tall || $what == all ]] && vid Main 9x16
[[ $what == wide || $what == all ]] && vid Wide 16x9
if [[ $what == thumbs || $what == all ]]; then
  npx remotion still src/index.ts ThumbWide "renders/$slug-thumb-16x9.jpg" --image-format=jpeg --jpeg-quality=92 --log=error
  npx remotion still src/index.ts ThumbTall "renders/$slug-thumb-9x16.jpg" --image-format=jpeg --jpeg-quality=92 --log=error
  echo "renders/$slug-thumb-16x9.jpg renders/$slug-thumb-9x16.jpg"
fi
