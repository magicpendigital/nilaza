# 2D phone close-ups: drawn hands (green screen) + a generic chat / note screen. No real brand, no Nilaza screen.
import sys,os,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
def map_coordinates(a,c,order=1,mode='nearest'):
    y=np.clip(c[0],0,a.shape[0]-1.001);x=np.clip(c[1],0,a.shape[1]-1.001);j=y.astype(int);i=x.astype(int);v=y-j;u=x-i
    return (a[j,i]*(1-u)+a[j,i+1]*u)*(1-v)+(a[j+1,i]*(1-u)+a[j+1,i+1]*u)*v
H0,FD,OUT=sys.argv[1:4];only=[int(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else None
os.makedirs(OUT,exist_ok=True);W,H=1080,1920
im=Image.open(H0).convert('RGB').resize((1280,1920),Image.LANCZOS).crop((100,0,1180,1920));A=np.asarray(im).astype(float)
r,g,b=A[...,0],A[...,1],A[...,2];key=np.clip((g-np.maximum(r,b)-25)/110,0,1)
ys,xs=np.where(key>.9);X0,X1,Y0,Y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
A[...,1]=np.where(key>0,np.minimum(g,np.maximum(r,b)),g);A[key>.98]=0
SW,SH=X1-X0,Y1-Y0;k=SW/600;UH=SH/k
hk=lambda s:ImageFont.truetype(FD+'/HankenGrotesk-Regular.ttf',int(s*k))
def fnt(s,w=400):
    f=hk(s)
    try:f.set_variation_by_axes([w])
    except Exception:pass
    return f
MSG="Dạo này cậu ổn không? Tớ nhớ mấy hôm mình đi bộ về ghê.";NOTE="Nhớ thì cứ nhớ.\nChưa gửi cũng được."
ROW=['qwertyuiop','asdfghjkl','zxcvbnm'];KY=UH-470
def base(c):c=c.lower();import unicodedata as u;return u.normalize('NFD',c)[0].replace('đ','d')
def ui(t,cur,lit,note):
    s=Image.new('RGB',(SW,SH),'#FFF8EC' if note else '#FBF5EA');d=ImageDraw.Draw(s)
    R=lambda bx,rd,c,o=None:d.rounded_rectangle([v*k for v in bx],rd*k,c,o,int(3*k) if o else 0)
    f=fnt(47,500)
    if note:
        d.text((52*k,60*k),'Ghi cho mình',font=fnt(34,600),fill='#0E5A5A')
        for i in range(6):R((52,236+i*78,548,238+i*78),0,'#E6D8BF')
        y,lh,x0,mw=172,78,52,500
    else:
        R((0,0,600,130),0,'#F1E6D3');d.ellipse([v*k for v in(40,40,98,98)],fill='#C9828D');R((120,58,280,80),11,'#CDBFA9')
        for bx,i in(((36,165,360,231),(62,189,320,207)),((36,247,250,313),(62,271,206,289))):R(bx,30,'#EADFCB');R(i,9,'#CBBDA6')
        R((24,350,576,KY-22),34,'#FFFFFF','#D9C9AE');y,lh,x0,mw=376,64,54,488
    L=[]
    for para in t.split('\n'):
        c=''
        for w in para.split(' '):
            n=(c+' '+w) if c else w
            if d.textlength(n,font=f)>mw*k and c:L.append(c);c=w
            else:c=n
        L.append(c)
    for l in L:d.text((x0*k,y*k),l,font=f,fill='#2A2422');y+=lh
    if cur:
        x=x0*k+d.textlength(L[-1],font=f)+4*k;d.rectangle((x,(y-lh+6)*k,x+4*k,(y-10)*k),fill='#0E5A5A')
    R((0,KY,600,UH),0,'#E9DDC8');kf=fnt(30,500)
    for ri,row in enumerate(ROW):
        n=len(row);x=(600-n*58)/2;yy=KY+16+ri*98
        for i,c in enumerate(row):
            on=c==lit;R((x+i*58+3,yy,x+i*58+55,yy+82),11,'#F0C878' if on else '#FFFBF3')
            d.text(((x+i*58+29)*k,(yy+40)*k),c,font=kf,fill='#4A3F39',anchor='mm')
    yy=KY+212;on=lit=='<';R((510,yy,592,yy+82),11,'#E9A93C' if on else '#D3C4AB')
    cx,cy=551*k,(yy+41)*k;q=k*15
    d.polygon([(cx-1.7*q,cy),(cx-.7*q,cy-q),(cx+1.4*q,cy-q),(cx+1.4*q,cy+q),(cx-.7*q,cy+q)],outline='#2A2422',width=int(3*k));d.line((cx-.2*q,cy-.45*q,cx+.75*q,cy+.45*q),fill='#2A2422',width=int(3*k));d.line((cx+.75*q,cy-.45*q,cx-.2*q,cy+.45*q),fill='#2A2422',width=int(3*k))
    R((150,KY+310,450,KY+392),11,'#F0C878' if lit==' ' else '#FFFBF3');return np.asarray(s).astype(float)
yy,xx=np.mgrid[0:H,0:W].astype(float)
TL=(X0+.035*SW,Y0+.72*SH);TR=(X1-.035*SW,Y0+.72*SH) # thumb tips
# phone rim is straight, so the part hidden by a thumb is rebuilt from the rows above; only the thumb bends
RIM=36;y0,y1=int(TL[1]-330),int(TL[1]+400);ref=int(TL[1]-420)
CA,CK=A.copy(),key.copy();TM=np.zeros((H,W))
for lo,hi,edge in((X0-RIM,X0+int(.2*SW),X0-RIM),(X1-int(.2*SW),X1+RIM,X1+RIM-1)):
    CA[y0:y1,lo:hi]=A[ref-6:ref+6,lo:hi].mean(0);CK[y0:y1,lo:hi]=key[ref,lo:hi]
    d=np.abs(A[y0:y1,lo:hi]-CA[y0:y1,lo:hi]).max(2)+180*np.abs(key[y0:y1,lo:hi]-CK[y0:y1,lo:hi]);m=np.clip((d-26)/30,0,1)
    m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MedianFilter(5))).astype(float)/255
    # black outline over black rim is lost by the difference: close the small gaps
    m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))).astype(float)/255
    TM[y0:y1,lo:hi]=m;col=m[:,edge-lo]
    if edge<W/2:TM[y0:y1,:lo]=col[:,None]
    else:TM[y0:y1,hi:]=col[:,None]
