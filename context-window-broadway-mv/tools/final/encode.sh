#!/bin/bash
# Upload copies of the vertical, and the Shorts, all from the clean vertical master. Usage: encode.sh MASTER.mp4 OUTDIR
set -e; M=$1; O=$2; cd "$(dirname "$0")/../.."
C="-pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart"
ASS="ass=final/lyrics-9x16.ass:fontsdir=tools/final"
full(){ ffmpeg -v error -y -i "$M" $1 -c:v libx264 -preset veryfast -b:v 3700k -maxrate 9M -bufsize 14M $C -c:a copy "$O/$2"; }
# The park is the quiet part of the song, so its Short is raised 4.5 dB.
# Cut points sit on bar lines (134.5 BPM) with no word across them.
short(){ d=$(python3 -c "print(round($2-$1,3))"); f=$(python3 -c "print(round($2-$1-$4,3))")
 ffmpeg -v error -y -ss $1 -i "$M" -t $d -vf "setpts=PTS+$1/TB,$ASS,setpts=PTS-STARTPTS" -af "${5:-anull},afade=t=in:d=0.04,afade=t=out:st=$f:d=$4" -c:v libx264 -preset fast -crf 18 -maxrate 14M -bufsize 20M $C -c:a aac -b:a 256k "$O/$3"; }
full "-vf $ASS" context-window-broadway-9x16-lyrics.mp4 & full "" context-window-broadway-9x16-clean.mp4 & wait
short 20.75 49.208 short-1-she-was-at-the-park.mp4 0.25 volume=4.5dB,alimiter=limit=0.84:level=false:attack=5:release=80 & short 97.458 126.0 short-2-your-favorite-song.mp4 0.3 & wait
short 126.0 151.0 short-3-running-out-of-room.mp4 0.3 & short 151.0 192.92 short-4-hi-its-me.mp4 0.5 & wait
