mkdir -p $1; rm -f $1/f_*.png
"/d/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --factory-startup --python-exit-code 1 --python film.py -- $1 $2 ${3:-45} 12 > $1.log 2>&1; echo rc $?; grep -A12 Traceback $1.log
python - $1 <<'P'
import sys,glob
from PIL import Image
i=[Image.open(p) for p in sorted(glob.glob(sys.argv[1]+'/f_*.png'))];w,h=i[0].size;c=min(5,len(i));r=-(-len(i)//c);o=Image.new('RGB',(w*c,h*r))
for k,m in enumerate(i):o.paste(m,(k%c*w,k//c*h))
o.save(sys.argv[1]+'.png')
P
