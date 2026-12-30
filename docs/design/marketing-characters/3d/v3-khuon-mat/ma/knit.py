# A packed 64 by 64 stitch tile, also embedded as base color in glTF.
import numpy as np
tex=bpy.data.images.new('Stockinette',64,64,alpha=False)
y,x=np.mgrid[:64,:64];a=tau*x/16;b=tau*y/16
n=np.random.default_rng(27).normal(0,1,x.shape)
shade=1+.045*np.cos(a)+.026*np.cos(b+2.75*np.cos(a))+.018*n
pixels=np.ones((64,64,4),dtype=np.float32)
pixels[:,:,:3]=np.array((14,90,90))*shade[:,:,None]/255
tex.pixels.foreach_set(pixels.flatten());tex.pack()
node=teal.node_tree.nodes.new('ShaderNodeTexImage');node.image=tex;node.location=(-480,350)
teal.node_tree.links.new(node.outputs[0],teal.node_tree.nodes['Principled BSDF'].inputs[0])
def knit_uv(o,n,m,U,W,loop):
 uv=o.data.uv_layers.new(name="Knit")
 for face in o.data.polygons:
  edge=loop and any(k%n==0 for k in face.vertices) and any(k%n==n-1 for k in face.vertices)
  for l in face.loop_indices:
   j,i=divmod(o.data.loops[l].vertex_index,n+1-loop)
   uv.data[l].uv=(U*(n if edge and i==0 else i)/n,W*j/m)

