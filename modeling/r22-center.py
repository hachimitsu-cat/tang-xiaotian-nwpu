"""Northwestern Polytechnical University, Chang'an campus, laboratory 2.

Generate the eastern entrance, paired inner court roof lights and thresholds.
Work in academic.js local axes.  +X north, +Y up, +Z east.  Keep the model
centred on the middle of the roof to maximise useful 16-bit precision.

1. node modeling/r22-center-base.mjs
2. blender -b --factory-startup --python-exit-code 1 -P modeling/r22-center.py
   Extra args -- --preview or --glb are optional. The .blend contains the
   editable context, which does not get included twice in the packed mesh.
Evidence for the shell and limits of the design interpretation are in
qa/r22-center/rows.json and refs.json. No real-world images are embedded.
"""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import studio_mesh as S
from studio_mesh import *
S.STUDIO=ROOT/'美术工程'/'2.2中区'
S.STUDIO.mkdir(exist_ok=True)
S.X=0
S.Z=-85.6
QA=ROOT/'qa'/'r22-center'
study=S.study=layer('00  研究视角和光线')
context=layer('01  已有侧楼外壳 · 仅作定位 · 排除重复导出')
east=layer('02  东向门庭 · 开口和两翼转折')
oculus=layer('03  透空采光环 · 钢梁和百叶')
inner=layer('04  院心门厅 · 玻璃雨棚与门扇')
roof=layer('05  内庭屋面 · 两井四台及条形顶光')
gates=layer('06  南北穿廊')
walk=layer('07  庭院步行空间和场地转折')
art=layer('08  方案中的折翼小品 · 位置推定')
sgn=(-1,1)
ash=material('灰色窑石','777673')
grey=material('石材阳面','93918b')
reveal=material('石材阴角','575957')
pale=material('微暖覆板','b4b2a9')
cream=material('内庭白色饰面','dadbd3')
shadow=material('缝内深色','393e41',7,.84)
silver=material('浅银拉丝型材','b0b8b6',2,.33,.56)
zinc=material('深锌灰金属','687474',2,.38,.46)
graphite=material('深色铝包边','454d52',2,.42,.47)
rubber=material('门扇胶条','272f33',7,.72)
bronze=material('铝板背面','838782',2,.51,.51)
dark=material('幕墙低反带','32414d',1,.26,.13)
glass=material('幕墙中空玻璃','3b5365',1,.18,.14)
wash=material('透光板','708c93',1,.23,.12)
sky=material('天窗镀膜玻璃','425b68',1,.21,.16)
lobby=material('前厅玻璃','2c4656',1,.2,.11)
light=material('灯带与标线','eee7d0',13,.35)
plate=material('地面铺装','bbb9af',4,.78)
stone=material('细粒花岗岩','adaea7',4,.71)
edging=material('地面嵌边','878a82',4,.74)
joint=material('路面分缝','939992',7,.76)
pine=material('矮灌及草坡','748344',5,.94)
enamel=material('烤白铝饰面','e8e7dd',11,.32,.23)

def shell_context():
    """Import parametric parts as an editable mesh. Never export this twice."""
    source=json.loads((QA/'context.json').read_text('utf8'))
    mats={}
    for j,rec in enumerate(source):
        start=len(objects)
        n=rec['finish']
        # BoxGeometry, cylinders and spheres are all instanced in school code.
        v0=np.array(rec['vertices']).reshape(-1,3)
        v0=np.c_[v0,np.ones(len(v0))]
        tris=np.array(rec['triangles']).reshape(-1,3)
        for c,*m in rec['instances']:
            key=(n,c)
            if key not in mats:
                mats[key]=material('定位 · '+c+' · '+str(n),c,n,.23 if n==1 else .76)
            vv=v0@np.array(m).reshape(4,4)
            batch.emit(mats[key],vv[:,:3].tolist(),tris.tolist())
        done(context,'既有构件 %02d'%j)
        objects[start]['context_only']=True
        del objects[start:]

# Profile generation, with watertight horizontal and vertical returns.
def sweep(m,a,b):
    n=len(a)
    sides=[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)]
    batch.emit(m,a+b,sides+[tuple(reversed(range(n))),tuple(range(n,2*n))])

def blade(m,x,section,z0,z1):
    sweep(m,[(x+u,y,z0) for u,y in section],[(x+u,y,z1) for u,y in section])

def ring_profile(m,x,z,profile,n=72):
    # Cross-section runs down the inside and up the outside of the extrusion.
    count=len(profile)
    p=[];f=[]
    for j in range(n):
        a=j*2*pi/n
        p.extend((x+r*sin(a),y,z+r*cos(a)) for r,y in profile)
        for k in range(count):
            b=(j+1)%n*count
            c=(k+1)%count
            f.append((j*count+k,b+k,b+c,j*count+c))
    batch.emit(m,p,f)

def tile(m,x1,x2,z1,z2,y):
    quad(m,(x1,y,z1),(x1,y,z2),(x2,y,z2),(x2,y,z1))

def flat(m,x,y,z,w,d):
    tile(m,x-w*.5,x+w*.5,z-d*.5,z+d*.5,y)

