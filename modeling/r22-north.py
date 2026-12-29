"""北区四类构件，Blender 4.5.9
入口框件按星天苑 C、D 的公开近照作同型估计。云天苑 C 南翼按馆北航拍复核。
施工设施按星天苑施工检查图还原可见部分。体育中心按原有模型节点收边。
局部轴均用 X 向画面右，Y 向上，Z 向外。原点位置见 src/round22-north.js。
"""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).parent.resolve()))
import studio_mesh as sm
from studio_mesh import *
from north_cleanup import compact
sm.STUDIO=ROOT/'美术工程'/'2.2北区'
sm.STUDIO.mkdir(exist_ok=True)
sm.study=layer('00 · 摄影与日照')
scene.render.resolution_x=1900
scene.render.resolution_y=1240
scene.unit_settings.scale_length=.68
gate=layer('01 · 连楼六扇门与上悬窗')
apron=layer('02 · 石材收口与坡道不锈钢扶手')
suite=layer('03 · 云天苑 E 座凸窗及管线')
split=layer('04 · 云天苑 C 座错层外廊')
site=layer('05 · 星天苑三排脚手及施工设施')
lab=layer('06 · 游泳池西侧实验中心门廊')
# The exploded layout below only affects the editable scene. The game
# uses the same mesh with independent door, balcony and site transforms.
placements={'门厅':(0,0,0),'台阶':(0,0,0),'坡廊':(0,0,0),'套北':(-28,0,-17),'套南':(-28,0,-17),
'廊北':(4,0,-27),'廊南':(4,0,-27),'工架':(-16,0,-1),'工棚':(-14,0,5.4),'工炮':(-20.1,0,5.8),
'实验':(15,0,3.82),'门檐':(15,0,-7.92)}
def emit(col,key,title,lod,bevel=0.):
    done(col,key+' · '+title,bevel,lod)
    ob=objects[-1]
    x,y,z=placements[key]
    ob.location=v((x,y,z))
    ob['campus_component']=key
    ob['game_axis']='X right / Y up / Z out'
    return ob

def mat(s,c,f=2,rough=.44,metal=.23):
    return material(s,c,f,rough,metal)
def plane(m,x,y,z,w,h):
    face(m,(x-w*.5,z),(x+w*.5,z),y-h*.5,y+h*.5)
def panel(m,x,y,z,w,h,thick):
    # Only omit the hidden contact face of a fitted frame.
    a=x-w*.5;b=a+w;t=y-h*.5;u=t+h;q=z-thick*.5;r=q+thick
    vs=[(a,t,r),(b,t,r),(b,u,r),(a,u,r),(a,t,q),(b,t,q),(b,u,q),(a,u,q)]
    batch.emit(m,vs,[(0,1,2,3),(0,3,7,4),(1,5,6,2),(0,4,5,1),(3,2,6,7)])
def tube(m,a,b,diam=.071,n=7,cap=True):
    a,b=Vector(a),Vector(b)
    u=(b-a).normalized()
    h=Vector((1,0,0) if abs(u.y)>.92 else (0,1,0))
    i=u.cross(h).normalized()*diam*.5
    j=u.cross(i)
    pts=[p+i*cos(k*2*pi/n)+j*sin(k*2*pi/n) for p in [a,b] for k in range(n)]
    sides=[(k,(k+1)%n,n+(k+1)%n,n+k) for k in range(n)]
    if cap:sides.extend([tuple(range(n-1,-1,-1)),tuple(range(n,2*n))])
    batch.emit(m,pts,sides)
def rim(m,center,radius,diam,n=16,axis=2):
    x,y,z=center
    def node(a):
        c,s=radius*cos(a),radius*sin(a)
        return (x+c,y+s,z) if axis==2 else (x,y+c,z+s)
    for k in range(n):tube(m,node(2*pi*k/n),node(2*pi*(k+1)/n),diam,5,False)
def fold(m,ps,diam=.055,n=6):
    for a,b in zip(ps,ps[1:]):tube(m,a,b,diam,n,False)
def angle(m,x,y,z,w,h,d,t=.055):
    box(m,x,y+h*.5,z,w,h,t)
    box(m,x,y,z+d*.5,w,t,d)

