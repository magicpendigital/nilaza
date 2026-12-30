# Shared curved latitude sections. Each lock owns a different angular
# interval. Its edges thin as it overlaps the adjacent interval.
def rear_point(theta,z,r,d,t,swell):
 return (9*(1-t)**4+(r+swell)*sin(theta),-17+21*(1-t)**4-(d+swell)*cos(theta),z)
def rear(j,lo,hi,lean,turn,tip,brightness):
 n,m=52,76
 rows=[(302,3,3,1,0,0),(298,43,51,1,-.14,5),(274,79,94,1,-.32,10),(229,110,123,1.02,-.53,13),(177,128,143,1.04,-.24,15),(128,143,155,1.07,.34,17),(82,151,160,1.02,1,18),(55,151,162,.98,.96,17),(30,148,160,.73,.82,14),(8,140,155,.41,.53,9),(-3,130,151,.004,-.16,.15)]
 verts=[];shades=[]
 for k in range(m+1):
  t=k/m;z,r,d,width,drift,height=interp(rows,t)
  fall=smooth((t-.57)/.43)
  center=(lo+hi)/2+drift*lean-turn*fall**2.3
  for i in range(n):
   a=tau*i/n;u=cos(a);b=sin(a)
   angle=center+u*width*(hi-lo)*.68
   angle*=1-.20*smooth((t-.36)/.26)*smooth((abs(angle)-.92)/.86)
   # Front of each leaf is slightly creased along its ridge.
   crest=max(0,b)**1.54*(1-.27*abs(u-.1))
   bulge=height*(crest+.7*min(0,b)-.36*u*u)
   Z=z+tip*fall+5*u*width*fall+10*smooth((t-.928)/.072)
   verts.append(rear_point(angle,Z,r,d,t,bulge))
   band=.42*g((Z-201+12*u)/33)+.23*g((Z-70+10*u)/21)
   shades.append(col('302425').lerp(col('49332A'),band)*(brightness*(.42+.58*max(0,b)**.7)))
 return obj('Hair • Whorl',verts,grid(n,m,True,True),ink,shades)
# A second, recessed tier follows the nape. Wedge-shaped tips share
# a round contour at their roots and turn out separately at the hem.
for j in range(5):
 def lower(u,t):
  z,r,d,w,swing,h=interp([(84,117,119,1,-.1,12),(52,127,133,1,.02,14),(26,126,137,1,.12,15),(13,119,133,.9,.1,12),(5,108,124,.66,-.01,9),(1,97,118,.31,-.18,5),(6,94,113,.002,-.34,.3)],t)
  phi=(j-2)*.49+swing*(1 if j>1 else -1)+cos(tau*u)*.34*w
  rad=h*sp(sin(tau*u),1.3)
  return (r+rad)*sin(phi),-14-(d+rad)*cos(phi),z+(6*sin(j*4)+abs(2-j)*4)*t
 surf('Hair • Underturn',hair[4 if j%2 else 0],lower,40,56,True,True)
angles=[-1.65,-1.26,-.79,-.32,.19,.83,1.21,1.63]
for j,(lean,turn,tip,tint) in enumerate([(-.03,-.08,26,.85),(-.07,-.14,6,1),(-.13,-.22,27,.88),(-.22,-.22,-6,1.05),(-.18,-.21,9,.89),(-.09,-.15,18,1.12),(.03,.1,16,.92)]):
 rear(j,angles[j],angles[j+1],lean,turn,tip,tint)
# Outer S locks: separate widths and lengths, each ending in its own flick.
shell=[(302,3,3),(298,43,51),(274,79,94),(229,110,123),(177,128,143),(128,143,155),(82,151,160),(40,150,160),(10,142,155),(-25,132,150)]
def skull(z):
 for (z0,r0,d0),(z1,r1,d1) in zip(shell,shell[1:]):
  if z>=z1:
   t=sat((z0-z)/(z0-z1));return blend(r0,r1,t),blend(d0,d1,t)
 return shell[-1][1:]
def tress(P,tone):
 path=[]
 for i,(a,z,w,h,off) in enumerate(P):
  r,d=skull(z);path.append((*rear_point(a,z,r,d,1,off*.85-(7 if i<3 else 0)),w*(.85 if i<3 else 1.17),h*.8))
 lock('Tress',path,1,tone)
for P,tone in [
 ([(.05,298,3,3,6),(-.22,272,15,9,9),(-.62,215,25,12,11),(-.78,155,30,14,12),(-.52,100,31,15,13),(-.30,55,25,14,13),(-.36,20,14,10,14),(-.52,2,7,6,20),(-.66,8,.1,.1,30)],1.04),
 ([(.08,298,3,3,6),(.02,268,14,9,9),(-.20,205,24,12,12),(-.26,145,30,14,13),(.02,90,31,15,14),(.24,45,24,13,14),(.18,12,13,9,15),(.02,-7,6,5,21),(-.12,0,.1,.1,31)],.9),
 ([(.1,298,3,3,6),(.22,270,14,9,9),(.24,212,23,12,12),(.30,150,29,14,13),(.58,96,31,15,14),(.80,52,25,13,14),(.76,18,14,9,15),(.62,-2,7,5,21),(.48,4,.1,.1,31)],1.1),
 ([(.12,297,3,3,6),(.45,268,14,9,9),(.68,214,23,12,11),(.82,158,28,13,12),(1.08,108,29,14,13),(1.24,66,23,12,13),(1.2,32,13,9,15),(1.06,14,6,5,21),(.94,20,.1,.1,30)],.95),
 ([(-.02,297,3,3,6),(-.5,266,14,9,9),(-.98,212,23,12,11),(-1.16,155,28,13,12),(-1.02,104,28,14,13),(-.86,62,22,12,13),(-.92,30,12,8,15),(-1.06,14,6,5,21),(-1.18,20,.1,.1,30)],.88),
]:tress(P,tone)

