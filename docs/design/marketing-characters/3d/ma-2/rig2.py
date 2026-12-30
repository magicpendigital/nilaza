# Adds finger, thumb and hair bones to the delivered character, by position in the rest pose.
import bpy,numpy as np
from math import *
from mathutils import Vector as V,Matrix,Quaternion
O=bpy.data.objects;rig=O['Rig'];arm=rig.data;scene=bpy.context.scene
def ss(t):t=np.clip(t,0,1);return t*t*(3-2*t)
def hp(s,a,b,h):return V((s*(399+.54*b+.842*a),-(14+h),732-.842*b+.54*a))*.001
FG=[(-27,-37,58),(-9,-12,72),(9,12,79),(27,34,72)]
def fpt(i,t):
 a,b,l=FG[i];return (a+(b-a)*t,77+l*t-(6-i)*t**3,(26-3*i)*t*t+3*t)
TH=[(13,29,5),(35,62,12),(54,102,26)]
bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=rig;rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
def bone(n,a,b,p):
 k=arm.edit_bones.new(n);k.head=a;k.tail=b;k.parent=arm.edit_bones[p]
for s,L in((-1,'_R'),(1,'_L')):
 bone('t1'+L,hp(s,*TH[0]),hp(s,*TH[1]),'hand'+L);bone('t2'+L,hp(s,*TH[1]),hp(s,*TH[2]),'t1'+L)
 for i in range(4):
  bone(f'f{i}a'+L,hp(s,*fpt(i,0)),hp(s,*fpt(i,.5)),'hand'+L);bone(f'f{i}b'+L,hp(s,*fpt(i,.5)),hp(s,*fpt(i,1)),f'f{i}a'+L)
bone('hairL',(.085,0,1.49),(.105,0,1.32),'head');bone('hairR',(-.085,0,1.49),(-.105,0,1.32),'head')
bone('hairB',(0,.08,1.49),(0,.12,1.32),'head');bone('ahoge',(.005,-.05,1.555),(-.05,-.05,1.61),'head')
bpy.ops.object.mode_set(mode='OBJECT')
def setw(o,W):
 for g in list(o.vertex_groups):o.vertex_groups.remove(g)
 for n,w in W.items():
  g=o.vertex_groups.new(name=n)
  for i in np.nonzero(w>1e-3)[0]:g.add([int(i)],float(w[i]),'REPLACE')
def co(o):
 a=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',a);return a.reshape(-1,3).astype(float)
def seg(P,A,B):
 A,B=np.array(A,float),np.array(B,float);d=B-A;t=np.clip(((P-A)@d)/(d@d),0,1);return np.linalg.norm(P-A-t[:,None]*d,axis=1),t
for s,L in((-1,'_R'),(1,'_L')):
 o=O['Hand'+L];P=co(o)*1000;X=s*P[:,0]-399;Zz=P[:,2]-732
 Q=np.stack([.842*X+.54*Zz,.54*X-.842*Zz,-P[:,1]-14],1);d=Q[:,1]
 D=[]
 for i in range(4):
  D.append(np.min([seg(Q,fpt(i,k/6),fpt(i,(k+1)/6))[0] for k in range(6)],0)-9)
 D=np.array(D)
 e1,t1=seg(Q,*TH[:2]);e2,t2=seg(Q,*TH[1:]);dt=np.minimum(e1-14,e2-12)
 palm=np.maximum.reduce([np.abs(Q[:,0]+4)-31,np.abs(Q[:,2])-19,d-88,-20-d])
 rest=np.minimum(palm,D.min(0))
 thumb=ss((rest-dt+5)/10)*ss((d-30+.4*(Q[:,0]-20))/30)
 F=np.exp(-(D-D.min(0))/2.2);F/=F.sum(0);fin=ss((d-68)/26)*(1-thumb)
 h=ss((d-9)/35);W={'forearm'+L:(1-h)*(1-thumb)}
 along=Q@np.array([.45,.85,.27])-(np.array(TH[1])@np.array([.45,.85,.27]));k=ss((along+9)/18)
 W['t1'+L]=thumb*(1-k);W['t2'+L]=thumb*k
 for i in range(4):
  mid=fpt(i,.5)[1];k=ss((d-mid+9)/18);W[f'f{i}a'+L]=fin*F[i]*(1-k);W[f'f{i}b'+L]=fin*F[i]*k
 W['hand'+L]=np.clip(1-sum(W.values()),0,1);setw(o,W)
for o in [o for o in O if o.type=='MESH' and o.name.startswith('Hair')]:
 P=co(o);x,y,z=P.T
 if 'ahoge' in o.name:
  w=ss((x*-1+.0)/.05);setw(o,{'ahoge':w,'head':1-w});continue
 w=ss((1.475-z)/.2);b=ss((y-.0)/.09);l=ss((x+.05)/.1)
 setw(o,{'head':1-w,'hairB':w*b,'hairL':w*(1-b)*l,'hairR':w*(1-b)*(1-l)})
