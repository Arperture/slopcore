#!/usr/bin/env bash
# Prepare a clip for the edit.   tools/bake.sh <name> [--src file] [--wall] [--poster SECONDS] [--fit pad]
# Reads raw/<name>.mp4 (or --src) and writes public/clips/<name>.mp4: 1080x1920, 30 fps, no audio, a keyframe every
# half second so the renderer can seek anywhere quickly, and a light sharpen (generated clips arrive at ~720p).
#   --wall      also write public/wall/<name>.mp4, a 216x384 copy for the wall of screens in the 16:9 cut
#   --poster S  also write public/img/<name>.jpg from second S: the still used when the clip is a side panel
#   --fit pad   keep the whole frame of a clip that is not 9:16 (default crops it to fill)
set -euo pipefail
name=$1; shift
src=raw/$name.mp4; wall=0; poster=""; fit=crop
while [[ $# -gt 0 ]]; do case $1 in
  --src) src=$2; shift 2;; --wall) wall=1; shift;; --poster) poster=$2; shift 2;; --fit) fit=$2; shift 2;;
  *) echo "unknown option $1" >&2; exit 1;; esac; done
mkdir -p public/clips public/wall public/img
if [[ $fit == pad ]]; then vf="fps=30,scale=1080:1920:force_original_aspect_ratio=decrease:flags=lanczos,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=0x08070C"
else vf="fps=30,scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,unsharp=5:5:0.6"; fi
ffmpeg -hide_banner -loglevel error -y -i "$src" -vf "$vf" -c:v libx264 -preset medium -crf 17 -g 15 -pix_fmt yuv420p -an "public/clips/$name.mp4"
[[ $wall == 1 ]] && ffmpeg -hide_banner -loglevel error -y -i "public/clips/$name.mp4" -vf "scale=216:384" -c:v libx264 -preset fast -crf 27 -g 15 -pix_fmt yuv420p -an "public/wall/$name.mp4"
[[ -n $poster ]] && ffmpeg -hide_banner -loglevel error -y -ss "$poster" -i "public/clips/$name.mp4" -frames:v 1 -q:v 2 "public/img/$name.jpg"
python3 "$(dirname "$0")/manifest.py" >/dev/null
echo "$name: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "public/clips/$name.mp4") s"
