import sys,os
D=os.path.dirname(os.path.abspath(__file__))
OUTARG=sys.argv[sys.argv.index('--')+1:]
exec(open(D+'/char.py').read())
exec(open(D+'/hair.py').read())
bpy.context.view_layer.update()
HEAD=bpy.data.objects.new('HEAD',None);HEAD.location=(0,.15,-.95);sc.collection.objects.link(HEAD);bpy.context.view_layer.update()
for o in list(sc.objects):
    if o is not HEAD: o.parent=HEAD;o.matrix_parent_inverse=HEAD.matrix_world.inverted()
_b4=set(sc.objects)
exec(open(D+'/cloth.py').read())
TORSO=[o for o in sc.objects if o not in _b4]
HAIR.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.35
BLACK=mat('phone','#C9828D',.45);DARK=mat('table','#8A5A3C',.6)
def bar(pts,rad,m): return lock(pts,rad,m,1)
# phone frame: center P, up u, normal n (towards the face)
P=Vector((0,-1.45,-2.22));nn=Vector((0,.72,.69)).normalized();uu=Vector((0,-.69,.72)).normalized();xx=Vector((1,0,0))
PH=bpy.data.objects.new('PHONE',None);sc.collection.objects.link(PH)
W=lambda a,b,c:P+xx*a+uu*b+nn*c
from mathutils import Matrix
bpy.ops.mesh.primitive_cube_add(size=1);ph=bpy.context.object;ph.data.materials.append(BLACK)
R=Matrix((xx,uu,-xx.cross(uu)*-1)).transposed()
ph.matrix_world=Matrix.Translation(P)@R.to_4x4()@Matrix.Diagonal((.66,1.30,.07,1))
bv=ph.modifiers.new('b','BEVEL');bv.width=.03;bv.segments=5
bpy.ops.object.shade_smooth()
# screen
import bpy as _b
me=bpy.data.meshes.new('scr');me.from_pydata([tuple(W(a,b,.038)) for a,b in((-.30,-.61),(.30,-.61),(.30,.61),(-.30,.61))],[],[(0,1,2,3)])
uv=me.uv_layers.new();[setattr(uv.data[i],'uv',c) for i,c in enumerate(((1,0),(0,0),(0,1),(1,1)))]
scr=bpy.data.objects.new('scr',me);sc.collection.objects.link(scr)
SM=bpy.data.materials.new('screen');SM.use_nodes=True;nt=SM.node_tree;nt.nodes.clear();em=nt.nodes.new('ShaderNodeEmission');oo=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(em.outputs[0],oo.inputs[0]);me.materials.append(SM)
if os.path.exists(D+'/ui/0001.png'):
    im=bpy.data.images.load(D+'/ui/0001.png');im.source='SEQUENCE';tx=nt.nodes.new('ShaderNodeTexImage');tx.image=im;tx.image_user.frame_duration=192;tx.image_user.use_auto_refresh=True;tx.image_user.frame_start=1;nt.links.new(tx.outputs[0],em.inputs[0])
THUMB=[];FING=[]
for s in(-1,1):
    # palm + fingers behind the phone
    pal=W(s*.42,-.30,-.10);_h0=set(sc.objects);q=ball('palm',pal,.19,SKIN,(.62,1.25,1.05),(.75,0,0))
    for k in range(4):
        h=.10-.155*k;r=[.074,.078,.074,.062][k]
        bar([W(s*.46,h-.12,-.06),W(s*.50,h-.02,-.13),W(s*.36,h+.02,-.185),W(s*.18,h+.02,-.165),W(s*.10,h+.02,-.15)],[r*.9,r,r,r*.95,r*.62],SKIN)
    FING+=[o for o in sc.objects if o not in _h0]
    piv=W(s*.44,-.36,.02)
    T=bpy.data.objects.new('T',None);T.location=piv;sc.collection.objects.link(T);bpy.context.view_layer.update()
    t=bar([W(s*.45,-.42,-.06),W(s*.45,-.34,.08),W(s*.33,-.24,.15),W(s*.21,-.20,.115),W(s*.15,-.19,.09)],[.10,.10,.088,.08,.055],SKIN)
    t.parent=T;t.matrix_parent_inverse=T.matrix_world.inverted();THUMB.append(T)
    wr=W(s*.50,-.50,-.10)
    bar([tuple(pal),tuple(wr),(s*.72,-1.02,-2.82)],[.13,.13,.13],SKIN)
    # sleeve + cuff
    bar([(s*.60,.22,-1.66),(s*.95,.18,-1.86),(s*1.20,.04,-2.35),(s*1.20,-.32,-2.94),(s*.92,-.80,-2.95),(s*.66,-1.12,-2.70)],[.22,.33,.36,.37,.32,.24],TEAL)
    bar([(s*.72,-1.06,-2.74),(s*.60,-1.19,-2.655)],[.215,.20],TEAL)
# room
def quad(n,vs,m):
    me=bpy.data.meshes.new(n);me.from_pydata(vs,[],[(0,1,2,3)]);o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);me.materials.append(m);return o
