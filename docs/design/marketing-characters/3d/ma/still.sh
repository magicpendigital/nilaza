for f in ${2//,/ }; do "/d/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --python scene.py -- "$(pwd -W)/$1" still $f 2>&1 | grep -A10 -iE "error|traceback" & done; wait
python - $1 $2 <<'P'
import sys
from PIL import Image
vs=sys.argv[2].split(',');ims=[Image.open(f'{sys.argv[1]}_{v}.png').convert('RGB') for v in vs]
w,h=ims[0].size;o=Image.new('RGB',(w*len(ims),h))
for i,m in enumerate(ims):o.paste(m,(i*w,0))
o.save(sys.argv[1]+'.png')
P
