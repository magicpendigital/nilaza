import bpy, bmesh, sys, os, math
from math import *
from mathutils import Vector as V
from pathlib import Path
root=Path(__file__).resolve().parent
os.chdir(root)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
test=bool(args)
out=root/(args[0] if test else 'out')
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
H=1280
def xyz(p): return (p[0]*.001,-p[1]*.001,(p[2]+H)*.001)
def sat(t):return max(0,min(1,t))
def smooth(t):
 t=sat(t);return t*t*(3-2*t)
def blend(a,b,t):return a+(b-a)*t
def sp(x,p):return copysign(abs(x)**p,x)
def g(x):return exp(-x*x)
def interp(P,u):
 t=sat(u)*(len(P)-1);i=min(int(t),len(P)-2);t-=i
 a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
 return [b0+.5*t*(c0-a0+t*(2*a0-5*b0+4*c0-d0+t*(3*(b0-c0)+d0-a0))) for a0,b0,c0,d0 in zip(a,b,c,d)]
def col(h):
 return V([((int(h[j:j+2],16)/255+.055)/1.055)**2.4 for j in (0,2,4)])
def mat(n,h,r=.6,m=0,vc=False):
 a=bpy.data.materials.new(n);a.use_nodes=True
 b=a.node_tree.nodes.get('Principled BSDF');a.diffuse_color=(*col(h),1)
 b.inputs['Base Color'].default_value=a.diffuse_color
 b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
 b.inputs['Specular IOR Level'].default_value=.11 if not m else .5
 if vc:
  c=a.node_tree.nodes.new('ShaderNodeVertexColor');c.layer_name='Tint';c.location=(-520,300)
  a.node_tree.links.new(c.outputs[0],b.inputs[0])
 return a
skin=mat('Apricot','FFBF98')
face=mat('Peach • cheek tint','FFBF98',vc=True)
for m_ in (skin,face):
 q_=m_.node_tree.nodes['Principled BSDF'].inputs;q_['Subsurface Weight'].default_value=.22;q_['Subsurface Radius'].default_value=(1,.35,.2);q_['Subsurface Scale'].default_value=.012
ear=mat('Ear warmth','C36E53')
lash=mat('Espresso','241514')
brow=mat('Umber','4A3029')
crease=mat('Lid crease','D88C6A')
lip=mat('Rosewood','C95E54');lip2=mat('Petal','E27B6B')
line=mat('Lip seam','782F2A')
white=mat('Porcelain','FFF6E8',.42,vc=True)
iris=mat('Roast','201112',.4,vc=True)
iris.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.045
black=mat('Pupil','1C1113',.38)
glint=mat('Light','FFFCF0')
glint.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.95,.88,1)
glint.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1
hair=[mat('Ink '+str(i),h,.59) for i,h in enumerate(['211A1B','2C2222','302525','352927','271E20'])]
gold=mat('Honey gold','FFB632',.3,.48)
teal=mat('Deep teal','0E5A5A');rib=mat('Ribbing','104F50');iv=mat('Ecru','FFF0D6');pants=mat('Charcoal','423A3C')
meshes=[];drivers=[];part='head'
def obj(n,v,f,m,colors=None,closed=True):
 me=bpy.data.meshes.new(n);me.from_pydata([xyz(p) for p in v],[],f);me.materials.append(m)
 if closed:
  bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(me);bm.free()
 for p in me.polygons:p.use_smooth=True
 if colors:
  at=me.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
  at.data.foreach_set('color',[x for c in colors for x in (*c,1)])
 o=bpy.data.objects.new(n,me);scene.collection.objects.link(o);meshes.append((o,part))
 return o
def grid(nu,nv,loop=False,caps=False):
 k=nu if loop else nu+1
 f=[(j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i) for j in range(nv) for i in range(nu)]
 if caps:f.extend([tuple(reversed(range(k))),tuple(range(nv*k,(nv+1)*k))])
 return f
def surf(n,m,fn,nu=32,nv=24,loop=False,caps=False,colors=None):
 return obj(n,[fn(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1-loop)],grid(nu,nv,loop,caps),m,colors, caps)
