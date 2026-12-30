from PIL import Image,ImageDraw,ImageFont
import os,glob
os.makedirs('ui',exist_ok=True)
F=lambda s:ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',s)
W,H=600,1220
A="Dạo này cậu ổn không?\nTớ nhớ mấy hôm mình đi bộ về ghê."
def fr(n,blinkon=True,press=False):
    im=Image.new('RGB',(W,H),'#FBF5EA');d=ImageDraw.Draw(im)
    d.rectangle((0,0,W,120),fill='#F1E6D3');d.ellipse((36,34,92,90),fill='#C9828D');d.rounded_rectangle((112,50,270,72),11,fill='#CDBFA9')
    d.rounded_rectangle((36,170,360,240),30,fill='#EADFCB');d.rounded_rectangle((62,196,320,214),9,fill='#CBBDA6')
    d.rounded_rectangle((36,256,270,326),30,fill='#EADFCB');d.rounded_rectangle((62,282,226,300),9,fill='#CBBDA6')
    d.rounded_rectangle((24,345,W-24,545),34,fill='#FFFFFF',outline='#D9C9AE',width=3)
    t=A[:n];f=F(37);lines=[]
    for para in t.split('\n'):
        cur=''
        for wd in para.split(' '):
            c=(cur+' '+wd) if cur else wd
            if d.textlength(c,font=f)>490:lines.append(cur);cur=wd
            else:cur=c
        lines.append(cur)
    y=362
    for l in lines:d.text((52,y),l,font=f,fill='#2A2422');y+=50
    if blinkon:
        x=52+d.textlength(lines[-1],font=f)+4;d.rectangle((x,y-46,x+4,y-6),fill='#0E5A5A')
    if not t:d.text((66,492),'',font=f,fill='#B8AA94')
    d.rectangle((0,575,W,H),fill='#E9DDC8')
    for r in range(3):
        k=[10,9,7][r];w=52;x0=(W-k*57)/2 if r<2 else 20
        for c in range(k):d.rounded_rectangle((x0+c*57+2,592+r*92,x0+c*57+w,667+r*92),10,fill='#FFFBF3')
    d.rounded_rectangle((426,776,W-14,851),10,fill='#D6A34B' if press else '#D3C4AB');d.text((540,785),'⌫',font=ImageFont.truetype('C:/Windows/Fonts/seguisym.ttf',36),fill='#2A2422')
    d.rounded_rectangle((130,868,470,943),10,fill='#FFFBF3')
    return im
N=len(A)
for f in range(1,193):
    if f<53:n=min(N,int(N-4+max(0,f-45)*.6))
    elif f<58:n=N
    elif f<93:n=int(N*(1-(f-57)/35))
    else:n=0
    fr(max(0,n),(f//10)%2==0 or 58<=f<93,58<=f<93).save(f'ui/{f:04d}.png')
