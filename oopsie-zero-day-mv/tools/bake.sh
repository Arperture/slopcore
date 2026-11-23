#!/bin/bash
# bake.sh <raw.mp4> <out.mp4> <stage>   stage: none | desat | flat | outline
# Scales the 1440x2560 / 24 fps lip-sync clip to 1080x1920 / 30 fps, strips audio, and applies the "fidelity decay" look.
in=$1; out=$2; stage=${3:-none}
base="fps=30,scale=1080:1920:flags=lanczos"
case $stage in
  none)    vf="$base" ;;
  desat)   vf="$base,eq=saturation=0.62:contrast=1.1:brightness=-0.02,noise=alls=10:allf=t" ;;
  flat)    vf="$base,eq=saturation=0.25:contrast=1.35,lutyuv=y='floor(val/46)*46+23',noise=alls=14:allf=t" ;;
  outline) vf="$base,format=gray,eq=contrast=2.2:brightness=0.12:gamma=1.5,gblur=sigma=1.6,edgedetect=low=0.008:high=0.035,dilation,dilation,eq=contrast=2.2:brightness=0.14,format=rgb24,colorchannelmixer=rr=0.8:rg=0:rb=0:gr=0:gg=0.76:gb=0:br=0:bg=0:bb=1.0,noise=alls=8:allf=t" ;;
esac
ffmpeg -y -loglevel error -i "$in" -an -vf "$vf" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -movflags +faststart "$out"
