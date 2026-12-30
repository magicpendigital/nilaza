# sound (synthesised here, no outside samples) + end title, then encode
import numpy as np,wave,subprocess,sys
from PIL import Image,ImageDraw,ImageFont
src,out,font,logo=sys.argv[1:5] # logo: horizontal-ivory.png
SR=48000;T=250/24;N=int(T*SR);a=np.zeros((N,));rng=np.random.default_rng(3)
def put(f,s,g):
    i=int((f-1)/24*SR);e=min(N,i+len(s));a[i:e]+=g*s[:e-i]
def key(p=1.):
    t=np.arange(int(.07*SR))/SR;n=rng.normal(size=len(t));n=np.convolve(n,np.ones(9)/9,'same')
    return n*np.exp(-t*130)*1.4+np.sin(2*np.pi*(190*p)*t)*np.exp(-t*75)*.6
def bell(f,d=2.2):
    t=np.arange(int(d*SR))/SR;return (np.sin(2*np.pi*f*t)+.25*np.sin(2*np.pi*2*f*t))*np.exp(-t*2.2)*np.minimum(1,t/.03)
for f in range(2,28,4):put(f+1,key(rng.uniform(.92,1.12)),.32) # O, 1-34
for f in(10,13,16,18,22,26,30):put(f+26,key(rng.uniform(.92,1.12)),.30) # A, 35-64
for f in range(74,106,4):put(f,key(.8),.26);put(f+2,key(.78),.14) # B, 65-110
for f in range(144,172,4):put(f,key(rng.uniform(.95,1.1)),.28) # D, 157-200
t=np.arange(int(.9*SR))/SR;n=rng.normal(size=len(t));n=np.convolve(n,np.ones(24)/24,'same');put(117,n*np.sin(np.pi*t/.9)**2,.16)
put(173,bell(523.25),.10);put(178,bell(783.99),.08);put(185,bell(659.25),.06)
for f,h,g in((213,392,.07),(220,523.25,.08),(227,659.25,.08),(234,783.99,.07)):put(f,bell(h,3),g)
put(226,n*np.sin(np.pi*t/.9)**2,.10)
r=rng.normal(size=N);r=np.convolve(r,np.ones(200)/200,'same');a+=r*.05
t=np.arange(N)/SR
for f0 in(130.8,196,261.6):a+=.012*np.sin(2*np.pi*f0*t)*np.minimum(1,t/2)*(1+.3*np.sin(2*np.pi*.2*t))
fd=np.minimum(1,np.minimum(t/.15,(T-t)/.35));a=np.clip(a*fd,-1,1);a*=.7/max(.01,abs(a).max())
w=wave.open(out+'.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((a*32767).astype('<i2').tobytes());w.close()
W,H=1080,1920
im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im);f=ImageFont.truetype(font,104)
try:f.set_variation_by_axes([500])
except Exception:pass
s='Gõ rồi xóa.';x=(W-d.textlength(s,font=f))/2;y=110
from PIL import ImageFilter
sh=Image.new('RGBA',(W,H),(0,0,0,0));ImageDraw.Draw(sh).text((x,y+3),s,font=f,fill=(30,16,10,190));sh=sh.filter(ImageFilter.GaussianBlur(14))
im=Image.alpha_composite(sh,im);ImageDraw.Draw(im).text((x,y),s,font=f,fill='#F7F1E6');im.save(out+'_title.png')
lg=Image.open(logo).convert('RGBA');lg=lg.crop(lg.getbbox());lg=lg.resize((290,round(lg.height*290/lg.width)),Image.LANCZOS);im=Image.new('RGBA',(W,H),(0,0,0,0));im.paste(lg,(625,120),lg);im.save(out+'_logo.png')
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','24','-i',src+'/f_%04d.png','-loop','1','-framerate','24','-t','10.416','-i',out+'_title.png','-i',out+'.wav','-loop','1','-framerate','24','-t','10.416','-i',out+'_logo.png','-filter_complex',"[1]format=rgba,fade=t=in:st=4.58:d=0.12:alpha=1,fade=t=out:st=5.42:d=0.18:alpha=1[t];[0]format=gbrp,split[g0][g1];[g1]gblur=sigma=26[g2];[g0][g2]blend=all_mode=screen:all_opacity=0.16,eq=contrast=1.04:saturation=1.04:gamma=0.97[g];[g][t]overlay=0:0:format=auto[h];[3]format=rgba,fade=t=in:st=9.1:d=0.3:alpha=1[l];[h][l]overlay=0:0:format=auto,format=yuv420p[v]",'-map','[v]','-map','2:a','-c:v','libx264','-crf','17','-preset','medium','-c:a','aac','-b:a','160k','-movflags','+faststart','-t','10.416',out+'.mp4'],check=True)