# Dark contact and rubber are deliberate separate materials, not duplicate coincident glass.
rubber=mat('密封压条','282F33',7,.81,.03)
shadow=mat('凹槽消光','242B2D',7,.84,0)
joint=mat('分缝水泥','837C72',7,.86,0)
steel=mat('拉丝不锈钢','AAB5B4',2,.29,.61)
glint=mat('迎光金属边','D9DBD1',2,.31,.52)
bronze=mat('发纹铜板','BC9C66',2,.34,.54)
brass=mat('铜板暗边','8E7448',2,.46,.47)
warm=mat('旧暖白铝型材','E3E1D3',2,.48,.16)
china=mat('薄白面漆','F4F3E8',2,.36,.12)
cold=mat('灰银阳极面','A5A59C',2,.36,.35)
iron=mat('暗钢','5C6869',2,.48,.42)
grey=mat('水泥背板','848179',0,.91,.02)
granite=mat('灰花岗石','BFBBAE',4,.84,.02)
marble=mat('浅米色板材','D5C9B6',0,.76,.01)
floor=mat('台阶石材','ABA89E',4,.83,.01)
glass=mat('门玻璃反光','2B4147',1,.18,.27)
greyGlass=mat('玻璃侧反','42595B',1,.21,.34)
blueGlass=mat('廊窗天光','42596C',1,.23,.24)
lightGlass=mat('上悬窗反光','65828B',1,.2,.32)
blackGlass=mat('逆光深玻','1F3239',1,.26,.16)
signal=mat('门禁指示','639173',7,.63,.01)
ink=mat('黄铜压印','765D32',2,.49,.29)
powder=mat('粉末蓝板','497E9E',2,.46,.13)
blueDark=mat('蓝框内侧','3B6076',2,.52,.22)
def label(m,txt,x,y,z,width):
    # Convert the four small brass letters to editable contours once,
    # without packaging the font file or a photographed nameplate.
    curve=bpy.data.curves.new('字样','FONT')
    curve.body=txt;curve.align_x='CENTER';curve.align_y='CENTER'
    font_file=Path('C:/Windows/Fonts/simhei.ttf')
    if not font_file.is_file():raise FileNotFoundError(font_file)
    curve.font=bpy.data.fonts.get('SimHei') or bpy.data.fonts.load(str(font_file),check_existing=True)
    curve.resolution_u=3
    temp=bpy.data.objects.new('金属字样',curve);sm.study.objects.link(temp)
    bpy.context.view_layer.update()
    ob=temp.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mesh=ob.to_mesh();mesh.calc_loop_triangles()
    vs=[vert.co for vert in mesh.vertices]
    if len(vs)<16:raise ValueError('Unrecognised glyph')
    size=width/(max(p.x for p in vs)-min(p.x for p in vs))
    coords=[(x+p.x*size,y+p.y*size,z)for p in vs]
    faces=[]
    for tri in mesh.loop_triangles:
        vv=list(tri.vertices)
        if tri.normal.z<0:vv.reverse()
        faces.append(tuple(vv))
    batch.emit(m,coords,faces)
    ob.to_mesh_clear()
    bpy.data.objects.remove(temp,do_unlink=True)
    bpy.data.curves.remove(curve)

# The C file shows a six-leaf lower door line. Every leaf has a centre
# muntin, two separate glazing rows, dark seals and a deeper foot rail.
# The door plane stays closed because the hall is not traversable.
pitch=1.659
stiles=[(i-3)*pitch for i in range(7)]
def vestibule():
    panel(shadow,0,3.125,.618,10.028,3.933,.066)
    for i in range(6):
        x=stiles[i]+pitch*.5
        panel(greyGlass if i in (0,4) else glass,x,4.613,.667,1.577,.697,.042)
        panel(blackGlass if i in (2,3) else glass,x,2.637,.673,1.531,2.763,.033)
        for t in (-1,1):
            plane(greyGlass if (i+t)%5==3 else (blackGlass if i in (2,3) else glass),x+.333*t,3.298,.698,.525,1.052)
            plane(blackGlass,x+.333*t,2.023,.698,.521,.949)
    emit(gate,'门厅','六席内凹玻璃及亮窗',147)
    for i,x in enumerate(stiles):
        panel(warm,x,4.57,.723,.102,.911,.115)
        panel(cold,x,2.664,.738,.074,3.063,.128)
        for t in (-1,1):
            if i==6 and t==1 or i==0 and t==-1:continue
            panel(warm,x+t*.135,2.667,.77,.203,2.994,.114)
            panel(china,x+t*.214,2.662,.83,.031,2.982,.023)
    for x in (-4.1475,-2.4885,-.8295,.8295,2.4885,4.1475):
        panel(warm,x,2.665,.773,.118,2.87,.108)
        panel(warm,x,1.376,.775,1.548,.381,.101)
        panel(warm,x,2.639,.783,1.548,.225,.096)
        panel(warm,x,3.962,.781,1.548,.241,.108)
        panel(steel,x,1.202,.846,1.534,.038,.069)
    for y,h,d in [(1.169,.053,.291),(4.139,.109,.177),(4.999,.097,.168)]:
        panel(warm,0,y,.738,10.051,h,d)
    emit(gate,'门厅','暖白铝合金门扇与中挺',139)
    for i,x in enumerate(stiles[:-1]):
        x+=pitch*.5
        sign=1 if i%2==0 else -1
        for side in (-1,1):
            panel(rubber,x+side*.58,2.669,.732,.026,2.382,.052)
        for y in (1.561,2.519,2.756,3.837):
            panel(rubber,x,y,.729,1.209,.021,.052)
        u=x+.686*sign
        post(glint,u,.965,2.265,3.002,.063,7)
        for h in (2.318,2.967):
            tube(steel,(u,h,.835),(u,h,.965),.063,7)
            panel(cold,u,h,.856,.108,.103,.038)
        for h in (1.59,3.674):
            panel(iron,x-sign*.789,h,.851,.071,.187,.047)
        if i in (2,3):
            panel(cold,x-sign*.46,4.111,.811,.512,.141,.143)
            beam(iron,(x-sign*.374,4.188,.875),(x+.169*sign,4.14,.952),.044,.046)
            beam(steel,(x+.169*sign,4.14,.952),(x+.24*sign,4.204,.832),.046,.049)
    panel(shadow,-1.763,2.91,.879,.157,.272,.069)
    panel(signal,-1.763,2.981,.918,.083,.036,.029)
    for u in (-2.43,2.43):
        panel(warm,u,5.017,.92,4.461,.143,.427)
        panel(iron,u,4.944,1.034,4.267,.036,.154)
    panel(rubber,0,5.046,.949,.211,.183,.265)
    tube(greyGlass,(0,5.028,1.065),(0,5.028,1.138),.127,10)
    emit(gate,'门厅','胶条、把手、闭门器与门禁',52)
    # Deep shadow and stone panel faces over the transom.
    panel(joint,0,5.543,1.192,10.254,.712,.05)
    for j in range(10):
        panel(marble if j%3 else granite,1.024*(j-4.5),5.553,1.235,.999,.695,.063)
    panel(iron,0,5.164,1.218,10.336,.065,.176)
    panel(cold,0,5.891,1.247,10.302,.059,.124)
    for sign in (-1,1):
        for x in [4.92,5.014]:
            panel(iron,x*sign,3.109,.976,.055,3.872,.362)
        for h in [1.524,2.638,4.128]:
            panel(warm,4.977*sign,h,.946,.159,.077,.424)
    emit(gate,'门厅','顶层挂板与内侧折边',101)
