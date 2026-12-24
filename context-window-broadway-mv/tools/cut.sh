# rough cut: every clip trimmed to its place in the song
cd /tmp/w/v3; mkdir -p seg; : > seg/l.txt
L1=/mnt/project-files/context-window-broadway/video-tests/finale-retake-minimax-h3-raw.mp4
cl=(A B C D E F G H I J K L1 L2 M N O P); st=(0 343 703 914 1181 1514 1848 2196 2376 2609 2880 3031 3233 3425 3624 3938 4286 4631)
one(){ c=$1; n=$2; f=out/$c.mp4; [ -f fx/$c.mp4 ] && f=fx/$c.mp4; [ $c = L1 ] && f=$L1
ffmpeg -v error -y -i $f -an -vf "fps=24,scale=1920:1080:flags=area,setsar=1,tpad=stop_mode=clone:stop_duration=1" -frames:v $n -c:v libx264 -crf 16 -preset fast -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -threads 2 seg/$c.mp4; }
for i in ${!cl[@]}; do n=$((st[i+1]-st[i])); one ${cl[i]} $n & echo "file '${cl[i]}.mp4'" >> seg/l.txt; [ $((i%2)) = 1 ] && wait; done; wait
ffmpeg -v error -y -f concat -i seg/l.txt -i /mnt/project-files/context-window/context-window-broadway-cover.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart rough.mp4
ffprobe -v error -show_entries stream=codec_type,nb_frames,duration,width,height -of csv rough.mp4
