# Machine-set text and logo on the 2D drawings -> Facebook feed 1080x1350. Text never comes from an image model.
# python dung-anh.py <repo root> [fb-01|fb-02]
import sys
import numpy as np
from PIL import Image,ImageDraw,ImageFont
R=sys.argv[1];O=R+'/docs/design/marketing-characters/facebook-test/';B=R+'/assets/brand/open-reflection/v1/'
W,H=1080,1350;IV='#F7F1E6';CH='#151416';GO='#C9A45C'
def fit(p,top): # 1024x1536 -> 1080 wide, keep a 1350 window that starts at `top`
    im=Image.open(O+'nguon/'+p).convert('RGB').resize((1080,1620),Image.LANCZOS);return im.crop((0,top,W,top+H))
def text(im,lines,y,size,fill,gap=1.16):
    d=ImageDraw.Draw(im);f=ImageFont.truetype(B+'source/EBGaramond-Regular.ttf',size)
    try:f.set_variation_by_axes([500])
    except Exception:pass
    for l in lines:
        assert d.textlength(l,font=f)<=W-140,(l,d.textlength(l,font=f));d.text((70,y),l,font=f,fill=fill);y+=int(size*gap)
def logo(im,name,x,y,w):
    l=Image.open(B+f'logo/{name}.png').convert('RGBA');l=l.crop(l.getbbox());l=l.resize((w,round(l.height*w/l.width)),Image.LANCZOS);im.paste(l,(x,y),l)
def rod(im,x0,y): # curtain rail over the flat top edge of the window
    d=ImageDraw.Draw(im);d.rounded_rectangle((x0,y-9,W+20,y+9),9,'#7A4A38','#2A1C1A',4);d.ellipse((x0-15,y-15,x0+15,y+15),fill='#8E5842',outline='#2A1C1A',width=4)
def fb01(src):
    im=fit(src,40);text(im,['Đừng hỏi lá bài bao giờ hết buồn.','Hỏi tối nay ăn gì trước đã.'],80,72,IV);logo(im,'horizontal-charcoal',764,1268,196);im.save(O+'fb-01.png')
def fb02_panels(): # the three drawings at 1080x1620 with the fixes the drawings needed; no text
    full=lambda p:Image.open(O+'nguon/'+p).convert('RGB').resize((1080,1620),Image.LANCZOS)
    yr=round(302/900*1620);A=np.asarray(full('fb-02-ngu-som.png')).astype(float) # phone in panel 1 gets the same rose case as panel 2
    s=1080/1024;q=[(160,262),(285,170),(836,187),(850,215),(846,252),(766,332),(170,316),(155,290)] # phone outline, 5x crop at (740,1020)
    M=Image.new('L',(W,1620));ImageDraw.Draw(M).polygon([((740+x/5)*s,(1020+y/5)*s) for x,y in q],fill=255);L=A.mean(2);m=np.asarray(M)/255*np.clip((150-L)/20,0,1) # the lit finger stays
    A=A*(1-m[...,None])+np.clip(np.array([201,130,141])*(L/88)[...,None],0,255)*m[...,None];a=Image.fromarray(A.astype('uint8'))
    b=np.asarray(full('fb-02-ngu-som-2.png')).astype(float);yy,xx=np.mgrid[0:1620,0:W] # lamp off, only the phone lights the tent
    g=np.exp(-(((xx-800)/330)**2+((yy-1150)/300)**2))[...,None];b=b*(np.array([.36,.40,.58])*(1-g)+np.array([1.0,.97,.9])*g);b=Image.fromarray(np.clip(b,0,255).astype('uint8'))
    c=full('fb-02-ngu-som-3.png')
    for im in(a,b,c):rod(im,712,yr)
    return a,b,c
def fb02():
    a,b,c=[im.crop((0,190,W,190+H)) for im in fb02_panels()]
    text(a,['Số chủ đạo của tôi','là 7.'],74,96,CH);text(b,['Số lần hứa ngủ sớm','tuần này'],74,96,IV);text(c,['cũng là 7.'],74,112,CH)
    logo(c,'horizontal-charcoal',806,90,204)
    for i,im in enumerate((a,b,c),1):im.save(O+f'fb-02-{i}.png')
if __name__=='__main__':
    w=sys.argv[2] if len(sys.argv)>2 else ''
    if w!='fb-02':
        import os;fb01('fb-01-an-gi-v2.png' if os.path.exists(O+'nguon/fb-01-an-gi-v2.png') else 'fb-01-an-gi.png')
    if w!='fb-01':fb02()
