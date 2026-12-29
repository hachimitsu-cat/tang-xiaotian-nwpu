"""Northwestern Polytechnical University, Engineering Practice Training Center.
Create the editable scene with:
    node modeling/north-base.mjs
    blender --background --factory-startup --python modeling/north-workshop.py -- --glb --preview
The context is a copy of the game's own geometry. Only new details are packed
back to the game. Distances are local plan units, 0.68 m, X east/Y up/Z south.
Sources are listed in qa/real-north/evidence.md. No reference photos embedded.
"""
import sys, os
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import studio_mesh as studio
from studio_mesh import *
QA=ROOT/'qa'/'real-north'/'workshop'
meta=json.loads((QA/'info.json').read_text())
assert meta['origin']==[431,0,550]
scene.render.resolution_x=1480
scene.render.resolution_y=1792
scene.world.color=(.53,.63,.77)
scene['origin_xz']=[431,550]
scene['basis']='2025 校方总图、门厅与转角照片、西北向航拍。北部厂房和南侧教学楼分开建模。遮挡部分按比例拟合。'
context=layer('01  工训院 | 三跨厂房、两院及南侧教学楼')
tower=layer('02  南端 | 玻璃楼梯间与悬挑天井')
east=layer('03  东端 | 狭缝采光与疏散平台')
letters=layer('04  转角 | 立体字与背栓')
entry=layer('05  门厅 | 灯带、格栅与玻璃')
roof=layer('06  车间 | 采光带与檐边')
study=layer('07  实景机位 | 东南和西北')
studio.study=study

def mesh_object(name,p,ix,col):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(p.tolist(),[],ix.tolist())
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    col.objects.link(ob)
    return mesh
def points(game):
    return game[:,[0,2,1]]*np.array([1,-1,1],dtype=np.float32)
def srgb(a):
    return np.round(255*np.clip(np.where(a<.0031308,12.92*a,1.055*a**(1./2.4)-.055),0,1)).astype(np.uint8)
def import_context():
    # Keep matched vertices shared inside each base object. These objects
    # remain editable and export to the standalone GLB only.
    a=np.fromfile(QA/'context.bin',dtype='<f4').reshape(-1,3,10)
    assert len(a)==meta['triangles']
    p=points(a.reshape(-1,10))
    color=srgb(a[:,0,6:9])
    surface=a[:,0,9].round().astype(np.int32)
    for j,usage in [(0,'外墙'),(1,'玻璃'),(2,'金属收口'),(3,'绿地'),(4,'庭院'),
                    (5,'绿篱'),(6,'铝镁屋面'),(7,'嵌缝与背板'),(8,'侧窗')]:
        take=np.where(surface==j)[0]
        if not len(take):continue
        coords,ix=np.unique(p.reshape(-1,3,3)[take].reshape(-1,3),axis=0,return_inverse=True)
        mesh=mesh_object('外壳 | '+usage,coords,ix.reshape(-1,3),context)
        colors,indices=np.unique(color[take],axis=0,return_inverse=True)
        for c in colors:
            name=c.tobytes().hex()
            rough=.21 if j in (1,8)else .42 if j in (2,6)else .73
            metal=.24 if j in (2,6) else .09 if j in (1,8)else 0
            mesh.materials.append(material(usage+' | '+name,name,j,rough,metal))
        mesh.polygons.foreach_set('material_index',indices.astype(np.int32).ravel())
        mesh.validate()
    assert int(surface.max())<=8
    for k in range(meta['layers']):
        label='原有标识' if k==0 else '原有窗扇'
        a=np.fromfile(QA/('overlay%d.bin'%k),dtype='<f4').reshape(-1,8)
        m=mesh_object(label,points(a),np.arange(len(a)).reshape(-1,3),context)
        uv=m.uv_layers.new(name='UVMap')
        uv.data.foreach_set('uv',a[:,3:5].copy().ravel())
        tex=bpy.data.images.load(str(QA/('overlay%d.png'%k)))
        tex.name='程序生成 | '+label
        tex.pack()
        mx=material(label,'7194a7',1,.24,.12)
        nt=mx.node_tree;image=nt.nodes.new('ShaderNodeTexImage');image.image=tex
        image.location=(-450,350);shader=nt.nodes.get('Principled BSDF')
        nt.links.new(image.outputs['Color'],shader.inputs['Base Color'])
        nt.links.new(image.outputs['Alpha'],shader.inputs['Alpha'])
        mx.surface_render_method='DITHERED'
        m.materials.append(mx)
