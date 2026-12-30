for r in 1-86 87-192; do "/d/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --python scene.py -- "$(pwd -W)/$1" anim $r > $1/log_$r.txt 2>&1 & done; wait; ls $1/*.png | wc -l
