#!/usr/bin/env bash
# Start a new slopcore video project from the template.
#   new_project.sh <destination folder> [cast name ...]
#   e.g. new_project.sh ~/slopcore/context-window-2-mv claudia     (a video starring Claudia)
#        new_project.sh ~/slopcore/hype-machine-mv                  (a new avatar, or no performer)
# Copies the template and the named cast folders (assets/cast/<name>/, see references/cast.md), then gets the
# video toolkit (Remotion) in place: if a neighbouring project already has the same version installed it is
# linked (seconds, no download), otherwise it runs npm install (a few minutes).
set -euo pipefail
dest=${1:?usage: new_project.sh <destination folder> [cast name ...]}
shift
here=$(cd "$(dirname "$0")/.." && pwd)
for name in "$@"; do
  [[ -d $here/assets/cast/$name ]] || { echo "no cast member '$name'; known: $(ls "$here/assets/cast" | tr '\n' ' ')" >&2; exit 1; }
done
[[ -e $dest && -n $(ls -A "$dest" 2>/dev/null) ]] && { echo "$dest already exists and is not empty" >&2; exit 1; }
mkdir -p "$dest"
cp -R "$here/assets/template/." "$dest/"
mkdir -p "$dest/public/img" "$dest/assets/cast" "$dest/raw/outtakes"
for name in "$@"; do
  cp -R "$here/assets/cast/$name" "$dest/assets/cast/"
  echo "cast: $name (read assets/cast/$name/profile.md before writing prompts)"
done
[[ $# -eq 0 ]] && echo "no recurring cast copied: build a new avatar in assets/cast/<name>/ or go without a performer (references/cast.md)"
cd "$dest"
want=$(python3 -c "import json; print(json.load(open('package.json'))['dependencies']['remotion'])")
linked=""
for nm in ../*/node_modules ../*/*/node_modules; do
  [[ -f $nm/remotion/package.json && -d $nm/@remotion/bundler && -d $nm/@remotion/fonts ]] || continue
  have=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['version'])" "$nm/remotion/package.json")
  if [[ $have == "$want" ]]; then ln -s "$(cd "$nm" && pwd)" node_modules; linked=$nm; break; fi
done
if [[ -n $linked ]]; then echo "linked node_modules from $linked"; else echo "installing Remotion $want (a few minutes)"; npm install --no-audit --no-fund --loglevel=error; fi
python3 tools/manifest.py
echo "project ready in $dest"
echo "next: set HOST in src/shots.ts, then: npx tsc --noEmit && node stills.mjs demo \"3,9,17,25,33,41,49,57\" 4"