import_context()

tile=material('暖灰面砖','aea394',0)
shade_tile=material('灰褐面砖侧壁','8f8988',7)
point=material('灰砖勾缝','797672',7)
sign_tile=material('暖灰招牌面砖','b5aa99',7)
warm_joint=material('招牌勾缝','998e81',7)
ash=material('暖灰背阴面砖','a2988c',0)
jamb=material('阴影收边','746d63',7)
top=material('女儿墙压顶','d7d2c4',2,.44,.13)
alum=material('银灰铝框','adb5b4',2,.26,.53)
rail=material('不锈钢栏杆','c3cbca',2,.29,.67)
dark=material('窗内阴影','18282d',7)
rubber=material('玻璃胶条','2c3638',7)
black=material('深灰框','414c4d',2,.43,.39)
shutter=material('碳灰格栅','657071',2,.43,.34)
glass=[material('玻璃 | '+str(i),c,1,.19,.2)for i,c in enumerate(
    ['476173','425964','425e70','3c5158','4b6270','475f68'])]
hall=material('楼梯间玻璃','354b54',1,.19,.19)
return_light=material('背面辅光','82918d',2,.49,.22)
side=material('窗侧墙砖','b9afa0',0)
blue=material('招牌 | 蓝灰烤漆','425b80',2,.34,.28)
blue_edge=material('招牌 | 侧边','1d3557',2,.38,.32)
strap=material('防撞带 | 蓝','1f578a',7)
strap_white=material('防撞带 | 白','cdd3cc',7)
lamp=material('筒灯 | 罩','f0e6cb',7,.28)
led=material('门厅 | 红色点阵','ec6742',7,.32)
for m,rgb,power in [(lamp,(1,.89,.64,1),.48),(led,(1,.136,.055,1),.85)]:
    node=m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Emission Color'].default_value=rgb
    node.inputs['Emission Strength'].default_value=power

# The top-left box is a two-row, four-bay glass lantern. The photographed
# crown is open down its middle and the support columns do not span the void.
box(side,41.11,23.17,66.08,6.87,7.11,3.34)
box(ash,46.62,15.19,66.32,4.22,20.15,1.84)
box(sign_tile,50.35,15.89,67.92,3.69,23.77,.31)
box(top,50.491,27.84,66.83,3.941,.14,2.63)
box(top,41.12,26.72,66.33,7.05,.21,3.24)
for x in (38.01,44.08):
    for z in (62.03,67.55):
        box(tile,x,28.58,z,.48,4.08,.45)
        box(top,x,30.41,z,.64,.28,.61)
for x in (38.51,43.69):
    box(top,x,30.53,64.74,1.52,.49,6.51)
for z in (61.97,67.5):
    box(top,41.12,30.53,z,3.69,.49,.94)
box(top,41.12,30.53,64.86,3.69,.39,.47)
box(jamb,38.93,19.44,67.83,11.49,.22,.52)
box(top,38.93,19.59,67.84,11.53,.185,.57)
box(tile,46.53,19.46,67.81,3.97,.31,1.28)
done(tower,'工训院 | 双排窗塔与顶层天井',.047,335)
box(dark,41.12,23.17,67.80,6.52,6.66,.17)
for i in range(4):
    for j in range(2):
        box(glass[(i+j)%6],38.73+1.59*i,21.55+j*3.22,67.93,1.54,3.16,.057)
for i in range(5):
    box(alum,37.94+1.59*i,23.17,67.987,.102,6.67,.125)
for j in range(3):
    box(alum,41.12,19.94+j*3.22,67.987,6.45,.103,.125)
for i in range(5):
    y=7.23+4.39*i
    box(jamb,46.42,y,67.318,2.78,4.17,.21)
    box(dark,46.44,y,67.428,2.39,4.12,.087)
    box(hall,46.42,y,67.493,2.23,3.87,.064)
    box(shutter,46.42,y+.89,67.53,2.31,.087,.102)
    for x in (45.24,47.59):
        box(alum,x,y,67.53,.067,4.15,.093)
