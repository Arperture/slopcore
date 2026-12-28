# puts the cut to the close-up on the beat (3.96 s, was 4.08): the closed-mouth start of the close-up, frames 98..118, is stretched to 95..118
set -e; cd /tmp/r5; rm -rf ri ro f25; mkdir ri ro f25
ffmpeg -v error -y -i out/25-26.mp4 -vf scale=1920:1080:flags=lanczos -frames:v 137 f25/%04d.png
python3 -c "
import shutil
for j,i in enumerate(range(98,119)): shutil.copy(f'f25/{i+1:04d}.png',f'ri/{j+1:04d}.png')"
R=$(ls -d /tmp/r2/rife/*/); ${R}rife-ncnn-vulkan -i ri -o ro -m ${R}rife-v4.6 -g -1 -n 24 -j 1:3:1 >/dev/null 2>&1
ls ro | wc -l
i=96; for f in ro/*.png; do cp $f f25/$(printf %04d $i).png; i=$((i+1)); done
ffmpeg -v error -y -framerate 24 -i f25/%04d.png -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p -vf scale=out_color_matrix=bt709 n/25.mp4
