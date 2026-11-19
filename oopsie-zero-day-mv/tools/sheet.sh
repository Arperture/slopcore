#!/bin/bash
# sheet.sh <Main|Vertical> <name> <frames "a,b,c,..."> [cols] : renders stills and tiles them into renders/qa/<name>.jpg
set -e
comp=$1; name=$2; frames=$3; cols=${4:-3}
dir=../renders/tmp/$name; rm -rf $dir; mkdir -p $dir
sc=0.5; [ "$comp" = "Vertical" ] && sc=0.4
i=0
for f in ${frames//,/ }; do
  npx remotion still src/index.ts $comp $dir/$(printf "%03d" $i)_$f.jpg --frame=$f --scale=$sc --image-format=jpeg --log=error >/dev/null 2>&1 &
  i=$((i+1)); if (( i % 3 == 0 )); then wait; fi
done; wait
n=$(ls $dir | wc -l); rows=$(( (n + cols - 1) / cols ))
ffmpeg -y -loglevel error -pattern_type glob -i "$dir/*.jpg" -vf "tile=${cols}x${rows}:padding=6:color=white" -q:v 3 ../renders/qa/$name.jpg
echo "$n stills -> renders/qa/$name.jpg"