def crown():
    # The open circle comes from NWPU's latest published perspective.
    # Two cap flashings, a deep inner reveal and an outer channel.
    ring_profile(zinc,0,-10,[(5.687,23.674),(5.687,22.224),(5.767,22.224),
                  (5.832,22.287),(5.832,23.664)],84)
    ring_profile(silver,0,-10,[(5.622,23.796),(5.618,23.658),(5.668,23.597),
                 (5.708,23.588),(5.708,23.667),(5.968,23.697),(5.958,23.794)],84)
    ring_profile(bronze,0,-10,[(5.635,22.407),(5.619,22.181),(5.677,22.094),
                 (5.839,22.094),(5.958,22.137),(5.958,22.226),(5.7,22.238),(5.689,22.407)],84)
    done(oculus,'通天开口 · 连续卷边和内衬')
    # Extruded, tilted aluminium louvres clipped by the outside diameter.
    # The centre stays open, even when the camera passes through in flight.
    profile=[(-.251,22.572),(-.076,22.572),(.232,23.346),(.233,23.504),
             (.085,23.504),(-.251,22.739)]
    for i in range(-15,16):
        x=i*.584
        if abs(x)-.245<5.77:
            h=math.sqrt(max(0,5.79**2-x*x))
            for s in sgn:
                low=[];high=[]
                for dx,y in profile:
                    u=x+dx
                    dz=math.sqrt(max(0,5.792**2-u*u))
                    low.append((u,y,-10+(dz if s>0 else -8.516)))
                    high.append((u,y,-10+(8.516 if s>0 else -dz)))
                sweep(graphite if i%3 else zinc,low,high)
        else:blade(zinc,x,profile,-18.516,-1.484)
    for s in sgn:
        for x in [6.44,9.053]:
            box(ash,s*x,22.746,-10,.231,1.178,17.381)
            box(silver,s*x,23.412,-10,.344,.151,17.421)
            box(bronze,s*x,22.125,-10,.318,.158,17.318)
        box(ash,0,22.707,-10+s*8.243,18.458,1.079,.28)
        box(silver,0,23.366,-10+s*8.243,18.412,.242,.338)
        for a in [0,1.621,3.242,4.863,6.484,8.105]:
            if a>0 or s>0:
                box(silver,s*a,22.76,-19.995,.087,1.712,.208)
    done(oculus,'两端通梁 · 切至切点的斜百叶')
    for i in range(24):
        t=pi*i/12
        def p(r,y):return (r*sin(t),y,-10+r*cos(t))
        beam(silver,p(5.642,22.33),p(5.642,23.667),.058,.088)
        beam(bronze,p(5.805,23.666),p(6.307,23.165),.093,.079)
    for s in sgn:
        x=s*12.635
        # Underside finishes do not project into the skylight.
        box(shadow,x,21.883,-10,6.841,.081,19.638)
        for i in range(-8,9):
            box(bronze,x+i*.395,21.791,-10,.243,.183,19.669)
        for j in range(5):
            z=-2.438-j*3.782
            box(graphite,x,21.722,z,6.839,.21,.284)
            for i in sgn:
                box(shadow,x+1.892*i,21.596,z,.656,.119,.46)
                box(light,x+1.892*i,21.527,z,.489,.051,.294)
        for i in range(-3,4):
            box(grey,x+i*.965,23.777,-10,.087,.131,19.519)
            box(zinc,x+i*.965,22.827,.443,.043,1.579,.091)
    done(oculus,'吊顶开缝 · 环肋和内嵌灯槽',lod=135)
    for s in sgn:
        for xx in [5.115,14.409]:
            x=s*xx
            box(ash,x,11.131,-5.87,1.522,21.787,2.369)
            box(reveal,x,.39,-5.87,1.883,.782,2.727)
            box(pale,x,.777,-5.87,1.961,.156,2.751)
            box(graphite,x,21.195,-5.87,1.745,.159,2.481)
            box(bronze,x,21.342,-5.87,1.883,.154,2.607)
            box(grey,x,21.663,-5.87,2.037,.522,2.717)
            for t in sgn:
                z=-5.87+t*1.199
                box(reveal,x,10.989,z,.612,20.298,.067)
                box(silver,x,10.996,z+t*.044,.176,20.255,.073)
                box(pale,x+t*.77,10.993,-5.87,.086,20.307,1.739)
    done(east,'门庭矩柱 · 石基、企口和叠级柱头')
    for s in sgn:
        for xx in [5.115,14.409]:
            x=s*xx
            for t in sgn:
                for j in range(1,10):
                    y=.895+j*2.025
                    face(reveal,(x-.765,-5.87+t*1.207),(x+.765,-5.87+t*1.207),y,y+.027)
                    face(zinc,(x+.819*t,-7.024),(x+.819*t,-4.714),y,y+.027)
                for j in sgn:
                    box(silver,x+t*.716,10.997,-5.87+1.2*j,.075,20.224,.083)
    done(east,'柱身干挂接缝与封角条',lod=89)

