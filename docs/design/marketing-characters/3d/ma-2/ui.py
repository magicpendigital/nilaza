# Phone screen, one picture per frame. Generic chat app, no real brand.
from PIL import Image,ImageDraw,ImageFont
import os
os.makedirs('ui',exist_ok=True);K=2;W,H=600,1220
F=lambda s,n='segoeui':ImageFont.truetype(f'C:/Windows/Fonts/{n}.ttf',s*K)
A="Dạo này cậu ổn không?\nTớ nhớ mấy hôm mình đi bộ về ghê.";Z="Tớ nhớ cậu."
def fr(t,cur,press,name):
    im=Image.new('RGB',(W*K,H*K),'#FBF5EA');d=ImageDraw.Draw(im)
    R=lambda b,r,c,o=None:d.rounded_rectangle([v*K for v in b],r*K,c,o,3*K if o else 0)
    R((0,0,W,120),0,'#F1E6D3');d.ellipse([v*K for v in(36,34,92,90)],fill='#C9828D');R((112,50,270,72),11,'#CDBFA9')
    for b,i in(((36,150,360,216),(62,174,320,192)),((36,230,270,296),(62,254,226,272))):R(b,30,'#EADFCB');R(i,9,'#CBBDA6')
    R((24,322,W-24,552),34,'#FFFFFF','#D9C9AE');f=F(41);L=[]
    for para in t.split('\n'):
        c=''
        for w in para.split(' '):
            n=(c+' '+w) if c else w
            if d.textlength(n,font=f)>496*K:L.append(c);c=w
            else:c=n
        L.append(c)
    y=346
    for l in L:d.text((54*K,y*K),l,font=f,fill='#2A2422');y+=60
    if cur:
        x=54*K+d.textlength(L[-1],font=f)+4*K;d.rectangle((x,(y-52)*K,x+4*K,(y-6)*K),fill='#0E5A5A')
    R((0,582,W,H),0,'#E9DDC8')
    for r in range(3):
        k=[10,9,7][r];x0=(W-k*57)/2 if r<2 else 100
        for c in range(k):R((x0+c*57+2,600+r*92,x0+c*57+52,675+r*92),10,'#FFFBF3')
    R((508,784,W-10,859),10,'#D6A34B' if press else '#D3C4AB');d.text((530*K,796*K),'⌫',font=F(36,'seguisym'),fill='#2A2422')
    R((130,876,470,951),10,'#FFFBF3');im.save(name)
for f in range(1,193):
    if f<39:n=A[:max(0,len(A)-14+int(min(f,30)*.36))]
    elif f<47:n=A
    elif f<78:n=A[:int(len(A)*(1-((f-46)/31)**.85))]
    elif f<132:n=''
    else:n=Z[:max(0,int((f-131)/1.75))]
    typing=47<=f<78 or 132<=f<152
    fr(n,typing or (f//9)%2==0,47<=f<78 and (f%3<2 or f>55),f'ui/{f:04d}.png')
