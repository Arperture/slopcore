#!/usr/bin/env bash
# Cut the three Shorts from the vertical master. Frame-accurate (re-encoded), with short audio fades so the
# cut never clicks and a quick fade to black at the end.
#   tools/shorts.sh            (run from oopsie-zero-day-mv/)
set -euo pipefail
SRC=renders/context-window-9x16.mp4
cut() {   # name start end
  local name=$1 s=$2 e=$3
  local d; d=$(python3 -c "print(round($e-$s,3))")
  local fo; fo=$(python3 -c "print(round($e-$s-0.45,3))")
  local vo; vo=$(python3 -c "print(round($e-$s-0.3,3))")
  ffmpeg -hide_banner -loglevel error -y -ss "$s" -i "$SRC" -t "$d" \
    -vf "fade=t=out:st=$vo:d=0.3" -af "afade=t=in:st=0:d=0.2,afade=t=out:st=$fo:d=0.45" \
    -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart \
    "renders/context-window-short-$name.mp4"
  echo "$name: $d s"
}
cut 1-running-out-of-room 43.25 82.95     # the chorus, full colour
cut 2-its-gone            87.0  119.2     # verse two: she loses your details, ends on the first broken line
cut 3-the-reset           133.1 158.3     # outline bridge, breakdown, then "Hi. It's me." as a stranger