def orb(n,m,c,r,tilt=0,nu=32):
 def fn(u,v):
  t=u*tau;a=(v-.5)*3.14;x=r[0]*cos(t)*cos(a)
  return c[0]+x,c[1]+r[1]*sin(t)*cos(a)+x*tilt,c[2]+r[2]*sin(a)
 return surf(n,m,fn,nu,nu//2,True,True)
def sweep(n,m,pts,normal=(0,1,0),N=40,K=14):
 def fn(u,t):
  a=interp(pts,t);tang=(V(interp(pts,t+.0005)[:3])-V(interp(pts,t-.0005)[:3])).normalized()
  d=V(a[5:8] if len(a)>=8 else normal)
  w=tang.cross(d).normalized();d=w.cross(tang)
  return V(a[:3])+w*(max(.04,a[3])*cos(tau*u))+d*(max(.04,a[4] if len(a)>4 else a[3])*sin(tau*u))
 return surf(n,m,fn,K,N,True,True)
def morph(o,shapes):
 o.shape_key_add(name='Basis');o.data.shape_keys.name=o.name
 for name,points in shapes.items():
  k=o.shape_key_add(name=name);k.value=0.0;k.data.foreach_set('co',[a for p in points for a in xyz(p)])
  if o.name!='Head':drivers.append(k)
def expr(x,z,key):
 a=abs(x);b=g((a-44)/53)*g((z-178)/24);l=g((z-50)/23)*g(x/40)
 if key=='smile': # corners travel out and up, cheeks and lower lids follow
  return x*.30*l,10.5*l*(a/27)**2*(1+.09*copysign(1,x)*min(1,a/12))-1.2*l*(1-min(1,a/20))+3.6*g((a-52)/24)*g((z-101)/14)-1.6*g((a-51)/29)*g((z-146)/9)+1.5*b
 if key=='worry':return -x*.10*b-x*.30*l,(23-.42*a)*b+l*(2.6-6.6*min(1.15,a/25)**2)
 if key=='brow_up':return 0,12*b+3.4*g((a-51)/29)*g((z-148)/9)
 if key=='joy':return 0,5.5*g((a-58)/32)*g((z-88)/15)+4*b
 if key=='open':return 0,-6.5*g((z-6)/26)*g(x/52)
 if key=='oh':return -x*.25*l,-4.5*g((z-6)/26)*g(x/52)
 return 0,0
keys=['blink','smile','worry','brow_up','joy','open','oh']
# face contour, chin to dome. Depth increases toward the camera.
profile=[(-1,.8,88,87),(.3,10,99,73),(6,22,106,50),(13,33,109,29),(24,48,110,5),(40,67,111,-29),(58,83,111,-55),(75,91,111,-83),(101,96,109,-101),(125,98,107,-108),(154,101,111,-111),(184,103,114,-106),(216,100,110,-99),(246,90,95,-86),(271,65,70,-65),(288,32,37,-32),(293,.3,4,3)]
def prof(z):
 i=next((j for j in range(len(profile)-1) if profile[j+1][0]>=z),len(profile)-2)
 return interp(profile,(i+sat((z-profile[i][0])/(profile[i+1][0]-profile[i][0])))/(len(profile)-1))[1:]
def depth(x,z):
 r,f,back=prof(z);a=abs(x)
 y=(f+back)/2+(f-back)/2*max(0,1-(a/r)**2.45)**.5
 y+=7.6*g((a-56)/33)*g((z-85)/22)-5*g((a-49)/34)*g((z-130)/20)
 y+=10*g(x/12)*g((z-112)/32)+15*g(x/11)*g((z-87)/10.8)+4*g((a-9)/5.5)*g((z-83)/6)
 y+=6.2*g(x/30)*g((z-51)/14)-.65*g(x/18)*g((z-34)/7)+.7*g(x/20)*g((z-17)/10)
 return y
def eyeY(a,z):return 89-.69*(a-54)-.011*(a-54)**2-.006*max(a-54,0)**2+10*sqrt(max(0,1-((a-54)/43)**2-((z-124)/34)**2))
EC=50.5;EW=30.5;closedpath=None
def edge(q,upper,mode=False):
 h=max(0,1-q*q)**.56
 if mode=='joy':return 113+1.5*q+13.5*max(0,1-q*q)**.8+(.5 if upper else -.5)*h
 if mode:return 124+3*q-11.5*max(0,1-q*q)**.9
 return 124+3*q+(23.2+1.2*q if upper else (-17.6+2*max(0,-q)))*h
def shift(x,y,z,key):
 dx,dz=expr(x,z,key)
 f=sat(y/36)
 if key=='smile':
  y+=f*(1.75*g((abs(x)-57)/34)*g((z-95)/19)+.95*g((z-110)/10)*g((abs(x)-56)/36))
 if key=='joy':y+=f*3.2*g((abs(x)-58)/32)*g((z-92)/17)
 return x+dx*f,y,z+dz*f
def facept(u,t,blink=False):
 p=facept0(u,t,blink)
 return shift(*p,'joy') if blink=='joy' else p
def facept0(u,t,blink=False):
 # angular coordinate preserved over skull, eye opening split at the equator
 angle=(u-.5)*tau;C=cos(angle);S=sin(angle)
 a0=abs(S)*98;q=max(-1,min(1,(a0-EC)/EW))
 bound=edge(q,t>=0,blink);z=blend(bound,293 if t>=0 else -1,abs(t)**1.24)
 r,f,b=prof(z);x=S*r;y=(f+b)/2
 if C<=0:return x,y+(f-b)/2*C,z
 x=blend(x,S*98,smooth((37-abs(z-124))/13))
 a=abs(x);y=depth(x,z)
 if abs(z-124)<51 and abs(a-54)<49:
  d=hypot(max(0,abs(a-EC)-EW),abs(bound-z))
  ey=eyeY(a,z)
  y=blend(y,ey+1.15+.8*sin(pi*sat(d/10)),1-smooth(d/13))
  if ((a-54)/43)**2+((z-124)/34)**2<1:y=max(y,ey+1.04)
 return x,y,z
nu=336;nv=97
F=[];colors=[];shapes={k:[] for k in keys}
for s in [-1,1]:
 off=len(F)
 for j in range(nv+1):
  for i in range(nu):
   p=facept(i/nu,s*j/nv if j else s*1e-9);x,y,z=p;F.append(p)
   c=col('FFC19B').lerp(col('F4705F'),.42*g((abs(x)-61)/23)*g((z-88)/14)*sat(y/50))
   c=c.lerp(col('E47C67'),.38*g(x/13)*g((z-86)/10)*sat(y/60))
   c=c.lerp(col('C5674D'),.30*g((abs(x)-52)/33)*g((z-149)/9)*sat(y/60))
   colors.append(c)
   for k in keys:
    dx,dz=expr(x,z,k)
    shapes[k].append(facept(i/nu,s*max(j/nv,1e-9),k) if k in('blink','joy') else shift(x,y,z,k))
 if s<0:faces=[tuple(reversed(f)) for f in grid(nu,nv,True)]
 else:faces+=[tuple(i+off for i in f) for f in grid(nu,nv,True)]
head=obj('Head',F,faces,face,colors,False);morph(head,shapes)
def detail(n,m,path,mods=[],N=38):
 o=sweep(n,m,path,N=N,K=10);sh={}
 for k in mods:
  if closedpath and k in closedpath:
   alt=sweep('tmp',m,closedpath[k],N=N,K=10)
   sh[k]=[(v.co.x*1000,-v.co.y*1000,v.co.z*1000-H) for v in alt.data.vertices]
   meshes.pop();bpy.data.objects.remove(alt,do_unlink=True)
  else:
   L=[]
   for v in o.data.vertices:
    x,y,z=v.co.x*1000,-v.co.y*1000,v.co.z*1000-H
    L.append(shift(x,y,z,k))
   sh[k]=L
 morph(o,sh);return o
for s,label in [(1,'_L'),(-1,'_R')]:
 eye=orb('Eye'+label,white,(54*s,89,124),(43,10,34),-.69*s,88)
 for v in eye.data.vertices:v.co.y+=.000011*(abs(v.co.x)*1000-54)**2+.000006*max(abs(v.co.x)*1000-54,0)**2
 at=eye.data.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
 at.data.foreach_set('color',[c for v in eye.data.vertices for c in (*col('FFF8EC').lerp(col('C9A79A'),smooth((v.co.z*1000-H-131)/17)),1)])
 IX,IZ,IR=49.5,127,20.6
 def disk(n,m,R,D):
  C=[]
  def fn(u,v):
   S_=sin(tau*u);a=IX-s*R*v*cos(tau*u);z=IZ+R*v*S_
   c=col('38190E').lerp(col('8A4A24'),smooth((.35-S_*v)/1.25)) # light pools in the lower half
   c=c.lerp(col('0F0809'),1-smooth((v-.54)/.13));c=c.lerp(col('1E0F0C'),smooth((v-.80)/.16))
   C.append(c);return a*s,eyeY(a,z)+D,z
  surf(n+label,m,fn,72,30,True,colors=C)
 disk('Iris',iris,IR,.33)
 def glow(n,dx,dz,rx,rz,D):
  a=IX+dx*s;return orb(n+label,glint,(s*a,eyeY(a,IZ+dz)+D,IZ+dz),(rx,.9,rz),-(.69+.022*(a-54))*s)
 c1=glow('Catchlight',-6.8,7.6,5.5,6.3,.6);c2=glow('Catchlight low',7.6,-8.2,2.5,2.7,.55)
 E_=[(v.co.x*1000,-v.co.y*1000-5,v.co.z*1000-H) for v in eye.data.vertices];morph(eye,{'blink':E_,'joy':E_})
 for ob in (bpy.data.objects['Iris'+label],c1,c2):
  P_=[(v.co.x*1000,-v.co.y*1000-7,v.co.z*1000-H) for v in ob.data.vertices]
  morph(ob,{'blink':P_,'joy':[(x,y,z) for x,y,z in P_]})
 for mode in ['Lashes','Lid fold','Lower rim']:
  paths=[]
  for bl in [False,'blink','joy']:
   P=[]
   for i in range(31):
    t=i/30;q=2*t-1;a=EC+EW*q
    z=edge(q,mode!='Lower rim',bl)
    y=eyeY(a,z)+1.83
    w=(sin(pi*t)**.55)*(2.5+1.0*q)+.35
    if bl=='joy':
     x_,y,z=shift(a,y,z,'joy')
     w=(sin(pi*t)**.4)*2.3+.4
    if mode=='Lid fold':
     z+=6.5*sin(pi*t);y=blend(y,depth(a,z),.55)+.8;w=.42*sin(pi*t)*(.15 if bl else 1)
    if mode=='Lower rim':w=.5*sin(pi*t)
    P.append((s*a,y+(1.1 if mode=='Lashes' else 0),z+(1.0*sin(pi*t) if mode=='Lashes' else 0),w,min(2 if mode=='Lashes' else 1.25,w)))
   if mode=='Lashes':
    x,y,z=P[-1][0]*s,P[-1][1],P[-1][2];d=-1 if bl else 1
    P[-1]=(s*x,y,z,2.1,1.4);P.extend([(s*(x+3.6),y-3.0,z+1.9*d,1.6,1.1),(s*(x+7.5),y-7,z+5.2*d,.05,.06)])
   paths.append(P)
  closedpath=dict(blink=paths[1],joy=paths[2]);detail(mode+label,lash if mode=='Lashes' else crease,paths[0],['blink','smile','joy','brow_up'],64)
 closedpath=None
 detail('Brow'+label,brow,[(s*x,depth(x,z)+1,z,w,min(w,2)) for x,z,w in [(21,174,.5),(26,175.5,3.5),(41,179,4.4),(56,179.5,3.8),(70,175.5,2.6),(82,168.5,.12)]],['smile','worry','brow_up','joy'])
 sweep('Nostril',ear,[(x*s,depth(x,z),z,w) for x,z,w in [(4,79,.15),(7,80,.95),(10,81,.25)]],N=12)
 orb('Ear'+label,skin,(97*s,31,93),(18,14,27),-.27*s)
 orb('Concha'+label,ear,(105*s,39,94),(8,6,14),-.25*s)
 sweep('Helix'+label,skin,[(s*x,y+13,z,w) for x,y,z,w in [(94,28,100,2),(103,31,110,4),(110,31,101,4),(107,29,89,3),(100,30,86,1)]])
mole=orb('Mole',lash,(77,depth(77,101)+2.4,101),(2.7,1.5,2.7),-1.05)
morph(mole,{k:[shift(v.co.x*1000,-v.co.y*1000,v.co.z*1000-H,k) for v in mole.data.vertices] for k in ['smile','joy']})
exec((root/'profile_depth.py').read_text(encoding='utf8'))
exec((root/'mouth.py').read_text(encoding='utf8'))
# Bob foundation. The open wedge shrinks to the centre line above the brow.
cap=[(19,65,64,2.13),(31,106,111,1.99),(53,125,134,1.89),(90,136,144,1.74),(134,126,138,1.45),(185,113,124,1.1),(222,102,118,.73),(246,91,104,.21),(272,77,89,0),(291,49,54,0),(301,1,1,0)]
def mantle(u,v):
 z,r,d,skip=interp(cap,v)
 skip=max(0,skip);a=blend(skip,tau-skip,u)
 w=sin(a*9+sin(z/56)*1.6)
 r+=3*w*smooth(r/30);d+=3*w*smooth(d/30)
 return r*sin(a),d*cos(a)-13,z+(w*6+7*cos(4*a))*sat(1-v*4)
o=surf('Hair • bob',hair[0],mantle,144,86)
def solid(o,thick,bev=0):
 mod=o.modifiers.new('Thickness','SOLIDIFY');mod.thickness=thick*.001;mod.offset=-1
 if bev:
  mod=o.modifiers.new('Soft edge','BEVEL');mod.width=bev*.001;mod.segments=3
solid(o,13,3)
orb('Hair • crown',hair[0],(0,-23,218),(105,111,83),nu=64)
orb('Hair • Whorl base',hair[0],(7,1,258),(73,78,47),nu=72)
orb('Hair • Part',hair[0],(5,74,252),(45,33,33),nu=52)
orb('Hair • nape',hair[0],(0,-84,67),(111,58,74),nu=72)
exec((root/'bob.py').read_text(encoding='utf8'))
sweep('Hair • ahoge',hair[1],[(13,49,274,1),(5,50,310,3.8),(-19,51,329,3.6),(-53,50,335,3.1),(-85,49,326,2.4),(-107,47,302,.2)])
# Fit a gently curved crescent to the ridges beneath it. A quadratic
# surface bridges the narrow valleys between overlapping locks.
from mathutils.bvhtree import BVHTree
import numpy as np
trees=[]
for strand,_ in meshes:
 if strand.name.startswith('Hair • Fringe'):
  data=strand.data
  trees.append(BVHTree.FromPolygons([v.co[:] for v in data.vertices],[p.vertices[:] for p in data.polygons]))
def seat(x,z):
 return V(xyz((-124+.68*x,48+.73*x,192+z)))
axis=V((.73,.68,0)).normalized()
def terms(x,z):return (1,x,z,x*x,x*z,z*z)
samples=[];heights=[]
for i in range(-22,23,2):
 for j in range(-24,25,2):
  if i*i+(j*.94)**2>540 or (i+14.85)**2+(j*.907+14.85)**2<934:continue
  hit=min((d for tree in trees if (d:=tree.ray_cast(seat(i,j)-axis*.05,axis)[3]) is not None),default=None)
  if hit is not None:
   samples.append(terms(i,j));heights.append(50-hit*1000)
fit=np.linalg.lstsq(samples,heights,rcond=None)[0]
fit[0]+=max(heights-np.dot(samples,fit))+2.1
del trees
def moon(u,v):
 t=(v-.5)*2;L=sqrt(max(.0001,1-t*t))*23
 b=23*t;d=blend(-L,21-sqrt(max(0,23**2+441-b*b)),1-u)
 x=(b+d)*.707;z=(d-b)*.78
 h=np.dot(terms(x,z),fit)
 return -124+.68*x-axis.x*h,48+.73*x+axis.y*h,192+z
clip=surf('Clip',gold,moon,12,60);solid(clip,5.4,1.2)
# Body lofts are defined in floor-relative mm
def loft(n,m,rows,sub=32,N=64,power=1,pleats=0):
 def fn(u,t):
  z,x,y,w,d=interp(rows,t);a=tau*u
  w+=pleats*cos(7*a+t*2);d+=pleats*sin(9*a+t)
  if n=='Shirt' and cos(a)>.1:
   z-=99*sat((z-1110)/127)*max(0,1-abs(sin(a))*1.65)
  if n.startswith('Trousers_'):z+=sat((180-z)/80)*(8*abs(sin(a))**2-4)
  if n.startswith('Socks'):x+=copysign(23*max(0,cos(a))*sat((90-z)/65),x)
  return x+w*sp(sin(a),power),y+d*sp(cos(a),power),z-H
 return surf(n,m,fn,N,sub,True,True)
part='neck'
loft('Neck',skin,[(1110,0,5,78,77),(1178,0,8,56,75),(1222,0,3,47,49),(1265,0,-6,42,43),(1323,0,4,46,46),(1370,0,0,59,55)])
part='spine'
loft('Shirt',iv,[(898,0,0,127,89),(960,0,0,130,91),(1006,0,3,126,92),(1082,0,9,149,112),(1124,0,9,151,110),(1188,0,0,147,93),(1217,0,0,75,58),(1220,0,0,49,46)],pleats=2)
# A broad underlap follows the V opening back to the neck
def bib(u,v):
 x=(u-.5)*126
 return x,115-4*v**2-10*(x/65)**2,1106+v*(39+min(44,abs(x)*1.68))-H
solid(surf('Shirt • yoke',iv,bib,48,16),3,1)
button=mat('Ivory shell','EBD6B4',.35)
for z,y in [(981,96),(1053,115),(1116,121)]:
 orb('Button',button,(0,y,z-H),(5.3,2.5,5.3))
 for x in [-1.25,1.25]:orb('Stitch',iv,(x,y+2.3,z-H),(.6,.45,.95),nu=12)
exec((root/'knit.py').read_text(encoding='utf8'))
coat=[(702,194,148,78),(759,199,151,74),(816,192,148,71),(974,167,132,65),(1098,172,140,69),(1162,177,124,73),(1207,158,96,74),(1238,91,70,61),(1244,60,60,50)]
def cardi(u,v,r=0):
 z,w,d,x=interp(coat,v);a=asin(min(.98,x/w));a=blend(a,tau-a,u)
 return (w+r)*sin(a),(d+r)*cos(a),z-H+8*g((abs(w*sin(a))-151)/29)*g((z-1206)/24)
coat_obj=surf('Cardigan',teal,cardi,96,60);solid(coat_obj,6,2);knit_uv(coat_obj,96,60,54,37,False)
def hem(u,v):
 return cardi(u,v*.11,4+1.25*cos(tau*u*96))
solid(surf('Cardigan • hem',rib,hem,576,8),6,2)
for s,lab in [(-1,'_R'),(1,'_L')]:
 def trim(u,v):
  x,y,z=cardi(.035*u,v,5+1.4*cos(interp(coat,v)[0]*tau/11))
  return s*x,y,z
 solid(surf('Cardigan • neckband'+lab,rib,trim,12,384),7,2)
 def collar(u,v):
  a=interp([(0,119,1145),(35,120,1183),(64,110,1156),(64,89,1215),(50,29,1254)],u)
  b=interp([(0,117,1147),(12,114,1173),(25,106,1198),(40,76,1231),(47,26,1255)],u)
  return s*blend(a[0],b[0],v),blend(a[1],b[1],v)+3*sin(pi*v),blend(a[2],b[2],v)-H
 solid(surf('Shirt • collar'+lab,iv,lambda u,v:collar(u,v if s==-1 else 1-v),36,10),3.6,1.5)
 def backing(u,v):
  x,y,z=collar(u,1)
  return s*blend(abs(x),64,v),y-4-16*v,z-2-16*v
 solid(surf('Shirt • underlap'+lab,iv,backing,42,10),3,1)
 # A small inset follows the inside edge at the collar stand.
 def inset(u,v):
  x,y,z=collar(.54+.46*u,1)
  return blend(x,s*47,v),blend(y,12,v),z-2-v*(18+18*u)
 solid(surf('Shirt • facing'+lab,iv,inset,32,10),3,1)
loft('Shirt • neckline',iv,[(1193,0,-3,81,62),(1221,0,-5,65,51),(1246,0,-13,52,39)],sub=12)
solid(surf('Shirt • collar stand',iv,lambda u,v:(54*sin(.95+4.383*u),55*cos(.95+4.383*u),1227+27*v-H),48,5),5,2)
solid(surf('Cardigan • back rib',rib,lambda u,v:cardi(.031+.938*u,.832+.16*v,3.6+1.3*cos(72*pi*u)),288,12),5,1)
exec((root/'garment.py').read_text(encoding='utf8'))
for s,lab in [(-1,'_R'),(1,'_L')]:
 part='leg'+lab
 loft('Socks'+lab,iv,[(0,134*s,53,55,107),(6,134*s,55,61,114),(28,134*s,52,62,109),(43,134*s,30,52,83),(68,134*s,0,40,53),(103,134*s,-3,37,49),(165,134*s,0,42,51)])
 part='arm'+lab
 def arm(n,m,P,ribbing=False):
  def fn(u,v):
   x,y,z,r,d=interp(P,v);a=u*tau;dr=1.6*cos(a*30) if ribbing else 0
   if not ribbing:
    dr+=4.1*sin((z+22*cos(a))*.087)*g((z-941)/46)*(.6-.4*cos(a))
    dr+=4.6*sin((z+15*cos(a))*.134)*g((z-805)/42)+2.6*cos(8*a+z*.009)*g((z-794)/70)
   X=x+.84*(r+dr)*cos(a);Y=y+(d+dr)*sin(a);Z=z+.54*(r+dr)*cos(a)
   Z+=5*g((X-149)/27)*g(Y/68)*smooth((Z-1165)/36)
   return s*X,Y,Z-H
  sleeve=surf(n+lab,m,fn,180 if ribbing else 72,22 if ribbing else 106,True,True)
  if not ribbing:knit_uv(sleeve,72,106,35,36,True)
 arm('Cardigan • sleeve',teal,[(85,0,1184,45,51),(102,0,1173,73,85),(128,0,1149,90,95),(152,0,1125,91,94),(180,0,1089,86,87),(260,2,960,73,76),(337,6,840,79,80),(364,9,788,73,76),(380,12,760,47,48)])
 arm('Cardigan • cuff',rib,[(373,11,771,48,49),(376,12,765,51,52),(404,14,722,47,48),(407,15,718,45,46)],True)
 part='hand'+lab
 def hp(a,b,h=0):return (s*(399+.54*b+.842*a),14+h,732-H-.842*b+.54*a)
 handstart=len(meshes)
 sweep('Hand'+lab,skin,[(*hp(0,b),w,d) for b,w,d in [(-15,28,24),(22,29,21),(52,37,20),(79,38,17),(95,32,11)]])
 for i,(a,b,l) in enumerate([(-27,-37,58),(-9,-12,72),(9,12,79),(27,34,72)]):
  sweep('Digit',skin,[(*hp(blend(a,b,t),77+l*t-(6-i)*t**3,(26-3*i)*t*t+3*t),w,w*.94) for t,w in [(0,11),(.32,9.2),(.63,8.6),(.92,7.7),(.98,5.5),(1,2)]],N=20)
 sweep('Thumb',skin,[(*hp(a,b,h),w) for a,b,h,w in [(13,29,5,14),(23,48,9,17),(35,62,12,15),(47,77,16,12),(53,95,22,10),(54,101,25,6),(54,102,26,2)]],N=18)
 bpy.ops.object.select_all(action='DESELECT')
 for mo,_ in meshes[handstart:]:mo.select_set(True)
 ob=meshes[handstart][0];bpy.context.view_layer.objects.active=ob;bpy.ops.object.join()
 del meshes[handstart+1:]
 ob.data.remesh_voxel_size=.0022
 bpy.ops.object.voxel_remesh()
 mod=ob.modifiers.new('Smooth','SMOOTH');mod.iterations=4;mod.factor=.62
 bpy.ops.object.modifier_apply(modifier=mod.name)
 for p in ob.data.polygons:p.use_smooth=True

for k in drivers:
 d=k.driver_add('value').driver;d.type='AVERAGE'
 if k.id_data.name.startswith(('Iris','Catch','Eye_')):d.type='SCRIPTED';d.expression='max(0,amount-.6)*2.5'
 var=d.variables.new();var.name='amount';var.targets[0].id_type='KEY';var.targets[0].id=head.data.shape_keys;var.targets[0].data_path='key_blocks["%s"].value'%k.name
if not test or 'rig' in args:exec((root/'rig.py').read_text(encoding='utf-8-sig'))
scene.render.engine='BLENDER_EEVEE'
scene.eevee.taa_render_samples=6 if test else 24
scene.view_settings.view_transform='Standard'
scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
bg=scene.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.99,.91,.86,1);bg.inputs[1].default_value=.39
def aim(o,target):
 o.rotation_euler=(V(target)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(p,e,size,color):
 bpy.ops.object.light_add(type='AREA',location=p)
 l=bpy.context.object;l.data.energy=e;l.data.shape='DISK';l.data.size=size;l.data.color=color;l.data.use_shadow_jitter=True
 aim(l,(0,0,1.22))
lamp((-.78,-1.05,2.16),19,1.1,(1,.89,.82))
lamp((1.1,-.7,1.58),10,1,(.86,.92,1))
lamp((.6,.74,2.2),22,.86,(1,.84,.71))
bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam
cam.data.type='ORTHO';cam.data.clip_start=.01
scene.render.use_persistent_data=True
scene.render.image_settings.file_format='PNG';scene.render.film_transparent=True
scene.use_nodes=True
tree=bpy.data.node_groups.new('Ivory studio','CompositorNodeTree');scene.compositing_node_group=tree
tree.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
rl=tree.nodes.new('CompositorNodeRLayers');over=tree.nodes.new('CompositorNodeAlphaOver');dest=tree.nodes.new('NodeGroupOutput')
print([(s.name,s.type) for s in over.inputs],flush=True)
for s in over.inputs:
 if s.type=='RGBA':
  if s.name in ['Background','Image'] and s==[x for x in over.inputs if x.type=='RGBA'][0]:s.default_value=(*col('FFF4E5'),1)
  else:tree.links.new(rl.outputs[0],s)
tree.links.new(over.outputs[0],dest.inputs[0])
def frame(a,body=False):
 cam.data.ortho_scale=1.75 if body else .515
 scene.render.resolution_x=1050 if body else 700
 scene.render.resolution_y=1500 if body else 700
 z=.814 if body else 1.369
 cam.location=(-3*sin(radians(a)),-3*cos(radians(a)),z);aim(cam,(0,0,z))
frame(0)
for key in keys:head.data.shape_keys.key_blocks[key].value=0.0
bpy.context.view_layer.update()
if not test:
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=str(out/'character.blend'))