def end_wings():
    # The later perspective replaces the unbroken glazing of the concept
    # design with strong horizontal lines. Ground and upper returns differ.
    for s in sgn:
        x=39.21*s
        for t in sgn:
            box(ash,x+t*18.535,13.858,.677,1.384,19.728,1.329)
            box(pale,x+t*17.812,13.866,1.118,.173,17.544,.668)
            box(shadow,x+t*17.622,13.827,.798,.29,17.723,1.229)
        box(ash,x,23.193,.684,38.43,1.458,1.339)
        box(ash,x,4.362,.678,38.43,1.287,1.379)
        box(reveal,x,3.787,.732,38.337,.226,1.411)
        box(pale,x,22.409,1.225,35.676,.202,.374)
        box(shadow,x,13.766,.073,35.727,17.738,.126)
        # Actual inset vertical slots: the metal edge sits ahead of the pane.
        for a,b,k in [(15.86,19.98,5),(58.355,60.993,4)]:
            pitch=(b-a)/k
            for j in range(k):
                u=(a+(j+.5)*pitch)*s
                box(ash,u,13.796,.763,pitch*.559,17.852,1.188)
                box(dark,u-pitch*.494*s,13.763,.254,pitch*.492,17.764,.118)
                box(bronze,u+pitch*.246*s,13.812,1.373,.06,17.841,.101)
            box(ash,s*(a+b)*.5,23.193,.68,b-a,1.452,1.338)
            box(ash,s*(a+b)*.5,4.227,.651,b-a,.992,1.272)
        # Piers supporting ground floor glazing, visible on both ends.
        box(reveal,x,1.915,.127,38.288,3.735,.186)
        for i in range(18):
            u=x+(i-8.5)*2.09
            face(lobby,(u-1.023,.266),(u+1.023,.266),.219,3.737)
        for j in range(-9,10):
            box(zinc,x+j*2.09,1.966,.356,.079,3.593,.141)
        for i in range(7):
            u=x+(i-3)*6.23
            box(grey,u,1.949,.683,.711,3.874,1.22)
            box(reveal,u,.374,.694,.817,.748,1.31)
        box(ash,17.985*s,1.932,.533,4.322,3.852,1.037)
        box(ash,59.355*s,1.934,.543,3.347,3.83,1.074)
    done(east,'东西转折 · 深嵌窄缝和首层柱列')
    for s in sgn:
        cx=39.21*s
        pitch=35.174/18
        for i in range(-9,10):
            x=cx+i*pitch
            box(graphite,x,13.715,.459,.119,17.543,.414)
            if not i%3:
                box(bronze,x,13.763,.794,.151,17.492,.451)
            if i==9:continue
            for j in range(4):
                y=5.032+j*4.345
                m=[glass,glass,sky,glass,dark,glass,sky,glass][(i+j*5+8)%8]
                face(m,(x+.046,.259),(x+pitch-.046,.259),y,y+3.577)
                face(dark,(x+.046,.258),(x+pitch-.046,.258),y+3.577,y+4.367)
        for j in range(4):
            y=5.032+j*4.345
            box(zinc,cx,y+2.839,.448,35.222,.092,.252)
            box(graphite,cx,y+3.576,.448,35.245,.13,.286)
            box(pale,cx,y,.839,35.613,.212,1.254)
            box(bronze,cx,y-.152,1.017,35.41,.123,.631)
            box(silver,cx,y+.08,1.481,35.642,.109,.096)
    done(east,'东向四排横带玻璃 · 内退立柱和层间遮阳')
    for s in sgn:
        # Narrow inner end is turned back into the court, not across it.
        u=15.792*s
        box(ash,u-.149*s,11.815,-12.113,.372,23.471,24.18)
        for i in range(4):
            z=-3.478-5.62*i
            box(grey,u-.443*s,11.558,z+2.533,.812,23.012,.697)
            for j in range(5):
                y=2.281+j*4.469
                box(glass if i%2 else dark,u-.464*s,y,z,.153,3.751,4.161)
                box(bronze,u-.591*s,y,z,.214,3.824,.083)
                box(silver,u-.552*s,y+.628,z,.229,.109,4.187)
        for j in range(5):
            box(pale,u-.627*s,.388+j*4.469,-12.374,.576,.266,23.675)
        x=25.092*s
        for i in range(-3,4):
            k=x+2.418*i
            for j in range(5):
                y=2.392+4.526*j
                box(reveal,k,y,-24.352,1.846,3.563,.156)
                box(glass,k,y,-24.483,1.568,3.36,.145)
                box(bronze,k,y+.476,-24.581,1.589,.132,.142)
        for j in range(5):
            box(pale,x,.596+j*4.526,-24.565,17.502,.248,.563)
        # The rear throat is only a roofing edge. No floors over the axial view.
    box(grey,0,22.855,-19.945,31.637,1.946,.334)
    box(pale,0,23.855,-19.934,31.687,.129,.435)
    done(east,'东门内转角与西向窗洞')