def sash():
    # The two adjacent C/D photographs show eight narrow frame bays at
    # the upper level. Separate projection hinges replace a flat grid.
    gap=1.219
    panel(shadow,0,7.623,.632,9.805,3.397,.065)
    for j in range(8):
        x=(j-3.5)*gap
        for k,(y,h) in enumerate([(6.454,.966),(7.709,1.419),(8.876,.712)]):
            light=k==1 and j in (1,3,4,7)
            panel(lightGlass if light else blueGlass,x,y,.672,gap-.083,h,.023)
        if j in (1,3,4,7):
            for t in (-1,1):
                panel(cold,x+t*.534,7.696,.754,.059,1.414,.114)
                panel(cold,x,7.69+t*.677,.755,1.092,.055,.116)
            panel(steel,x,7.082,.861,.227,.037,.134)
    for j in range(9):
        panel(warm,(j-4)*gap,7.612,.784,.079,3.358,.177)
    for h in (5.955,6.973,8.484,9.273):
        panel(warm,0,h,.796,9.864,.085,.182)
    for sign in (-1,1):
        panel(cold,sign*4.928,7.625,.884,.056,3.344,.389)
    emit(gate,'门厅','二层内退九挺与可开启小扇',124)
    # A surround hides the old generic three-bar placeholder. No award
    # title is attributed to a specific hall without its own photo.
    box(brass,6.044,5.141,1.024,1.38,.791,.538)
    box(brass,6.044,5.141,1.329,1.451,.848,.046)
    emit(gate,'门厅','铜牌托座与倒圆棱',72,.014)
    panel(bronze,6.044,5.141,1.361,1.381,.792,.031)
    label(ink,'学生公寓',6.044,5.135,1.384,1.074)
    emit(gate,'门厅','铜铭牌通用字样',42)
    for s in (-1,1):
        for t in (-1,1):
            tube(glint,(6.044+s*.629,5.141+t*.327,1.366),(6.044+s*.629,5.141+t*.327,1.412),.063,8)
    for s in (-1,1):
        for y in (10.054,13.883,17.694):
            panel(blueDark,4.536*s,y,1.124,.53,.438,.182)
            panel(powder,4.536*s,y,1.278,.39,.328,.095)
            for t in (-1,1):panel(iron,4.536*s+.127*t,y,1.345,.059,.063,.041)
        for x in [2.06,3.57]:
            for y in [10.276,13.791,17.444]:
                panel(blueDark,x*s,y,1.704,.299,.119,.077)
                panel(powder,x*s,y+.037,1.745,.284,.056,.042)
    emit(gate,'门厅','门牌包边与蓝色格栅节点',71)
vestibule()
sash()

def approach():
    # Six 0.191-unit high granite risers in the source. Keep the front
    # arris visible while breaking the long slabs at masonry joints.
    for s in (-1,1):
        x=s*5.747
        for k in range(3):
            panel(granite,x,1.038,1.754+k*1.283,.589,.103,1.25)
        for u,h in [(1.43,1.038),(4.41,1.038)]:
            post(iron,s*5.71,u,h,h+.101,.173,8)
            post(glint,s*5.71,u,h+.1,h+.144,.116,7)
    for k in range(6):
        h=(6-k)*.191;z=2.15+k*.467
        for j in range(5):
            x=-3.996+1.994*j+(.498 if k%2 else -.479)
            box(joint,x,h+.006,z,.016,.016,.408)
            plane(joint,x,h-.102,z+.248,.016,.141)
        panel(iron,0,h-.019,z+.13,10.84,.048,.046)
    emit(apron,'台阶','石板错缝、扶手底座与压顶',55)
    # The end of the straight handrail follows the stone cap down and
    # turns back onto the pedestal. No open cut tube ends over a step.
    for x in (-5.71,5.71):
        fold(glint,[(x,1.094,4.48),(x,1.839,4.48),(x,1.916,4.451),(x,1.975,4.367),(x,1.99,4.287),(x,2.055,1.419),(x,2.021,1.369)],.078,8)
        post(steel,x,3.122,1.081,2.002,.061,6)
        post(cold,x,3.122,1.039,1.14,.148,8)
        fold(steel,[(x,2.02,1.4),(x,2.02,1.304),(x,1.978,1.247),(x,1.121,1.247)],.079)
        fold(steel,[(x,1.241,3.56),(x,1.212,3.743),(x,1.168,3.814),(x,1.057,3.833)],.079)
    # C, D have mid-rails continuing down to the apron. Keep heights
    # relative to the inclined ramp instead of floating top rails.
    for x in (-6.69,-8.62):
        for k in range(5):
            z=1.21+2.027*k;y=1.22-.28*k
            post(steel,x,z,y-.03,y+.042,.164,8)
        for dy in (-.30,-.57):
            tube(steel,(x,2.07+dy,1.215),(x,.959+dy,9.31),.052,7)
        fold(glint,[(x,2.095,1.171),(x,2.089,1.074),(x,2.033,1.01),(x,1.962,.996),(x,1.637,.996),(x,1.534,1.038),(x,1.521,1.172)],.064)
        fold(glint,[(x,.962,9.298),(x,.932,9.568),(x,.861,9.63),(x,.69,9.63),(x,.652,9.529),(x,.658,9.323)],.064)
        for k in range(5):
            z=1.3+k*2.018
            tube(cold,(x,2.062-.28*k,z-.12),(x,2.069-.28*k,z-.064),.095,6)
    for x in (-8.76,-6.53):
        beam(granite,(x,1.265,1.089),(x,.163,9.704),.147,.156)
    beam(grey,(-6.238,1.11,1.127),(-6.238,.706,4.932),.282,.419)
    for i in range(5):
        z=1.67+i*1.73
        box(joint,-7.65,.706+.134*(5.39-z),z,2.029,.024,.026)
    emit(apron,'坡廊','双道中扶手、圆弯头与坡口包边',67)
