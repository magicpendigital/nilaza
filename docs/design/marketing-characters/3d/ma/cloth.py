
bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.265,depth=1.2,location=(0,.16,-1.30),rotation=(.12,0,0));o=bpy.context.object;o.data.materials.append(SKIN);bpy.ops.object.shade_smooth()
def loft(name,rings,m,arc=None,sub=2):
    v=[];f=[];K=48
    a0,a1=arc if arc else (0,2*math.pi);cl=arc is None;Q=K if cl else K+1
    for (z,rx,ry,yo) in rings:
        for k in range(Q):
            a=a0+(a1-a0)*k/K;v.append((rx*math.sin(a),-ry*math.cos(a)+yo,z))
    for j in range(len(rings)-1):
        for k in range(K):
            a=j*Q+k;b=j*Q+(k+1)%Q;f.append((a,b,b+Q,a+Q))
    return add(name,v,f,m,sub)
UP=.17
loft('shirt',[(z+UP,rx,ry,yo) for z,rx,ry,yo in [(-3.1,.98,.60,.2),(-2.3,.95,.58,.2),(-1.9,.78,.50,.2),(-1.68,.43,.36,.18),(-1.52,.34,.33,.16),(-1.44,.33,.32,.16)]],SHIRT)
def collar(s):
    # folded collar: strip around the neck, ending in a point at the front
    v=[];f=[];n=14
    for k in range(n+1):
        t=k/n;a=s*((math.pi+.03)*(1-t)+.10*t)
        top=(.345*math.sin(a),-.345*math.cos(a)+.16,-1.36+UP-.16*t**2)
        w=.20+.20*t**3
        bot=((.57+.10*t)*math.sin(a+s*.55*t**3),-(.55+.10*t)*math.cos(a+s*.42*t**3)+.16,-1.44+UP-w-.10*t**2)
        mid=tuple((p+q)/2+d for p,q,d in zip(top,bot,(s*.05*math.sin(abs(a)),-.05*math.cos(a),.06)))
        v+=[top,mid,bot]
    for k in range(n):
        for r in(0,1): f.append((3*k+r,3*k+3+r,3*k+4+r,3*k+1+r))
    o=add('collar',v,f,SHIRT,2);m=o.modifiers.new('t','SOLIDIFY');m.thickness=.03;m.offset=1
for s in(-1,1):
    collar(s)
    lock([(-s*.06,.64,-1.60+UP),(s*.42,.52,-1.58+UP),(s*.70,.18,-1.60+UP),(s*.76,-.10,-1.75+UP),(s*.66,-.36,-1.95+UP),(s*.52,-.50,-2.4+UP),(s*.46,-.52,-3.2+UP)],[.075,.075,.08,.095,.11,.11,.11],TEAL,.40)
lock([(0,-.40,-1.85+UP),(0,-.42,-2.2+UP),(0,-.42,-3.0+UP)],[.03,.05,.05],SHIRT,.4)
for z in(-1.98,-2.42): ball('btn',(0,-.445,z+UP),.028,WHITE,(1,.5,1))
K=48;v=[];f=[]
RG=[(-3.2,1.12,.72,.2,.42),(-2.5,1.12,.70,.2,.46),(-2.1,1.05,.66,.2,.60),(-1.85,.95,.58,.2,.78),(-1.70,.80,.50,.22,1.05),(-1.60,.62,.42,.24,1.35)]
for (z,rx,ry,yo,ar) in RG:
    for k in range(K+1):
        a=ar+(2*math.pi-2*ar)*k/K;v.append((rx*math.sin(a),-ry*math.cos(a)+yo,z+UP))
for j in range(len(RG)-1):
    for k in range(K):a=j*(K+1)+k;f.append((a,a+1,a+K+2,a+K+1))
add('card',v,f,TEAL,2)