def lobby_doors():
    # Central court, paired accessible entrance. All sliders have a fixed leaf
    # and an overlapping mobile leaf. Entrance into the building is not simulated.
    z=-53.048
    box(reveal,0,2.603,-53.688,15.791,5.217,1.233)
    box(shadow,0,2.711,z-.037,14.679,4.921,.151)
    for s in sgn:
        x=s*7.622
        box(pale,x,2.668,-53.679,.554,5.331,1.711)
        box(zinc,x,2.518,-52.849,.446,4.997,.138)
        box(cream,x,2.517,-52.746,.208,4.983,.146)
        box(reveal,x,.407,-53.389,.586,.807,1.346)
    box(graphite,0,.189,z+.252,14.796,.217,.237)
    for i in range(10):
        x=(i-4.5)*1.448
        door=i in (1,2,4,5,7,8)
        front=z+(.216 if door else .124)
        box(lobby if door else glass,x,1.729,front,1.402,3.079,.085)
        box(wash,x,4.244,z+.131,1.394,1.509,.131)
        box(zinc,x,1.668,front+.058,.784,.069,.051)
        if door:
            t=1 if i in (1,4,7) else -1
            box(graphite,x,3.172,front+.12,1.497,.215,.234)
            box(bronze,x,.326,front+.134,1.429,.252,.172)
            box(rubber,x+.672*t,1.718,front+.072,.061,2.872,.053)
            box(silver,x+.533*t,1.68,front+.247,.057,1.575,.066)
            for h in [1.061,2.294]:
                box(bronze,x+.532*t,h,front+.169,.076,.079,.22)
        else:
            box(silver,x,.329,front+.081,1.426,.082,.116)
            box(silver,x,2.787,front+.071,1.411,.052,.092)
    for i in range(-5,6):
        x=i*1.448
        box(bronze,x,2.57,z+.171,.125,4.98,.226)
        box(silver,x,2.568,z+.291,.056,4.982,.037)
    for y,h in [(3.355,.208),(5.068,.237)]:
        box(zinc,0,y,z+.313,14.722,h,.216)
        box(silver,0,y+.052,z+.459,14.745,.09,.133)
    for x in [-4.342,0,4.342]:
        box(shadow,x,3.443,z+.55,.582,.179,.241)
        box(silver,x,3.523,z+.534,.673,.051,.321)
        box(wash,x-.127,3.428,z+.674,.168,.059,.063)
    done(inner,'门斗十开间 · 对开玻璃门及侧窗')
    # Tension rods end in clevis plates. Uprights bear on the stone plinths.
    for s in sgn:
        x=s*8.384
        box(silver,x,2.745,-49.583,.272,5.492,.27)
        box(zinc,x,.242,-49.583,.313,.449,.324)
        box(graphite,x,5.214,-49.583,.414,.203,.481)
        for i in (0,1):
            u=(7.93 if i else 3.931)*s
            p,q=(u,7.473,-54.347),(u,5.743,-48.924)
            beam(zinc,p,q,.081,.081)
            box(silver,u,7.479,-54.396,.347,.386,.591)
            box(zinc,u,5.78,-48.932,.273,.252,.401)
            for t in sgn:
                beam(silver,(u+.088*t,5.772,-49.032),(u+.089*t,6.069,-49.755),.052,.066)
    z=-51.026
    for i in range(10):
        x=(i-4.5)*1.746
        box(wash if i%3 else sky,x,5.611,z,1.716,.101,5.83)
    for i in range(-5,6):
        x=i*1.746
        box(zinc,x,5.418,z,.109,.346,5.873)
        box(silver,x,5.247,z,.179,.076,5.892)
        box(bronze,x,5.708,z,.145,.101,5.965)
        if abs(i)<5:
            box(light,x,5.189,z+.144,.061,.061,3.873)
    for i in range(-2,3):
        u=z+i*1.498
        box(bronze,0,5.517,u,17.512,.156,.103)
    box(zinc,0,5.488,-48.101,17.627,.459,.266)
    box(silver,0,5.671,-47.948,17.639,.122,.113)
    box(silver,0,5.296,-47.957,17.632,.102,.116)
    done(inner,'通长雨棚 · 夹胶玻璃、拉杆与工形梁')
    for i in range(-1,2):
        x=i*4.344
        box(graphite,x,.099,-51.828,3.421,.072,1.269)
        for j in range(-5,6):
            flat(joint,x,.145,-51.828+j*.107,3.383,.036)
    # Warm white roof edge over a continuous dark ventilation opening.
    for s in sgn:
        for i in range(-5,6):
            x=i*5.222
            box(cream,x,14.51,-87.943+s*33.953,.633,.73,.314)
            box(pale,x,.478,-87.943+s*33.924,.679,.841,.344)
        for j in range(3):
            box(zinc,0,14.681+j*.171,-87.943+s*34.079,58.112,.071,.125)
        box(cream,0,17.189,-87.943+s*34.257,60.829,.223,.287)
        for j in range(-8,9):
            box(pale,j*3.542,16.027,-87.943+s*34.293,.044,2.123,.116)
    done(inner,'门垫、檐下风口及铝板分缝',lod=130)

