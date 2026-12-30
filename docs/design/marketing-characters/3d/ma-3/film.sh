# bash film.sh : draws the 192 frames in two processes, then sound, title and the mp4
B="/d/Program Files/Blender Foundation/Blender 5.2/blender.exe"; mkdir -p full; python ui.py
for r in 1-96 97-192; do "$B" -b --factory-startup --python-exit-code 1 --python film.py -- full $r 100 24 > full_$r.log 2>&1 & done; wait
ls full/f_*.png | wc -l; python post.py full go-roi-xoa-thu-3 "$1"
