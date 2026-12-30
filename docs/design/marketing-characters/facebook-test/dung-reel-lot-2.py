# fb-07 as a 2D Reel: locked camera, silence as the joke, the app's own card turned over. python dung-reel-lot-2.py <repo root> [still seconds out.png]
import sys,subprocess,importlib.util,wave,os,tempfile
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
R=sys.argv[1];s=importlib.util.spec_from_file_location('l',R+'/docs/design/marketing-characters/facebook-test/dung-lot-2.py');l=importlib.util.module_from_spec(s);s.loader.exec_module(l);d=l.d
F=24;T=16.5 # shot times: 0 ask, 3.2 ask again, 6.2 card turns full screen, 11.8 answer
def bg(n):
    im=Image.open(l.L+f'fb-07-giuong-{n}.png').convert('RGB');return im.resize((1280,1920),Image.LANCZOS).crop((OX[n],0,OX[n]+1080,1920))
OX={1:60,'2b':60,'3c':60}
def tilt(name,w): # the card lying on the table, seen in perspective
    c=Image.open(l.CARD+name).convert('RGB').resize((400,690),Image.LANCZOS).convert('RGBA');m=Image.new('L',c.size);ImageDraw.Draw(m).rounded_rectangle((0,0,399,689),34,fill=255);c.putalpha(m)
    h=round(w*.62);k=round(w*.10);q=[(k,0),(w-k,0),(w,h),(0,h)];A=[];B=[]
    for (x,y),(u,v) in zip(q,[(0,0),(400,0),(400,690),(0,690)]):A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]];B+=[u,v]
    return c.transform((w,h),Image.PERSPECTIVE,np.linalg.solve(np.array(A,float),np.array(B,float)),Image.BICUBIC)
def lay(im,c,x,y):
    sh=Image.new('L',im.size);sh.paste(c.getchannel('A'),(x+4,y+12));sh=sh.filter(ImageFilter.GaussianBlur(9)).point(lambda v:int(v*.5));im.paste((30,14,10),(0,0),sh);im.paste(c,(x,y),c)
BACK='deck-backs/celestial-reverie.jpg';SUN='celestial-reverie/cards/major-19-sun.jpg'
A=bg(1);lay(A,tilt(BACK,300),390,1610)
B=bg('2b');lay(B,tilt(BACK,300),390,1610)
C=bg('3c');lay(C,tilt(SUN,300),390,1610)
def say(im,lines,y,size,fill):im=im.copy();d.text(im,lines,y,size,fill);return im
A1=say(A,['Lá bài ơi,','sếp có duyệt','đơn nghỉ phép không?'],170,96,d.CH);B1=say(B,['Gật nhẹ một cái','cũng được.'],230,96,d.CH)
C1=say(C,['Niềm vui nhỏ của tôi:','nghe một bài','chín lần liền.'],150,92,d.CH);d.logo(C1,'horizontal-charcoal',74,488,220)
def face(name):
    c=Image.open(l.CARD+name).convert('RGB').resize((560,966),Image.LANCZOS).convert('RGBA');m=Image.new('L',c.size);ImageDraw.Draw(m).rounded_rectangle((0,0,559,965),46,fill=255);c.putalpha(m);return c
FB,FS=face(BACK),face(SUN);BASE=Image.new('RGB',(1080,1920),'#0B3536');Q=BASE.copy()
d.text(Q,['Niềm vui nhỏ nào bạn có thể','đón nhận mà không cần','chứng minh điều gì?'],1270,82,d.IV)
def frame(t):
    if t<3.2:return A1
    if t<6.2:return B1 if t>=3.7 else B
    if t<11.8:
        u=t-6.2;im=(BASE if u<1.15 else Image.blend(BASE,Q,min(1,(u-1.15)/.25))).copy();a=np.clip((u-.35)/.45,0,1);a=a*a*(3-2*a);w=np.cos(np.pi*a);c=FB if w>0 else FS;k=max(4,round(560*abs(w)));c=c.resize((k,966),Image.BICUBIC);im.paste(c,(540-k//2,250),c);return im
    return C1 if t>=12.1 else C
if len(sys.argv)>3:
    ts=[float(x) for x in sys.argv[2].split(',')];w=Image.new('RGB',(540*len(ts),960))
    for i,t in enumerate(ts):w.paste(frame(t).resize((540,960)),(540*i,0))
    w.save(sys.argv[3]);sys.exit()
sr=48000;t=np.arange(int(T*sr))/sr;a=np.zeros_like(t);rng=np.random.default_rng(7);n=rng.standard_normal(len(t))
def pluck(at,f,v,dec=.4):
    q=t-at;q=np.where(q<0,1e9,q);a[:]+=np.where(q<5,v*np.exp(-np.minimum(q,50)/dec)*np.minimum(q/.004,1)*(np.sin(2*np.pi*f*q)+.3*np.sin(4*np.pi*f*q)),0)
def noise(at,dur,v,k):
    q=(t-at)/dur;e=np.where((q>0)&(q<1),np.sin(np.pi*np.clip(q,0,1))**2,0);a[:]+=np.convolve(n,np.ones(k)/k,'same')*np.sqrt(k)*e*v
a+=np.convolve(n,np.ones(300)/300,'same')*.05 # room
pluck(.12,440,.11);pluck(.32,587,.10);pluck(3.75,440,.11);pluck(3.95,587,.10)
noise(6.55,.42,.10,6);noise(6.96,.05,.13,14) # paper turning, then the tap on the table
for r in range(3): # the same little tune, again and again
    for x,f in((0,587),(.2,740),(.4,880),(.7,740),(.9,988),(1.2,880)):pluck(11.85+r*1.45+x,f,.12,.3);pluck(11.85+r*1.45+x,f/4,.05,.3)
wav=os.path.join(tempfile.gettempdir(),'nilaza-fb07.wav')
with wave.open(wav,'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(a,-1,1)*32000).astype('<i2').tobytes())
out=d.O+'fb-07-reel-2d.mp4';p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','24','-i','-','-i',wav,'-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],stdin=subprocess.PIPE)
for i in range(round(T*F)):p.stdin.write(frame(i/F).tobytes())
p.stdin.close();assert p.wait()==0;print(out)
