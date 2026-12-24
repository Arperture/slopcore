#!/usr/bin/env bash
# Rebuilds the rough cut from clips/ and the song. Takes seconds: the clips are joined, not re-encoded.
set -e; cd "$(dirname "$0")"; mkdir -p renders/tmp
l=$(mktemp); for c in A B C D E F G H I J K L1 L2 M N O P; do echo "file '$PWD/clips/$c.mp4'"; done > "$l"
ffmpeg -v error -y -f concat -safe 0 -i "$l" -i input/song.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart renders/tmp/rough-cut.mp4
rm "$l"; ffprobe -v error -show_entries format=duration -of csv=p=0 renders/tmp/rough-cut.mp4
