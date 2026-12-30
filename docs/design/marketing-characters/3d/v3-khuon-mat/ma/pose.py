# Still only. The neutral scene is saved before this script and reloaded on export.
from mathutils import Matrix,Quaternion
def update():bpy.context.view_layer.update()
def turn(name,q):
 b=rig.pose.bones[name]
 b.matrix=Matrix.Translation(b.head)@q.to_matrix().to_4x4()@b.bone.matrix_local.to_3x3().to_4x4()
 update()
def rot(angle):return Quaternion((1,0,0),radians(angle))
def basis(B,A):
 b=B.normalized();c=b.cross(A).normalized();a=c.cross(b)
 return Matrix([b,a,c]).transposed()
for name in keys:head.data.shape_keys.key_blocks[name].value=.32 if name=='smile' else .5 if name=='brow_up' else 0
turn('spine',rot(4));turn('neck',rot(4));turn('head',Quaternion((0,0,1),radians(-4))@rot(5))
for side,L in [(-1,'_R'),(1,'_L')]:
 turn('thigh'+L,rot(-77));turn('shin'+L,rot(-6))
 shoulder=rig.pose.bones['arm'+L].head.copy()
 upper=rig.pose.bones['arm'+L].bone
 lower=rig.pose.bones['forearm'+L].bone
 wrist=V((side*.083,-.266,1.055+side*.008))
 # Solve a two-link chain with outward elbow poles.
 D=wrist-shoulder;n=D.normalized()
 along=(D.length_squared+upper.length**2-lower.length**2)/(2*D.length)
 pole=V((.42*side,.22,-1))
 elbow=shoulder+n*along+(pole-n*pole.dot(n)).normalized()*sqrt(upper.length**2-along**2)
 ua=(upper.tail_local-upper.head_local).rotation_difference(elbow-shoulder)
 fa=(lower.tail_local-lower.head_local).rotation_difference(wrist-elbow)
 rest=basis(V((.54*side,0,-.842)),V((.842*side,0,.54)))
 palm=basis(V((-.32*side,-.49,.81)),V((-.26*side,.84,.43)))
 hand=(palm@rest.transposed()).to_quaternion()
 fore=lower.tail_local-lower.head_local
 fa2=(hand@fore).rotation_difference(wrist-elbow)@hand
 turn('arm'+L,ua)
 turn('forearm'+L,fa.slerp(fa2,.69))
 turn('hand'+L,hand)
 turn('thumb'+L,Quaternion((1,0,0),radians(-15))@hand)
 # Temporary grip corrective. Keep the four fingertips against the phone back.
 # Their rest curl differs according to the length of each finger.
 obj_hand=bpy.data.objects['Hand'+L]
 for v in obj_hand.data.vertices:
  x,y,z=v.co*1000
  a=.842*(side*x-399)+.54*(z-732)
  d=.54*(side*x-399)+.842*(732-z)
  if d<78 or a>44:continue
  strength=smooth((d-80)/55)
  if a>35 and d<112:strength*=1-smooth((a-35)/9)
  dy=(7-.86*a)*strength
  dx=side*max(0,a-9)*.29*strength
  dz=(.35*a-6)*strength
  v.co+=hand.inverted()@V((dx/1000,dy/1000,dz/1000))
 obj_hand.data.update()
# Aim each iris down at the screen, conforming it to the eye surface.
for side,L in [(-1,'_R'),(1,'_L')]:
 for prefix in ('Iris','Catchlight','Catchlight low'):
  ob=bpy.data.objects[prefix+L]
  for key in ob.data.shape_keys.key_blocks:
   for v in key.data:
    x,y,z=v.co*1000;z-=H
    a=side*x
    v.co+=V((-side*1.5,eyeY(a,z)-eyeY(a-1.5,z-4.5),-4.5))*.001
  ob.data.update()
update()
# dark satin phone case with recessed camera panel
case=mat('Graphite','292E37',.36,.25)
lens=mat('Glass','151824',.17,.48)
ring=mat('Metal','656872',.27,.54)
def box(name,x,y,z,dx,dy,dz,r,m):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
 o=bpy.context.object;o.name=name;o.dimensions=(dx,dy,dz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.append(m)
 q=o.modifiers.new('Round','BEVEL');q.width=r;q.segments=6
 o.modifiers.new('Finish','WEIGHTED_NORMAL')
 return o
box('Phone',0,-.308,1.148,.083,.014,.163,.0068,case)
box('Camera bump',-.019,-.317,1.204,.032,.006,.042,.003,ring)
for z in (1.195,1.214):
 bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.008,depth=.003,location=(-.021,-.321,z),rotation=(pi/2,0,0))
 bpy.context.object.data.materials.append(lens)
box('Flash',-.008,-.321,1.206,.004,.001,.004,.0004,iv)
cam.location=(-1.05,-3,1.18);aim(cam,(0,-.085,1.204));cam.data.ortho_scale=.87
scene.render.resolution_x=1000;scene.render.resolution_y=1150
scene.render.filepath=str(out/'pose_phone.png');bpy.ops.render.render(write_still=True)

