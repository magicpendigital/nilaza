# FK skeleton. Apply shell thickness before binding to preserve morph topology.
bpy.ops.object.select_all(action='DESELECT')
for ob,_ in meshes:
 if ob.modifiers:
  bpy.context.view_layer.objects.active=ob
  for mod in list(ob.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
arm=bpy.data.armatures.new('Rig')
rig=bpy.data.objects.new('Rig',arm);scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig;rig.select_set(True);arm.display_type='STICK'
bpy.ops.object.mode_set(mode='EDIT')
def bone(n,a,b,p=None):
 k=arm.edit_bones.new(n);k.head=V(a)*.001;k.tail=V(b)*.001
 if p:k.parent=arm.edit_bones[p];k.use_connect=(k.head-k.parent.tail).length<1e-5
bone('hips',(0,0,780),(0,0,915))
bone('spine',(0,0,915),(0,0,1210),'hips')
bone('neck',(0,0,1210),(0,0,1340),'spine')
bone('head',(0,0,1340),(0,0,1550),'neck')
for s,L in [(-1,'_R'),(1,'_L')]:
 bone('arm'+L,(150*s,0,1154),(266*s,-2,956),'spine')
 bone('forearm'+L,(266*s,-2,956),(399*s,-14,732),'arm'+L)
 bone('hand'+L,(399*s,-14,732),(461*s,-20,635),'forearm'+L)
 bone('thumb'+L,(447*s,-24,704),(500*s,-40,676),'hand'+L)
 bone('thigh'+L,(87*s,0,804),(112*s,-8,435),'hips')
 bone('shin'+L,(112*s,-8,435),(134*s,0,73),'thigh'+L)
 bone('foot'+L,(134*s,0,73),(134*s,-145,27),'shin'+L)
bpy.ops.object.mode_set(mode='OBJECT')
def weights(t,signed_x,z):
 x=abs(signed_x)
 L=t[-2:]
 if t=='neck':
  up=smooth((z-1260)/73);return {'spine':1-smooth((z-1200)/60),'neck':smooth((z-1200)/60)-up,'head':up}
 if t=='spine':
  u=smooth((z-866)/150);return {'hips':1-u,'spine':u}
 if t=='pants':L='_L' if signed_x>=0 else '_R'
 if t.startswith('leg') or t=='pants':
  a=smooth((z-745)/115);b=smooth((z-369)/136);c=smooth((z-45)/59)
  return {'hips':a,'thigh'+L:b-a,'shin'+L:c-b,'foot'+L:1-c}
 if t.startswith('arm'):
  d=.54*(x-266)+.842*(956-z);a=smooth((d+250)/90);b=smooth((d+100)/200)
  return {'spine':1-a,'arm'+L:a-b,'forearm'+L:b}
 if t.startswith('hand'):
  d=.54*(x-399)+.842*(732-z)
  a=.842*(x-399)+.54*(z-732)
  thumb=smooth((a-27)/19)*(1-smooth((d-99)/20))
  h=smooth((d-9)/35)
  return {'forearm'+L:1-h,'hand'+L:h*(1-thumb),'thumb'+L:h*thumb}
 return {t:1}
for ob,t in meshes:
 ob.parent=rig
 groups={}
 for v in ob.data.vertices:
  for n,w in weights(t,v.co.x*1000,v.co.z*1000).items():
   if w<=0:continue
   if n not in groups:groups[n]=ob.vertex_groups.new(name=n)
   groups[n].add([v.index],w,'REPLACE')
 mod=ob.modifiers.new('Pose','ARMATURE');mod.object=rig;mod.use_deform_preserve_volume=True
rig['Controls']='Head mesh > Object Data > Shape Keys • blink, smile, worry, brow_up, joy, open, oh'

