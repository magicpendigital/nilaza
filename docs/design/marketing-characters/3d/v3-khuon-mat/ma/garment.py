# A single pair of trousers. Inseam rows share the same centre vertices.
def trousers():
 pts=[];faces=[];indices={}
 def add(p):
  key=tuple(round(c,4) for c in p)
  if key not in indices:
   indices[key]=len(pts);pts.append((p[0],p[1],p[2]-H))
  return indices[key]
 for side in (-1,1):
  prev={}
  for j in range(67):
   row={}
   z=104+j*14 if j<46 else 748+(j-46)*10
   ac=smooth((z-505)/243)
   c=134-51*sat((z-104)/644);w=106-23*sat((z-104)/644)
   d=116-14*sat((z-104)/644)
   hip=167-32*smooth((z-786)/162)
   dep=111-14*smooth((z-790)/158)
   for i in range(97):
    if j>46 and not 16<=i<=80:continue
    u=i/96;a=tau*u-pi/2;b=(i-16)*pi/64
    x=c+w*sp(sin(a),.86)
    y=d*sp(cos(a),.85)
    if 16<=i<=80:
     X=hip*sin(b);Y=dep*sp(cos(b),.84)
    else:
     X=0;Y=dep*max(-1,min(1,(i if i<16 else i-96)/16))
    x=blend(x,X,ac);y=blend(y,Y,ac)
    fold=3.2*sin(7*a+z*.004)*g((z-240)/320)+2.6*cos(12*a-z*.003)*g((z-528)/255)
    y+=fold*cos(a)*(1-ac)-copysign(3.4*g((x-88-(820-z)*.15)/11)*g((z-797)/116),y)
    zz=z+max(0,1-(z-104)/73)*(8*abs(sin(a))**2-4)
    if j==46 and (i<16 or i>80):zz-=10*(1-abs(Y)/dep)
    row[i]=add((side*x,y,zz))
    if j and i-1 in row:faces.append((prev[i-1],prev[i],row[i],row[i-1]))
   if j==0:faces.append(tuple(row[i] for i in range(96)))
   prev=row
  if side<0:other=row
 faces.append(tuple([other[i] for i in range(16,81)]+[row[i] for i in range(79,16,-1)]))
 ob=obj('Trousers',pts,faces,pants)
 mod=ob.modifiers.new('Drape','SUBSURF');mod.levels=1;mod.render_levels=1
part='pants'
trousers()
part='hips'
loft('Waistband',pants,[(917,0,0,140,102),(946,0,0,138,100),(950,0,0,135,98)],sub=5,power=.82)
seam=mat('Fly stitch','30292B')
sweep('Fly seam',seam,[(x,112-14*smooth((z-790)/158),z-H,r) for x,z,r in [(1,918,1.3),(1,871,1.1),(1,828,1.05),(0,803,.9),(-5,794,.3)]])
sweep('Fly topstitch',pants,[(x,112-14*smooth((z-790)/158),z-H,r) for x,z,r in [(20,920,.6),(20,850,.95),(19,823,.9),(14,807,.8),(2,801,.1)]])

