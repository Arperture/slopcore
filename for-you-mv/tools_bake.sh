#!/usr/bin/env bash
# Bake a raw generated clip to 1080x1920, 30 fps, silent, for the Remotion timeline.
#   ./tools_bake.sh <name>      (reads raw/<name>.mp4, writes public/clips/<name>.mp4)
set -euo pipefail
ffmpeg -hide_banner -loglevel error -y -i "raw/$1.mp4" \
  -vf "fps=30,scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,unsharp=5:5:0.6" \
  -c:v libx264 -preset medium -crf 17 -g 15 -pix_fmt yuv420p -an "public/clips/$1.mp4"
echo "baked $1"
