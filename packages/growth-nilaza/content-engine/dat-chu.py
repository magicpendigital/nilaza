# Đặt chữ và logo bằng máy lên tranh -> 1080x1350. python dat-chu.py <gốc repo> <tranh> <tệp chữ> <ảnh ra>
import sys
from PIL import Image,ImageDraw,ImageFont,ImageStat
from PIL.PngImagePlugin import PngInfo
R,SRC,TXT,OUT=sys.argv[1:];B=R+'/assets/brand/open-reflection/v1/';W,H=1080,1350;IV='#F7F1E6';CH='#151416'
im=Image.open(SRC).convert('RGB');im=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS);top=max(0,(im.height-H)//4);im=im.crop((0,top,W,top+H))
g=ImageDraw.Draw(im);lines=open(TXT,encoding='utf8').read().strip().split('\n')
def font(n):
    f=ImageFont.truetype(B+'source/EBGaramond-Regular.ttf',n)
    try:f.set_variation_by_axes([500])
    except Exception:pass
    return f
def wrap(f):
    out=[]
    for l in lines:
        cur=''
        for w in l.split():
            t=(cur+' '+w).strip()
            if g.textlength(t,font=f)>W-140 and cur:out.append(cur);cur=w
            else:cur=t
        out.append(cur)
    return out
for n in range(96,43,-2):
    f=font(n);rows=wrap(f);h=int(len(rows)*n*1.16)
    if h<=330 and len(rows)<=max(len(lines),4):break
light=lambda box:ImageStat.Stat(im.crop(box).convert('L')).mean[0]
fill=CH if light((60,50,W-60,60+h))>120 else IV;y=56
for r in rows:g.text((70,y),r,font=f,fill=fill);y+=int(n*1.16)
corners=[(810,1268),(74,1268)];box=lambda p:(p[0],p[1]-6,p[0]+196,p[1]+56)
p=min(corners,key=lambda p:ImageStat.Stat(im.crop(box(p)).convert('L')).stddev[0]) # góc nào phẳng hơn thì đặt logo
l=Image.open(B+f"logo/horizontal-{'charcoal' if light(box(p))>120 else 'ivory'}.png").convert('RGBA');l=l.crop(l.getbbox());l=l.resize((196,round(l.height*196/l.width)),Image.LANCZOS);im.paste(l,p,l)
# Ghi vào tệp rằng tranh do AI tạo, theo chuẩn IPTC mà Meta nói là có đọc.
m=PngInfo();m.add_itxt('XML:com.adobe.xmp','<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"/></rdf:RDF></x:xmpmeta><?xpacket end="w"?>')
im.save(OUT,pnginfo=m);print('chữ',n,'dòng',len(rows))