for x in (44.47,48.39):
    box(jamb,x,16.1,67.821,.061,21.44,.188)
    for k in range(4):
        box(ash,x+.042,7.38+4.83*k,67.92,.122,4.78,.147)
# Slender lightning rod and a short screen support on the south parapet.
post(alum,31.81,65.12,19.474,22.972,.089,8)
post(alum,31.81,65.12,22.972,24.122,.041,8)
beam(shutter,(30.47,19.595,65.25),(31.81,21.981,65.12),.043,.043)
box(ash,31.69,21.033,65.29,.36,1.179,.135)
done(tower,'工训院 | 玻璃灯笼与进深竖窗',0,223)

# The orthogonal eastern face is visible in profile beside the lettering.
# Recessed windows are cut into the face course by course. A narrow area
# behind the railings is held back, separate from the front of each slab.
X0,X1=52.195,52.431
z0,z1=47.51,68.075
for r,centers in enumerate([[61.65,53.65],[64.87,56.64],[61.72,55.12],[57.74]]):
    base=5.03+r*5.55
    low=base+.47
    high=base+4.59
    for a,b in [(base,low),(high,base+5.55)]:
        box(shade_tile,(X0+X1)/2,(a+b)*.5,(z0+z1)/2,X1-X0,b-a,z1-z0)
    last=z0
    for z in sorted(centers):
        mi,ma=z-.39,z+.39
        box(shade_tile,(X0+X1)/2,(low+high)/2,(last+mi)/2,X1-X0,high-low,mi-last)
        box(jamb,X0+.033,(low+high)/2,z,.065,high-low,.777)
        box(dark,X0+.079,(low+high)/2,z,.036,high-low-.06,.711)
        box(hall,X0+.1,(low+high)/2,z,.029,high-low-.17,.596)
        box(alum,X0+.13,low+.057,z,.273,.074,.748)
        last=ma
    box(shade_tile,(X0+X1)/2,(low+high)/2,(last+z1)/2,X1-X0,high-low,z1-last)
box(shade_tile,52.311,27.51,54.57,.237,.566,27.03)
box(top,52.28,27.821,54.57,.34,.092,27.16)
box(shade_tile,52.22,16.21,40.21,.38,22.59,2.40)
box(ash,52.21,16.02,44.416,.374,22.17,6.46)
box(shade_tile,54.16,15.06,41.42,4.44,20.69,.52)
box(shade_tile,54.09,25.46,44.63,4.68,.991,6.58)
box(jamb,54.1,24.983,44.63,4.12,.096,6.13)
box(top,54.14,25.986,44.62,4.67,.117,6.57)
for i in range(4):
    y=5.15+4.979*i
    box(tile,54.19,y,44.59,4.52,.638,6.47)
    box(ash,54.1,y-.348,44.27,4.14,.204,5.37)
    box(jamb,54.11,y+.349,44.49,4.42,.093,6.21)
    box(top,54.14,y+.415,44.56,4.53,.095,6.41)
done(east,'工训院 | 错位采光缝与疏散平台',0,330)

# Fine straight courses visible on the upright sign and return wall.
# Group each joint into a single strip, clipped at the actual slits.
for i in range(116):
    y=5.13+.193*i
    face(warm_joint,(48.54,68.088),(52.181,68.088),y,y+.012)
    if y>=27.22:continue
    runs=[47.53]
    for r,centers in enumerate([[61.65,53.65],[64.87,56.64],[61.72,55.12],[57.74]]):
        if 5.50+r*5.55<y<9.62+r*5.55:
            for z in sorted(centers):
                runs.extend((z-.394,z+.394))
    runs.append(68.06)
    for lo,hi in zip(runs[::2],runs[1::2]):
        face(point,(52.442,hi),(52.442,lo),y,y+.011)
for j in range(9):
    x=48.67+j*.412
    face(warm_joint,(x,68.09),(x+.013,68.09),5.07,27.576)