def roof_lights():
    cz=-87.943
    # Two large roof openings and four smaller curbs are in the construction
    # aerial. Recessed glazing, capping and roof garden are design interpretations.
    for s in sgn:
        x=s*13.229
        box(shadow,x,15.302,cz,17.118,.257,8.586)
        for t in sgn:
            box(ash,x+8.582*t,16.134,cz,.366,2.02,8.941)
            box(ash,x,16.134,cz+4.373*t,16.907,2.02,.32)
            box(pale,x+8.582*t,17.123,cz,.453,.127,8.912)
            box(pale,x,17.123,cz+4.373*t,17.036,.127,.433)
            box(cream,x+8.582*t,17.216,cz,.516,.114,9.097)
            box(cream,x,17.216,cz+4.373*t,16.79,.114,.473)
            box(graphite,x+8.35*t,16.292,cz,.102,1.206,8.371)
            box(graphite,x,16.292,cz+4.181*t,16.672,1.206,.122)
            # A fall to the outside is visible along the overlight.
            a,b=cz,cz+4.168*t
            for j in range(10):
                u=x+(j-5)*1.663
                ps=[(u,15.79,a),(u,15.489,b),(u+1.662,15.489,b),(u+1.662,15.79,a)]
                quad(sky if j%3 else glass,*(ps if t==1 else ps[::-1]))
            for j in range(-5,6):
                u=x+j*1.663
                beam(zinc,(u,15.774,a),(u,15.474,b),.171,.144)
            box(bronze,x,15.653,cz+2.076*t,16.68,.117,.112)
        box(silver,x,15.824,cz,16.677,.148,.147)
    done(roof,'双采光井 · 退台井壁和浅坡玻璃')
    for s in sgn:
        for t in sgn:
            x=s*13.229;z=cz+11.889*t
            box(grey,x,17.011,z,3.725,.452,3.731)
            box(shadow,x,17.248,z,3.532,.171,3.567)
            for i in sgn:
                box(cream,x+i*1.78,17.308,z,.177,.223,3.746)
                box(cream,x,17.308,z+i*1.78,3.392,.223,.177)
            for j in range(-4,5):
                blade(bronze,x+j*.364,[(-.122,17.267),(-.063,17.267),(.136,17.429),(.079,17.463)],z-1.712,z+1.712)
            box(silver,x,17.459,z,.119,.098,3.595)
    done(roof,'四座风井 · 壁面导水和防雨叶片')
    # Raised continuous north/south roof lanterns shown in the university view.
    for s in sgn:
        x=26.371*s
        box(ash,x,17.481,cz,4.853,.428,52.384)
        box(shadow,x,17.779,cz,4.616,.301,52.108)
        for t in sgn:
            box(zinc,x+2.318*t,17.965,cz,.225,.263,52.308)
            box(silver,x+2.352*t,18.057,cz,.274,.112,52.45)
            for i in range(26):
                z=cz+1.995*(i-13)
                xp=x+2.272*t
                p=[(x,18.636,z),(x,18.636,z+1.995),(xp,18.037,z+1.995),(xp,18.037,z)]
                quad(sky if i%4 else wash,*(p if t==1 else p[::-1]))
            for j in range(-13,14):
                z=cz+1.995*j
                beam(bronze,(x,18.643,z),(x+2.355*t,18.029,z),.168,.135)
            z=cz+25.967*t
            points=[(x-2.297,17.893,z),(x+2.297,17.893,z),(x+2.297,18.04,z),
                    (x,18.635,z),(x-2.297,18.04,z)]
            quad(zinc,*(points if t==1 else points[::-1]))
        box(silver,x,18.693,cz,.236,.191,52.212)
        # Blocking course and gravel channels separate cladding from sedum.
        box(cream,30.31*s,17.354,cz,.219,.183,68.611)
        flat(edging,21.997*s,16.851,cz,.386,57.728)
        flat(edging,0,16.856,cz+28.557*s,43.692,.427)
        for j in range(-5,6):
            flat(joint,0,16.829,cz+j*5.421+s*1.148,42.827 if j not in [-1,0,1] else 8.736,.049)
    done(roof,'通长双坡采光带 · 脊梁、排水与种植收边')

