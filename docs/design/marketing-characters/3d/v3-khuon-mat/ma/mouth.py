# Shorter lower face, then a mouth that can really open. Coordinates in mm.
def tuck(z):return z+7.5*max(0,(96-z)/97)**1.5
for ob,_ in meshes:
 if ob==head or ob.name.startswith('Nostril'):
  dz=[tuck(v.co.z*1000-H)-(v.co.z*1000-H) for v in ob.data.vertices]
  for pts in [ob.data.vertices]+([k.data for k in ob.data.shape_keys.key_blocks] if ob.data.shape_keys else []):
   for v,d in zip(pts,dz):v.co.z+=d*.001
  ob.data.update()
from mathutils.bvhtree import BVHTree
PL=[p.vertices[:] for p in head.data.polygons]
HB={k.name:BVHTree.FromPolygons([v.co[:] for v in k.data],PL) for k in head.data.shape_keys.key_blocks}
def skinY(x,z,key=None):
 h=HB[key or 'Basis'].ray_cast(V((x*.001,-.4,(z+H)*.001)),V((0,1,0)))[0]
 return -h.y*1000 if h else 90
MZ=54.5;MW=25.5
def mx(t,o):return 9.2*sin(pi/2*t) if o=='oh' else MW*t
def rim(t,o): # upper and lower edge of the opening; o = how far it is open
 t=max(-1,min(1,t))
 if o=='oh':return MZ-2.5+7.5*cos(pi/2*t),MZ-2.5-9.5*cos(pi/2*t)
 c=MZ+5.2*abs(t)**2.3
 return c+o*(2.6-1.2*t*t)*(1-t**6),c-o*(20.5*(1-abs(t)**2.5)+1.2*t*t*(1-t**4))
def mexpr(x,z0,key):
 # expr() was tuned before tuck(); the mouth centre used to sit at 49
 return expr(x,z0-MZ+49.5,key)
def mouth(n,m,fn,nu,nv,loop=False,caps=False,colors=None):
 # fn(u,v,o) -> x, z, height over the skin, reference z for the expression field
 def pts(key):
  L=[]
  for j in range(nv+1):
   for i in range(nu+1-loop):
    x,z,h,zr=fn(i/nu,j/nv,1 if key=='open' else 'oh' if key=='oh' else 0)
    if key and key not in('open','oh'):
     dx,dz=mexpr(x,zr,key);x+=dx;z+=dz
    if key=='open':x*=1.04
    L.append((x,skinY(x,z,key)+h,z))
  return L
 o=obj(n,pts(None),grid(nu,nv,loop,caps),m,colors,caps)
 morph(o,{k:pts(k) for k in ['smile','worry','open','oh']});return o
def tube(n,m,cz,hw,ht,T=1.,N=64,K=12,base=.3):
 # flattened tube along x; section radius hw in the face plane, ht outwards
 def fn(u,v,o):
  t=(2*v-1)*T;e=1e-3;x=mx(t,o);z=cz(t,o)
  tx=mx(t+e,o)-mx(t-e,o);tz=cz(t+e,o)-cz(t-e,o);L=hypot(tx,tz) or 1;w=hw(t);c=cos(tau*u)*w
  return x-tz/L*c,z+tx/L*c,base+ht(t)*sin(tau*u),MZ+5.2*abs(t)**2.3
 return mouth(n,m,fn,K,N,True,True)
cavity=mat('Mouth','6E2026',.7);teeth=mat('Teeth','FFF5E6',.4);tongue=mat('Tongue','E2746C',.55)
def patch(n,m,t0,lo,hi,h,nu=48,nv=10):
 def fn(u,v,o):
  t=(2*u-1)*t0;a,b=rim(t,o);p=lo(t,a,b,o);q=hi(t,a,b,o)
  return mx(t,o),blend(p,q,v),h,MZ+5.2*abs(t)**2.3
 return mouth(n,m,fn,nu,nv)
patch('Mouth inside',cavity,1,lambda t,a,b,o:b,lambda t,a,b,o:a,.75)
patch('Tongue',tongue,.72,lambda t,a,b,o:b,lambda t,a,b,o:b+(.6 if o=='oh' else o)*8.5*max(0,1-(t/.72)**2)**.6,1.05)
patch('Teeth',teeth,.90,lambda t,a,b,o:a if o=='oh' else a-o*min(a-b,5.6*(1-(t/.9)**8)),lambda t,a,b,o:a,1.2)
W=lambda t,p=.6:max(0,1-t*t)**p
lip=mat('Rosewood','DB7F6B',.5);lip2=mat('Petal','E68D79',.42);line=mat('Lip seam','8A3A33')
tube('Lips • upper',lip,lambda t,o:rim(t,o)[0]+1.5*W(t/.96),lambda t:2.0*W(t/.96)*(1-.22*g(t/.14))+.12,lambda t:1.5*W(t/.96)+.1,.96)
tube('Lips • lower',lip2,lambda t,o:rim(t,o)[1]-(2.0 if o=='oh' else 2.3-.6*o)*W(t/.80),lambda t:2.75*W(t/.80,.7)+.12,lambda t:2.2*W(t/.8)+.1,.80)
tube('Smile line',line,lambda t,o:rim(t,o)[0]+(0 if o=='oh' else 14)*max(0,abs(t)-1),lambda t:.62+.35*g((abs(t)-.97)/.10),lambda t:1.0,1.05,base=1.15)
# Drawn blush strokes from the 2D sheets
blushm=mat('Blush stroke','E9806C',.7)
for s in [-1,1]:
 for i in range(3):
  P=[]
  for t in (0,.5,1):
   x=54+i*6.5+4.2*t;z=84+1.5*i+8.5*t
   P.append((s*x,skinY(s*x,z)+.25,z,(.15,.55,.15)[int(t*2)],.3))
  ob=sweep('Blush stroke',blushm,P,N=14,K=8)
  morph(ob,{k:[shift(v.co.x*1000,-v.co.y*1000,v.co.z*1000-H,k) for v in ob.data.vertices] for k in ['smile','joy']})