approach()

def oriented(side,material,x,y,z,w,h,d):
    if side>0:panel(material,x,y,z,w,h,d)
    else:box(material,x,y,z,w,h,d)
def e_parts(side):
    key='套南' if side>0 else '套北'
    # Coordinates in the unscaled 111 x 57 suite template. No geometry
    # projects onto the pedestrian walkway at the outer gable.
    pitch=6.6;front=side*(28.5+6.57)
    for col in (4,8,12):
        x=-49.5+col*pitch
        z=front+side*3.74
        # Wrap the existing vertical downpipe and perform a dog-leg at
        # its foot. The elbow faces the inside of the service pier.
        fold(iron,[(x+1.63,1.055,z),(x+1.63,.754,z+side*.206),(x+1.63,.44,z+side*.206)],.159,7)
        box(cold,x+1.63,27.841,z,.266,.225,.241)
        for j in range(6):
            y=1.371+4.56*j
            box(steel,x+1.63,y,z,.241,.092,.224)
            if j:
                box(joint,x,y-1.048,z+side*.112,3.247,.044,.018)
        for s in (-1,1):box(cold,x+1.63+s*.162,.331,z,.072,.523,.083)
        box(iron,x+1.63,.235,z,.595,.079,.604)
        for i in range(5):box(steel,x+1.63+(i-2)*.099,.297,z,.047,.057,.522)
    for sideX in (-1,1):
        for j in range(6):
            y=.163+4.56*j
            x=sideX*56.95
            for t in (-1,1):
                z=side*28.5+1.31+t*2.969
                box(cold,x,y+1.497,z,.102,.546,.093)
                box(steel,x-sideX*.067,y+1.401,z,.254,.122,.164)
            box(iron,x-sideX*.085,y+4.013,side*28.5+1.31,.102,.158,6.069)
    emit(suite,key,'凸墙泄水及端阳台收口',112)
    for col in range(15):
        x=-49.5+pitch*(col+.5)
        width=1.83 if col%4==3 else 3.94
        z=front+side*.95
        for j in range(6):
            y=.163+4.56*j
            # Keep the punched windows of E distinct from the open
            # stacked galleries of C. Thin continuous drip profiles.
            box(iron,x,y+3.982,front+side*1.397,width+.291,.062,.068)
            box(steel,x,y+1.819,front+side*1.12,width+.078,.067,.102)
            if j>2:continue
            for t in [-1,1]:
                u=x+t*(width*.5-.108)
                box(iron,u,y+1.283,front+side*1.143,.051,1.102,.071)
                box(steel,u,y+.803,front+side*.991,.095,.082,.377)
            if j==0:
                box(cold,x,y+.619,z,width,.037,.253)
    emit(suite,key,'凸窗滴水条及防护栏回折',72)
for side in (-1,1):e_parts(side)

