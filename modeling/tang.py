"""Build an editable Blender player from the current game geometry.
Run node modeling/tang-source.mjs followed by Blender 4.5 --background
--factory-startup --python-exit-code 1 --python modeling/tang.py -- --build.
The blend is self-contained, with no script or photo dependencies.
"""
import bpy,sys,math,json,hashlib,base64
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector, Matrix
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
QA=ROOT/'qa'/'real-hero'
OUT=ROOT/'美术工程'
OUT.mkdir(exist_ok=True)
D=json.loads((QA/'source.json').read_text(encoding='utf8'))
if hashlib.sha256((ROOT/'src'/'tang.js').read_bytes()).hexdigest()!=D['sha256']:
    raise RuntimeError('src/tang.js changed. Run node modeling/tang-source.mjs again')
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.name='唐小天漫游西工大'
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
scene.cycles.samples=48
scene.cycles.use_denoising=True
scene.cycles.max_bounces=6
scene.cycles.diffuse_bounces=3
scene.cycles.glossy_bounces=3
scene.cycles.sample_clamp_indirect=6
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.038
scene.render.resolution_x=1120
scene.render.resolution_y=1440
scene.render.resolution_percentage=100
scene.render.film_transparent=False
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.render.image_settings.color_depth='8'
scene.render.filepath='//唐小天定妆.png'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.253
scene.world=bpy.data.worlds.new('展厅环境光')
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.42,.51,.67,1)
scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.43
scene['source_sha256']=D['sha256']
scene['unit']='游戏建模单位，数值与 makeTang 保持一致。默认像高约 4.32，朝向 Blender 的 -Y。'
scene['guide']='时间轴标记切换静态造型。姿态模式可单独转动拇指和手腕。按小键盘 0 查看相机。'
C=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
CI=C.inverted()
def M(v):
    return Matrix([v[k::4] for k in range(4)])
def collection(name,parent=None):
    c=bpy.data.collections.new(name)
    (parent or scene.collection).children.link(c)
    return c
control=collection('01 · 角色骨架')
parts=collection('02 · 唐小天')
layers={i:collection(s,parts) for i,s in [
 ('Head','01 · 头部与耳朵'),('Hair','02 · 侧分发束'),('Eyes','03 · 琥珀眼与眼睑'),
 ('Specs','04 · 深蓝眼镜'),('Spine','05 · 航天服与胸灯'),('Arms','06 · 袖章与双臂'),
 ('Hands','07 · 手套与手势'),('Legs','08 · 双腿与航天靴'),('Helmet','09 · 手持头盔'),
 ('Pack','10 · 飞行背包'),('Boost','11 · 机翼与尾焰'),('Santa','12 · 节日帽')]}
studio=collection('03 · 定妆棚')
plinth=collection('展示底座',studio)
illum=collection('柔光灯组',studio)
cameras=collection('多角度相机',studio)

def linear(c):
    def f(v):
        v=v/255.
        return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    return tuple(f(i)for i in bytes.fromhex(c))
mat_name={'e0bfac':'面部肤色','e89f86':'耳廓暖色','302b2c':'暖黑发色','281d28':'发束 R1','2e202d':'发束 R2',
 '30222f':'额前发束','2a1e2a':'发束 L1','261c28':'发束 L2','1c1520':'眼睑与眉毛','fff6e1':'象牙色巩膜',
 '643519':'虹膜边缘','d2a959':'琥珀虹膜','ac601a':'虹膜茶色','211826':'瞳孔','ffffff':'眼神光','e5e3dc':'象牙白航天服',
 '172647':'蓝黑镜框','2a3e63':'藏蓝管线','6a302a':'微笑','de1e2b':'绛红帽身','fcfaf3':'帽檐白绒',
 '242f46':'深蓝织边','ffc258':'领章金扣','acf3ff':'胸口呼吸灯','c6d3e1':'银色饰边','e9362b':'国旗红',
 'f49c29':'橙色臂章','ffef6a':'主星','ffb836':'暖金扣件','283d57':'深蓝面罩','6589a5':'面罩反光带',
 '6de2ff':'背包指示灯','7bfdff':'蓝焰'}
