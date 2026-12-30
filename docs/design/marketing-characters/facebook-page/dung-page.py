# Facebook Page avatar and cover. Logo and text come from the brand files, never from an image model.
# python dung-page.py <repo root> [scene png]
# Cover master 1640x720: desktop crops to 1640x624 (48 px off top and bottom), phones crop to 1280x720 (180 px off each side).
import sys
from PIL import Image,ImageDraw,ImageFont
R=sys.argv[1];O=R+'/docs/design/marketing-characters/facebook-page/';B=R+'/assets/brand/open-reflection/v1/'
SRC=sys.argv[2] if len(sys.argv)>2 else 'canh-binh-minh.png'
CH='#151416';W,H=1640,720;X=232
def font(name,size,wght):
    f=ImageFont.truetype(B+f'source/{name}-Regular.ttf',size)
    try:f.set_variation_by_axes([wght])
    except Exception:pass
    return f
def avatar(): # official app icon, slightly closer because Facebook cuts a circle
    im=Image.open(B+'icon/app-icon-teal-1024.png').convert('RGB');im.crop((72,72,952,952)).resize((1024,1024),Image.LANCZOS).save(O+'avatar.png')
def cover():
    s=Image.open(O+SRC).convert('RGB').resize((1152,768),Image.LANCZOS).crop((0,24,1152,24+H)) # 0.75 scale keeps the whole head inside the desktop crop
    im=Image.new('RGB',(W,H));im.paste(s.crop((0,0,120,H)),(0,0)) # plant; then only plain wall and table are widened by 488 px
    im.paste(s.crop((120,0,470,H)).resize((350+W-1152,H),Image.BICUBIC),(120,0));im.paste(s.crop((470,0,1152,H)),(470+W-1152,0));d=ImageDraw.Draw(im)
    y=132;f=font('EBGaramond',100,500)
    for l in('Một khoảng mở','để lắng nghe mình.'):d.text((X,y),l,font=f,fill=CH);y+=112
    y+=36;f=font('HankenGrotesk',40,450)
    for l in('Bạn đồng hành AI cho những câu hỏi,','cảm xúc và khám phá bản thân.'):d.text((X,y),l,font=f,fill=CH);y+=54
    im.save(O+'cover.png')
def preview(): # rough mock of the two crops with the round avatar
    c=Image.open(O+'cover.png');a=Image.open(O+'avatar.png');s=Image.new('RGB',(1720,650),'white');d=ImageDraw.Draw(s)
    def av(x,y,r):
        m=Image.new('L',(r*4,r*4));ImageDraw.Draw(m).ellipse((0,0,r*4-1,r*4-1),fill=255);d.ellipse((x-6,y-6,x+r+6,y+r+6),fill='white');s.paste(a.resize((r,r),Image.LANCZOS),(x,y),m.resize((r,r),Image.LANCZOS))
    s.paste(c.crop((0,48,W,672)).resize((1094,416),Image.LANCZOS),(20,20));av(60,400,224);d.text((310,460),'Nilaza',font=font('HankenGrotesk',44,700),fill=CH)
    s.paste(c.crop((180,0,1460,H)).resize((520,292),Image.LANCZOS),(1170,20));av(1192,230,150);d.text((1192,400),'Nilaza',font=font('HankenGrotesk',34,700),fill=CH)
    for i,r in enumerate((80,48,32)):av(1192+i*110,480,r)
    s.save(O+'xem-thu.png')
if __name__=='__main__':avatar();cover();preview()
