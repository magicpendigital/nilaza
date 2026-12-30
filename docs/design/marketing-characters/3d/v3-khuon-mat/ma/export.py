import bpy
from pathlib import Path
from mathutils import Vector
out=Path(__file__).resolve().parent/'out'
bpy.ops.wm.open_mainfile(filepath=str(out/'character.blend'))
expected={o.name for o in bpy.context.scene.objects if o.type=='MESH'}
def verify(source):
 objects=bpy.context.scene.objects
 arm=next(o for o in objects if o.type=='ARMATURE')
 helpers={b.custom_shape for b in arm.pose.bones}
 geometry=[o for o in objects if o.type=='MESH' and o not in helpers]
 assert {o.name for o in geometry}==expected
 assert len(arm.data.bones)==18
 assert all(k not in objects for k in ('Phone','Flash','Camera bump'))
 if source=='blend':
  assert arm.name=='Rig' and arm.data.name=='Rig'
  assert all(b.matrix_basis.is_identity for b in arm.pose.bones)
  assert all(v.groups and abs(sum(g.weight for g in v.groups)-1)<1e-4 for o in geometry for v in o.data.vertices)
  import bmesh
  bm=bmesh.new();bm.from_mesh(objects['Trousers'].data)
  assert all(e.is_manifold for e in bm.edges)
  bm.free()
 print('Rig, trousers and weights verified',flush=True)
 assert all(len(o.data.materials)>0 and len(o.data.vertices)>0 for o in geometry)
 assert all(o.find_armature() for o in geometry)
 bounds=[(o.matrix_world@Vector(co)).z for o in geometry for co in o.bound_box]
 print(source,len(geometry),'meshes',len(arm.data.bones),'bones',min(bounds),max(bounds),flush=True)
 assert abs(min(bounds))<.003 and abs(max(bounds)-1.62)<.015
 keys=objects['Head'].data.shape_keys.key_blocks
 print([(k.name,k.value) for k in keys],flush=True)
 assert all(keys[k].value==0 for k in ('blink','smile','worry','brow_up','joy','open','oh'))
 for name in ['blink','smile','worry','brow_up','joy','open','oh']:assert name in keys
 for bone,mesh in [('head','Head'),('forearm_L','Hand_L'),('thumb_R','Hand_R'),('spine','Cardigan'),('thigh_L','Trousers'),('thumb_L','Hand_L')]:
  b=arm.pose.bones[bone];o=objects[mesh]
  def sample():
   a=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
   return [v.co.copy() for v in a.data.vertices]
  v=sample();q=b.rotation_quaternion.copy();b.rotation_quaternion=(.982,.18,0,0)
  bpy.context.view_layer.update()
  change=max((x-y).length for x,y in zip(v,sample()))
  print(bone,mesh,'displacement',change,flush=True)
  assert change>.001
  b.rotation_quaternion=q;bpy.context.view_layer.update()
 if source=='blend':
  for key,mesh in [('blink','Lashes_L'),('smile','Smile line'),('worry','Brow_R'),('brow_up','Brow_L'),('joy','Lashes_R'),('open','Teeth'),('oh','Mouth inside')]:
   keys[key].value=1;bpy.context.view_layer.update()
   assert objects[mesh].data.shape_keys.key_blocks[key].value==1
   keys[key].value=0;bpy.context.view_layer.update()
verify('blend')
bpy.ops.export_scene.gltf(filepath=str(out/'character.glb'),export_format='GLB',export_animations=False,export_skins=True,export_morph=True,export_apply=False,export_yup=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(out/'character.glb'))
verify('GLB')
print('Both files checked',flush=True)
