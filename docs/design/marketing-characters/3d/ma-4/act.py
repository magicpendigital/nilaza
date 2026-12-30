# Timing, acting and per-frame posing. Shots: A types, B erases, C breath + light, D three words, E stays.
CUT=[('A',1),('B',39),('C',83),('D',129),('E',155)];END=200
def shot(f):return [n for n,a in CUT if f>=a][-1]
def tr(f,K):
 if f<=K[0][0]:return K[0][1]
 for (a,u),(b,v) in zip(K,K[1:]):
  if f<=b:
   t=(f-a)/(b-a);t=t*t*(3-2*t);return u+(v-u)*t
 return K[-1][1]
def life(f,a,b):return .5*sin(f*a+b)+.5*sin(f*a*.43+b*2.1)
TAP={-1:[2,8,13,18,26],1:[5,10,16,22,30]}
def tap(s,f):
 if s<0 and 55<f<77:return .85+.15*cos(f*2.1) # backspace held down
 return max([max(0,1-abs(f-t)/2.2) for t in TAP[s]]+[0])
def nudge(f):return tap(-1,f)-tap(1,f),tap(-1,f)+tap(1,f)
def head(f): # pitch, yaw, roll in degrees
 p=tr(f,[(1,12),(16,14),(30,15),(38,14),(82,13),(83,13),(100,18),(106,18),(116,2),(124,1),(128,3),(154,3),(155,12),(168,12),(180,5),(192,4)])
 y=tr(f,[(1,-2),(20,1),(38,-3),(82,-3),(83,0),(100,-3),(106,-3),(117,13),(124,14),(128,10),(154,10),(155,-1),(168,0),(181,9),(192,10)])
 r=tr(f,[(1,-2),(24,1),(38,4),(82,4),(83,2),(100,-3),(116,3),(128,4),(154,4),(155,3),(168,4),(181,-3),(192,-4)])
 return p+1.3*life(f,.11,1)+.5*nudge(f)[1],y+1.6*life(f,.09,2),r+1.3*life(f,.07,3)
def spine(f):return tr(f,[(1,4),(38,5),(82,5),(83,4),(92,1.5),(102,7.5),(108,7),(120,3),(154,4),(155,4),(168,4),(180,2),(192,2)])+1.1*sin(f*.105)
def face(f):
 blink=tr(f,[(1,.08),(18,.08),(21,1),(22,1),(25,.08),(83,.1),(93,.14),(96,1),(104,1),(105.2,.0),(128,.0),(155,.06),(159,.06),(160,1),(163,1),(164.2,.04),(180,0),(200,0)])
 # hopeful, then unsure; a breath out; a small "oh" at the light; the smile grows and stays
 smile=tr(f,[(1,.55),(12,.5),(28,0),(38,0),(83,0),(110,.05),(118,.55),(125,.85),(128,.88),(155,.35),(168,.45),(180,.9),(200,1)])
 worry=tr(f,[(1,.05),(14,.25),(30,.95),(83,1),(97,.8),(108,.15),(114,0),(155,.12),(168,.1),(176,0),(192,0)])
 up=tr(f,[(1,.35),(16,.1),(83,0),(107,.1),(113,1),(121,.6),(128,.45),(155,.15),(168,.2),(179,.6),(192,.4)])
 oh=tr(f,[(1,0),(83,0),(87,0),(91,.42),(97,.42),(103,0),(109,0),(113,.6),(116,.55),(120,0),(192,0)])
 opn=tr(f,[(1,0),(116,0),(122,.45),(128,.4),(155,0),(170,0),(180,.75),(192,.6)])
 joy=tr(f,[(1,0),(116,0),(123,.05),(128,.05),(155,.05),(172,.05),(181,.1),(200,.1)])
 return dict(blink=blink*(1-joy),smile=smile,worry=worry,brow_up=up,oh=oh,open=opn,joy=joy)
def gaze(f):
 x=tr(f,[(1,-4),(7,-1),(12,-4),(18,-1),(28,-3),(38,-2),(83,-2),(103,-2),(108,4),(118,2.5),(128,2),(155,-1),(168,0),(175,2),(200,2)])
 z=tr(f,[(1,-9),(38,-9.5),(83,-9),(103,-9),(108,-1),(126,-1),(128,-1),(155,-8),(168,-8),(175,-1),(200,-1)])
 return x,z
def thumbxy(s,f):
 if s<0:
  bx=tr(f,[(1,.018),(38,.02),(44,.031),(78,.031),(83,.02),(192,.018)]);bz=tr(f,[(1,-.022),(38,-.024),(44,-.036),(78,-.036),(84,-.034),(192,-.026)])
 else:bx=tr(f,[(1,.018),(40,.02),(48,.031),(80,.031),(192,.019)]);bz=tr(f,[(1,-.02),(40,-.024),(48,-.04),(82,-.04),(131,-.022),(192,-.026)])
 if not 40<f<84:bx+=.006*sin(f*.9+s);bz+=.006*sin(f*.61+2*s)
 return s*bx,bz