for j in range(50):
    z=47.588+j*.412
    ys=[5.07]
    for r,centers in enumerate([[61.65,53.65],[64.87,56.64],[61.72,55.12],[57.74]]):
        if min(abs(z-t)for t in centers)<.401:
            ys.extend((5.49+r*5.55,9.63+r*5.55))
    ys.append(27.219)
    for lo,hi in zip(ys[::2],ys[1::2]):
        face(point,(52.445,z+.012),(52.445,z),lo,hi)
done(east,'工训院 | 竖字墙面与侧墙砖缝',0,78)

for i in range(4):
    y=5.15+4.979*i
    box(dark,52.432,y+2.24,44.68,.169,3.82,4.31)
    box(hall,52.53,y+2.24,44.68,.077,3.68,4.17)
    for j in range(4):
        box(black,52.58,y+2.24,42.61+1.38*j,.102,3.81,.079)
    for h in (.49,3.28,4.055):
        box(black,52.58,y+h,44.68,.105,.079,4.23)
    for z in (43.83,44.16):
        box(rail,52.67,y+1.816,z,.061,.815,.045)
    for h in (.604,.846,1.093,1.332,1.583,1.856):
        w=.091 if h>1.85 else .052
        box(rail,56.245,y+h,44.698,w,w,5.96)
        box(rail,54.384,y+h,47.673,3.82,w,w)
    for x,z in [(56.245,41.76),(56.245,43.74),(56.245,45.73),(56.245,47.673),(54.31,47.673),(52.54,47.673)]:
        box(alum,x,y+1.119,z,.092,1.55,.091)
        box(black,x,y+.515,z,.147,.143,.148)
done(east,'工训院 | 六道护栏与楼层玻璃门',0,145)

# Outline text is converted to triangles once. No system font files are
# embedded. Work in normalized individual glyph bounds, keep natural width.
win_fonts=Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts'
font=bpy.data.fonts.load(str(win_fonts/'simhei.ttf'))
bold=bpy.data.fonts.load(str(win_fonts/'msyhbd.ttc'))
def inscription(ch,x,y,z,width,height,depth,front,edge=None):
    curve=bpy.data.curves.new('排字','FONT')
    curve.body=ch
    curve.font=bold if depth else font
    curve.resolution_u=2
    curve.extrude=.12 if depth else 0
    curve.fill_mode='BOTH' if depth else 'FRONT'
    ob=bpy.data.objects.new('排字',curve)
    letters.objects.link(ob)
    bpy.context.view_layer.update()
    e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    m=e.to_mesh()
    m.calc_loop_triangles()
    coords=np.array([v.co[:] for v in m.vertices])
    assert len(coords),ch
    lo=coords.min(axis=0);hi=coords.max(axis=0)
    extent=hi-lo;extent[extent<.0001]=1
    coords=(coords-lo)/extent
    coords=coords*np.array([width,height,depth])+np.array([x-width/2,y-height/2,z])
    # Reindex only used vertices per face group.
    groups=[[],[]]
    for t in m.loop_triangles:
        groups[int(depth>0 and t.normal.z<.8)].append(tuple(t.vertices))
    for faces,mat in zip(groups,[front,edge]):
        if not faces:continue
        group,ix=np.unique(np.array(faces).reshape(-1),return_inverse=True)
        batch.emit(mat,coords[group].tolist(),ix.astype(int).reshape(-1,3).tolist())
    e.to_mesh_clear()
    bpy.data.objects.remove(ob,do_unlink=True)
    bpy.data.curves.remove(curve)
for i,ch in enumerate('工程实践训练中心'):
    y=25.08-i*2.229
    h=[1.54,1.84,1.87,1.86,1.79,1.89,1.87,1.66][i]
    w=[2.11,2.15,1.99,2.15,1.96,2.16,1.91,2.09][i]
    for dx in (-.49,.46):
        box(black,50.46+dx,y,68.156,.089,1.02,.166)
    inscription(ch,50.49,y,68.22,w*1.076,h,.223,blue,blue_edge)
done(letters,'工训院 | 蓝色立体楼名及背栓',0,315)
bpy.data.fonts.remove(bold)

