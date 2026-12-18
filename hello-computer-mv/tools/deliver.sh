#!/usr/bin/env bash
# Make the upload copies.   tools/deliver.sh <slug>
# For each of renders/<slug>-9x16.mp4 and renders/<slug>-16x9.mp4 writes renders/download/<same name>: H.264 with
# the index at the front (plays while downloading) and small enough for GitHub, which refuses files over 100 MB.
# Thumbnails are copied too. The masters in renders/ stay untouched and are not committed.
set -euo pipefail
slug=$1
mkdir -p renders/download
for ar in 9x16 16x9; do
  src=renders/$slug-$ar.mp4; out=renders/download/$slug-$ar.mp4
  [[ -f $src ]] || { echo "skip $src (not rendered)"; continue; }
  for crf in 23 25 27 29; do
    ffmpeg -hide_banner -loglevel error -y -i "$src" -c:v libx264 -preset slow -crf $crf -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart "$out"
    mb=$(( $(stat -c %s "$out" 2>/dev/null || stat -f %z "$out") / 1000000 ))
    [[ $mb -lt 95 ]] && break
    echo "$out is $mb MB at crf $crf, trying again smaller"
  done
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out")
  echo "$out  $mb MB  $dur s  (crf $crf)"
  if [[ $ar == 9x16 ]] && python3 -c "import sys; sys.exit(0 if float('$dur') > 179.5 else 1)"; then
    echo "  NOTE: longer than 3:00, the limit for YouTube Shorts. Cut a version that ends on a section boundary before"
    echo "        2:59 with tools/shorts.sh, or post the full vertical cut as a normal video."
  fi
done
for t in renders/$slug-thumb-*.jpg; do [[ -f $t ]] && cp "$t" renders/download/ && echo "renders/download/$(basename "$t")"; done
exit 0
