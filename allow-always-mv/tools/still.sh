#!/usr/bin/env bash
# Prepare a still.   tools/still.sh <file> <name> [img|insert] [WxH]
#   img (default)  -> public/img/<name>.jpg, cropped to 1080x1920: performer stills, thumbnails, clip posters
#   insert         -> public/inserts/<name>.jpg, cropped to 1080x1350 (4:5) unless WxH is given.
#                     Match WxH to the shot's `fit`: box 1080x1350, sq 1080x1080, wide 1080x760, card 1080x1620, tall 1080x1920
set -euo pipefail
src=$1; name=$2; kind=${3:-img}; size=${4:-}
if [[ $kind == insert ]]; then dir=public/inserts; size=${size:-1080x1350}; else dir=public/img; size=${size:-1080x1920}; fi
w=${size%x*}; h=${size#*x}
mkdir -p "$dir"
ffmpeg -hide_banner -loglevel error -y -i "$src" -frames:v 1 -vf "scale=$w:$h:force_original_aspect_ratio=increase:flags=lanczos,crop=$w:$h" -q:v 2 "$dir/$name.jpg"
python3 "$(dirname "$0")/manifest.py" >/dev/null
echo "$dir/$name.jpg ($size)"