MIX=dict(blink=dict(blink=1),smile=dict(smile=1,joy=.1),laugh=dict(smile=.9,open=1,joy=1),glad=dict(smile=.8,open=.6,joy=.12,brow_up=.35),worry=dict(worry=1),oh=dict(oh=1,brow_up=1),relief=dict(smile=.7,blink=1,worry=.25))
for name,a in [('head_front',0),('head_34',39),('head_side',90),('head_back',180),('body_front',0),('body_34',39),('body_side',90),]+[(k,0) for k in MIX]+[(k+'_34',b*33) for k,b in zip(MIX,(1,-1,1,-1,1,-1,-1))]:
 if test and name.split('_34')[0] in MIX and 'expressions' not in args:continue
 if 'views' in args and name not in args:continue
 frame(a,name.startswith('body'))
 for k in keys:head.data.shape_keys.key_blocks[k].value=MIX.get(name.split('_34')[0],{}).get(k,0)
 scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
if not test or 'turn' in args:
 for k in keys:head.data.shape_keys.key_blocks[k].value=0
 for i in range(8):
  frame(i*45)
  scene.render.resolution_x=scene.render.resolution_y=640
  scene.render.filepath=str(out/f'turn_{i:02}.png');bpy.ops.render.render(write_still=True)
if not test or 'phone' in args:exec((root/'pose.py').read_text(encoding='utf8'))
if not test:exec((root/'export.py').read_text(encoding='utf-8-sig'))

