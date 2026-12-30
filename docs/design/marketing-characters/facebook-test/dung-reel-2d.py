# fb-02 as a 2D Reel: three drawings, slow camera, machine-set text, small synthetic sound. No render farm, seconds not hours.
# python dung-reel-2d.py <repo root>
import sys,subprocess,importlib.util,wave,os,tempfile
import numpy as np
from PIL import Image,ImageDraw,ImageFont
R=sys.argv[1];s=importlib.util.spec_from_file_location('d',R+'/docs/design/marketing-characters/facebook-test/dung-anh.py');d=importlib.util.module_from_spec(s);s.loader.exec_module(d)
F=24;DUR=[2.4,2.6,3.2];N=[round(x*F) for x in DUR];P=[p.resize((1280,1920),Image.LANCZOS) for p in d.fb02_panels()]
def layer(lines,size,fill,brand=False):
    im=Image.new('RGBA',(1080,1920));d.text(im,lines,365 if brand else 235,size,fill)
    if brand:d.logo(im,'horizontal-charcoal',74,545,230)
    return im
def last(): # the set-up stays on screen, so a late viewer still gets the joke
    im=Image.new('RGBA',(1080,1920));d.text(im,['Số lần hứa ngủ sớm','tuần này'],215,62,d.CH);return im
L=[layer(['Số chủ đạo của tôi','là 7.'],100,d.CH),layer(['Số lần hứa ngủ sớm','tuần này'],100,d.IV),layer(['cũng là 7.'],128,d.CH,True)];K=last()
IN=[0.0,.35,.55] # text start inside each shot; the joke lands after the face
ez=lambda t:t*t*(3-2*t)
sound=os.path.join(tempfile.gettempdir(),'nilaza-fb02.wav');sr=48000;T=sum(N)/F;t=np.arange(int(T*sr))/sr;a=np.zeros_like(t)
def pluck(at,f,v,dec=.35):
    q=t-at;q=np.where(q<0,1e9,q);a[:]+=np.where(q<5,v*np.exp(-q/dec)*np.minimum(q/.004,1)*(np.sin(2*np.pi*f*q)+.3*np.sin(4*np.pi*f*q)),0)
c1=N[0]/F;c2=(N[0]+N[1])/F
for at,f,v in[(.15,392,.12),(.5,494,.1),(c1+.35,440,.12),(c1+.75,523,.1),(c2+.55,587,.15),(c2+.72,784,.13),(c2+.95,988,.08)]:pluck(at,f,v)
rng=np.random.default_rng(7);n=rng.standard_normal(len(t));k=np.ones(400)/400;a+=np.convolve(n,k,'same')*.05
with wave.open(sound,'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(a,-1,1)*32000).astype('<i2').tobytes())
out=d.O+'fb-02-reel-2d.mp4'
p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','24','-i','-','-i',sound,'-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],stdin=subprocess.PIPE)
for i in range(3):
    for f in range(N[i]):
        u=f/(N[i]-1);z=[1.0+.05*u,1.02+.08*ez(u),1.10-.08*ez(min(1,u*2.2))][i];w=1080/z;h=1920/z;cx=[660+80*ez(u),610+50*ez(u),740][i];cy=[960,1010+50*ez(u),960][i]
        x=min(max(cx-w/2,0),1280-w);y=min(max(cy-h/2,0),1920-h);im=P[i].transform((1080,1920),Image.AFFINE,(1/z,0,x,0,1/z,y),Image.BICUBIC)
        if i==2:im.paste(K,(0,0),K)
        al=1 if i==0 else np.clip((f/F-IN[i])/.18,0,1)
        if al>0:l=L[i] if al==1 else Image.merge('RGBA',(*L[i].split()[:3],L[i].getchannel('A').point(lambda v:int(v*al))));im.paste(l,(0,0),l)
        p.stdin.write(im.tobytes())
p.stdin.close();assert p.wait()==0;print(out,sum(N))