def material(name,c,rough=.47,metal=0,emit=0,trim=False):
    m=bpy.data.materials.new(name)
    col=linear(c)+(1.,)
    m.use_nodes=True
    m.diffuse_color=col
    m.roughness=rough
    m.metallic=metal
    m['sRGB']=c
    m['game_roughness']=rough
    m['game_metalness']=metal
    m['trim']=trim
    b=m.node_tree.nodes.get('Principled BSDF')
    def k(n,v):
        if n in b.inputs:b.inputs[n].default_value=v
    k('Base Color',col)
    k('Roughness',rough)
    k('Metallic',metal)
    if c in ('283d57','172647','211826','d2a959','ac601a','643519'):
        k('Coat Weight',.72 if c=='283d57' else .49)
        k('Coat Roughness',.116)
    if c in ('e0bfac','e89f86'):
        k('Subsurface Weight',.061)
        k('Subsurface Scale',.078)
    if c in ('302b2c','281d28','2e202d','30222f','2a1e2a','261c28'):
        k('Coat Weight',.19);k('Coat Roughness',.32)
        k('Sheen Weight',.13);k('Sheen Roughness',.53)
    if c=='e5e3dc':
        k('Coat Weight',.145)
        k('Coat Roughness',.292)
    if emit:
        k('Emission Color',col);k('Emission Strength',emit)
    return m
mats=[]
for m in D['materials']:
    c=m['color']
    title='服装饰条 · 可换色' if m['trim'] else mat_name.get(c,'原色 '+c)
    mats.append(material(title,c,m['rough'],m['metal'],3.15 if m['glow'] else .8 if c in ('acf3ff','6de2ff') else 0,m['trim']))

# Edit bones have their rest position in the player's idle pose.
arm=bpy.data.armatures.new('唐小天 · 33 个控制骨')
rig=bpy.data.objects.new('TangXiaotian',arm)
control.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
rig.show_in_front=True
rig.display_type='WIRE'
arm.display_type='STICK'
arm.show_names=False
arm.show_axes=False
arm.show_bone_colors=True
palette={'Root':('01 · 总控制','THEME03'),'Body':('02 · 身体与头部','THEME04'),
 'Face':('03 · 视线与眼镜','THEME11'),'Arms':('04 · 肩肘','THEME04'),
 'Hands':('05 · 手势','THEME09'),'Legs':('06 · 双腿与脚','THEME04'),'Gear':('07 · 装备','THEME02')}
bonegroups={k:arm.collections.new(v[0]) for k,v in palette.items()}
J=D['joints']
rest=D['poses'][0]['world']
bpy.ops.object.mode_set(mode='EDIT')
for j in J:
    b=arm.edit_bones.new(j['name'])
    v=C@M(rest[j['group']])
    b.head=v@Vector(j['from']);b.tail=v@Vector(j['to'])
    if j['parent']:b.parent=arm.edit_bones[j['parent']]
    b.use_connect=False
bpy.ops.object.mode_set(mode='OBJECT')
for j in J:
    b=arm.bones[j['name']]
    b.color.palette=palette[j['set']][1]
    bonegroups[j['set']].assign(b)
    b['game_node']=j['group']
    rig.pose.bones[b.name].rotation_mode='QUATERNION'
rig['说明']='右手点赞对应 Thumb.R，手腕为 Hand.R。左臂和头盔分别受 Arm.L 与 Helmet 控制。'
rig['源模型']='makeTang() · src/tang.js'
rig['标准姿势']='第一帧。装备隐藏通过收拢各自的独立控制骨完成。'

# Remove duplicated UV seams and poles. Reconstruct regular quads from pairs.
def reconstruct(g):
    coords=np.frombuffer(base64.b64decode(g['position']),dtype='<f4').reshape((-1,3))
    ind=np.frombuffer(base64.b64decode(g['ind']),dtype='<u4').reshape((-1,3)).tolist()
    verts=[];lookup={};indices=[]
    for point in coords:
        key=tuple(round(float(x),7)for x in point)
        i=lookup.get(key)
        if i is None:
            i=len(verts);lookup[key]=i;verts.append(tuple(float(x)for x in point))
        indices.append(i)
    faces=[];i=0
    while i<len(ind):
        f=ind[i]
        if g['type']!='ExtrudeGeometry' and i+1<len(ind):
            t=ind[i+1]
            if f[1]==t[0] and f[2]==t[2]:
                f=(f[0],f[1],t[1],f[2]);i+=1
        f=tuple(dict.fromkeys(indices[k] for k in f))
        if len(f)>=3:faces.append(f)
        i+=1
    return verts,faces,g['type']