def c_parts(side):
    key='廊南' if side==1 else '廊北'
    d=29;w=88;dx=76/11;front=side*(d+6.57)
    splitX=6.5*dx-38
    shaft=splitX+dx*.188
    # H5 shows a deep, narrow vertical recess at the north-east corner
    # of the south wing. The pair of small windows belongs to the stair.
    for k in (-1,1):
        z=front+side*2.136
        box(iron,shaft+1.891*k,14.108,z,.066,28.072,.079)
        for j in range(6):
            y=2.38+4.56*j
            x=shaft+k*.985
            box(iron,x,y+.658,z,.997,.093,.158)
            for s in (-1,1):
                box(cold,x+s*.527,y,z,.088,1.396,.167)
            box(warm,x,y-.686,z+side*.152,1.127,.055,.112)
    # Roof and side returns in the north-of-stadium view identify the
    # inward (north) face of the south wing, not its outward face.
    east=w*.5-2.916
    for orientation in (-1,1):
        z=side*d+orientation*8.343
        for k in (-1,1):
            box(grey,east+k*.919,14.021,z,.147,28.072,.198)
        for j in range(6):
            y=4.56*j
            box(iron,east,y+2.328,z,1.742,4.432,.123)
            box(blueGlass,east,y+2.036,z+orientation*.091,1.617,2.093,.094)
            for h in (1.061,1.769,2.393,3.037):
                box(cold,east,y+h,z+orientation*.168,1.67,.095,.115)
            box(warm,east,y+1.002,z+orientation*.157,1.762,.159,.241)
            box(cold,east,y+2.036,z+orientation*.152,.077,2.126,.091)
            box(grey,east,y+3.814,z+orientation*.065,1.779,1.378,.113)
    # At the gable the camera sees a white lip, deeply shadowed
    # return and two small side rails of each projecting window.
    for j in range(6):
        y=4.56*j
        box(iron,44.736,y+2.608,side*d,.109,2.674,2.452)
        box(blackGlass,44.82,y+2.608,side*d,.103,2.534,2.351)
        box(cold,44.91,y+2.608,side*d,.09,2.533,.077)
        box(cold,44.91,y+3.327,side*d,.09,.087,2.364)
        for a in (-1,1):
            z0=side*d+a*1.269
            box(grey,44.883,y+2.594,z0,.762,2.698,.143)
            box(iron,45.252,y+1.652,z0,.091,.991,.068)
        box(warm,44.926,y+1.128,side*d,1.126,.222,2.968)
        box(iron,45.348,y+2.077,side*d,.073,.059,2.646)
        box(cold,45.348,y+1.671,side*d,.064,.064,2.646)
    emit(split,key,'楼梯双列小窗、端墙窄窗和端头挑檐',156)
    # The four-panel short arm of C can be counted in the north-of-arena
    # photograph. Location of individual condensers is a type estimate.
    for i in range(11):
        if i==6:continue
        x=-38+(i+.5)*dx
        for j in range(6):
            y=.163+j*4.56+(1.72 if i<6 else 0.)
            u=x+side*dx*.347;z=front+side*.594
            # Powder-coated top return over each blue balcony panel.
            box(cold,x-side*1.39,y+1.583,front+side*1.873,1.678,.051,.126)
            if j>2:continue
            for s in (-1,1):
                box(iron,u+s*.46,y+2.776,z,.108,.094,1.126)
                box(steel,u+s*.46,y+2.852,z+side*.48,.191,.101,.147)
            t=u-side*.712
            fold(cold,[(t+side*.16,y+3.029,z),(t,y+3.029,z),(t,y+2.872,z),(t,y+2.782,front+side*.053)],.077,5)
            # Return along the outside edge of the screen. No new
            # freestanding equipment in the courtyard.
            if i%3==1:
                box(steel,x,y+3.617,front+side*1.464,dx-.355,.056,.064)
                for k in (-1,1):box(iron,x+k*dx*.371,y+3.985,front+side*1.464,.042,.754,.034)
    emit(split,key,'蓝色挡板包边与空调托座',82)
for side in (-1,1):c_parts(side)

def masonry():
    for s in (-1,1):
        center=s*8.341
        for k in range(5):
            panel(granite if k%2==1 else floor,center+s*(k-2)*1.306,.661,.857,1.287,.896,.081)
        panel(iron,center,.215,.919,6.548,.091,.081)
        panel(joint,center,1.10,.901,6.519,.04,.081)
        for y in [1.985,5.866,9.786,13.914,17.651]:
            panel(cold,s*5.255,y,1.535,.208,.121,.161)
    panel(joint,0,23.794,.826,23.768,.114,.118)
    panel(granite,0,23.917,.85,23.852,.172,.548)
    panel(warm,0,24.05,.825,23.87,.109,.801)
    for x in (-4.41,0.,4.41):
        panel(iron,x,20.618,1.397,1.567,.039,.166)
        panel(steel,x,21.99,1.253,1.578,.089,.288)
        panel(warm,x,21.566,1.379,1.266,.041,.046)
    emit(gate,'门厅','窗楣滴水槽及下部石材基座',159)
masonry()

# The site photograph shows lime green dust fencing over a lattice of
# metallic uprights and two continuous horizontal steel tubes.
green=mat('密目网中绿','488B66',7,.86,.01)
emerald=mat('密目网深绿','3A7755',7,.85,.01)
lime=mat('尼龙翻边','6DA36C',7,.84,.01)
rust=mat('脚手旧锈','96643E',2,.71,.34)
yellow=mat('防护漆','D5A447',2,.49,.07)
copper=mat('钢箍旧漆','AC8950',2,.58,.35)
red=mat('消防器材红','A52F2F',2,.48,.13)
cherry=mat('涂漆侧板','B73236',2,.49,.22)
gold=mat('橘黄色遮阳布','E0A137',7,.81,.02)
def construction():
    N=26;L=65.24;step=L/N
    for i in range(N):
        x=step*(i-N*.5+.5)
        # Three low-cost tonal bands stand in for the very fine woven
        # holes that otherwise shimmer on moving mobile cameras.
        plane(emerald if i%3==1 else green,x,1.217,.052,step-.089,1.186)
        plane(green if i%3 else emerald,x,3.431,.052,step-.092,1.391)
        plane(emerald,x,5.174,.052,step-.084,.184)
        if i%2==1:
            plane(lime,x,2.701,.059,step-.118,.074)
    for y in (.707,2.611,4.219,5.619):
        box(iron,0,y,.121,L,.061,.075)
    for x in (-32.62,32.62):post(iron,x,.175,.347,5.928,.087,6)
    emit(site,'工架','绿色安全网上下包边与横管',131)
    for j in range(N+1):
        x=step*(j-N*.5)
        panel(copper if j%3 else rust,x,.581,.123,.168,.167,.146)
        if j%2==0:
            post(iron,x,.121,4.784,5.891+(j%7)*.203,.083,6)
            for y in (2.609,4.223,5.631):
                panel(copper if j%4 else steel,x,y,.159,.163,.128,.157)
        if j%4==0 and j<N:
            beam(iron,(x,.708,.181),(x+1.24*step,4.217,.181),.055,.058)
    for j in (2,6,10,14,18,22):
        x=step*(j-N*.5)
        for k in (-1,1):
            post(rust,x+k*.41,-.872,3.918,6.112,.061,6)
            beam(steel,(x+k*.41,4.303,-.872),(x,5.39,.115),.053,.053)
        for h in (4.79,5.631):
            box(iron,x,h,-.872,.881,.081,.071)
    emit(site,'工架','外管、扣件及斜拉杆',76)
