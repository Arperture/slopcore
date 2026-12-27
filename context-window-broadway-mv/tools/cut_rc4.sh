#!/usr/bin/env bash
# Makes the rough cut 4 clips from the raw Higgsfield renders. Usage: cut_rc4.sh RAW_DIR OUT_DIR
# Frame counts at 24 fps; each clip starts where its voice audio was cut from the song, so lip sync holds.
set -e; raw=$1; out=$2; mkdir -p "$out"
enc="-c:v libx264 -crf 16 -preset fast -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -video_track_timescale 12288"
c(){ [ -f "$raw/$2.mp4" ] || { echo "missing $2"; return 0; }; ffmpeg -v error -y -i "$raw/$2.mp4" -an -vf "$4fps=24,scale=1920:1080:flags=lanczos,setsar=1,tpad=stop_mode=clone:stop_duration=1" -frames:v $3 $enc "$out/$1.mp4"; }
c 07 07-08 279 "" & c 09 09-10 247 "" & c 11 11 259 "" & wait
c 13 13 161 "" & c 17 17-20 338 "" & c 21 21-22 166 "" & wait
# The rise draft jumps to another view at 20.58 s: keep the first 20.5 s and slow it to 22 s.
c 14 14-16 528 "trim=end=20.5,setpts=PTS*22/20.5," & c 23 23-24 216 "" & c 25 25-26 137 "" & c 27 27-28 192 "" & wait
# The older park shot now ends where the new shot 7 begins (0:37.6).
ffmpeg -v error -y -i "$(dirname "$0")/../clips-rc3/C.mp4" -an -frames:v 199 $enc "$out/C.mp4"
# Shot 20 (clip 17-20 from frame 232) came back in the look of the rough animation. Until it is remade,
# the approved still stands in with a slow push in.
if [ -f "$raw/17-20.mp4" ]; then still=${3:?path to shot-20-digital-ghost.png}
ffmpeg -v error -y -i "$raw/17-20.mp4" -loop 1 -framerate 24 -i "$still" -an -filter_complex "[0:v]fps=24,trim=end_frame=232,scale=1920:1080:flags=lanczos,setsar=1,format=yuv420p[a];[1:v]scale=7680:4320,zoompan=z='1+0.05*on/106':x='(iw-iw/zoom)*0.6':y='(ih-ih/zoom)*0.6':d=1:s=1920x1080:fps=24,trim=end_frame=106,setsar=1,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[b];[a][b]concat=n=2" -frames:v 338 $enc "$out/17.mp4"; fi