geos=[reconstruct(g) for g in D['geometry']]
objects=[]
for i,s in enumerate(D['meshes']):
    vs,fs,kind=geos[s['geo']]
    T=C@M(s['matrix'])
    pts=[T@Vector(v) for v in vs]
    if s['group'].startswith('Knee') and s['ordinal']==6:
        fs=fs+[tuple(range(35,-1,-1))]
    center=Vector([(min(p[k]for p in pts)+max(p[k]for p in pts))*.5 for k in range(3)])
    name=s['name']
    me=bpy.data.meshes.new(name)
    me.from_pydata([p-center for p in pts],[],fs)
    me.materials.append(mats[s['mat']])
    me.validate(verbose=False);me.update()
    if kind not in ('BoxGeometry','ExtrudeGeometry'):
        me.polygons.foreach_set('use_smooth',np.full(len(me.polygons),True,dtype=np.bool_))
    ob=bpy.data.objects.new(name,me)
    layers[s['layer']].objects.link(ob)
    ob.location=center
    ob.parent=rig
    ob['game_group']=s['group']
    ob['game_part']=s['ordinal']
    ob['bone']=s['bone']
    ob['layer']=s['layer']
    vg=ob.vertex_groups.new(name=s['bone'])
    vg.add(list(range(len(me.vertices))),1.,'REPLACE')
    mod=ob.modifiers.new('刚性关节','ARMATURE')
    mod.object=rig
    if kind=='BoxGeometry':
        b=ob.modifiers.new('圆边 · 可调','BEVEL')
        b.width=min(.014,min(max(p[k] for p in pts)-min(p[k]for p in pts)for k in range(3))*.151)
        b.segments=3;b.harden_normals=True
        ob.modifiers.new('面法线','WEIGHTED_NORMAL')
        # The bevel belongs to the rigid part, before its pose. This ensures
        # a folded-away optional prop cannot grow back a bevel at zero scale.
        ob.modifiers.move(0,2)
    # Non-destructive fitting from the supplied full-body statue and close-up.
    # The original game mesh is retained as the Basis shape on modified parts.
    group=s['group'];ordinal=s['ordinal']
    hair=(group=='Head' and 3<=ordinal<=7)
    lid=group.startswith('Eye') and ordinal==8
    brow=group=='Head' and ordinal in (9,12)
    eye=group.startswith('Eye') and ordinal<=6
    star=group.startswith('Patch') and ordinal>=3
    sole=group.startswith('Knee') and ordinal==5
    if lid or hair or brow or eye or star or sole:
        ob.shape_key_add(name='游戏原形')
        key=ob.shape_key_add(name='贴合 · 实拍参考')
        local=C@M(rest[group])
        inv=local.inverted()
        for k,d in enumerate(key.data):
            p=inv@(d.co+center)
            if sole and p.y<-.631:
                p.y=-.631+(p.y+.631)*.68
            if lid:
                p.z=(p.z-.031)*.38-.041
                p.y=.163+(p.y-.156)*.733
            if eye:
                limit=.087-.044*(abs(p.x)/.20)**1.8-.004*p.x/.20
                if p.y>limit-.019:
                    p.y=limit-.019*math.exp(-(p.y-limit+.019)/.019)
            if star:
                # Follow the convex shoulder patch; keep front and back distinct.
                f=math.sqrt(max(.001,1-(p.x/.172)**2-((p.y-.034)/.118)**2))
                p.z=.026+.168*f+.0013+(p.z-(.196 if ordinal==3 else .188))*.92
            if brow:
                p.y-=.028
                p.z+=.012
            if hair:
                t=(k//18)/34.
                # Blend the blunt roots of the swept locks into the crown.
                amt=.052*max(0,1-t/.86)**1.26
                radial=Vector((p.x,p.y-.185,p.z+.042)).normalized()
                p-=radial*amt
            d.co=(local@p)-center
        key.value=1.
    if hair or group=='Head'and ordinal in (0,1,8,17):
        sub=ob.modifiers.new('表面细化','SUBSURF')
        sub.levels=1
        sub.render_levels=1
        sub.show_only_control_edges=True
    if kind=='SphereGeometry' and (group.startswith(('Patch','Shoulder','Elbow','Eye','Ear')) or group=='Helmet'):
        # At portrait distances the intersections of the coloured patch layers
        # need denser curved boundaries. Keep these optional for the game LOD.
        photo=ob.modifiers.new('定妆曲面','SUBSURF')
        photo.levels=1
        photo.render_levels=2 if group.startswith('Patch') or group=='Helmet' else 1
        photo.show_only_control_edges=True
    objects.append(ob)
bpy.context.view_layer.update()
print('HERO_MESH',len(objects),'vertices',sum(len(o.data.vertices)for o in objects),
      'polygons',sum(len(o.data.polygons)for o in objects),flush=True)

# The six stops are held poses, not an interpolated motion capture sequence.
# Convert absolute source matrices into local bone bases against the rest pose.
B={b.name:b.matrix_local.copy() for b in arm.bones}
D['poses'][0],D['poses'][-1]=D['poses'][-1],D['poses'][0]
FRAMES=(1,21,41,61,81,101,121)
scene.render.fps=24
scene.frame_start=1
scene.frame_end=140
for frame,p in zip(FRAMES,D['poses']):
    world={}
    for j in J:
        name=j['name'];group=j['group'];parent=j['parent']
        delta=C@M(p['world'][group])@M(rest[group]).inverted()@CI
        world[name]=delta@B[name]
        if parent:
            local=B[name].inverted()@B[parent]@world[parent].inverted()@world[name]
        else:local=B[name].inverted()@world[name]
        pb=rig.pose.bones[name];pb.matrix_basis=local
        if name in ('Santa','Helmet','Pack') and not p['visible'][name]:
            pb.scale=(0.,0.,0.)
        if name.startswith(('Wing.','Flame.')) and not p['visible']['Boost']:
            pb.scale=(0.,0.,0.)
        for key in ('location','rotation_quaternion','scale'):
            pb.keyframe_insert(data_path=key,frame=frame,group=name)
    scene.timeline_markers.new(p['name'],frame=frame)
action=rig.animation_data.action
action.name='七种造型 · 定格切换'
for curve in action.fcurves:
    for k in curve.keyframe_points:k.interpolation='CONSTANT'
scene.frame_set(1)
bpy.context.view_layer.update()

def renderable(o,p):
    return p['visible'].get(o['layer'],True)
active=[o for o in objects if renderable(o,D['poses'][0])]
def bounds(objs):
    dg=bpy.context.evaluated_depsgraph_get()
    low=Vector((99.,99.,99.)); high=-low
    for ob in objs:
        ev=ob.evaluated_get(dg)
        q=ev.matrix_world
        for v in ev.data.vertices:
            p=q@v.co
            for a in range(3):
                low[a]=min(low[a],p[a]);high[a]=max(high[a],p[a])
    return list(low),list(high)
lo,hi=bounds(active)
print('HERO_BOUNDS',len(active),lo,hi,flush=True)
assert abs(lo[2])<.06 and 4.2<hi[2]<4.52

# Circular seamless backdrop so the rear and two profiles can share the key.
def mesh_object(n,verts,faces,m,col,smooth=True):
    me=bpy.data.meshes.new(n);me.from_pydata(verts,[],faces);me.update()
    me.materials.append(m)
    if smooth:me.polygons.foreach_set('use_smooth',np.full(len(me.polygons),True,dtype=np.bool_))
    ob=bpy.data.objects.new(n,me);col.objects.link(ob)
    return ob
def lathe(n,profiles,m,col,inner=False,count=192):
    vs=[];fs=[]
    for r,z in profiles:
        vs.extend((r*cos(i*2*pi/count),r*sin(i*2*pi/count),z) for i in range(count))
    for k in range(len(profiles)-1):
        for i in range(count):
            a=k*count+i;b=k*count+(i+1)%count
            f=(a,b,b+count,a+count)
            fs.append(tuple(reversed(f))if inner else f)
    return mesh_object(n,vs,fs,m,col)
base=lo[2]-.0025
ground=base-.185
backdrop=material('摄影棚 · 雾蓝灰','a8baca',.85)
porcelain=material('底座 · 白釉','e5e7e5',.317,.12)
deep=material('底座 · 钛蓝','253f5c',.24,.66)
bronze=material('底座 · 暖金','c99a5e',.334,.62)
a=[(.0002,ground),(6.2,ground)]
for k in range(1,35):
    u=pi*k/68.
    a.append((6.2+3.24*sin(u),ground+3.24*(1.-cos(u))))
a.append((9.44,28.))
back=lathe('环形无缝背景',a,backdrop,studio,True,144)
back.visible_shadow=False
back.scale=(1.71,1.71,1)
def cylinder(n,r,z0,z1,bevel,mat):
    z0+=base;z1+=base
    p=[(.0001,z0),(r-bevel-.002,z0)]
    for k in range(6):
        u=pi*(k/10-.5);p.append((r-bevel+bevel*cos(u),z0+bevel+bevel*sin(u)))
    for k in range(6):
        u=k*pi/10;p.append((r-bevel+bevel*cos(u),z1-bevel+bevel*sin(u)))
    p.extend([(r-bevel-.002,z1),(.0001,z1)])
    return lathe(n,p,mat,plinth)
cylinder('座底 · 蓝钢',1.625,-.185,-.055,.019,deep)
cylinder('嵌条 · 香槟金',1.628,-.122,-.101,.004,bronze)
cylinder('底盘 · 白釉',1.662,-.082,0,.029,porcelain)
for r,w,c in [(1.467,.005,bronze),(1.491,.0018,deep)]:
    lathe('同心刻线',[(r-w,base),(r-w*.77,base+.0016),(r+w*.77,base+.0016),(r+w,base)],c,plinth,True)
def point(ob,aim):
    ob.rotation_euler=(Vector(aim)-ob.location).to_track_quat('-Z','Y').to_euler()
def soft(n,loc,aim,energy,w,h,color):
    data=bpy.data.lights.new(n,'AREA')
    data.energy=energy;data.shape='RECTANGLE';data.size=w;data.size_y=h
    data.color=color
    ob=bpy.data.objects.new(n,data);illum.objects.link(ob);ob.location=loc;point(ob,aim)
soft('左前主灯',(-3.84,-4.96,6.43),(0,0,2.32),670.,3.3,4.8,(1.,.903,.81))
soft('右前补光',(5.04,-2.64,4.62),(0,0,2.03),331.,4.1,4.16,(.77,.882,1.))
soft('右后勾边',(2.95,3.31,5.69),(0,0,2.87),714.,1.27,4.33,(.855,.919,1.))
soft('左后暖轮廓',(-4.5,1.93,4.79),(0,0,2.91),467.,1.12,3.85,(1.,.863,.687))
soft('顶灯',(0.,.56,7.52),(0,0,2.36),296.,3.67,3.67,(1.,.97,.94))
soft('背景漫反射',(-1.57,10.36,5.27),(1.42,16.12,4.21),951.,5.64,4.38,(.864,.913,1.))
def camera(n,p,target,height,orthographic=False):
    d=bpy.data.cameras.new(n)
    d.clip_start=.082;d.clip_end=120
    d.sensor_fit='VERTICAL';d.sensor_height=36
    d.lens=36*(Vector(p)-Vector(target)).length/height
    if orthographic:
        d.type='ORTHO';d.ortho_scale=height
    ob=bpy.data.objects.new(n,d);cameras.objects.link(ob);ob.location=p;point(ob,target)
    d.passepartout_alpha=.92
    return ob
scene.camera=camera('A · 定妆',(3.958,-13.61,3.927),(.054,-.036,2.102),5.734)
camera('B · 正面',(0,-13.85,2.98),(.084,0.,2.094),5.593)
camera('C · 右前方',(-8.911,-11.49,3.483),(.07,-.001,2.09),5.641)
camera('D · 左侧',(13.61,-1.68,3.16),(0,-.014,2.102),5.622)
camera('E · 背面',(-4.524,13.16,3.829),(.046,-.03,2.093),5.69)
camera('F · 面部特写',(-2.6,-10.3,3.528),(0,-.21,3.132),2.666)
camera('G · 手套与头盔',(3.481,-8.451,2.693),(.18,-.05,1.69),2.333)
camera('H · 飞行装备',(-6.98,12.44,5.614),(0,-.103,2.19),6.962)
camera('I · 正投影',(.098,-7.6,2.12),(.098,0,2.12),5.166,True)
camera('J · 侧投影',(7.6,0,2.12),(0,0,2.12),5.166,True)
camera('K · 背投影',(.098,7.6,2.12),(.098,0,2.12),5.166,True)
for o in list(cameras.objects)+list(illum.objects):o.hide_set(True)
for area in bpy.data.screens:
    for ar in area.areas:
        if ar.type=='VIEW_3D':
            sp=ar.spaces.active
            sp.region_3d.view_distance=9.02
            sp.camera=scene.camera
            sp.region_3d.view_perspective='CAMERA'
            sp.region_3d.view_camera_zoom=18
            sp.region_3d.view_location=(0.,0.,2.078)
            sp.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
            sp.clip_start=.023;sp.clip_end=500.
            sp.overlay.show_floor=False;sp.overlay.show_axis_x=False;sp.overlay.show_axis_y=False
            sp.overlay.show_extras=False;sp.shading.color_type='MATERIAL'
            sp.overlay.show_bones=False
            sp.shading.show_cavity=True;sp.shading.cavity_type='BOTH'
            if sp.shading.type=='SOLID':sp.shading.light='STUDIO'
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=rig
guide=bpy.data.texts.new('唐小天 · 操作说明.txt')
guide.write("""唐小天漫游西工大  /  可编辑造型

项目以游戏的 makeTang() 为原型。模型可逐件选取、编辑、换色。灯具与相机只在视口隐藏。
时间轴为 7 个静态造型，分别在 1、21、41、61、81、101、121 帧。帧间保持姿势。
在集合「01 · 角色骨架」选择 TangXiaotian，按 Ctrl+Tab 进入姿态模式。
若骨骼未显示，请在右上方的视图叠加层菜单中勾选骨骼。
选中控制骨后按 R 旋转。Thumb.R 调节点赞，Hand.R 调整右手，Gaze.L/R 调整视线。
Helmet 为头盔。第 21 帧为轻装，飞行背包与红帽分别在第 61、101 帧展示。
第 1 帧按实拍举起点赞手势，第 121 帧保留游戏姿势。眼睑、虹膜、刘海、臂章、靴面与眉形可回到游戏原形。
需要保存变动时在对应帧插入关键帧。切换镜头可在大纲内右击相机后设为活动相机。
材质「服装饰条 · 可换色」供替换服装颜色。圆形展台和摄影灯光都在集合 03 内。
造型为独立部件的刚性骨骼绑定，未使用弹性蒙皮、布料解算或手指逐节肌肉模拟。
""")
scene.frame_set(1);bpy.context.view_layer.update()
if '--draft' in args:
    scene.cycles.samples=5
    scene.render.resolution_percentage=48
    scene.render.filepath=str(QA/'draft.png')
    bpy.ops.render.render(write_still=True)



if '--contacts' in args:
    scene.cycles.samples=4
    scene.render.resolution_percentage=35
    for n,f in [('B',1),('C',1),('D',1),('E',1),('F',1),('G',1),('A',21),('A',41),('H',61),('A',81),('A',101)]:
        scene.frame_set(f)
        scene.camera=next(o for o in cameras.objects if o.name.startswith(n+' '))
        scene.render.filepath=str(QA/f'contact-{n}{f}.png')
        bpy.ops.render.render(write_still=True)

if '--statue' in args:
    import runpy
    photo=[m for o in objects for m in o.modifiers if m.name=='定妆曲面']
    shoes=[o.data.shape_keys.key_blocks[1] for o in objects if o.name in ('靴面.R','靴面.L')]
    for key in shoes:key.value=0
    for m in photo:m.show_viewport=False
    bpy.context.view_layer.update()
    runpy.run_path(str(ROOT/'modeling'/'tang-pack.py'))['build'](ROOT,QA,active,'--lod-check' in args)
    for key in shoes:key.value=1
    for m in photo:m.show_viewport=True
    bpy.context.view_layer.update()

if '--build' in args:
    import runpy
    scene.frame_set(1);bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'唐小天角色.blend'),compress=True)
    runpy.run_path(str(ROOT/'modeling'/'tang-export.py'))['export'](OUT,rig,active,J)