# Entrance photograph shows an LED message, not a fixed fascia. The
# three downlights are set back in the soffit. The plaque headers seen
# edge-on are too small to transcribe and have deliberately been left blank.
board=material('点阵屏 | 深色玻璃','1c1619',7,.36)
navy=material('铭牌底','283e68',2,.42,.31)
frost=material('铭牌头','ced8dc',2,.41,.22)
stone=material('台阶 | 烧毛花岗岩','b5b5b0',4,.73,0)
box(black,32.24,3.53,67.124,11.87,1.053,.291)
box(board,32.24,3.53,67.28,11.77,.97,.045)
for k in range(96):
    for y in (3.121,3.946):
        x=26.513+k*.12055
        quad(led,(x-.019,y-.014,67.315),(x+.019,y-.014,67.315),
             (x+.019,y+.016,67.315),(x-.019,y+.016,67.315))
for x in (26.513,37.967):
    for k in range(7):
        y=3.222+k*.103
        quad(led,(x-.019,y-.018,67.315),(x+.019,y-.018,67.315),
             (x+.019,y+.018,67.315),(x-.019,y+.018,67.315))
for i,ch in enumerate('工程实践训练中心欢迎您!'):
    width=.616 if i!=11 else .081
    inscription(ch,28.431+.704*i,3.54,67.319,width,.611,0,led)
for i in range(8):
    y=3.274+.076*i
    quad(board,(28,y-.008,67.325),(36.51,y-.008,67.325),
         (36.51,y+.008,67.325),(28,y+.008,67.325))
done(entry,'工训院 | 门厅点阵欢迎牌',0,106)
bpy.data.fonts.remove(font)
for x in (26.92,32.17,37.53):
    post(black,x,68.41,3.947,4.035,.528,24)
    post(alum,x,68.41,3.927,3.967,.514,24)
    post(lamp,x,68.41,3.875,3.939,.435,24)
box(rubber,39.72,2.179,67.07,3.61,3.65,.167)
for k in range(19):
    x=38.071+k*.183
    box(shutter,x,2.179,67.21,.123,3.654,.229)
for i in range(3):
    for j in range(2):
        x=38.512+1.037*i
        y=2.137+j*.743
        box(black,x,y,67.374,.995,.641,.084)
        box(navy,x,y-.117,67.427,.932,.352,.048)
        box(frost,x,y+.171,67.428,.932,.225,.048)
for x in (25.83,41.441):
    box(shutter,x,2.155,67.05,.074,3.689,.122)
for x in (26.011,41.57,51.59):
    box(jamb,x,2.008,71.83,.074,3.81,.064)
for x in (26.15,41.25,51.24):
    box(jamb,x,.42,71.32,1.031,.58,1.03)
    box(top,x,.731,71.32,1.048,.079,1.055)
for y,z,h in [(.372,69.991,.057),(.265,70.504,.059),(.173,70.952,.081)]:
    box(stone,32.242,y,z,11.14,h,.329)
    for dz in (-.026,.033,.087):
        box(black,32.242,y+h*.51,z+dz,11.11,.012,.019)
done(entry,'工训院 | 门厅顶灯、立槽板与铭牌',0,93)

# The strip to the right of the entrance is the east return, not a second
# south-facing row of doors. The visible blue and white bands stop short
# of the joint between each pane.
box(rubber,31.94,2.171,66.89,16.98,3.581,.087)
for i in range(10):
    x=24.315+i*1.694
    box(hall if i in (3,4,5,6)else glass[3],x,2.18,66.968,1.619,3.419,.06)
for i in range(11):
    box(black,23.468+1.694*i,2.178,67.003,.101,3.672,.112)
for h in (.483,2.788,3.828):
    box(black,31.94,h,67.009,17.07,.11,.115)
for i in range(3,7):
    x=24.315+i*1.694
    for s in (-1,1):
        box(rubber,x+s*.758,1.633,67.055,.069,2.157,.083)
    box(shutter,x,.617,67.074,1.52,.139,.079)
    box(shutter,x,2.688,67.071,1.531,.067,.074)
    handle_x=x+.593*(1 if i%2 else -1)
    box(alum,handle_x,1.54,67.22,.059,.764,.054)
    for y in (1.193,1.887):
        box(rail,handle_x,y,67.143,.049,.052,.159)
    box(shutter,x,2.881,67.098,.216,.101,.123)