construction()

def welfare():
    # The yellow scalloped canopy and red extinguisher lockers are
    # adjacent in the photo. Its compass direction remains unverified.
    X=.904
    box(iron,0,.24,0,6.84,.163,3.44)
    box(warm,X,1.558,-.356,4.835,2.625,2.703)
    box(iron,X,1.59,1.078,4.759,2.537,.186)
    for j in range(4):
        x=X+1.166*(j-1.5)
        panel(cold,x,1.592,1.207,1.151,2.404,.089)
        panel(warm,x,1.588,1.261,1.105,2.318,.069)
        panel(blackGlass if j!=2 else greyGlass,x,2.281,1.309,.963,.713,.054)
        panel(steel,x,.982,1.326,.918,.951,.038)
        panel(china,x,.982,1.359,.854,.897,.039)
    for s in (-1,1):
        box(red,X+2.409*s,1.731,-.043,.109,2.811,3.328)
        panel(cherry,X+s*2.354,1.648,1.468,.233,2.748,.154)
        box(iron,X+2.352*s,.385,.033,.206,.173,3.383)
    for y in (1.397,1.786,2.744):
        panel(cold,X,y,1.379,4.609,.088,.062)
    panel(red,X,2.912,1.539,4.72,.289,.249)
    beam(gold,(X,3.265,-1.824),(X,3.489,.174),.098,5.36)
    beam(gold,(X,3.489,.174),(X,3.196,2.106),.101,5.36)
    panel(gold,X,3.116,2.081,5.324,.247,.091)
    for j in range(10):
        u=X-2.66+j*.532
        for q in range(5):
            a=.532*q/5;b=.532*(q+1)/5
            poly=[(u+a,3.05,2.136),(u+a,2.991-.097*sin(a*pi/.532),2.136),
             (u+b,2.991-.097*sin(b*pi/.532),2.136),(u+b,3.05,2.136)]
            quad(gold,*poly)
    for s in (-1,1):
        box(gold,X+2.622*s,3.08,.081,.103,.348,3.973)
        post(iron,X+2.403*s,1.734,.231,3.192,.083,7)
        beam(cold,(X+2.403*s,2.56,1.734),(X+1.992*s,3.036,1.734),.063,.069)
    for j in range(2):
        u=-2.48+(j-.5)*.913
        box(red,u,1.479,-.128,.877,2.448,2.837)
        panel(rubber,u,1.424,1.339,.771,2.056,.117)
        panel(cherry,u,1.451,1.416,.683,1.949,.113)
        panel(blackGlass,u,1.468,1.485,.514,1.111,.082)
        panel(china,u,2.229,1.503,.346,.143,.093)
    box(cherry,-2.493,2.731,-.118,1.927,.111,3.032)
    emit(site,'工棚','黄篷服务柜与红色双联消防箱',159)
    for j in range(4):
        x=X+1.166*(j-1.5)
        for h in [1.526,1.646]:
            panel(iron,x+.357,h,1.393,.083,.063,.075)
        panel(iron,x+.357,1.581,1.422,.056,.169,.056)
        for y in (.672,.763,.854):
            panel(steel,x,y,1.402,.613,.054,.049)
    for x in [-2.937,-2.023]:
        label(red,'消防',x,2.225,1.559,.234)
        panel(steel,x+.238,1.171,1.558,.042,.227,.059)
        for t in (-1,1):
            post(red,x+t*.119,1.569,1.009,1.682,.201,7)
            post(iron,x+t*.119,1.569,1.687,1.792,.086,6)
            panel(iron,x+t*.103,1.766,1.609,.145,.049,.113)
        for k in range(3):panel(iron,x,.563+.072*k,1.504,.436,.034,.093)
    emit(site,'工棚','设备提手、散热孔与灭火器层架',45)
    for j in range(9):
        x=-6.72+j*1.389
        box(granite if j%4 else floor,x,.148,3.515,1.366,.083,3.747)
        for k in (-1,0,1):box(joint,x+k*.085,.195,3.514,.019,.012,3.747)
    for t in (-1,1):
        box(steel,-1.15,.172,3.496+1.879*t,12.511,.089,.098)
    emit(site,'工棚','场地防滑沟与拼装板',86)