def side_passages():
    # South and north entries. Side panels fit the runtime collision planes,
    # leaving a genuine, barrier-free gap across the centre of the corridor.
    zz=-85.314
    for s in sgn:
        x=59.159*s
        for t in sgn:
            z=zz+t*2.923
            box(sky,x,2.512,z,.168,4.839,1.852)
            for k in sgn:
                box(bronze,x,2.443,z+k*.923,.309,4.884,.109)
                box(silver,x+.154*s,2.444,z+k*.918,.064,4.891,.061)
            for y in [.237,1.643,3.475,4.866]:
                box(zinc,x+.066*s,y,z,.212,.109,1.832)
            box(silver,x+.181*s,1.68,z,.031,.047,1.367)
            z=zz+t*1.976
            box(lobby,x-1.093*s,2.469,z,2.151,4.682,.127)
            box(bronze,x-2.117*s,2.522,z,.108,4.765,.176)
            box(graphite,x-1.107*s,3.459,z,2.112,.167,.168)
            box(silver,x-1.595*s,1.767,z-.161*t,.067,1.214,.069)
            for y in [1.251,2.249]:
                box(zinc,x-1.595*s,y,z-.104*t,.075,.067,.173)
            box(zinc,x-1.121*s,.298,z,2.111,.316,.159)
        box(glass,x,5.173,zz,.263,.548,7.888)
        box(silver,x+.112*s,4.881,zz,.417,.172,7.976)
        box(bronze,x+.219*s,5.467,zz,.456,.171,7.995)
        for i in range(-3,4):
            box(silver,x+.177*s,5.166,zz+i*1.137,.166,.514,.083)
        box(ash,x+1.047*s,6.244,zz,3.129,.632,8.966)
        box(zinc,x+1.112*s,6.622,zz,3.303,.166,9.091)
        box(silver,x+2.658*s,6.157,zz,.123,.313,8.981)
        for i in range(-3,4):
            box(silver,x+1.122*s,6.761,zz+i*1.257,3.232,.117,.123)
        # Three clusters of recessed ceiling slats, each aligned to an old beam.
        for j in range(-2,3):
            xx=(47.672+j*4.432)*s
            box(bronze,xx,5.424,zz,.242,.227,8.129)
            for t in sgn:
                box(graphite,xx,5.265,zz+2.442*t,.617,.168,1.317)
                box(light,xx,5.166,zz+2.442*t,.488,.051,1.107)
        # No lintel at eye height. The only cross-bar rests on the transom.
        for t in sgn:
            xx=s*47.647; z=zz+t*3.182
            for i in range(-3,4):
                box(grey,xx+i*3.427,2.604,z,.279,5.211,.295)
                box(reveal,xx+i*3.427,.412,z,.376,.824,.388)
            for i in range(-3,3):
                x2=xx+(i+.5)*3.427
                box(lobby if i%2 else dark,x2,2.364,z,3.181,3.823,.161)
                box(ash,x2,4.822,z,3.217,1.183,.214)
                for k in range(3):
                    box(zinc,x2-1.093+k*1.096,2.426,z-t*.116,.074,3.784,.121)
                box(bronze,x2,3.091,z-t*.117,3.117,.084,.119)
                box(ash,x2,.267,z,3.237,.517,.225)
            flat(edging,xx,.111,zz+t*2.792,35.681,.147)
    done(gates,'南北穿廊 · 侧移玻璃、内窗和门头')
    for s in sgn:
        box(light,61.203*s,5.899,zz,.189,.066,7.837)
        for t in sgn:
            for i in range(-6,7):
                xx=s*(47.672+i*1.658)
                box(silver,xx,5.476,zz+1.745*t,.074,.098,3.179)
            flat(edging,s*56.765,.116,zz+2.042*t,4.421,.104)
        for i in range(-10,11):
            flat(joint,s*(47.672+i*1.617),.107,zz,.034,6.277)
    done(gates,'廊内吊顶与导向嵌条',lod=88)

def pierced_side():
    # Rectified December 2025 contractor photo at south-for-geometry.png.
    # West to east, eight structural bays. Each cell below is either a
    # clerestory, a wide band or an array of narrower punched openings.
    # The north face has no comparable close view. Use the same system
    # there as a hypothesis, with fewer feature surrounds than the south.
    pitch=81.499/8
    codes=[[-1,0,0,0,0,0,0,0],[-1,0,4,4,4,3,0,4],
           [-1,0,0,4,4,3,0,4],[-1,0,0,4,4,3,0,4],[-1,0,-1,-1,-1,0,0,4]]
    granite=material('南北立面深灰挂板','666663')
    jamb=material('开口深侧壁','555650')
    for s in sgn:
        def panel(m,z0,z1,y0,y1,d=.768):
            x=s*(61.023+d)
            a,b=(z1,z0) if s>0 else (z0,z1)
            face(m,(x,a),(x,b),y0,y1)
        def band(z0,z1,y0,y1):
            u=61.791*s;v=61.117*s
            # Left, right, sill, and lintel returns into a true reveal.
            a,b=(v,u) if s>0 else (u,v)
            face(jamb,(a,z0),(b,z0),y0,y1)
            face(jamb,(b,z1),(a,z1),y0,y1)
            tile(grey,min(a,b),max(a,b),z0,z1,y0)
            quad(reveal,(min(a,b),y1,z0),(max(a,b),y1,z0),
                 (max(a,b),y1,z1),(min(a,b),y1,z1))
            panel(glass if y0<18.6 else dark,z0,z1,y0,y1,.094)
            if z1-z0>4:
                n=4 if y1-y0<2 else 5
                for j in range(1,n):
                    z=z0+(z1-z0)*j/n
                    box(zinc,(61.249)*s,(y0+y1)/2,z,.194,y1-y0,.095)
            if y1-y0>1.952:
                panel(bronze,z0,z1,y0+.673*(y1-y0),y0+.673*(y1-y0)+.093,.27)
        box(ash,61.392*s,23.578,-40.743,.816,.698,81.549)
        box(grey,61.433*s,23.914,-40.746,.953,.231,81.582)
        box(reveal,61.351*s,.289,-40.733,.745,.578,81.579)
        for t in sgn:
            box(ash,61.397*s,11.769,-40.748+t*40.617,.823,23.537,.407)
        for k,counts in enumerate(codes):
            lo=.397+4.58*k
            hi=lo+4.58
            for i,n in enumerate(counts):
                a=-81.504+i*pitch
                b=a+pitch
                if n<0:
                    y=lo+(2.019 if k>0 else .901)
                    top=hi-.765
                else:
                    y=lo+(.457 if k else .301)
                    top=hi-(.587 if k else .382)
                panel(granite,a,b,lo,y)
                panel(granite,a,b,top,hi)
                mid=(a+b)/2
                # Split the seventh upper gallery bay at its east stair.
                if i==6 and k>0:
                    slots=[(a+.694,b-3.446),(b-2.251,b-.771)]
                elif n<=0:
                    slots=[(a+.546,b-.483)]
                else:
                    inset=.469 if i==7 else .125
                    step=(pitch-inset*2)/n
                    slots=[(a+inset+(j+.5)*step-.709,a+inset+(j+.5)*step+.709) for j in range(n)]
                start=a
                for p,q in slots:
                    panel(granite,start,p,y,top)
                    band(p,q,y,top)
                    start=q
                panel(granite,start,b,y,top)
                if (i==2 and k==2) or (i==5 and k==4 and s<0):
                    width=8.904 if i==2 else 8.092
                    for t in sgn:
                        box(pale,61.858*s,(y+top)/2,mid+t*width*.5,.731,top-y+.767,.389)
                        box(pale,61.858*s,(y+top)/2+t*(top-y+.349)*.5,mid,.732,.427,width-.262)
                if k==0 and i>0:
                    panel(dark,a+.571,b-.493,top-.658,top,.274)
    done(east,'南侧八开间 · 横向高窗与密排窗洞，北侧类推')

