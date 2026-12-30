from PIL import Image
from pathlib import Path
import sys
p=Path(sys.argv[1] if len(sys.argv)>1 else 'out')
if p==Path('out'):
 # The generated study is the fixed visual target for every iteration.
 from shutil import copyfile
 copyfile('review/reference.png',p/'ref3d.png')
im=Image.open('ref/A-face-standard.png')
page=Image.new('RGB',(2800,1400),'#fff4e5')
for i,(name,x,y) in enumerate([('front',305,251),('34',769,251),('side',1248,251),('back',1238,755)]):
 a=im.crop((x-251,y-251,x+251,y+251)).resize((700,700),Image.Resampling.LANCZOS)
 page.paste(a,(i%2*1400,i//2*700))
 page.paste(Image.open(p/('head_'+name+'.png')),(i%2*1400+700,i//2*700))
page.save(p/'compare.png')
b=Image.new('RGB',(1800,700),'#fff4e5')
b.paste(page.resize((1400,700),Image.Resampling.LANCZOS))
b.paste(Image.open(p/'body_front.png').resize((420,600)),(1390,50))
b.save('check.png')
if (p/'worry.png').exists():
 page=Image.new('RGB',(1350,450))
 for i,name in enumerate(['blink','smile','worry']):page.paste(Image.open(p/(name+'.png')).resize((450,450)),(450*i,0))
 page.save('expressions.png')
