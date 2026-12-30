import bpy, math, sys, os
from mathutils import Vector
OUT=sys.argv[sys.argv.index('--')+1]; VIEWS=sys.argv[sys.argv.index('--')+2].split(',')
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def lin(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return [(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c]+[1]
def mat(n,h,rough=.55,sss=0,sheen=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(h);b.inputs['Roughness'].default_value=rough
    if sss: b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.12,.05,.03)
    if sheen: b.inputs['Sheen Weight'].default_value=sheen
    return m
SKIN=mat('skin','#F7BA90',.5,.25);HAIR=mat('hair','#1E1615',.62);WHITE=mat('white','#FBF6EE',.3)
IRIS=mat('iris','#1A1210',.12);LASH=mat('lash','#17100F',.6);LIP=mat('lip','#C4605A',.45,.1)
GOLD=mat('gold','#D9A441',.25);GOLD.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.7
TEAL=mat('teal','#0E5A5A',.9,0,.5);SHIRT=mat('shirt','#F3E3CD',.8);HI=mat('hi','#FFFFFF',.2)
HI.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,1,1,1);HI.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1
def add(name,verts,faces,m,sub=2):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);o=bpy.data.objects.new(name,me);sc.collection.objects.link(o)
    me.materials.append(m)
    for p in me.polygons:p.use_smooth=True
    if sub: o.modifiers.new('s','SUBSURF').levels=sub;o.modifiers['s'].render_levels=sub
    return o
g=lambda x,c,w:math.exp(-((x-c)/w)**2)
# HEAD: front is -Y, char left = +X. radius ~1, z up. chin z=-1.05 crown z=1.1
def head_r(th,ph):
    # ph: -pi/2..pi/2, th: 0 = front
    x=math.cos(ph)*math.sin(th);y=-math.cos(ph)*math.cos(th);z=math.sin(ph)
    X=x*.96;Y=y*.95;Z=z*1.04
    if z<0: # taper to a small rounded chin
        t=-z;k=1-.27*t**2.4;X*=k;Z*=.93
        Y*=1-.10*t**2
        if y>0: Y*=1-.45*t; Z*=1-.25*t*min(1,y*1.5)
    front=max(0,-y)
    # cheeks
    for s in(-1,1): 
        d=g(X,s*.50,.30)*g(Z,-.48,.30)*front;Y-=.075*d;X+=s*.06*d
        d=g(X,s*.36,.24)*g(Z,-.10,.17)*front;Y+=.055*d   # eye sockets
    Y-=.055*g(X,0,.30)*g(Z,-.80,.20)*front  # chin
    Y-=.05*g(X,0,.22)*g(Z,-.55,.13)*front   # muzzle
    Y-=.17*g(X,0,.085)*g(Z,-.31,.085)*front # nose tip
    Y-=.055*g(X,0,.07)*g(Z,-.16,.16)*front  # bridge
    return X,Y,Z
N,M=128,96
V=[];F=[]
for j in range(M+1):
    ph=-math.pi/2+math.pi*j/M
    for i in range(N):
        V.append(head_r(2*math.pi*i/N,ph))
for j in range(M):
    for i in range(N):
        a=j*N+i;b=j*N+(i+1)%N;F.append((a,b,b+N,a+N))
add('head',V,F,SKIN,1)
bpy.context.view_layer.update()
from mathutils.bvhtree import BVHTree
bvh=BVHTree.FromPolygons([Vector(v) for v in V],F)
def surf(x,z,off=0):
    h=bvh.ray_cast(Vector((x,-4,z)),Vector((0,1,0)))
    p,n=h[0],h[1]
    if n.y>0:n=-n
    return p+n*off
def ball(name,p,r,m,scale=(1,1,1),rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=r,location=p,rotation=rot);o=bpy.context.object
    o.name=name;o.scale=scale;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
def patch(name,outline,center,m,off,n=10):
    # surface-hugging filled shape from outline (x,z), concentric rings
    K=len(outline);v=[tuple(surf(*center,off))];f=[]
    for r in range(1,n+1):
        t=r/n
        for (x,z) in outline:
            px=center[0]+(x-center[0])*t;pz=center[1]+(z-center[1])*t
            v.append(tuple(surf(px,pz,off*(1-.9*max(0,t-.85)/.15))))
    for i in range(K):f.append((0,1+i,1+(i+1)%K))
    for r in range(n-1):
        for i in range(K):
            a=1+r*K+i;b=1+r*K+(i+1)%K;f.append((a,b,b+K,a+K))
    return add(name,v,f,m,1)
