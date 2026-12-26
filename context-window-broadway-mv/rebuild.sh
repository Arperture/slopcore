#!/usr/bin/env bash
# Rebuilds a rough cut from its clips and the song. Takes seconds: the clips are joined, not re-encoded.
# ./rebuild.sh      rough cut 3 (clips-rc3/ first, then clips-rc2/, then clips/)
# ./rebuild.sh 2    rough cut 2 (clips-rc2/ where a clip was fixed, clips/ for the rest)
# ./rebuild.sh 1    rough cut 1 (clips/ only)
set -e; cd "$(dirname "$0")"; mkdir -p renders/tmp; v=${1:-3}
l=$(mktemp); for c in A B C D E F G H I J K L1 L2 M N O P; do f=clips/$c.mp4; if [ "$v" -ge 2 ] && [ -f clips-rc2/$c.mp4 ]; then f=clips-rc2/$c.mp4; fi; if [ "$v" -ge 3 ] && [ -f clips-rc3/$c.mp4 ]; then f=clips-rc3/$c.mp4; fi; echo "file '$PWD/$f'"; done > "$l"
ffmpeg -v error -y -f concat -safe 0 -i "$l" -i input/song.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "renders/tmp/rough-cut-$v.mp4"
rm "$l"; ffprobe -v error -show_entries format=duration -of csv=p=0 "renders/tmp/rough-cut-$v.mp4"