welfare()
def cannon():
    # The left edge of the work-site inspection photo is cropped.
    # The mobile green unit is a type reconstruction, not a make/model ID.
    jade=mat('雾炮绿漆','479754',2,.36,.18)
    dark=mat('雾筒阴影','265B3B',2,.52,.12)
    gloss=mat('风筒高光','70B271',2,.36,.22)
    tyre=mat('橡胶轮胎','303236',7,.89,.07)
    # Axial rings follow the tilted barrel and taper toward the nozzle.
    u=Vector((0,.368,.93)).normalized();v=Vector((1,0,0));w=u.cross(v)
    c=Vector((0,1.978,-.017))
    def ringPoint(z,r,i,n=20):
        a=2*pi*i/n
        return c+u*z+r*(v*cos(a)+w*sin(a))
    seq=[(-.831,.694),(-.693,.694),(-.66,.664),(-.161,.664),(.554,.501),(.691,.501),(.738,.551),(.826,.551),(.826,.477),(.572,.451)]
    for j,((z0,r0),(z1,r1)) in enumerate(zip(seq,seq[1:])):
        col=dark if j>=8 else (gloss if j in (0,4,6) else jade)
        for i in range(20):quad(col,ringPoint(z0,r0,i),ringPoint(z0,r0,i+1),ringPoint(z1,r1,i+1),ringPoint(z1,r1,i))
    tube(rubber,c+u*.518,c+u*.563,.916,20)
    tube(shadow,c-u*.831,c-u*.771,1.303,20)
    tube(steel,c+u*.56,c+u*.765,.211,10)
    tube(iron,(-.749,1.973,-.137),(.749,1.973,-.137),.116,8)
    for s in (-1,1):
        tube(jade,(s*.762,1.85,-.13),(s*.762,2.09,-.13),.138,7)
        beam(jade,(s*.762,1.925,-.13),(s*.496,.954,-.13),.121,.107)
        for j in (-1,1):
            ax=.62*s;az=.655*j
            tube(tyre,(ax-.094,.367,az),(ax+.094,.367,az),.462,12)
            tube(cold,(ax-.106,.367,az),(ax+.106,.367,az),.242,12)
            box(iron,ax,.573,az,.233,.082,.33)
    box(iron,0,.598,.014,1.522,.141,1.807)
    box(jade,0,.873,-.086,1.181,.465,1.354)
    panel(dark,0,.855,.642,1.024,.278,.115)
    emit(site,'工炮','可移动绿色抑尘设备',127)
    for j in range(12):
        tube(iron,ringPoint(.696,.105,j,12),ringPoint(.697,.476,j,12),.023,5,False)
        tube(bronze,ringPoint(.817,.516,j,12),ringPoint(.899,.498,j,12),.046,5)
    for i in range(6):
        a=ringPoint(.586,.095,i,6);b=ringPoint(.586,.427,i+.214,6)
        g=ringPoint(.591,.406,i+.546,6);d=ringPoint(.601,.098,i+.44,6)
        quad(cold,a,b,g,d)
    for j in range(6):panel(steel,0,.747+j*.042,.707,.881,.019,.029)
    fold(rubber,[(-.396,1.129,.198),(-.696,1.337,.217),(-.784,1.782,.319),(-.781,2.218,.247),(-.522,2.357,.121)],.065)
    for s in (-1,1):
        fold(steel,[(s*.536,.637,-.773),(s*.536,.847,-.986),(s*.536,1.274,-1.041)],.056)
    tube(iron,(-.536,1.274,-1.041),(.536,1.274,-1.041),.074)
    emit(site,'工炮','叶轮、喷圈、软管与把手',50)
cannon()

def experiment():
    # Side doors formerly appeared suspended in front of the wall.
    # Close the gap, build a soffit and carry the canopy load to the
    # existing two posts. No sign or programme is inferred from #93.
    for t in (-1,1):
        x=t*3.176
        box(grey,x,2.254,-.35,.216,3.269,1.324)
        panel(steel,x,2.252,.326,.218,3.262,.105)
        box(cold,x,3.652,1.311,.128,.225,4.803)
        beam(iron,(x*.997,2.838,.377),(x*.997,3.646,1.499),.098,.12)
        panel(steel,t*3.558,.753,3.465,.291,.274,.277)
        panel(steel,t*3.558,3.728,3.465,.353,.266,.31)
    box(iron,0,3.718,-.314,6.33,.237,1.302)
    panel(cold,0,3.866,3.837,7.698,.128,.168)
    panel(iron,0,3.698,3.748,7.679,.233,.117)
    for k in range(5):
        x=(k-2)*1.614
        box(steel,x,3.718,1.819,.119,.135,3.637)
        box(iron,x,4.065,1.329,.108,.066,4.795)
        if k==2:continue
        box(cold,x,3.634,3.432,.106,.121,.568)
    for k in range(4):
        panel(iron,1.609*(k-1.5),3.944,3.942,1.537,.056,.121)
    panel(warm,0,3.638,1.908,2.002,.139,.35)
    panel(glint,0,3.549,1.908,1.836,.043,.219)
    emit(lab,'实验','设备门实心侧返、挑檐排水槽与撑托',132)
    for t in (-1,1):
        box(cold,t*3.189,.667,1.918,.237,.038,2.735)
    # Divider and seal lines are intentionally outside the old hardware.
    for j in range(5):
        panel(steel,(j-2)*1.56,2.20,.246,.108,3.141,.101)
    for k in range(4):
        x=1.56*(k-1.5)
        panel(cold,x,.777,.298,1.486,.244,.101)
        panel(cold,x,3.514,.298,1.476,.163,.102)
        panel(steel,x,2.959,.263,1.429,.065,.097)
    box(iron,0,.654,.492,6.342,.054,.179)
    box(grey,0,.664,1.094,5.698,.063,.891)
    for j in range(7):box(iron,0,.702,.783+.095*j,5.443,.025,.047)
    for j in range(4):
        x=(j-1.5)*1.69
        box(joint,x,.648,2.992,.019,.015,2.957)
    for u in (-1,1):
        box(joint,0,.648,3.077+u*.853,6.085,.015,.023)
    emit(lab,'实验','门槛排水篦、压条与石材分缝',57)
    # Fittings on the north approach. The eave is an estimate fixed to
    # the existing model, not a claim to a verified exterior photograph.
    for s in (-1,1):
        x=4.24*s
        panel(steel,x,.429,1.034,.329,.684,.327)
        panel(cold,x,4.067,1.032,.58,.293,.49)
        beam(steel,(x,3.162,1.074),(x,4.196,2.136),.114,.119)
        beam(steel,(x,3.193,1.074),(x-s*.927,4.249,1.074),.122,.12)
        box(cold,x,4.187,.648,.146,.128,4.217)
        panel(cold,x,4.293,2.564,.246,.194,.189)
    for j in range(6):
        box(iron,(j-2.5)*2.284,4.208,.552,.119,.144,4.11)
    panel(steel,0,4.164,2.522,11.736,.096,.168)
    for x in (-1.221,1.221):panel(glint,x,4.147,.836,1.262,.134,.304)
    emit(lab,'门檐','正门雨棚横梁和悬臂',139)