WALL=mat('wall','#B9917A',.95);quad('wall',[(-9,4,-6),(9,4,-6),(9,4,7),(-9,4,7)],WALL)
def emi(n,c,st):
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();e=nt.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=lin(c);e.inputs[1].default_value=st;o=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(e.outputs[0],o.inputs[0]);return m
SKY=emi('sky','#31477A',1);FR=mat('frame','#EAD9C0',.7)
x0,x1,z0,z1=.55,3.1,-1.3,3.3
quad('sky',[(x0,3.95,z0),(x1,3.95,z0),(x1,3.95,z1),(x0,3.95,z1)],SKY)
def box(c,d,m,bev=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c);o=bpy.context.object;o.scale=d;bpy.ops.object.transform_apply(location=False,rotation=False);o.data.materials.append(m);b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;return o
for x in(x0,(x0+x1)/2,x1):box((x,3.9,(z0+z1)/2),(.12,.16,z1-z0+.12),FR)
for z in(z0,1.25,z1):box(((x0+x1)/2,3.9,z),(x1-x0,.16,.12),FR)
random.seed(9)
LG=emi('city','#FFC870',1.3)
for i in range(16):
    x=random.uniform(x0+.15,x1-.15);z=random.uniform(z0+.1,z0+1.1);quad('c',[(x,3.93,z),(x+.07,3.93,z),(x+.07,3.93,z+.09),(x,3.93,z+.09)],LG)
ST=emi('star','#FFF3D0',1.2)
for i in range(9): ball('st',(random.uniform(x0+.2,x1-.2),3.93,random.uniform(.6,3.1)),.022,ST)
box((0,-1.2,-3.42),(9,2.6,.16),mat('desk','#B47B52',.55),.05)
loft('mug',[(-3.34,.2,.2,-1.5),(-3.3,.25,.25,-1.5),(-2.82,.27,.27,-1.5),(-2.80,.24,.24,-1.5),(-3.1,.22,.22,-1.5)],mat('mugm','#F3E3CD',.4),None,1).location.x=-1.55
# lamp on shelf at left
box((-2.4,3.2,-1.35),(2.6,1.0,.12),DARK)
SH=emi('shade','#FFD79A',1.25)
loft('shade',[(-.15,.62,.62,3.1),(.65,.38,.38,3.1)],SH,None,1);bar([(-2.1,3.1,-1.3),(-2.1,3.1,-.1)],[.06,.05],FR)
bpy.data.objects['shade'].location.x=-2.1
for i,(w,h,c) in enumerate([(.16,.8,'#0E5A5A'),(.2,.7,'#C9828D'),(.14,.86,'#F1E2C8'),(.18,.76,'#C9A45C')]):box((-1.35+i*.0+sum([.16,.2,.14,.18][:i])+w/2,3.1,-1.29+h/2),(w*.94,.6,h),mat('bk',c,.8),.015)
# spark: small glowing dot with halo
SP=bpy.data.objects.new('SPARK',None);sc.collection.objects.link(SP)
core=ball('core',(0,0,0),.075,emi('core','#FFE3A0',1.15));core.parent=SP
hm=bpy.data.materials.new('halo');hm.use_nodes=True;hn=hm.node_tree;hn.nodes.clear()
g1=hn.nodes.new('ShaderNodeTexCoord');vl=hn.nodes.new('ShaderNodeVectorMath');vl.operation='LENGTH';mr=hn.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=.0;mr.inputs[2].default_value=1;mr.inputs[3].default_value=1;mr.inputs[4].default_value=0
pw=hn.nodes.new('ShaderNodeMath');pw.operation='POWER';pw.inputs[1].default_value=2.6;ml=hn.nodes.new('ShaderNodeMath');ml.operation='MULTIPLY';ml.inputs[1].default_value=.6
e2=hn.nodes.new('ShaderNodeEmission');e2.inputs[0].default_value=lin('#FFD27A');e2.inputs[1].default_value=1.3;tr=hn.nodes.new('ShaderNodeBsdfTransparent');mx2=hn.nodes.new('ShaderNodeMixShader');o2=hn.nodes.new('ShaderNodeOutputMaterial')
Lk=hn.links.new;Lk(g1.outputs['Object'],vl.inputs[0]);Lk(vl.outputs['Value'],mr.inputs[0]);Lk(mr.outputs[0],pw.inputs[0]);Lk(pw.outputs[0],ml.inputs[0]);Lk(ml.outputs[0],mx2.inputs[0]);Lk(tr.outputs[0],mx2.inputs[1]);Lk(e2.outputs[0],mx2.inputs[2]);Lk(mx2.outputs[0],o2.inputs[0])
hm.surface_render_method='BLENDED'
halo=quad('halo',[(-1,0,-1),(1,0,-1),(1,0,1),(-1,0,1)],hm);halo.scale=(.55,.55,.55);halo.parent=SP;halo.visible_shadow=False;core.visible_shadow=False
HALOK=ml.inputs[1]
pl=bpy.data.lights.new('sp','POINT');pl.color=(1,.78,.42);pl.energy=12;pl.shadow_soft_size=.15;po=bpy.data.objects.new('sp',pl);po.parent=SP;sc.collection.objects.link(po)
SP.location=(1.12,-1.0,-1.15)
# lights
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=lin('#C9A892');w.node_tree.nodes['Background'].inputs[1].default_value=.42
def area(p,e,s,c,tgt=(0,0,-.5)):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=s;l.color=c;o=bpy.data.objects.new('l',l);o.location=p;o.rotation_euler=(Vector(tgt)-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);return l
area((-4.5,-5,3.2),400,3,(1,.91,.80));area((3.5,1.6,3.4),200,2,(.55,.68,1));area((-3,3,2),160,1.5,(1,.72,.42));area((4,-5,.5),55,4,(1,.85,.75))
area((-2.1,2.6,1.6),60,1.2,(1,.72,.42),(-2,4,.8))
area((-1.5,-9,1.5),380,4,(1,.96,.93),(0,-1,-.6));scl=area(tuple(W(0,.1,.12)),7,.5,(.98,.95,.88),(0,-.8,-.3))
exec(open(D+'/anim.py').read())
