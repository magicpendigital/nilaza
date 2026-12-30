# hair: cap + tapered locks
def lock(pts,rad,m=HAIR,flat=.55):
    # tapered solid sweep, cross-section flattened against head
    K=10;P=[Vector(p) for p in pts];S=[]
    n=len(P)
    for i in range(n-1):
        p0=P[max(i-1,0)];p1=P[i];p2=P[i+1];p3=P[min(i+2,n-1)]
        for k in range(6):
            t=k/6;S.append((.5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3),rad[i]*(1-t)+rad[i+1]*t))
    S.append((P[-1],rad[-1]));v=[];f=[]
    for i,(p,r) in enumerate(S):
        T=(S[min(i+1,len(S)-1)][0]-S[max(i-1,0)][0]).normalized()
        o=Vector((p.x,p.y,p.z*.6));o=(o-T*o.dot(T)).normalized();b=T.cross(o)
        for k in range(K):
            a=2*math.pi*k/K;v.append(tuple(p+b*math.cos(a)*r+o*math.sin(a)*r*flat))
    L=len(S)
    for i in range(L-1):
        for k in range(K):
            a=i*K+k;c=i*K+(k+1)%K;f.append((a,c,c+K,a+K))
    f.append(tuple(range(K))[::-1]);f.append(tuple((L-1)*K+k for k in range(K)))
    return add('lock',v,f,m,1)
import random;random.seed(4)
# cap covering skull behind hairline
cv=[];cf=[];N2,M2=72,40
def hairline(th): # lowest polar angle from crown at azimuth th(0 front)
    a=abs(math.atan2(math.sin(th),math.cos(th)))
    return .80+1.25*min(1,max(0,(a-.55)/.75))
for j in range(M2+1):
    for i in range(N2):
        th=2*math.pi*i/N2;po=hairline(th)*j/M2
        cv.append((1.05*math.sin(po)*math.sin(th),-1.03*math.sin(po)*math.cos(th)+.03,1.14*math.cos(po)))
for j in range(M2):
    for i in range(N2):
        a=j*N2+i;b=j*N2+(i+1)%N2;cf.append((a,a+N2,b+N2,b))
add('cap',cv,cf,HAIR,1)
PART=Vector((.10,-.36,1.19))
def side(th,r,z):return (r*math.sin(th),-r*math.cos(th)+.03,z)
# main body locks from the parting down around the head, ends flip out
for layer,(cnt,R,zb,rad) in enumerate([(11,1.10,-1.0,.33),(15,1.21,-.86,.30)]):
    for i in range(cnt):
        th=1.02+(2*math.pi-2.04)*(i+.5*layer)/(cnt-1+.5*layer)+random.uniform(-.05,.05)
        j=random.uniform(-.10,.10);root=(.09+.05*math.sin(th),-.28-.05*math.cos(th),1.20)
        sw=random.uniform(-.17,.17);fl=random.choice([.10,.16,.24,.30]) if layer else random.uniform(-.12,.05)
        rr=rad*random.uniform(.85,1.12)
        lock([root,side(th-sw*.3,.66,1.00),side(th+sw*.4,R-.06,.48),side(th+sw,R+.10,-.05),side(th+sw*.5,R+.21,-.45),side(th-sw,R-.02,zb+.14+j),side(th-sw*1.8,R-.10+fl,zb+.02+j+max(0,fl)*.35)],[.12,.21,rr,rr*1.02,rr*.85,rr*.60,.05]  ,flat=random.uniform(.34,.52))
# fringe: swept from the parting. char right (-x) big sweep, char left (+x) smaller
for (e,mid,end,r) in [
 (0,(-.30,-.98,.72),(-.86,-.72,.02),.17),(1,(-.42,-.92,.80),(-1.02,-.50,-.10),.19),(2,(-.18,-1.02,.66),(-.60,-.98,.34),.13),
 (3,(.42,-.92,.74),(.90,-.66,.08),.15),(4,(.52,-.84,.80),(1.04,-.45,-.10),.18),(5,(-.05,-1.03,.62),(-.30,-1.08,.38),.075)]:
    a=PART;m=Vector(mid);en=Vector(end)
    tip=en+Vector((-.14 if e==2 else .04 if end[0]<0 else -.06,-.03,-.26 if e==2 else -.36)) if e!=5 else en+Vector((-.12,.0,-.10))
    lock([tuple(a),tuple((a+m)/2+Vector((0,-.10,.12))),tuple(m),tuple(en),tuple(tip)],[.07,r*.85,r,r*.75,.01],flat=.45)
for mid,end,tip,r in[((.24,-1.02,.86),(.50,-1.02,.52),(.74,-.90,.22),.13),((.10,-1.05,.82),(.27,-1.10,.52),(.45,-1.08,.26),.10),((.0,-1.05,.80),(-.10,-1.12,.50),(-.26,-1.13,.26),.10)]:
    a=PART;m=Vector(mid);lock([tuple(a),tuple((a+m)/2+Vector((0,-.12,.13))),mid,end,tip],[.07,r*.9,r,r*.72,.018],flat=.45)
for s in(-1,1): # side locks framing cheeks
    lock([(s*.70,-.55,.60),(s*1.03,-.45,.15),(s*1.10,-.36,-.35),(s*1.02,-.42,-.72),(s*.90,-.52,-.90)],[.12,.18,.18,.12,.03])
    lock([(s*.75,-.40,.60),(s*1.10,-.28,.1),(s*1.20,-.20,-.40),(s*1.16,-.25,-.75),(s*1.40,-.30,-.88)],[.12,.19,.20,.14,.03])
lock([(.06,-.22,1.18),(-.05,-.22,1.42),(-.36,-.28,1.52),(-.62,-.30,1.36)],[.022,.022,.018,.003],flat=1)
for s,z,a in((-1,-.62,1.25),(1,-.66,1.3),(-1,-.80,1.9),(1,-.78,2.0)):
    lock([side(s*a,1.05,.5),side(s*a,1.22,.0),side(s*(a+.05),1.24,-.42),side(s*(a+.02),1.26,z),side(s*(a-.04),1.52,z-.02)],[.12,.17,.16,.10,.018],flat=.45)
# loose S-shaped locks over the bob so it reads soft and wavy
for i in range(12):
    th=1.12+(2*math.pi-2.24)*i/11+random.uniform(-.06,.06);d=random.choice([-1,1]);w=random.uniform(.10,.17)*d;z=random.uniform(-.98,-.72);q=random.uniform(.10,.30)
    lock([side(th,.86,.86),side(th+w,1.17,.42),side(th-w*.4,1.27,.0),side(th-w,1.30,-.38),side(th+w*.6,1.22,z+.12),side(th+w*2.0,1.20+q,z+.02)],[.05,.12,.15,.15,.11,.035],flat=.5)
# crescent clip
vv=[];ff=[];n=24
for k in range(n+1):
    a=math.radians(95+260*k/n)
    t=math.sin(math.pi*k/n);
    vv+= [(math.cos(a)*.175,0,math.sin(a)*.175),(math.cos(a)*.175*(1-.60*t)+0,0,math.sin(a)*.175*(1-.60*t))]
for k in range(n): ff.append((2*k,2*k+2,2*k+3,2*k+1))
c=add('clip',vv,ff,GOLD,1);c.modifiers.new('t','SOLIDIFY').thickness=.035
c.location=(-.70,-1.02,.44);c.rotation_euler=(-.35,.35,-.62)
