#!/usr/bin/env bash
# tools/fetch_gen.sh <list>   lines: "<slot>#<take> <hf file stem>"  -> raw/gen/<slot>_<take>.png, plus renders/qa/takes_<slot>.jpg
set -euo pipefail
base=https://d8j0ntlcm91z4.cloudfront.net/user_33OO3vKsKDtpmjLQShIWOTRxc3s
mkdir -p raw/gen renders/qa
while read -r key stem; do
  [[ -z $key ]] && continue
  slot=${key%#*}; take=${key#*#}
  [[ -f raw/gen/${slot}_$take.png ]] || curl -sS --retry 3 -o raw/gen/${slot}_$take.png "$base/$stem.png" &
done < "$1"
wait
for slot in $(cut -d'#' -f1 "$1" | sort -u); do
  files=(raw/gen/${slot}_*.png)
  args=(); for f in "${files[@]}"; do args+=(-i "$f"); done
  n=${#files[@]}; fl=""; for ((i=0;i<n;i++)); do fl+="[$i:v]scale=-1:640[v$i];"; done
  for ((i=0;i<n;i++)); do fl+="[v$i]"; done
  ffmpeg -loglevel error -y "${args[@]}" -filter_complex "${fl}hstack=inputs=$n" renders/qa/takes_$slot.jpg
done
ls renders/qa/takes_*
