# Coordinates in mm with positive depth toward the face. No X or Z edits.
# Use a common depth delta for all key blocks to retain expression offsets.
def contour(x,y,z):
 a=abs(x)
 # Roll the lower jaw from the chin toward the ear. Avoid the lip corners.
 back=1-smooth((y-22)/72)
 jaw=back*(15*g((z-18)/23)+8*g((z-45)/23))
 # Pull the underside toward the front under the chin, away from the neck.
 chin=(5.1*g((z-14)/22)+1.2*g((z-4)/17)-.45*g((z-34)/8))*g(x/45)
 mouth=2.8*g((z-49)/17)*g(x/34)
 tip=(2.6*g((z-89)/13)-.8*g((z-77)/6)-1.15*g((z-107)/10))*g(x/10.7)
 forehead=3*g((z-187)/31)*g(x/17)
 return jaw+smooth((y-43)/47)*(chin+mouth+tip+forehead)
def depth_edit(ob,fn):
 delta=[fn(v.co.x*1000,-v.co.y*1000,v.co.z*1000-H)*.001 for v in ob.data.vertices]
 blocks=ob.data.shape_keys
 for points in [ob.data.vertices]+([k.data for k in blocks.key_blocks] if blocks else []):
  for v,d in zip(points,delta):
   if d:v.co.y-=d
 ob.data.update()
for ob,_ in meshes:
 if ob==head or ob.name.startswith(('Lips','Smile line','Nostril')):
  depth_edit(ob,contour)
  if ob==head:
   # Smooth depth along the vertical jaw samples, sharing corrections
   # across all expressions. Leave the lips, eyes and projected edge fixed.
   import numpy as np
   pts=np.empty((len(ob.data.vertices),3),dtype=np.float32)
   ob.data.vertices.foreach_get('co',pts.ravel())
   xyz0=pts[:nu*(nv+1)].reshape(nv+1,nu,3)
   z=xyz0[:,:,2]*1000-H
   k=np.clip((71-z)/15,0,1)*np.clip((z-1)/6,0,1)
   k*=np.maximum(np.clip((abs(xyz0[:,:,0])*1000-28)/16,0,1),np.clip((35-z)/11,0,1)*.73)
   y=xyz0[:,:,1].copy()
   for _ in range(14):
    y[1:-1]+=k[1:-1]*.38*(y[2:]+y[:-2]-2*y[1:-1])
   delta=(y-xyz0[:,:,1]).ravel()
   for points in [ob.data.vertices]+[b.data for b in ob.data.shape_keys.key_blocks]:
    points.foreach_get('co',pts.ravel())
    pts[:len(delta),1]+=delta
    points.foreach_set('co',pts.ravel())
 if ob.name.startswith(('Ear','Concha','Helix')):
  depth_edit(ob,lambda x,y,z:-21+.52*(y-31))

