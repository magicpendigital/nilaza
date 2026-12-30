import sys,os,random
D=os.path.dirname(os.path.abspath(__file__));os.chdir(D);sys.path.insert(0,D)
ar=sys.argv[sys.argv.index('--')+1:]
import bpy
bpy.ops.wm.open_mainfile(filepath=D+'/character.blend')
exec(open('rig2.py',encoding='utf8').read())
D=os.path.dirname(os.path.abspath(__file__))
sc=scene
for o in list(O):
 if o.type in('LIGHT','CAMERA'):O.remove(o)
BODY=[o for o in O if o.type=='MESH' and not o.name.startswith(('Hand','Cardigan • sleeve','Cardigan • cuff'))]
def lin(h):h=h.lstrip('#');return [((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(0,2,4)]+[1]
def mat(n,c,r=.7):
 m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=r;b.inputs['Specular IOR Level'].default_value=.2;return m
def emi(n,c,s):
 m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=lin(c);e.inputs[1].default_value=s;x=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(e.outputs[0],x.inputs[0]);return m
def me(n,vs,fs,m,smooth=False):
 d=bpy.data.meshes.new(n);d.from_pydata(vs,[],fs);d.materials.append(m);o=O.new(n,d);sc.collection.objects.link(o)
 for p in d.polygons:p.use_smooth=smooth
 return o
def box(c,d,m,bev=.004,seg=4,parent=None):
 bpy.ops.mesh.primitive_cube_add(size=1,location=c);o=bpy.context.object;o.scale=d;bpy.ops.object.transform_apply(location=False,rotation=False);o.data.materials.append(m)
 b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;o.modifiers.new('w','WEIGHTED_NORMAL')
 for p in o.data.polygons:p.use_smooth=True
 if parent:o.parent=parent
 return o
def lathe(n,rows,m,at,N=48):
 vs=[(at[0]+r*cos(tau*i/N),at[1]+r*sin(tau*i/N),at[2]+z) for r,z in rows for i in range(N)]
 return me(n,vs,[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(len(rows)-1) for i in range(N)],m,True)
def ball(n,c,r,m,k=32):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=k,ring_count=k//2,radius=r,location=c);o=bpy.context.object;o.name=n;o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 return o
# --- phone (origin at its centre: x across, -y towards her face is +n) ---
PH=O.new('PHONE',None);sc.collection.objects.link(PH)
case=mat('case','#C9828D',.42);box((0,0,0),(.083,.0135,.163),case,.0062,6,PH)
box((-.019,.0085,.055),(.034,.005,.044),mat('bump','#B06F7B',.4),.0024,4,PH)
for z in(.045,.065):
 o=ball('lens',(-.021,.0105,z),.0075,mat('lens','#1A1820',.2));o.scale=(1,.3,1);o.parent=PH
g=[(-.0385,-.00695,-.0785),(.0385,-.00695,-.0785),(.0385,-.00695,.0785),(-.0385,-.00695,.0785)]
scr=me('screen',g,[(0,1,2,3)],emi('scr','#FFFFFF',1));scr.parent=PH
uv=scr.data.uv_layers.new()
for i,c in enumerate(((1,0),(0,0),(0,1),(1,1))):uv.data[i].uv=c
t=scr.data.materials[0].node_tree;tx=t.nodes.new('ShaderNodeTexImage');IMG=bpy.data.images.load(D+'/ui/0001.png');tx.image=IMG;t.links.new(tx.outputs[0],t.nodes['Emission'].inputs[0]);SCRE=t.nodes['Emission'].inputs[1];SCRE.default_value=.95
# --- room ---
WY=1.25
me('wall',[(-4,WY,-.5),(4,WY,-.5),(4,WY,4),(-4,WY,4)],[(0,1,2,3)],mat('wall','#B98F78',.95))
x0,x1,z0,z1=.02,1.12,1.02,2.45
sky=me('sky',[(x0,WY-.01,z0),(x1,WY-.01,z0),(x1,WY-.01,z1),(x0,WY-.01,z1)],[(0,1,2,3)],emi('sky','#ffffff',1))
sky.data.uv_layers.new()
for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))):sky.data.uv_layers[0].data[i].uv=c
t=sky.data.materials[0].node_tree;N=t.nodes;u=N.new('ShaderNodeUVMap');sx=N.new('ShaderNodeSeparateXYZ');t.links.new(u.outputs[0],sx.inputs[0]);ramps=[]
for cs in((('#4A4F86',0),('#33447C',.35),('#24336A',1)),(('#FFC98A',0),('#F3A08C',.3),('#8C86B8',.65),('#5668A4',1))):
 r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements
 while len(e)<len(cs):e.new(.5)
 for el,(c,p) in zip(e,cs):el.position=p;el.color=lin(c)
 t.links.new(sx.outputs[1],r.inputs[0]);ramps.append(r)