experiment()

# Study shell only. Its proportions come from the procedural masonry in
# living.js. This backing is not packed into the game a second time.
def backing():
    ctx=layer('07 · 配合样墙与踏步（仅工程预览）')
    for s in (-1,1):
        box(marble,s*8.566,11.909,-.392,6.754,23.818,2.312)
        box(grey,s*11.883,12.173,-.735,.471,24.346,2.105)
        for j in range(18):panel(joint,s*8.564,1.215+j*1.036,.786,6.777,.033,.043)
        for j in range(4):panel(joint,s*(5.18+1.36*(j+1)),9.551,.791,.038,17.601,.046)
        panel(cold,s*5.174,9.61,.643,.173,17.325,1.287)
    box(marble,0,20.921,-.369,10.38,5.626,2.285)
    for x in (-4.41,0,4.41):
        box(warm,x,21.339,.928,1.798,1.749,.441)
        panel(blueGlass,x,21.339,1.221,1.223,1.337,.173)
        panel(cold,x,21.339,1.33,.071,1.323,.167)
    panel(steel,0,9.63,.609,10.321,.597,.836)
    panel(iron,0,13.923,-.067,10.339,7.963,.177)
    for j in range(5):
        x=(j-2)*1.943
        panel(blueGlass,x,13.873,.112,1.839,7.479,.118)
    for j in range(3):panel(powder,0,9.926+3.966*j,1.24,14.11,.179,.399)
    for s in (-1,1):
        for x in (2.061,3.57):panel(powder,s*x,13.9,1.553,.247,7.87,.314)
    for j in range(21):
        if j not in (5,6,7):panel(powder,0,10.37+j*.351,1.49,4.01,.104,.238)
    for j in (0,1,4,5):panel(powder,0,11.7+1.11*j,1.456,7.41,.122,.279)
    panel(powder,0,13.88,1.741,2.34,2.16,.264)
    for j in range(6):
        h=(6-j)*.191
        box(floor,0,h*.5,2.15+j*.467,10.89,h,.484)
        box(glint,0,h+.017,2.36+j*.467,10.93,.046,.072)
    box(granite,0,.571,.974,10.91,1.142,2.039)
    for s in (-1,1):
        x=5.71*s
        box(floor,5.75*s,.53,3.01,.531,1.024,3.84)
        tube(iron,(x,2.02,1.4),(x,.94,4.43),.083)
        post(iron,x,1.43,1.064,2.01,.09)
        post(iron,x,4.41,.609,1.11,.09)
    for x in (-6.69,-8.62):
        tube(iron,(x,2.1,1.11),(x,.94,9.49),.089)
        for j in range(5):post(iron,x,1.21+2.027*j,1.113-.281*j,2.111-.281*j,.081)
    beam(granite,(-7.65,1.155,1.07),(-7.65,.005,9.71),.25,2.54)
    box(granite,0,-.052,6.301,23.77,.186,13.766)
    done(ctx,'连楼 · 安装参照墙体')
    ob=objects.pop()
    ob['game_export']=False
    ob['purpose']='配合预览，现有墙身由 living.js 生成'
backing()

def prepare_studio():
    # The wings are laid out in their own rows behind the entrance.
    # Their end treatments can be inspected independently in ortho views.
    for ob in objects:
        key=ob['campus_component']
        if key in ('廊北','廊南'):ob.location=v((81,0,-66))
        if key in ('套北','套南'):ob.location=v((-45,0,-82))
        if key=='工架':ob.location=v((-47,0,-.7))
        if key=='工棚':ob.location=v((-25,0,5.3))
        if key=='工炮':ob.location=v((-30.93,0,6.7))
        if key=='实验':ob.location=v((21,0,3.43))
        if key=='门檐':ob.location=v((34,0,-3.94))
    camera('02 · 工地近景',(-32,3.82,17.2),(-26.56,1.76,5.71),39)
    camera('03 · 门厅全貌',(8.36,6.51,41.88),(.08,11.71,.871),35)
    camera('04 · 门厅细节',(-2.37,3.218,12.94),(-.61,3.215,.958),33)
    camera('05 · 梯间窄窗',(143,13,-54),(118,15,-46),29)
    scene.render.film_transparent=False
prepare_studio()
finish('round22-north','北区连楼、施工设施与场馆构件',sm.study,
       (-4.836,4.19,19.851),(-.529,5.273,.913),36,.0025)
compact(ROOT/'src'/'round22-north-mesh.json')