def east_margin(x):
    # East road #28, offset in world space by half the carriageway together
    # with a margin at the kerb. No change to roads, curbs or street props.
    wz=1473-1.057*x
    a=max(0,min(1,(wz-1439)/53))
    wx=966-21*a
    if wz<1439:wx=966+(1439-wz)*19/48
    if wz>1492:wx=945-(wz-1492)*14/60
    return (wx-919-6.401)/1.068

def approach():
    # Tapered east plaza. Arcades and both circulation aisles now lead to the
    # pavement. Use one low surface per zone, no stacked decal planes.
    tile(plate,-34.27,34.27,-54.781,-24.28,.062)
    tile(plate,-15.897,15.897,-24.28,0,.062)
    for s in sgn:
        flat(stone,s*32.249,.067,-99.518,4.487,91.168)
        flat(edging,s*30.673,.085,-99.518,.124,91.123)
        flat(edging,s*33.946,.085,-99.518,.114,91.123)
        flat(stone,s*30.618,.063,-133.301,7.297,21.738)
        for j in range(23):
            flat(joint,s*32.257,.088,-55.146-3.958*j,3.191,.047)
        # The side opening also links to the existing north/south pavement.
        u=60.963 if s>0 else -60.963
        v=76.63 if s>0 else -66.849
        left,right=min(u,v),max(u,v)
        tile(plate,left,right,-91.321,-79.252,.074)
        for j in sgn:
            tile(edging,left,right,-85.315+4.591*j-.166,-85.315+4.591*j+.166,.102)
        for i in range(1,9 if s>0 else 4):
            flat(joint,s*(61.061+i*1.846),.104,-85.313,.053,11.987)
        for j in sgn:
            for i in range(3):
                flat(edging,s*(64.079+i*.213),.127,-85.313+j*2.774,.113,2.417)
    # The back path points directly to the upper edge of Huashan Road.
    tile(stone,-11.149,11.149,-200.243,-182.827,.073)
    for s in sgn:
        flat(edging,10.25*s,.107,-191.514,.163,17.451)
    for i in range(1,9):flat(joint,0,.106,-182.831-i*1.977,20.425,.077)
    # The east front tapers with the diagonal instead of a square lawn
    # crossing the pavement. The plaza meets the road only on the main axis.
    points=[(-61.23,7.887),(-55.55,9.219),(-38.62,10.974),(-34.276,12.479),
            (-16.74,12.479),(-14.735,east_margin(-14.735)),
            (14.735,east_margin(14.735)),(16.74,12.479),(61.23,12.479)]
    for (a,u),(b,vv) in zip(points,points[1:]):
        quad(plate,(a,.064,0),(a,.064,u),(b,.064,vv),(b,.064,0))
        beam(edging,(a,.071,u-.12),(b,.071,vv-.12),.043,.221)
    for s in sgn:
        for k in range(4):
            x=s*(21.317+k*9.859)
            clip=2.678 if s<0 and k>1 else 0.
            for t in sgn:
                box(edging,x+t*4.294,.122,6.72-clip*.5,.147,.141,9.471-clip)
                box(edging,x,.122,6.72-clip*.5+t*(4.675-clip*.5),8.736,.141,.129)
        # The borders continue inward around both court planting beds.
        for t in sgn:
            x=20.171*s
            box(edging,x+t*8.778,.138,-42.342,.132,.157,15.577)
            box(edging,x,.136,-42.342+t*7.826,17.727,.158,.132)
    done(walk,'东院斜路收边 · 四向步行衔接及内院底铺')
    for i in range(-3,4):
        x=i*4.042
        stop=east_margin(x)-.451
        flat(edging,x,.096,(stop-29.716)*.5,.111,stop+29.716)
    for i in range(-9,9):
        z=3.193*i+.926
        start=max(-14.611,(z-23.91)*2.52)
        if start<14.7:tile(joint,start,14.7,z-.038,z+.038,.084)
    # Drain slots on either side of the axial view; keep the centre clear.
    for s in sgn:
        x=6.681*s
        flat(graphite,x,.112,-8.227,.352,21.827)
        for i in range(4):
            flat(bronze,x+(i-1.5)*.089,.135,-8.227,.044,21.857)
        for i in range(-9,10):
            flat(bronze,x,.158,-8.227+i*1.127,.387,.167)
        for i in range(3):
            x=s*(3.127+i*.176)
            stop=east_margin(x)-1.347
            flat(pale,x,.134,(stop-30.225)*.5,.109,stop+30.225)
    for j in range(-6,7):
        flat(joint,0,.081,-23.127+j*1.003,20.932,.038)
    done(walk,'铺装分格、排水和导向带',lod=122)