mx=N.new('ShaderNodeMix');mx.data_type='RGBA';DAWN=mx.inputs[0];ci=[i for i in mx.inputs if i.type=='RGBA'];co_=[i for i in mx.outputs if i.type=='RGBA'][0]
t.links.new(ramps[0].outputs[0],ci[0]);t.links.new(ramps[1].outputs[0],ci[1]);t.links.new(co_,N['Emission'].inputs[0])
FR=mat('frame','#EAD9C0',.6)
for x in(x0,(x0+x1)/2,x1):box((x,WY-.03,(z0+z1)/2),(.045,.05,z1-z0+.045),FR)
for z in(z0,1.78,z1):box(((x0+x1)/2,WY-.03,z),(x1-x0,.05,.045),FR)
box(((x0+x1)/2,WY-.08,z0-.03),(x1-x0+.16,.16,.035),FR)
random.seed(4);CITY=emi('city','#FFC870',1.4);STAR=emi('star','#FFF3D0',1.5)
SIL=emi('roofs','#1E2750',1);xx0=x0
while xx0<x1-.02:
 w=random.uniform(.09,.17);w=min(w,x1-xx0);h=random.uniform(.12,.34);me('r',[(xx0,WY-.014,z0),(xx0+w,WY-.014,z0),(xx0+w,WY-.014,z0+h),(xx0,WY-.014,z0+h)],[(0,1,2,3)],SIL)
 for i in range(5):
  a=xx0+random.uniform(.012,max(.013,w-.03));b=z0+random.uniform(.03,max(.031,h-.03));me('c',[(a,WY-.018,b),(a+.014,WY-.018,b),(a+.014,WY-.018,b+.018),(a,WY-.018,b+.018)],[(0,1,2,3)],CITY)
 xx0+=w
for i in range(16):ball('s',(random.uniform(x0,x1),WY-.015,random.uniform(1.5,2.4)),random.uniform(.003,.006),STAR,8)
def curtain(xa,xb,m):
 K=90;vs=[]
 for j in range(12):
  for i in range(K+1):
   t=i/K;z=.55+j/11*2.1;vs.append((xa+(xb-xa)*t+.012*sin(z*2),WY-.13+.032*sin(t*30)*(1.1-.3*j/11),z))
 me('curtain',vs,[(j*(K+1)+i,j*(K+1)+i+1,(j+1)*(K+1)+i+1,(j+1)*(K+1)+i) for j in range(11) for i in range(K)],m,True)
