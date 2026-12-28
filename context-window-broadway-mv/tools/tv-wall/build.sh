#!/bin/bash
# The four act three shots where the TV wall is lit, with the memories on the screens. Usage: build.sh CUT.mp4 OUTDIR
set -e; C=$(realpath "$1"); O=$(realpath "$2"); T="python3 $(dirname "$(realpath "$0")")/tvwall.py $C"
$T $O/wall-1.mp4 3018 78 tune=3026 back=1 & A=$!; $T $O/wall-2.mp4 3096 95; wait $A
$T $O/wall-3.mp4 3191 42 below=1 & A=$!; $T $O/wall-4.mp4 3316 109; wait $A