def folded_wing():
    # The university depicts an abstract pale sculpture on one side of
    # the forecourt. Only the general silhouette is available, not a survey.
    x=8.5;z=23.52
    def outline(m,y,h,w,d,n=26):
        p=[(x+cos(2*pi*i/n)*w/2,y,z+sin(2*pi*i/n)*d/2) for i in range(n)]
        sweep(m,p[::-1],[(a,y+h,b)for a,_,b in p[::-1]])
    outline(edging,.063,.19,6.962,3.812)
    outline(pine,.236,.136,6.706,3.565)
    outline(pale,.313,.161,2.497,1.668)
    for s in sgn:
        stations=[]
        for i in range(11):
            t=i/10
            y=.452+3.893*(math.sin(t*pi*.563)**.808)
            u=x+s*(.089+.927*t+2.233*t**2)
            w=.811-.741*t**2
            a=z+s*(-.398+.25*t)+.657*t
            d=.816-.735*t
            # Explicit chamfer remains larger than the half-precision grid
            # even at the feather tips. Tiny bevel modifiers fold when packed.
            c=min(.077,w*.188,d*.248)
            stations.append([(u-w*.5,y,a-d+c),(u-w*.5,y,a+d-c),
                             (u-w*.5+c,y,a+d),(u+w*.5-c,y,a+d),
                             (u+w*.5,y,a+d-c),(u+w*.5,y,a-d+c),
                             (u+w*.5-c,y,a-d),(u-w*.5+c,y,a-d)])
        verts=[v for row in stations for v in row];faces=[]
        for i in range(10):
            for j in range(8):
                a=8*i+j;b=8*i+(j+1)%8
                faces.append((a,b,b+8,a+8))
        faces.extend([tuple(range(7,-1,-1)),tuple(range(80,88))])
        batch.emit(enamel,verts,faces)
    done(art,'折翼小品 · 轮廓推定')

def study_site():
    # Context only: footprint of asphalt and open ground, no street objects.
    # These roads are already generated by the public street system.
    ground=material('定位 · 绿地','627056',5)
    tarmac=material('定位 · 道路','55565a',4)
    ground_layer=layer('09  道路定位 · 仅供审图，导出时排除')
    start=len(objects)
    tile(ground,-112,112,-230,68,-.023)
    def convert(x,z):return ((1473-z)/1.057,(x-919)/1.068)
    for w,path in [(27,[(694,1381),(687,1545)]),
                   (10,[(694,1381),(842,1387),(985,1391)]),
                   (10,[(687,1545),(911,1552),(931,1552)]),
                   (11,[(985,1391),(966,1439),(945,1492),(931,1552)])]:
        for a,b in zip(path,path[1:]):
            p,q=convert(*a),convert(*b)
            run(tarmac,p,q,.012+w*.0007,.041,w/1.062)
    done(ground_layer,'四条相邻道路与空地')
    objects[start]['context_only']=True
    del objects[start:]

if __name__=='__main__':
    shell_context()
    study_site()
    crown();end_wings();lobby_doors();roof_lights();side_passages()
    approach();folded_wing();pierced_side()
    camera('东门地面 · 门廊视线',(1.473,2.645,31.454),(0,12.47,-5.375),30)
    camera('内厅雨棚 · 东南视角',(-7.77,2.147,-31.712),(0,5.611,-53.632),32)
    camera('仰望采光环',(0,2.115,-2.576),(0,22.58,-10.181),24)
    camera('院心双井 · 俯视图',(-39.17,74.827,-36.434),(0,12.31,-87.943),35)
    camera('西向封顶对照',(0,117.481,-245.163),(0,10.05,-84.628),34)
    S.finish('round22-center','二号实验楼·东入口与内庭',study,
          (-121.759,104.122,84.436),(0,9.067,-83.853),30,.0036)
    summary=[dict(name=r['name'],v=r['count'],t=r['triangles'],r=r['limit']) for r in records]
    (QA/'geometry.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n','utf-8')
    if '--qa' in sys.argv:
        scene.render.resolution_percentage=64
        scene.cycles.samples=5
        scene.render.filepath=str(QA/'blender.png')
        bpy.ops.render.render(write_still=True)