def stroke(name,pts,rad,m,off=.012,cyc=False):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=4;cu.use_fill_caps=True;cu.resolution_u=12
    sp=cu.splines.new('NURBS');sp.points.add(len(pts)-1);sp.use_endpoint_u=True;sp.order_u=4
    for q,p,r in zip(sp.points,pts,rad):
        c=surf(p[0],p[1],off) if len(p)==2 else Vector(p);q.co=(*c,1);q.radius=r
    o=bpy.data.objects.new(name,cu);sc.collection.objects.link(o);cu.materials.append(m);return o
EZ=-.17
from mathutils.geometry import interpolate_bezier
def cr(ctl,n=6,cyc=True):
    K=len(ctl);out=[];R=range(K if cyc else K-1)
    for i in R:
        p=[Vector(ctl[(i+d)%K]) if cyc else Vector(ctl[min(max(i+d,0),K-1)]) for d in(-1,0,1,2)]
        for q in range(n):
            t=q/n;out.append(.5*((2*p[1])+(p[2]-p[0])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(3*p[1]-p[0]-3*p[2]+p[3])*t**3))
    return out
def skey(o,name,cos):
    if not o.data.shape_keys:o.shape_key_add(name='Basis')
    kb=o.shape_key_add(name=name);kb.value=0
    for d,c in zip(kb.data,cos):d.co=(*c,1)[:len(d.co)] if len(d.co)==4 else c
def patchco(outline,center,off,n=10):
    v=[surf(*center,off)]
    for r in range(1,n+1):
        t=r/n
        for (x,z) in outline:v.append(surf(center[0]+(x-center[0])*t,center[1]+(z-center[1])*t,off*(1-.7*max(0,t-.85)/.15)))
    return v
def kstroke(name,pts,rad,m,off,keys):
    o=stroke(name,pts,rad,m,off)
    for kn,kp in keys.items(): skey(o,kn,[surf(p[0],p[1],off) for p in kp])
    return o
GAZE=[]
def eyemat(cx):
    m=bpy.data.materials.new('eye');m.use_nodes=True;nt=m.node_tree;P=nt.nodes['Principled BSDF'];P.inputs['Roughness'].default_value=.25
    N=nt.nodes.new;L=nt.links.new
    tc=N('ShaderNodeTexCoord');se=N('ShaderNodeSeparateXYZ');L(tc.outputs['Object'],se.inputs[0])
    gx=N('ShaderNodeValue');gz=N('ShaderNodeValue');GAZE.append((gx,gz))
    def M(op,a,b=None):
        n=N('ShaderNodeMath');n.operation=op
        for i,q in enumerate((a,b)):
            if q is None:continue
            if isinstance(q,(int,float)):n.inputs[i].default_value=q
            else:L(q,n.inputs[i])
        return n.outputs[0]
    X=M('SUBTRACT',M('SUBTRACT',se.outputs[0],cx),gx.outputs[0]);Z=M('SUBTRACT',M('SUBTRACT',se.outputs[2],EZ),gz.outputs[0])
    def disc(dx,dz,r):
        a=M('SUBTRACT',X,dx);b=M('SUBTRACT',Z,dz)
        return M('LESS_THAN',M('SQRT',M('ADD',M('MULTIPLY',a,a),M('MULTIPLY',b,b))),r)
    def mixc(f,a,b):
        n=N('ShaderNodeMix');n.data_type='RGBA';L(f,n.inputs[0])
        for q,k in((a,6),(b,7)):
            if isinstance(q,str):n.inputs[k].default_value=lin(q)
            else:L(q,n.inputs[k])
        return n.outputs[2]
    c=mixc(disc(0,0,.182),'#FBF4EA','#1A1212')
    c=mixc(M('MULTIPLY',disc(0,-.012,.155),M('LESS_THAN',Z,-.05)),c,'#4A2E22')
    c=mixc(disc(0,0,.10),c,'#0D0808')
    h=M('MAXIMUM',disc(-.055,.06,.036),disc(.05,-.055,.015))
    c=mixc(h,c,'#FFFFFF');L(c,P.inputs['Base Color']);P.inputs['Emission Color'].default_value=(1,1,1,1);L(h,P.inputs['Emission Strength'])
    return m
