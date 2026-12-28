#!/usr/bin/env bash
# Rebuilds a rough cut from its clips and the song. Takes seconds: the clips are joined, not re-encoded.
# ./rebuild.sh      rough cut 13 (as 12, with clips-rc13/: the cube shot at 0:59.5 filmed again on Seedance, with natural people)
# ./rebuild.sh 12   rough cut 12 (as 11, with clips-rc12/: Claudia sings "keep you in the chat" on the phone at 1:17)
# ./rebuild.sh 11   rough cut 11 (as 10, with clips-rc11/: sparks rise out of the piano before the light trees at 0:22)
# ./rebuild.sh 10   rough cut 10 (as 9, with clips-rc10/: the park rise at 1:17 filmed again in 1080p, and the breakup made from it)
# ./rebuild.sh 9    rough cut 9 (as 8, with clips-rc9/: Claudia's park and bar memories on the act three TVs, made by tools/tv-wall/build.sh)
# ./rebuild.sh 8    rough cut 8 (as 7, with clips-rc8/: the park rise at 1:17 upscaled to 1080p, and the breakup made from it)
# ./rebuild.sh 7    rough cut 7 (as 6, with clips-rc7/: the park breaks up to black at 1:35 and the bar stage builds itself around Claudia)
# ./rebuild.sh 6    rough cut 6 (as 5, with clips-rc6/: the piano shot held through "Tell me", then straight to the trees)
# ./rebuild.sh 5    rough cut 5 (as 4, with clips-rc5/ where a clip was changed again)
# ./rebuild.sh 4    rough cut 4b (clips-rc4/ from 0:14.3 to 2:22.7, made by tools/cut_rc4.sh; the rest as in rough cut 3)
# ./rebuild.sh 3    rough cut 3 (clips-rc3/ first, then clips-rc2/, then clips/)
# ./rebuild.sh 2    rough cut 2 (clips-rc2/ where a clip was fixed, clips/ for the rest)
# ./rebuild.sh 1    rough cut 1 (clips/ only)
set -e; cd "$(dirname "$0")"; mkdir -p renders/tmp; v=${1:-13}
L='A B C D E F G H I J K L1 L2 M N O P'; [ "$v" -ge 4 ] && L='A B 04 07 09 11 13 14 17 20 21 23 25 27 M N O P'; [ "$v" -ge 7 ] && L=${L/14 17/14 T 17}
l=$(mktemp); for c in $L; do f=clips/$c.mp4; if [ "$v" -ge 2 ] && [ -f clips-rc2/$c.mp4 ]; then f=clips-rc2/$c.mp4; fi; if [ "$v" -ge 3 ] && [ -f clips-rc3/$c.mp4 ]; then f=clips-rc3/$c.mp4; fi; if [ "$v" -ge 4 ] && [ -f clips-rc4/$c.mp4 ]; then f=clips-rc4/$c.mp4; fi; if [ "$v" -ge 5 ] && [ -f clips-rc5/$c.mp4 ]; then f=clips-rc5/$c.mp4; fi; if [ "$v" -ge 6 ] && [ -f clips-rc6/$c.mp4 ]; then f=clips-rc6/$c.mp4; fi; if [ "$v" -ge 7 ] && [ -f clips-rc7/$c.mp4 ]; then f=clips-rc7/$c.mp4; fi; if [ "$v" -ge 8 ] && [ -f clips-rc8/$c.mp4 ]; then f=clips-rc8/$c.mp4; fi; if [ "$v" -ge 9 ] && [ -f clips-rc9/$c.mp4 ]; then f=clips-rc9/$c.mp4; fi; if [ "$v" -ge 10 ] && [ -f clips-rc10/$c.mp4 ]; then f=clips-rc10/$c.mp4; fi; if [ "$v" -ge 11 ] && [ -f clips-rc11/$c.mp4 ]; then f=clips-rc11/$c.mp4; fi; if [ "$v" -ge 12 ] && [ -f clips-rc12/$c.mp4 ]; then f=clips-rc12/$c.mp4; fi; if [ "$v" -ge 13 ] && [ -f clips-rc13/$c.mp4 ]; then f=clips-rc13/$c.mp4; fi; echo "file '$PWD/$f'"; done > "$l"
ffmpeg -v error -y -f concat -safe 0 -i "$l" -i input/song.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "renders/tmp/rough-cut-$v.mp4"
rm "$l"; ffprobe -v error -show_entries format=duration -of csv=p=0 "renders/tmp/rough-cut-$v.mp4"