# Hair follows the head like a soft spring, simulated once from frame -40.
def sim(freq,z,gain):
 st=[list(head(1)),[0,0,0]];o={};sub=4;dt=1/24/sub;k=(2*pi*freq)**2;c=2*z*2*pi*freq
 for f in range(-40,END+1):
  for _ in range(sub):
   h=head(max(1,f))
   for i in range(3):
    st[1][i]+=(k*(h[i]-st[0][i])-c*st[1][i])*dt;st[0][i]+=st[1][i]*dt
  h=head(max(1,f));o[f]=[max(-11,min(11,gain*(st[0][i]-h[i]))) for i in range(3)]
 return o
HS={'hairL':sim(1.7,.3,.8),'hairR':sim(1.5,.28,.8),'hairB':sim(1.35,.32,.7),'ahoge':sim(2.3,.16,1.7)}
def eul(p,y,r):return Quaternion((0,0,1),radians(y))@Quaternion((1,0,0),radians(p))@Quaternion((0,1,0),radians(r))
PB=rig.pose.bones
def turn(n,q):
 b=PB[n];b.matrix=Matrix.Translation(b.head)@q.to_matrix().to_4x4()@b.bone.matrix_local.to_3x3().to_4x4();bpy.context.view_layer.update()
def basis(B,A):
 b=B.normalized();c=b.cross(A).normalized();return Matrix([b,c.cross(b),c]).transposed()
def ik(n1,n2,T,pole,base=None):
 S=PB[n1].head.copy();b1,b2=PB[n1].bone,PB[n2].bone;l1,l2=b1.length,b2.length
 D=T-S;L=min(D.length,(l1+l2)*.995);n=D.normalized();T=S+n*L
 u=(L*L+l1*l1-l2*l2)/(2*L);E=S+n*u+(pole-n*pole.dot(n)).normalized()*sqrt(max(0,l1*l1-u*u))
 out=[]
 for b,d in((b1,E-S),(b2,T-E)):
  v=b.tail_local-b.head_local;q=(base@v).rotation_difference(d)@base if base else v.rotation_difference(d);out.append(q)
 return S,E,T,out
TAU=radians(33);nn=V((0,cos(TAU),sin(TAU)));uu=V((0,-sin(TAU),cos(TAU)));xx=V((1,0,0))
def phone(f):
 z=tr(f,[(1,0),(38,0),(83,0),(92,.006),(103,-.02),(116,-.016),(155,0),(192,-.006)])
 n,m=nudge(f);return V((.004*life(f,.13,4)+.0028*n,-.285,1.135+z+.004*sin(f*.105-.6)-.0042*m))
eyebase={}
for o in O:
 if o.type=='MESH' and o.data.shape_keys:
  for k in o.data.shape_keys.key_blocks[1:]:k.slider_min=-1;k.slider_max=2
for s,L in((-1,'_R'),(1,'_L')):
 for p in('Iris','Catchlight','Catchlight low','Eye'):
  o=O[p+L];eyebase[p+L]=[np.array([v.co[:] for v in k.data],float) for k in o.data.shape_keys.key_blocks]
def eyeY(a,z):return 89-.69*(a-54)-.011*(a-54)**2-.006*np.maximum(a-54,0)**2+10*np.sqrt(np.maximum(0,1-((a-54)/43)**2-((z-124)/34)**2))
# 'soft' lids: inner corner up, outer corner down, so a lowered look stays gentle.
SOFT=[]
def gs(x):return np.exp(-x*x)
for o in O:
 if o.type=='MESH' and(o.name=='Head' or o.name.startswith(('Lashes','Lid fold'))):
  P=co(o)*1000;a=np.abs(P[:,0]);z=P[:,2]-1280;q=(a-50.5)/30.5
  e=124+3*q+(23.2+1.2*q)*np.maximum(0,1-q*q)**.56
  dz=(6.5*gs((q+.5)/.5)-4.2*gs((q-.85)/.42))*ss((z-120)/9)*gs(np.maximum(0,z-e-3)/12)*(P[:,1]<-30)
  k=o.shape_key_add(name='soft',from_mix=False);C=co(o);C[:,2]+=dz*.001;C[:,1]-=(eyeY(a,z+dz)-eyeY(a,z))*.001*gs(np.maximum(0,z-e-2)/8)
  k.data.foreach_set('co',C.ravel());SOFT.append(k)
# The eye stays behind the lids: whatever lies above the lash line or below the lower lid sinks back.
LASH={}
for s,L in((-1,'_R'),(1,'_L')):
 o=O['Lashes'+L];K={k.name:np.array([v.co[:] for v in k.data],float) for k in o.data.shape_keys.key_blocks};LASH[L]=K
 for p in('Iris','Catchlight','Catchlight low','Eye'):
  for d in O[p+L].data.shape_keys.animation_data.drivers:
   if 'amount' in d.driver.expression:d.driver.expression='max(0,amount-.86)*7.15'
