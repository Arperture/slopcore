#!/usr/bin/env bash
# Put the song in place.   tools/song.sh <file-or-url>
# Keeps the original as input/song.wav and writes public/song.wav (44.1 kHz, 16-bit), which is what the video plays
# and what the lip-sync windows are cut from.
set -euo pipefail
src=$1
mkdir -p input public
if [[ $src == http* ]]; then curl -sS -L --fail -o input/song_download "$src"; src=input/song_download; fi
ffmpeg -hide_banner -loglevel error -y -i "$src" -c:a pcm_s24le input/song.wav
ffmpeg -hide_banner -loglevel error -y -i input/song.wav -ar 44100 -c:a pcm_s16le public/song.wav
rm -f input/song_download
python3 "$(dirname "$0")/manifest.py"
echo "duration: $(ffprobe -v error -show_entries format=duration -of csv=p=0 public/song.wav) s"
ffmpeg -hide_banner -nostats -i public/song.wav -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" | sed 's/.*] //'
