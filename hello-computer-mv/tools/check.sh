#!/usr/bin/env bash
# Check a rendered file.   tools/check.sh <file.mp4> [frames=24]
# Prints size, duration, streams and loudness, lists black or frozen stretches, counts flashes and single-frame pops
# (tools/flash.py), and tiles evenly spaced frames from the file itself into renders/qa/<name>-final.jpg. Look at
# that sheet: it is the rendered file, not a preview.
set -euo pipefail
f=$1; n=${2:-24}
name=$(basename "${f%.*}")
mkdir -p renders/qa
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
echo "file: $f  $(du -h "$f" | cut -f1)  ${dur} s"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate,channels -of compact=p=0 "$f"
ffmpeg -hide_banner -nostats -i "$f" -vn -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" | sed 's/.*] /audio /' || echo "audio: NONE"
ffmpeg -hide_banner -nostats -i "$f" -vn -af ebur128 -f null - 2>&1 | grep -E "^ +I: " | tail -1 | sed 's/^ *I: */audio loudness (integrated; the films sit near -14 to -16 LUFS): /' || true
echo "black stretches longer than 1.5 s (intro and outro are expected):"
ffmpeg -hide_banner -nostats -i "$f" -an -vf "scale=320:-2,blackdetect=d=1.5:pix_th=0.08" -f null - 2>&1 | grep -o "black_start.*" || echo "  none"
echo "frozen stretches longer than 4 s:"
ffmpeg -hide_banner -nostats -i "$f" -an -vf "scale=320:-2,freezedetect=n=0.002:d=4" -f null - 2>&1 | grep -oE "freeze_(start|duration): [0-9.]+" | paste - - || echo "  none"
cols=6; rows=$(( (n + cols - 1) / cols ))
w=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of default=nw=1:nk=1 "$f" | head -1)
sw=$(( w > 1200 ? 480 : 270 ))
ffmpeg -hide_banner -loglevel error -y -i "$f" -vf "fps=$n/$dur,scale=$sw:-2,tile=${cols}x${rows}:padding=4:color=white" -frames:v 1 -q:v 3 "renders/qa/$name-final.jpg"
echo "sheet: renders/qa/$name-final.jpg"
echo "flashes (more than 3 in a second fails) and single-frame pops:"
python3 "$(dirname "$0")/flash.py" "$f" | sed 's/^/  /' || true