zc=lambda x:(-.055+(x+.215)/.45*.09)-.085*(1-min(1,((x-.01)/.225)**2))
top=[(-.215,-.055),(-.16,.05),(-.07,.112),(.04,.126),(.14,.09),(.235,.035)]
bot=[(.17,-.075),(.07,-.135),(-.05,-.14),(-.15,-.105)]
NOSE=mat('nose','#B8694A',.7)
for s in(-1,1):
    cx=s*.385
    out=[(cx+s*q.x,EZ+q.y) for q in cr([(*p,) for p in top+bot])]
    clo=[(x,EZ+zc((x-cx)*s)) for x,z in out]
    e=patch('eye',out,(cx,EZ),eyemat(cx),.014);skey(e,'close',patchco(clo,(cx,EZ+zc(0)),.006))
    L=[(-.225,-.06),(-.165,.055),(-.07,.122),(.04,.138),(.145,.10),(.235,.045),(.30,.075)]
    LC=[(x,zc(x)-.004) for x,z in L[:6]]+[(.30,.045)]
    kstroke('lash',[(cx+s*x,EZ+z) for x,z in L],[.006,.013,.019,.021,.021,.018,.002],LASH,.016,{'close':[(cx+s*x,EZ+z) for x,z in LC]})
    B=[(-.17,.315),(-.06,.375),(.08,.385),(.22,.325)]
    W=[(-.16,.425),(-.06,.41),(.08,.355),(.22,.255)]
    U=[(-.17,.33),(-.06,.40),(.08,.41),(.22,.335)]
    kstroke('brow',[(cx+s*x,EZ+z) for x,z in B],[.017,.026,.022,.004],LASH,.008,{'worry':[(cx+s*x,EZ+z) for x,z in W],'up':[(cx+s*x,EZ+z) for x,z in U]})
    ball('ear',(s*.93,.10,-.22),.16,SKIN,(.45,.75,1.15),(0,s*.15,s*-.35))
stroke('nose',[(-.035,-.375),(.005,-.39),(.04,-.372)],[.002,.007,.002],NOSE,.002)
MZ=-.565
def mouth(name,base,rad,m,off,**k):
    return kstroke(name,[(x,MZ+z) for x,z in base],rad,m,off,{a:[(x,MZ+z) for x,z in b] for a,b in k.items()})
sm=[(-.18,.0),(-.09,-.03),(0,-.042),(.09,-.03),(.18,.0)]
hes=[(-.115,-.045),(-.05,-.028),(0,-.034),(.06,-.024),(.115,-.05)]
wry=[(-.13,-.03),(-.06,-.045),(.02,-.045),(.12,-.015),(.21,.045)]
def sh(c,k,dz): return [(x*k,z+dz) for x,z in c]
MD=mat('mouthline','#8A3B3B',.7)
sm=[(-.19,.022),(-.09,-.022),(0,-.038),(.09,-.022),(.19,.022)]
mouth('lipU',sh(sm,.95,.014),[.006,.021,.025,.021,.006],LIP,.003,hes=sh(hes,.85,.012),wry=[(x*.85+.01,z+.012) for x,z in wry])
mouth('lipL',sh(sm,.70,-.026),[.006,.029,.035,.029,.006],LIP,.001,hes=sh(hes,.62,-.018),wry=[(x*.62+.015,z-.022) for x,z in wry])
mouth('mline',sh(sm,.84,.0),[.002,.004,.005,.004,.002],MD,.022,hes=sh(hes,.78,0),wry=[(x*.80+.012,z) for x,z in wry])
ball('mole',surf(.665,-.34,.004),.018,LASH)
# blush via vertex colour
h=bpy.data.objects['head'];ca=h.data.color_attributes.new('blush','FLOAT_COLOR','POINT')
for i,v in enumerate(V):
    b=max(g(v[0],.53,.20)*g(v[2],-.40,.115),g(v[0],-.53,.20)*g(v[2],-.40,.115),.45*g(v[0],0,.09)*g(v[2],-.32,.08)) if v[1]<0 else 0
    ca.data[i].color=(b,b,b,1)
nt=SKIN.node_tree;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='blush';mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA'
mx.inputs[6].default_value=lin('#FFC9A2');mx.inputs[7].default_value=lin('#E9736A')
mu=nt.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=.6
nt.links.new(at.outputs['Color'],mu.inputs[0]);nt.links.new(mu.outputs[0],mx.inputs[0]);nt.links.new(mx.outputs[2],nt.nodes['Principled BSDF'].inputs['Base Color'])
