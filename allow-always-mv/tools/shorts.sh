#!/usr/bin/env bash
# Cut a Short from a master.   tools/shorts.sh <master.mp4> <out-name> <start> <end>
# Times in seconds; take them from bar() boundaries so the cut lands on the music (the timing table from
# tools/build_timing.py lists them). Frame-accurate, with short audio fades so the cut never clicks and a quick
# fade to black at the end. Writes renders/download/<out-name>.mp4. Shorts must be 3:00 or shorter.
set -euo pipefail
src=$1; name=$2; s=$3; e=$4
d=$(python3 -c "print(round($e-$s,3))")
fo=$(python3 -c "print(round($e-$s-0.45,3))")
vo=$(python3 -c "print(round($e-$s-0.3,3))")
mkdir -p renders/download
ffmpeg -hide_banner -loglevel error -y -ss "$s" -i "$src" -t "$d" \
  -vf "fade=t=out:st=$vo:d=0.3" -af "afade=t=in:st=0:d=0.2,afade=t=out:st=$fo:d=0.45" \
  -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart "renders/download/$name.mp4"
echo "renders/download/$name.mp4  $d s  $(du -h "renders/download/$name.mp4" | cut -f1)"
python3 -c "import sys; sys.exit(0 if $d <= 180 else 1)" || echo "WARNING: longer than 3:00, too long for a Short"
