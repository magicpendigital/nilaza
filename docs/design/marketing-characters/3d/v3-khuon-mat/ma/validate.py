from pathlib import Path
from PIL import Image
import json, struct
folder=Path('out')
for name in ['head_front','head_34','head_side','head_back','body_front','body_34','body_side','blink','smile','worry','laugh','glad','oh','relief','pose_phone','compare','ref3d']:
 with Image.open(folder/(name+'.png')) as img:
  size=(1050,1500) if name.startswith('body_') else {'ref3d':(1774,887),'compare':(2800,1400),'pose_phone':(1000,1150)}.get(name,(700,700))
  assert img.size==size,(name,img.size)
  img.verify()
for j in range(8):
 with Image.open(folder/f'turn_{j:02}.png') as im:
  assert im.size==(640,640)
  im.verify()
with (folder/'character.glb').open('rb') as f:
 magic,version,length,size,kind=struct.unpack('<4sIIII',f.read(20))
 assert magic==b'glTF' and version==2 and length==(folder/'character.glb').stat().st_size
 asset=json.loads(f.read(size))
meshes={m['name']:m for m in asset['meshes']}
assert len(asset['skins'][0]['joints'])==18
assert {'blink','smile','brow_up','worry','joy','open','oh'}==set(meshes['Head']['extras']['targetNames'])
for key in ['Iris','Eye','Lashes','Brow']:
 for suffix in ['_L','_R']:
  assert ('brow_up' if key=='Brow' else 'blink') in meshes[key+suffix]['extras']['targetNames']
assert all('skin' in n for n in asset['nodes'] if 'mesh' in n)
assert 'COLOR_0' in meshes['Head']['primitives'][0]['attributes']
assert all('bufferView' in i for i in asset['images']) and len(asset['images'])>0
assert all(n['name']!='Phone' for n in asset['nodes'])
print('Verified 25 PNGs,',len(meshes),'meshes, neutral rig, embedded texture, vertex colors and morph names.')