for x,z,w,n in [(31.94,67.107,16.94,10),(46.98,67.058,8.17,5)]:
    for i in range(n):
        a=x+w*((i+.5)/n-.5)
        if 37.8<a<42.7 or n==10 and 3<=i<=6:continue
        box(strap_white if i%4==2 else strap,a,1.341,z,w/n-.161,.163,.037)
box(tile,52.264,2.108,65.03,.49,4.142,3.72)
box(tile,52.31,2.115,44.592,.527,4.202,6.871)
box(dark,52.273,2.213,55.578,.467,3.591,15.758)
for i in range(10):
    z=48.586+i*1.553
    box(hall if i%3 else glass[3],52.517,2.214,z,.075,3.402,1.474)
    box(strap_white if i%4==2 else strap,52.59,1.328,z,.047,.182,1.328)
for i in range(11):
    box(black,52.609,2.206,47.816+i*1.553,.117,3.54,.081)
box(alum,52.619,.456,55.555,.361,.144,15.822)
box(black,52.62,3.604,55.555,.11,.081,15.822)
box(ash,52.289,2.182,67.277,.492,4.137,1.663)
for i in range(18):
    x=17.52+i*2.209
    box(jamb,x,4.434,72.131,.023,.783,.035)
for i in range(14):
    z=42.138+i*2.215
    box(jamb,56.432,4.412,z,.037,.785,.021)
box(top,36.553,4.072,72.137,39.738,.086,.089)
box(top,56.459,4.072,56.504,.093,.086,31.288)
done(entry,'工训院 | 转角玻璃与防撞带',0,162)

# The three visible industrial roofs curve over a high-light band. End
# flashing and the raised truss seen indoors terminate at the same edge.
zinc=material('铝板翻边','a1b8bf',6,.4,.31)
railshade=material('收边暗部','566b72',2,.45,.32)
for x,z,y,w,d,rise in [(0,-56,24.54,104.96,20.57,2.48),
                        (0,1,21.56,104.88,20.44,2.71),
                        (0,56,24.47,104.96,20.54,2.21)]:
    def arc(u):
        return y+rise*(1-u*u)
    for f in (-1,1):
        u=x+f*(w*.5+.09)
        for i in range(16):
            a,b=i/8-1,(i+1)/8-1
            for m,h,t in [(zinc,.041,.191),(railshade,-.178,.207)]:
                beam(m,(u,arc(a)+h,z+d*.5*a),(u,arc(b)+h,z+d*.5*b),t,.329)
        t=z+f*(d*.5+.067)
        box(zinc,x,y-.454,t,w,.098,.596)
        box(alum,x,y-.312,t+.306*f,w,.347,.061)
        for i in range(round(w/5.2)):
            p=x-w/2+(i+.5)*5.2
            if p<x+w/2:
                box(railshade,p,y-.442,t,.123,.171,.654)
    if z==1:
        for side in (-1,1):
            u=x+side*(w/2+.301)
            box(railshade,u,y-.474,z,.271,1.05,d-.437)
            for k in range(12):
                zz=z+(k-5.5)*(d-.71)/12
                box(hall,u+.163*side,y-.435,zz,.093,.791,1.551)
                beam(zinc,(u+.21*side,y-.852,zz-.767),(u+.21*side,y-.063,zz+.767),.063,.119)
            box(zinc,u+.222*side,y-.953,z,.31,.161,d-.535)
done(roof,'工训院 | 三跨弧顶泛水与高侧采光',0,255)
# The roof mesh is local to the northern plant at (437,468). All other
# packed meshes are relative to the south teaching corner at (431,550).
# pack() exports local mesh coordinates. The editor keeps the placement,
# and northern.js attaches the roof batch to the matching plant.
objects[-1].location=v((6,0,-82))