def warp(dl,dr):
    if not any(dl+dr):return A,key
    wl=np.exp(-(((xx-TL[0])/95)**2+((yy-TL[1]-30)/125)**2));wr=np.exp(-(((xx-TR[0])/95)**2+((yy-TR[1]-30)/125)**2))
    mx=xx-wl*dl[0]-wr*dr[0];my=yy-wl*dl[1]-wr*dr[1];c=[my[y0:y1],mx[y0:y1]];P,K=CA.copy(),CK.copy()
    m=map_coordinates(TM,c);out=(xx[y0:y1]<X0-RIM)|(xx[y0:y1]>=X1+RIM);m=np.where(out,1,m)
    for i in range(3):P[y0:y1,:,i]=map_coordinates(A[...,i],c)*m+CA[y0:y1,:,i]*(1-m)
    K[y0:y1]=map_coordinates(key,c)*m+CK[y0:y1]*(1-m);return P,K
def glow(cx,cy,rad,s):return s*np.exp(-((xx-cx)**2+(yy-cy)**2)/(2*rad*rad))[...,None]
def frame(txt,cur,lit,note,dl,dr,push,wob,dawn):
    P,K=warp(dl,dr);sc=ui(txt,cur,lit,note);S=np.zeros((H,W,3));S[Y0:Y1,X0:X1]=sc
    inside=np.zeros((H,W));inside[Y0:Y1,X0:X1]=1;K=(K*inside)[...,None]
    night=np.array([.84,.74,.80]);day=np.array([1.03,.95,.90]);tint=night*(1-dawn)+day*dawn
    bgw=np.clip((np.abs(xx-W/2)-SW/2-20)/200,0,1)[...,None] # soft screen light near the phone
    P=P*tint*(1-.12*bgw)+glow(W/2,Y0+.55*SH,520,18)*np.array([1,.93,.8])*(1-.3*dawn)
    o=P*(1-K)+S*(np.array([.96,.95,.98])*(1-dawn)+np.array([1.0,.985,.95])*dawn)*K
    if dawn>.3: # the small light, off the top corner of the phone
        o=255-(255-o)*(1-.22*dawn*np.clip(1-yy/H,0,1)[...,None]*np.array([1,.62,.45]))
    q=Image.fromarray(np.clip(o,0,255).astype('uint8'));s=1/push;dx,dy=5*math.sin(wob*.11),4*math.sin(wob*.083+1)
    w,h=W*s,H*s;return q.transform((W,H),Image.AFFINE,(s,0,(W-w)/2+dx,0,s,(H-h)*.55+dy),Image.BICUBIC)
def bump(f,t):return max(0,1-abs(f-t)/2.2)
def shot(n,f): # f from 0
    if n=='O': # 34 frames: the message is being typed
        N=len(MSG);c=min(N,N-20+int(f*.72));typing=c<N;ch=MSG[c-1];lit=base(ch) if typing and f%2==0 else None
        left=base(ch) in 'qwertasdfgzxcvb';t=(1-abs((f%4)-1.5)/1.5) if typing else 0
        dl=(34*t,-18*t) if left else (4*t,0);dr=(-34*t,-18*t) if not left else (-4*t,0)
        return frame(MSG[:c],typing or (f//6)%2==0,lit,False,dl,dr,1.02+.0012*f,f,0)
    if n=='B': # 46 frames: a short pause, then all of it goes
        N=len(MSG);u=min(1,max(0,(f-9)/31));c=int(N*(1-u**.8));p=min(1,max(0,(f-5)/4))*(1-min(1,max(0,(f-41)/4)));w=.6+.4*math.cos(f*1.6)
        return frame(MSG[:c],True if 9<f<41 else (f//6)%2==0,'<' if 8<f<41 else None,False,(0,0),(-26*p*w,-6*p*w),1.04+.0014*f,40+f,0)
    N=len(NOTE);c=min(N,int((f-2)*1.25)) if f>2 else 0;typing=0<c<N;ch=NOTE[c-1] if c else ' ';lit=base(ch) if typing and f%2==0 else None
    left=base(ch) in 'qwertasdfgzxcvb';t=(1-abs((f%4)-1.5)/1.5) if typing else 0
    return frame(NOTE[:c],typing or (f//6)%2==0,lit,True,(34*t,-18*t) if left else (4*t,0),(-34*t,-18*t) if not left else (-4*t,0),1.02+.0012*f,90+f,.62+min(.2,.004*f))
LEN={'O':34,'B':46,'D':72}
if __name__=='__main__':
    for n in LEN:
        for f in range(LEN[n]):
            if (not only or f in only) and (len(sys.argv)<6 or n==sys.argv[5]):shot(n,f).save(f'{OUT}/{n}_{f:03d}.png')
