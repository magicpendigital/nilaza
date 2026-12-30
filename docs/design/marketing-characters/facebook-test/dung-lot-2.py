# Lot 2 (fb-04, fb-05, fb-06): machine-set text, logo and the app's own card art on the 2D drawings -> 1080x1350.
# python dung-lot-2.py <repo root>
import sys,importlib.util
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R=sys.argv[1];s=importlib.util.spec_from_file_location('d',R+'/docs/design/marketing-characters/facebook-test/dung-anh.py');d=importlib.util.module_from_spec(s);s.loader.exec_module(d)
L=d.O+'lot-2/';CARD=R+'/apps/mobile/assets/runtime/tarot/'
def font(size,italic=False):
    f=ImageFont.truetype(d.B+'source/EBGaramond-Regular.ttf',size)
    try:f.set_variation_by_axes([500])
    except Exception:pass
    return f
def card(name,w,deg=0): # real app card, rounded, with a soft shadow
    c=Image.open(CARD+name).convert('RGB');c=c.resize((w*2,round(c.height*w*2/c.width)),Image.LANCZOS);m=Image.new('L',c.size);ImageDraw.Draw(m).rounded_rectangle((0,0,c.width-1,c.height-1),w//9,fill=255)
    p=60;o=Image.new('RGBA',(c.width+4*p,c.height+4*p));sh=Image.new('L',o.size);sh.paste(m,(2*p+8,2*p+22));sh=sh.filter(ImageFilter.GaussianBlur(20)).point(lambda v:int(v*.45))
    o.paste((40,24,20,255),(0,0),sh);o.putalpha(sh);c.putalpha(m);o.alpha_composite(c,(2*p,2*p));o=o.rotate(deg,Image.BICUBIC,True);return o.resize((o.width//2,o.height//2),Image.LANCZOS)
def fb04():
    im=Image.open(L+'fb-04-dep-lech-2.png').convert('RGB').resize((1080,1620),Image.LANCZOS).crop((0,172,1080,1522))
    g=ImageDraw.Draw(im);[g.text((1012,y),t,font=font(68),fill=d.CH,anchor='ra') for y,t in((36,'Đầu năm rút lá The Fool,'),(114,'hăng quá, xỏ nhầm cả dép.'))];c=card('celestial-reverie/cards/major-00-fool.jpg',236,5);im.paste(c,(-22,330),c);d.logo(im,'horizontal-charcoal',850,1290,184);im.save(d.O+'fb-04.png')
def fb05():
    im=Image.open(L+'fb-05-danh-sach.png').convert('RGB').resize((1080,1620),Image.LANCZOS).crop((0,130,1080,1480))
    d.text(im,['Kế hoạch nằm nghỉ','của một Xử Nữ'],34,76,d.IV);g=ImageDraw.Draw(im);f=font(50);x=312;y=410
    for done,rows in((1,['Viết kế hoạch','nằm nghỉ']),(0,['Nằm, từ 14:00','đến 14:20']),(0,['Kiểm tra lại xem','nằm đúng chưa'])):
        g.rounded_rectangle((x,y+12,x+40,y+52),6,outline=d.CH,width=4)
        if done:g.line([(x+7,y+30),(x+18,y+44),(x+46,y+2)],fill='#0E5A5A',width=8,joint='curve')
        for i,t in enumerate(rows):g.text((x+66,y+i*60),t,font=f,fill=d.CH);assert x+66+g.textlength(t,font=f)<862,t
        y+=322
    d.logo(im,'horizontal-ivory',74,1282,190);im.save(d.O+'fb-05.png')
def fb06(): # three uneven rows, one joke; the last row is the tallest
    im=Image.new('RGB',(1080,1350),d.CH);y=0
    for n,top,h,lines,ty,size,fill in(('',0,398,['Định viết nhật ký','cho thật sâu sắc.'],100,58,d.IV),('-2',200,398,['Bốn tiếng sau.'],34,62,d.IV),('-3',35,546,['“Hôm nay','canh ngon.”'],54,84,d.CH)):
        p=Image.open(L+f'fb-06-nhat-ky{n}.png').convert('RGB');k=1080/p.width
        if n=='-3':p.paste(p.crop((1168,322,1182,336)),(1154,306));g=ImageDraw.Draw(p);g.ellipse((1306,336,1314,344),fill='#2A1C1A') # her mole was drawn under the wrong eye
        p=p.resize((1080,round(p.height*k)),Image.LANCZOS);t=round(top*k);p=p.crop((0,t,1080,t+h));d.text(p,lines,ty,size,fill)
        if n=='-3':d.logo(p,'horizontal-charcoal',74,300,204)
        im.paste(p,(0,y));y+=h+4
    im.save(d.O+'fb-06.png')
if __name__=='__main__':
    for k in sys.argv[2:] or('fb04','fb05','fb06'):globals()[k]()