# Use a perspective close to the public reference. Secondary cameras are
# provided for inspecting the overall editable structure and the entrance.
camera('西北向 | 三跨屋架',(-139,115,-231),(5,10,-63),32)
camera('南楼 | 独立北翼与错层屋面',(-102,47,1),(0,14,50),34)
camera('门厅 | 首层檐下',(32.12,2.07,77.924),(32.31,2.314,67.15),20)
camera('街角 | 玻璃楼梯灯笼',(74.68,20.18,98.79),(43.14,19.75,63.39),45)
label='工程实践训练中心'
focus=(50.12,10.41,66.16)
scene.camera=camera('东南转角 | 实拍方向',(78.91,3.45,108.81),focus,43.86)
sun_data=bpy.data.lights.new('午后天光','SUN')
sun_data.energy=3.48
sun_data.angle=.069
sun_data.color=(1,.91,.79)
sun=bpy.data.objects.new('午后天光',sun_data);study.objects.link(sun)
sun.location=(-22,-98,113)
sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
scene.world.use_nodes=True
nt=scene.world.node_tree
bg=nt.nodes.get('Background')
coord=nt.nodes.new('ShaderNodeTexCoord');coord.location=(-940,104)
xyz=nt.nodes.new('ShaderNodeSeparateXYZ');xyz.location=(-746,104)
level=nt.nodes.new('ShaderNodeMapRange');level.location=(-573,93)
level.inputs['From Min'].default_value=-.75
level.inputs['From Max'].default_value=.37
ramp=nt.nodes.new('ShaderNodeValToRGB');ramp.location=(-333,114)
ramp.color_ramp.elements[0].color=(.26,.48,.77,1)
ramp.color_ramp.elements[1].color=(.89,.88,.84,1)
ramp.color_ramp.elements.new(.624).color=(.83,.88,.985,1)
nt.links.new(coord.outputs['Normal'],xyz.inputs[0])
nt.links.new(xyz.outputs['Z'],level.inputs[0])
nt.links.new(level.outputs[0],ramp.inputs[0])
nt.links.new(ramp.outputs[0],bg.inputs['Color'])
bg.inputs['Strength'].default_value=.815
# A neutral grassy matte catches contact shadows in the beauty render.
# It is omitted from the game asset and the standalone building GLB.
matte=mesh_object('展示用草色底面 | 不导出',
    np.array([[-300,-300,-.055],[300,-300,-.055],[300,300,-.055],[-300,300,-.055]]),
    np.array([[0,1,2,3]]),study)
green=material('展示用草地','729253',3,.94,0)
matte.materials.append(green)
matte_ob=next(o for o in study.objects if o.data==matte)
nt=green.node_tree
coord=nt.nodes.new('ShaderNodeTexCoord');coord.location=(-884,132)
noise=nt.nodes.new('ShaderNodeTexNoise');noise.location=(-680,132)
noise.inputs['Scale'].default_value=4.77
noise.inputs['Detail'].default_value=5
ramp=nt.nodes.new('ShaderNodeValToRGB');ramp.location=(-412,144)
ramp.color_ramp.elements[0].color=(.072,.121,.044,1)
ramp.color_ramp.elements[1].color=(.322,.404,.093,1)
nt.links.new(coord.outputs['Object'],noise.inputs['Vector'])
nt.links.new(noise.outputs['Fac'],ramp.inputs[0])
nt.links.new(ramp.outputs[0],nt.nodes.get('Principled BSDF').inputs['Base Color'])
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type!='VIEW_3D':continue
        space=area.spaces.active
        space.clip_end=3600
        space.region_3d.view_distance=86
        space.region_3d.view_location=Vector(v(focus))
        space.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
        space.overlay.show_floor=False;space.overlay.show_extras=False
        space.shading.color_type='MATERIAL'
        space.shading.show_cavity=True
        space.shading.cavity_type='BOTH'
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(STUDIO/(label+'.blend')),compress=True)
pack('real-north-workshop',.003)
from north_cleanup import compact
compact(ROOT/'src'/'real-north-workshop-mesh.json')
if '--glb' in sys.argv:
    for o in scene.objects:
        o.select_set(o.type=='MESH' and o!=matte_ob)
    bpy.ops.export_scene.gltf(filepath=str(STUDIO/(label+'.glb')),export_format='GLB',
        export_apply=True,export_yup=True,export_cameras=False,export_lights=False,use_selection=True)
if '--preview' in sys.argv:
    scene.cycles.samples=14
    scene.render.resolution_x=1220
    scene.render.resolution_y=1628
    scene.render.resolution_percentage=100
    scene.render.filepath=str(STUDIO/(label+'建模预览.png'))
    bpy.ops.render.render(write_still=True)
