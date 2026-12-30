# Scene 3 of fb-07: same drawing as scene 1, with headphones and happily closed eyes drawn on top. python ve-tai-nghe.py <repo root>
import sys,math
from PIL import Image,ImageDraw,ImageFilter
L=sys.argv[1]+'/docs/design/marketing-characters/facebook-test/lot-2/';K=4
im=Image.open(L+'fb-07-giuong-1.png').convert('RGB');INK='#17100F';ROSE='#B85E63';DARK='#97484F';IV='#F6E6D2'
skin=im.getpixel((548,690));m=Image.new('L',(1024*K,1536*K));g=ImageDraw.Draw(m);P=lambda q:[(x*K,y*K) for x,y in q]
g.polygon(P([(434,703),(452,690),(478,683),(505,694),(521,722),(518,738),(498,744),(470,742),(449,728)]),fill=255)
g.polygon(P([(561,712),(562,688),(578,668),(606,659),(631,664),(634,674),(624,702),(612,718),(596,727),(570,728)]),fill=255)
im.paste(Image.new('RGB',im.size,skin),(0,0),m.resize(im.size,Image.LANCZOS).filter(ImageFilter.GaussianBlur(1)))
o=Image.new('RGBA',(1024*K,1536*K));g=ImageDraw.Draw(o)
def stroke(a,c,b,w):
    for i in range(400):
        t=i/399;x=(1-t)**2*a[0]+2*t*(1-t)*c[0]+t*t*b[0];y=(1-t)**2*a[1]+2*t*(1-t)*c[1]+t*t*b[1];r=w*(.35+.65*math.sin(math.pi*t))/2;g.ellipse([(x-r)*K,(y-r)*K,(x+r)*K,(y+r)*K],fill=INK)
stroke((443,722),(474,676),(512,724),8);stroke((566,706),(592,656),(630,694),8)
stroke((446,719),(440,714),(436,706),4);stroke((627,692),(633,688),(635,680),4)
def ell(cx,cy,rx,ry,f):g.ellipse([(cx-rx)*K,(cy-ry)*K,(cx+rx)*K,(cy+ry)*K],fill=f)
def band(r1,r2,f):
    q=lambda e:[(520+(172+e)*math.cos(math.pi*(1+i/120)),690+(245+e)*math.sin(math.pi*(1+i/120))) for i in range(121)]
    g.polygon(P(q(r2)+q(r1)[::-1]),fill=f)
band(-14,14,INK);band(-9,9,ROSE);band(3,6,'#D48A8C')
for cx,cy,s in((345,715,1),(696,692,-1)):
    ell(cx+16*s,cy,30,60,INK);ell(cx+16*s,cy,25,55,IV);ell(cx-4*s,cy,36,64,INK);ell(cx-4*s,cy,31,59,ROSE);ell(cx-8*s,cy,18,38,DARK);ell(cx-9*s,cy-1,14,33,ROSE)
o=o.resize(im.size,Image.LANCZOS);im.paste(o,(0,0),o);im.save(L+'fb-07-giuong-3c.png')