CU=mat('linen','#E9C9B4',.9);curtain(-.12,.10,CU);curtain(1.02,1.35,CU)
wood=mat('desk','#A9714A',.5);box((0,-.72,.885),(3.2,.95,.04),wood,.012)
dk=mat('shelf','#80523A',.6);box((-.75,WY-.17,1.05),(1.1,.3,.03),dk)
SH=emi('shade','#FFD39A',1.15);lathe('shade',[(.15,0),(.09,.2)],SH,(-.62,WY-.2,1.36));lathe('stem',[(.06,0),(.06,.015),(.012,.03),(.012,.34)],FR,(-.62,WY-.2,1.065))
xb=-.40
for w,h,c in((.035,.2,'#0E5A5A'),(.045,.175,'#C9828D'),(.03,.215,'#F1E2C8'),(.04,.19,'#C9A45C')):box((xb+w/2,WY-.17,1.065+h/2),(w*.95,.15,h),mat('bk',c,.8),.004);xb+=w
lathe('mug',[(0,.004),(.036,.0),(.04,.01),(.042,.09),(.038,.09),(.036,.02),(0,.018)],mat('mug','#F3E3CD',.35),(-.27,-.42,.905))
bpy.ops.mesh.primitive_torus_add(major_radius=.024,minor_radius=.006,location=(-.315,-.42,.952),rotation=(pi/2,0,0));bpy.context.object.data.materials.append(bpy.data.materials['mug'])
# --- spark ---
SP=O.new('SPARK',None);sc.collection.objects.link(SP)
cr=ball('core',(0,0,0),.0085,emi('core','#FFE9B4',1.3));cr.parent=SP;cr.visible_shadow=False
hm=bpy.data.materials.new('halo');hm.use_nodes=True;t=hm.node_tree;n=t.nodes;n.clear()
def nd(k,**a):
 q=n.new(k)
 for x,v in a.items():setattr(q,x,v)
 return q
tc=nd('ShaderNodeTexCoord');vl=nd('ShaderNodeVectorMath',operation='LENGTH');s1=nd('ShaderNodeMath',operation='SUBTRACT',use_clamp=True);s1.inputs[0].default_value=1
pw=nd('ShaderNodeMath',operation='POWER');pw.inputs[1].default_value=2.8;ml=nd('ShaderNodeMath',operation='MULTIPLY');HALO=ml.inputs[1]
em=nd('ShaderNodeEmission');em.inputs[0].default_value=lin('#FFD27A');em.inputs[1].default_value=1.25;tb=nd('ShaderNodeBsdfTransparent');ms=nd('ShaderNodeMixShader');ou=nd('ShaderNodeOutputMaterial');K=t.links.new
K(tc.outputs['Object'],vl.inputs[0]);K(vl.outputs['Value'],s1.inputs[1]);K(s1.outputs[0],pw.inputs[0]);K(pw.outputs[0],ml.inputs[0]);K(ml.outputs[0],ms.inputs[0]);K(tb.outputs[0],ms.inputs[1]);K(em.outputs[0],ms.inputs[2]);K(ms.outputs[0],ou.inputs[0]);hm.surface_render_method='BLENDED'
halo=me('halo',[(-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0)],[(0,1,2,3)],hm);halo.visible_shadow=False
pl=bpy.data.lights.new('spark','POINT');pl.color=(1,.74,.38);pl.shadow_soft_size=.03;po=O.new('sp',pl);po.parent=SP;sc.collection.objects.link(po)
# --- light ---
sc.world=bpy.data.worlds.new('n');sc.world.use_nodes=True;BG=sc.world.node_tree.nodes['Background'];BG.inputs[0].default_value=lin('#D8AE98')
def area(p,e,s,c,to=(0,-.05,1.35)):
 l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=s;l.color=c;o=O.new('l',l);o.location=p;o.rotation_euler=(V(to)-V(p)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);o.visible_camera=False;return o
KEY=area((-.95,-1.25,2.0),14.5,.9,(1,.87,.74));FILL=area((.9,-1.4,1.35),6,1,(1,.86,.8));RIM=area((.75,.85,1.95),15,.6,(.55,.68,1));LAMP=area((-.8,.75,1.7),13,.4,(1,.68,.38))
area((-.62,1.0,1.9),5,.4,(1,.7,.4),(-.62,1.25,1.9));area((-.62,.95,1.35),3,.3,(1,.7,.4),(-.7,1.25,1.1))
GL=area((0,0,0),.16,.07,(.98,.95,.9))
# --- cameras ---
def cam(lens):
 c=bpy.data.cameras.new('c');c.sensor_fit='VERTICAL';c.sensor_height=24;c.lens=lens;c.clip_start=.01;c.dof.use_dof=True;o=O.new('c',c);sc.collection.objects.link(o);return o
