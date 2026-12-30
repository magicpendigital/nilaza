sc.render.fps=24;sc.frame_start=1;sc.frame_end=192
sc.render.engine='BLENDER_EEVEE';sc.eevee.taa_render_samples=16
sc.view_settings.view_transform='Standard'
sc.render.resolution_x=1080;sc.render.resolution_y=1920
def kv(o,path,frames,idx=-1):
    for f,v in frames:
        if idx<0:setattr(o,path,v);o.keyframe_insert(path,frame=f)
        else:
            a=getattr(o,path);a[idx]=v;o.keyframe_insert(path,index=idx,frame=f)
def keys(objs,name,fr):
    for o in sc.objects:
        if o.name.split('.')[0] in objs:kv(o.data.shape_keys.key_blocks[name],'value',fr)
# cameras: A face, B screen
def cam(p,t,l):
    cd=bpy.data.cameras.new('c');cd.lens=l;cd.sensor_fit='VERTICAL';cd.sensor_height=24;c=bpy.data.objects.new('c',cd);sc.collection.objects.link(c);c.location=p;c.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();return c
A=cam((-1.7,-11.2,.35),(0,0,-.72),43);B=cam((0,1.05,.55),W(0,-.02,0),48);C=cam((-1.2,-8.6,.1),(.30,0,-.55),37)
B.rotation_euler=(nn*1.0).to_track_quat('Z','Y').to_euler();B.location=W(0,-.03,3.05)
CB,CC=45,105
for f,c in((1,A),(CB,B),(CC,C)):
    m=sc.timeline_markers.new('m',frame=f);m.camera=c
sc.camera=A
C.data.lens=36.5;C.data.keyframe_insert('lens',frame=CC);C.data.lens=38.5;C.data.keyframe_insert('lens',frame=192)
# A: types, unsure. B: message is erased. C: a held breath, then the small light arrives, she smiles and types again
kv(HEAD,'rotation_euler',[(1,.16),(24,.20),(44,.16),(105,.17),(120,.23),(128,.23),(142,.06),(158,.06),(172,.07),(182,.15),(192,.16)],0)
kv(HEAD,'rotation_euler',[(1,.02),(24,-.02),(44,.06),(105,.05),(122,.09),(142,0),(160,-.08),(172,-.08),(184,-.03),(192,-.03)],1)
kv(HEAD,'rotation_euler',[(1,-.03),(44,.03),(105,0),(138,0),(152,.26),(172,.27),(184,.05),(192,.04)],2)
z0=HEAD.location.z
kv(HEAD,'location',[(105,z0),(121,z0-.055),(130,z0-.055),(140,z0),(192,z0)],2)
for gx,gz in GAZE:
    for n,fr in((gx,[(1,-.025),(10,.02),(20,-.02),(30,.02),(44,0),(138,0),(143,.04),(172,.038),(177,0),(192,0)]),(gz,[(1,-.06),(30,-.055),(44,-.05),(105,-.06),(136,-.05),(143,-.015),(172,-.01),(177,-.06),(192,-.06)])):
        for f,v in fr:n.outputs[0].default_value=v;n.outputs[0].keyframe_insert('default_value',frame=f)
def blink(fs,rest):
    r=[]
    for f in fs:r+=[(f-3,rest),(f,1),(f+1,1),(f+5,rest)]
    return r
keys(('eye','lash'),'close',[(1,.12)]+blink([22],.12)+[(44,.12),(105,.08),(119,.12),(125,1),(134,1),(139,0),(158,.0)]+blink([176],.0)+[(192,.10)])
keys(('brow',),'worry',[(1,.55),(30,.7),(44,1),(105,1),(128,1),(144,0),(192,0)])
keys(('brow',),'up',[(1,0),(134,0),(145,.6),(172,.35),(192,.3)])
keys(('lipU','lipL','mline'),'hes',[(1,.75),(30,.85),(44,1),(105,1),(136,1),(156,0),(192,0)])
keys(('lipU','lipL','mline'),'wry',[(1,0),(140,0),(160,.22),(192,.2)])
for grp,hid in((TORSO+[o for o in sc.objects if o.parent is HEAD],0),(FING,0)):
    for o in grp:
        for f,v in((1,False),(CB,True),(CC,False)):o.hide_render=v;o.keyframe_insert('hide_render',frame=f)
TAPS=[[5,13,21,29,37,48]+list(range(58,92,4))+[180,190],[9,17,25,33,41,51,185]]
for i,T in enumerate(THUMB):
    seq=[(1,0)]
    for f in TAPS[i]:
        d=1 if 57<f<93 else 2
        seq+=[(f-d,.02),(f,.13),(f+d,.02)]
    seq.append((192,.02))
    kv(T,'rotation_euler',[(f,-v*(1 if i==0 else -1)) for f,v in seq],1)
kv(SP,'location',[(1,1.22),(104,1.22),(105,2.7),(130,2.7),(152,1.36),(192,1.34)],0)
kv(SP,'location',[(1,-1.35),(104,-1.35),(105,-1.2),(192,-1.0)],1)
kv(SP,'location',[(1,-3.12),(104,-3.12),(105,-1.7),(130,-1.6),(143,-.72),(153,-.86),(170,-.74),(192,-.80)],2)
for f,v in((1,.7),(104,.7),(105,1.45),(192,1.45)):SP.scale=(v,)*3;SP.keyframe_insert('scale',frame=f)
for f,v in((1,2),(104,2),(105,8),(134,8),(152,15),(192,14)):pl.energy=v;pl.keyframe_insert('energy',frame=f)
for f,v in((1,.3),(104,.3),(105,.8),(192,.85)):HALOK.default_value=v;HALOK.keyframe_insert('default_value',frame=f)
def fcs(a):
    try:return a.fcurves
    except AttributeError:return [fc for l in a.layers for st in l.strips for cb in st.channelbags for fc in cb.fcurves]
for f in(104,105):
    pass
for ob in(SP,HEAD):
    for fc in fcs(ob.animation_data.action):
        for k in fc.keyframe_points:
            if k.co[0]==104:k.interpolation='CONSTANT'
for o in sc.objects:
    if o.type=='LIGHT':o.visible_camera=False
OUT=OUTARG[0]
if OUTARG[1]=='still':
    for f in OUTARG[2].split(','):
        sc.frame_set(int(f));sc.camera=A if int(f)<45 else B if int(f)<105 else C
        halo.rotation_euler=(0,0,0)
        sc.render.resolution_percentage=40;sc.render.filepath=f'{OUT}_{f}.png';bpy.ops.render.render(write_still=True)
    bpy.ops.wm.save_as_mainfile(filepath=OUT+'.blend')
else:
    a,b=map(int,OUTARG[2].split('-'));sc.frame_start=a;sc.frame_end=b
    sc.render.filepath=OUT+'/f_####.png'.replace('####','####');bpy.ops.render.render(animation=True)