def lidline(s,L,fc,so):
 K=LASH[L];B=K['Basis'] if 'Basis' in K else next(iter(K.values()));C=B.copy()
 for n,k in K.items():
  w=so if n=='soft' else fc.get(n,0)
  if w:C+=w*(k-B)
 a0=s*B[:,0]*1000;m=(a0>21)&(a0<80);a=s*C[m,0]*1000;z=C[m,2]*1000-1280;x=np.linspace(21,80,30)
 y=np.array([z[np.argsort(abs(a-t))[:14]].mean() for t in x]);return x,y
def behind(a,z,line,fc):
 q=np.clip((a-50.5)/30.5,-1,1);h=1-q*q;b=fc['blink'];j=fc['joy']
 lo=124+3*q-(17.6-2*np.maximum(0,-q))*h**.56;lo=lo+b*(124+3*q-11.5*h**.9-lo)+j*(113+1.5*q+13.5*h**.8-lo)
 return 13*np.clip((z-np.interp(a,*line)+.6)/2,0,1)+13*np.clip((lo-1.5-z)/2,0,1)*min(1,max(b,j)*3)
def pose(f):
 fc=face(f)
 for k,v in fc.items():O['Head'].data.shape_keys.key_blocks[k].value=v
 so=tr(f,[(1,.7),(30,1),(108,1),(118,.55),(128,.5),(155,.8),(170,.7),(182,.5)])*.8*(1-max(0,fc['blink']-.2)/.8)
 for k in SOFT:k.value=so
 gx,gz=gaze(f)
 for s,L in((-1,'_R'),(1,'_L')):
  line=lidline(s,L,fc,so)
  for p,m in(('Iris',1),('Catchlight',.85),('Catchlight low',.9),('Eye',0)):
   for k,B in zip(O[p+L].data.shape_keys.key_blocks,eyebase[p+L]):
    a=s*B[:,0]*1000;z=B[:,2]*1000-1280;C=B.copy()
    C[:,0]+=gx*m*.001;C[:,2]+=gz*m*.001;C[:,1]-=(eyeY(a+s*gx*m,z+gz*m)-eyeY(a,z))*.001 if m else 0
    if k.name==O[p+L].data.shape_keys.key_blocks[0].name:back=behind(s*C[:,0]*1000,C[:,2]*1000-1280,line,fc)*.001
    C[:,1]+=back;k.data.foreach_set('co',C.ravel())
   O[p+L].data.update()
 p,y,r=head(f);sp=spine(f)
 turn('spine',eul(sp,1.2*sin(f*.07),1.1*sin(f*.083+1)));turn('neck',eul(sp*.5+p*.35,y*.35,r*.3));turn('head',eul(p,y,r))
 for n,S in HS.items():
  a=S[f];turn(n,eul(p+a[0],y+a[1],r+a[2]))
 P=phone(f);loc=lambda x,n,u:P+xx*x+nn*n+uu*u
 PH.matrix_world=Matrix.Translation(P)@Matrix((xx,-nn,uu)).transposed().to_4x4()
 for s,L in((-1,'_R'),(1,'_L')):
  turn('thigh'+L,eul(-77,0,0));turn('shin'+L,eul(-6,0,0))
  B=(-xx*.24*s-nn*.64+uu*.73);A=(nn*.70+uu*.66-xx*.05*s)
  hand=(basis(B,A)@basis(V((.54*s,0,-.842)),V((.842*s,0,.54))).transposed()).to_quaternion()
  _,_,_,(qa,qf)=ik('arm'+L,'forearm'+L,loc(s*.077,.022,-.103),V((.42*s,.22,-1)))
  fb=PB['forearm'+L].bone;v=fb.tail_local-fb.head_local;q2=(hand@v).rotation_difference(qf@v)@hand
  turn('arm'+L,qa);turn('forearm'+L,qf.slerp(q2,.69));turn('hand'+L,hand)
  for i in range(4):
   T=loc(s*([.028,.017,.013,.016][i]+.004*tap(s,f)*(i>1)),-.0175-.005*tap(s,f)*[.2,.5,.8,1][i],[-.052,-.030,-.008,.015][i]+.005*tap(s,f)*[0,.4,.8,1][i])
   S,E,_,(q1,q2)=ik(f'f{i}a'+L,f'f{i}b'+L,T,-nn+xx*s*.5,hand);turn(f'f{i}a'+L,q1);turn(f'f{i}b'+L,q2)
  tx,tz=thumbxy(s,f);t=tap(s,f)
  _,_,_,(q1,q2)=ik('t1'+L,'t2'+L,loc(tx,.0145+.013*(1-t),tz),nn+xx*s*.6,hand);turn('t1'+L,q1);turn('t2'+L,q2)
 return P,loc
