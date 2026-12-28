# rough cut 2: rough cut 1 with ten clips swapped for their free edits; same song, same timing
cd /tmp/r2; : > seg/l.txt; V=/tmp/w/v3
L1=/mnt/project-files/context-window-broadway/video-tests/finale-retake-minimax-h3-raw.mp4
cl=(A B C D E F G H I J K L1 L2 M N O P); st=(0 343 703 914 1181 1514 1848 2196 2376 2609 2880 3031 3233 3425 3624 3938 4286 4631)
for i in ${!cl[@]}; do c=${cl[i]}; n=$((st[i+1]-st[i])); f=$V/out/$c.mp4; [ -f $V/fx/$c.mp4 ] && f=$V/fx/$c.mp4; [ -f new/$c.mp4 ] && f=new/$c.mp4; [ $c = L1 ] && f=$L1
ffmpeg -v error -y -i $f -an -vf "fps=24,scale=1920:1080:flags=area,setsar=1,tpad=stop_mode=clone:stop_duration=1" -frames:v $n -c:v libx264 -crf 16 -preset fast -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 seg/$c.mp4; echo "file '$c.mp4'" >> seg/l.txt; done
M=/mnt/project-files/context-window/context-window-broadway-cover.mp3
ffmpeg -v error -y -f concat -i seg/l.txt -i $M -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart master.mp4
ffmpeg -v error -y -i master.mp4 -c:v libx264 -b:v 3700k -maxrate 9M -bufsize 14M -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart web.mp4