CAM=cam(60);sc.camera=CAM
def look(p,to,lens,fs,focus,roll=0):
 CAM.location=p;CAM.rotation_euler=(V(to)-V(p)).to_track_quat('-Z','Y').to_euler();CAM.data.lens=lens;CAM.data.dof.aperture_fstop=fs;CAM.data.dof.focus_distance=focus
exec(open('act.py',encoding='utf8').read())
def frame(f):
 s=shot(f);P,loc=pose(f)
 IMG.filepath=D+f'/ui/{f:04d}.png';IMG.reload()
 scrn=s in'BD'
 for o in BODY:o.hide_render=scrn
 k=(f-dict(CUT)[s])/40
 if s=='A':look((-.42+.03*k,-2.02,1.40),(.0,-.08,1.285),58+2*k,1.8,1.95)
 if s=='C':look((-.24,-1.95,1.38),(.03,-.08,1.325),55+3*k,1.8,1.88)
 if s=='E':look((-.12-.03*k,-1.95,1.37),(.025,-.08,1.345),54.5+3.5*k,1.8,1.86)
 if scrn:
  c=P+nn*(.40-.012*k)-uu*.012;CAM.location=c;CAM.rotation_euler=Matrix((-xx,uu,nn)).transposed().to_euler();CAM.data.lens=46;CAM.data.dof.aperture_fstop=5;CAM.data.dof.focus_distance=.392
 GL.location=loc(0,.02,.02);GL.rotation_euler=(-nn).to_track_quat('Z','Y').to_euler();GL.hide_render=scrn
 w=.006*sin(f*.2)
 q={'A':(.20,-.40,.93),'B':(-.062,-.36,1.215),'C':(tr(f,[(83,.2),(100,.2),(114,.172),(128,.165)]),-.27,tr(f,[(83,.98),(98,1.0),(114,1.36),(128,1.335)])+w),'D':(-.054,-.352,1.21+w*.4),'E':(tr(f,[(155,.205),(192,.19)]),-.24,tr(f,[(155,1.24),(178,1.33),(192,1.325)])+w)}[s]
 e={'A':.35,'B':0,'C':tr(f,[(83,.4),(98,.5),(113,1.15),(128,1.1)]),'D':.8,'E':1.1}[s]*(1+.05*sin(f*.7))
 SP.location=q;SP.hide_render=e==0;cr.hide_render=halo.hide_render=po.hide_render=e==0;cr.scale=(.6+.5*e,)*3;pl.energy=.55*e*(.35 if scrn else 1);HALO.default_value=.62*min(1,e)
 halo.location=q;halo.rotation_euler=CAM.rotation_euler;halo.scale=(.05+.075*e,)*3
 dw={'A':0,'B':0,'C':.0,'D':.45,'E':tr(f,[(155,.55),(192,.95)])}[s];DAWN.default_value=dw
 STAR.node_tree.nodes['Emission'].inputs[1].default_value=1.5
 for o in O:
  if o.type=='MESH' and o.data.materials and o.data.materials[0]==STAR:o.hide_render=dw>.7
 BG.inputs[1].default_value=.36+.14*dw;RIM.data.energy=15+13*dw;RIM.data.color=[a+(b-a)*dw for a,b in zip((.55,.68,1),(1,.72,.5))];KEY.data.energy=14.5+3*dw
 bpy.context.view_layer.update()
r=sc.render;r.engine='BLENDER_EEVEE';sc.eevee.taa_render_samples=int(ar[3]) if len(ar)>3 else 24;sc.view_settings.view_transform='Standard'
r.film_transparent=False;sc.compositing_node_group=None;r.use_compositing=False;r.resolution_x=1080;r.resolution_y=1920;r.image_settings.color_mode='RGB'
r.resolution_percentage=int(ar[2]) if len(ar)>2 else 100
fs=range(*(lambda a,b:(int(a),int(b)+1))(*ar[1].split('-'))) if '-' in ar[1] else [int(x) for x in ar[1].split(',')]
for f in fs:
 frame(f);r.filepath=D+f'/{ar[0]}/f_{f:04d}.png';bpy.ops.render.render(write_still=True)
print('DONE',flush=True)
