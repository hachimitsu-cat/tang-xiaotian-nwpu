"""Rebuild the ten 2.2 south groups from the project root.
First: node qa/r22-south/preview.mjs --capture 99999 (or --before for the baseline).
Then: blender -b --factory-startup --python-exit-code 9 --python modeling/r22-south.py
Use -- --preview for Blender viewport-independent Cycles samples in qa/r22-south.
All dimensions here are in the same east, height, south frame as the game.
"""
from pathlib import Path
import bpy, sys, math, json, runpy
from math import pi, sin, cos, sqrt, atan2
from mathutils import Vector
import numpy as np
HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
QA=ROOT/'qa/r22-south'
EDIT=ROOT/'美术工程'/'2.2南区'
EDIT.mkdir(parents=True,exist_ok=True)
sys.path.insert(0,str(HERE))
sys.dont_write_bytecode=True
import studio_mesh as m
from studio_mesh import beam, box, post, quad, scene, batch, v
pack=runpy.run_path(str(HERE/'r22-south-export.py'))
O=pack['ORIGIN']
name={63:'海天苑四期 · 北段',64:'海天苑四期 · 北内院',65:'海天苑四期 · 南内院',
66:'海天苑四期 · 南段',159:'航宇中心 · 北门厅',160:'航宇中心 · 西翼',
161:'航宇中心 · 大跨厅',162:'航宇中心 · 内庭',163:'航宇中心 · 短翼',
202:'西南片 · 退台实验楼'}
layers={k:m.layer(f'{k:03d}  {name[k]}')for k in O}
def emit(k,desc,lod=0,bevel=0):
    m.done(layers[k],f'#{k} {desc}',bevel=bevel,lod=lod)
    ob=m.objects[-1]
    ob['unit_id']=k
    ob['evidence']='施工期情境示意，单体进度待查' if k<100 else '俯视轮廓参考，未核外墙' if k==202 else '校方方案及轮廓参考，未核竣工面'
    ob['source']='https://jijian.nwpu.edu.cn/info/1052/7873.htm' if k<100 else 'https://liuyuan.nwpu.edu.cn/info/1030/8974.htm' if k==202 else 'https://jijian.nwpu.edu.cn/info/1052/7823.htm'
def metal(label,hex,rough=.41):
    return m.material(label,hex,6,rough,.43)
steel=metal('镀锌｜折边','8a969c')
bright=metal('阳极铝｜缎色','bbc4c2',.34)
steel2=metal('涂装钢｜青灰','55636c')
deep=metal('消光钢｜阴影面','313c43',.53)
pale=metal('涂层板｜暖灰','b8bcb7')
net=m.material('安全防护｜接缝','517e72',4,.81)
rubber=m.material('橡胶｜密封边','2b3437',4,.83)
black=m.material('百叶｜背衬','202931',4)
edge=m.material('压顶｜石灰','c1c1b7',0)
stone=m.material('水泥｜预制','aba79d',0)
slab=m.material('水泥｜养护','948e84',0)
concrete=m.material('水泥｜背光','817d76',0)
sand=m.material('支护｜松木','a9825a',4,.71)
shutter=m.material('模板｜朱红','925443',4,.87)
caution=metal('施工钢｜锈金','cb8c3b',.6)
rust=metal('氧化钢｜锈色','895643',.75)
blue=metal('施工钢｜钢蓝','3d6580',.6)
white=m.material('反光带｜乳白','dbd7c9',4,.34)
lens=m.material('灯罩｜半透白','f0e7d1',4,.21)
pv=[m.material('光伏｜灰蓝'+str(i),c,1,.23,.22) for i,c in enumerate(['405067','475c72','405468','4d6271'])]
glas=m.material('天窗｜冷灰玻璃','485d69',1,.19,.24)
glass2=m.material('天窗｜高光玻璃','5e7888',1,.18,.21)
mull=metal('幕墙｜氧化铝','677580')
# Modelling primitives with variable profiles. Ribbons are watertight
# along the cut edges. Embed ends in counterpart rails to save triangles.
def brace(mat,a,b,w,d=None,cap=False):
    if cap:
        beam(mat,a,b,w,d or w)
        return
    u=(Vector(b)-Vector(a)).normalized()
    t=u.cross(Vector((0,1,0) if abs(u.y)<.999 else (1,0,0))).normalized()
    n=t.cross(u)
    pts=[Vector(p)+(i*w*.5)*n+(j*(d or w)*.5)*t for p in (a,b) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    batch.emit(mat,pts,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def profile(mat,a,b,section):
    # Polygon of (horizontal setback, elevation) pairs along oriented rail.
    d=Vector(b)-Vector(a)
    assert abs(d.y)<1e-5
    n=Vector((-d.z,0,d.x)).normalized()
    pts=[Vector(p)+u*n+Vector((0,h,0)) for p in (a,b) for u,h in section]
    l=len(section)
    faces=[tuple(range(l)),tuple(range(l*2-1,l-1,-1))]
    faces.extend([(i,i+l,(i+1)%l+l,(i+1)%l)for i in range(l)])
    area=sum(p[0]*q[1]-p[1]*q[0] for p,q in zip(section,section[1:]+section[:1]))
    if area<0:faces=[tuple(reversed(f)) for f in faces]
    batch.emit(mat,pts,faces)
class Frame:
    def __init__(self,x,z,angle=0):
        self.x=x;self.z=z;self.c=cos(angle);self.s=sin(angle)
    def __call__(self,u,y,a):
        return (self.x+u*self.c+a*self.s,y,self.z-u*self.s+a*self.c)
    def block(self,m,u,y,a,w,h,d):
        beam(m,self(u-w/2,y,a),self(u+w/2,y,a),h,d)
    def bar(self,m,A,B,w,d=None,cap=False):
        brace(m,self(*A),self(*B),w,d,cap)
    def rail(self,m,u,y,a,w,sec):
        profile(m,self(u-w/2,y,a),self(u+w/2,y,a),sec)

drip=[(-.20,-.11),(.21,-.11),(.24,-.18),(.31,-.18),(.31,.058),(.22,.12),(-.20,.14)]
bead=[(-.19,-.04),(-.15,-.13),(.16,-.13),(.19,-.09),(.19,.061),(.14,.098),(-.19,.098)]
channel=[(-.16,.16),(-.16,-.16),(.16,-.16),(.16,.16),(.094,.16),(.094,-.092),(-.094,-.092),(-.094,.16)]
def pole(mat,f,u,y,a,h,r):
    x,_,z=f(u,y,a);post(mat,x,z,y,y+h,r,8,True)
def tread(mat,f,u,y,a,w,d,h=.154):
    f.rail(mat,u,y,a,w,[(-d/2,-h/2),(d/2,-h/2),(d/2,h/2-.05),(d/2-.046,h/2),(-d/2,h/2)])


# Temporary works are a plausible construction-phase reading. Their precise
# chronology, machinery and colours are deliberately not marked as surveyed.
def crane():
    f=Frame(439.,2061.,-1.157)
    W=1.33
    f.block(concrete,0,.396,0,7.85,.79,7.85)
    f.block(slab,0,.854,0,6.52,.235,6.52)
    for a in (-W,W):
        for b in (-W,W):
            f.block(steel2,a,1.06,b,.582,.295,.582)
            f.block(caution,a,27.7,b,.172,53.2,.172)
        for j in range(12):
            y=1.18+j*4.395
            s=(-1 if j%2 else 1)
            c=white if j in [3,8] else caution
            f.bar(c,(a,y,-W*s),(a,y+4.395,W*s),.147,.125)
            f.bar(c,(-W*s,y,a),(W*s,y+4.395,a),.147,.125)
            f.bar(c,(-W,y,a),(W,y,a),.115)
            f.bar(c,(a,y,-W),(a,y,W),.115)
        f.bar(caution,(a*1.9,.89,0),(a,7.31,0),.28)
        f.bar(caution,(0,.89,a*1.9),(0,7.31,a),.28)
    for y in (46.33,51.34,53.82):
        f.block(caution,0,y,0,4.697,.34,4.291)
    post(deep,439.,2061.,53.91,54.654,3.54,12)
    f.block(caution,0,54.84,0,5.228,.597,4.776)
    for a in (-1,1):
        f.bar(caution,(-1.74,54.942,1.468*a),(-.21,63.217,.801*a),.246,.184)
        f.bar(caution,(1.623,54.942,1.468*a),(-.21,63.217,.801*a),.246,.184)
        f.block(caution,0,57.183,1.279*a,2.717,.19,.18)
        f.bar(steel2,(-.21,63.217,.801*a),(-15.816,55.796,1.555*a),.088)
        f.bar(steel2,(-.21,63.217,.801*a),(19.185,57.196,0),.079)
        f.bar(steel2,(-.21,63.217,.801*a),(44.691,57.196,0),.079)
        f.block(caution,28.701,55.034,1.19*a,54.36,.212,.195)
        f.block(caution,-9.82,55.079,1.551*a,16.541,.286,.224)
    f.block(caution,28.703,57.163,0,54.45,.212,.207)
    for i in range(15):
        u=1.574+i*3.612
        for a in (-1,1):
            f.bar(caution,(u,55.08,1.19*a),(u+1.806,57.135,0),.112)
            f.bar(caution,(u+3.612,55.08,1.19*a),(u+1.806,57.135,0),.112)
        f.block(caution,u,55.021,0,.14,.14,2.396)
    f.block(caution,-9.82,55.199,0,16.62,.179,3.28)
    for i in range(4):
        f.block(slab,-17.414+i*.977,55.831,0,.89,3.581,3.052)
    f.block(steel2,-8.9,56.11,0,5.865,1.781,2.83)
    f.block(white,-8.9,57.104,0,6.125,.229,2.951)
    f.block(caution,2.54,54.81,2.413,3.389,.394,1.841)
    f.block(glas,2.514,56.061,2.413,3.072,2.211,1.72)
    f.block(white,2.546,57.258,2.413,3.411,.221,1.845)
    f.block(caution,39.291,54.673,0,2.311,.681,2.782)
    for a in (-1,1):
        f.block(deep,39.293,47.33,.538*a,.061,14.332,.061)
    f.block(caution,39.293,40.1,0,.942,.828,1.63)
    f.block(black,39.293,39.458,0,.144,.703,.144)
    f.bar(black,(39.293,39.182,0),(39.741,38.852,0),.142)
    f.bar(black,(39.741,38.852,0),(40.05,39.174,0),.142)
    f.block(caution,-.21,63.318,0,.638,.27,1.947)
    emit(65,'天际线 · 格构塔身与索拉式起重臂')
    for y in [46.33,51.34]:
        for s in (-1,1):
            f.block(steel2,0,y+1.247,s*2.04,4.581,.091,.093)
            f.block(steel2,s*2.25,y+1.247,0,.093,.091,4.122)
            for u in (-2.233,0,2.233):
                f.block(steel2,u,y+.644,s*2.04,.09,1.279,.09)
    for j in range(3):
        f.block(caution,1.071+j*1.449,56.112,3.274,.094,2.272,.103)
    f.block(caution,4.062,56.112,2.37,.094,2.272,.103)
    f.block(rust,55.858,56.14,0,.291,2.184,.36)
    for j in range(9):
        f.block(steel2,-5.432-j*.411,56.067,1.46,.18,1.408,.176)
    emit(65,'回转平台栏杆、驾驶窗与平衡臂格栅',218)
crane()

# Three-sided elevator and building ties. Lift faces north or south to avoid
# the short cross wings. No part of either cage intrudes on the eastern gate.
def elevator(k,u,z,s,level):
    f=Frame(u,z,0 if s==1 else pi)
    f.block(slab,0,.301,0,6.313,.6,4.627)
    for d in (-1,1):
        for a in (-1,1):
            f.block(steel2,d*1.04,16.843,a*1.059,.169,32.665,.168)
    for j in range(7):
        y=.84+4.582*j
        for a in (-1,1):
            f.bar(steel,(1.041*a,y,1.055),(1.041*a,y+4.581,-1.055),.124)
            f.bar(steel,(-1.041,y,1.055*a),(1.041,y+4.581,1.055*a),.124)
            f.block(steel,0,y,1.055*a,2.218,.154,.179)
            f.block(steel,a,4.82*j,-2.026,.218,.239,2.794)
            if j:
                f.block(blue,1.944*a,4.82*j+1,-1.743,1.58,2.041,.214)
                f.block(caution,1.944*a,4.82*j+2.052,-1.746,1.581,.157,.261)
    f.block(caution,0,33.322,0,2.748,.352,2.647)
    for a,h in ((-1,1.18),(1,level)):
        f.block(blue,2.116*a,h+1.286,0,2.085,3.465,2.872)
        f.block(blue,2.116*a,h+3.118,0,2.319,.197,3.018)
        f.block(caution,2.116*a,h+.152,0,2.206,.294,3.187)
        f.block(deep,2.116*a,h+1.862,1.456,1.59,1.461,.134)
        for t in range(4):
            f.block(steel,(1.591+t*.351)*a,h+1.872,1.539,.055,1.463,.065)
        f.block(steel2,2.116*a,1.203,1.911,2.017,1.796,.17)
    emit(k,'施工升降机 · 双笼、附墙架、层门',275)
elevator(63,453.916,1948.19,-1,19.308)
elevator(64,416.71,2040.73,1,9.712)


# Alternate complete and unstripped stair cores, partial deck forms and
# two distinct patterns of retained timber. The low wings get edge returns.
for k,w in zip(range(63,67),[101.69,117.14,118.81,117.21]):
    x,z=O[k];f=Frame(x,z)
    sign=1 if k in (63,66) else -1
    u=sign*(w/2-4.68)
    H=28.92
    for s in (-1,1):
        e=Frame(x+s*w/2,z,pi/2*s)
        e.block(steel,0,H+.126,.186,21.36,.334,.392)
        for a in (-1,1):
            e.block(steel2,a*10.941,15.441,.814,.148,30.863,.155)
        for j in range(6):
            y=4.82*j+4.61
            e.block(steel,0,y,.81,22.063,.137,.153)
            if (j+k+(1 if s>0 else 0))%3:
                e.block(net if (j+k)%3 else blue,0,y+1.012,.719,21.752,1.871,.105)
            else:
                for a in (-1,1):
                    e.bar(steel,(a*10.887,y,.813),(a*4.339,y+4.807,.813),.11)
        for a in (-1,1):
            e.block(steel,a*4.353,15.49,.814,.132,30.981,.138)
        e.block(caution,0,30.801,.824,22.01,.161,.14)
        f.block(concrete,s*(w/2-4.68),H+1.852,0,8.039,.251,6.216)
    # Benched out exposed stair return; cast openings only on some faces.
    h=[3.62,2.671,2.144,3.317][k-63]
    y=H+1.972
    for a in (-1,1):
        f.block(stone,u+a*3.513,y+h/2,0,.446,h,5.817)
        f.block(slab,u-a*2.324,y+h/2,-2.674,2.334,h,.388)
        f.block(concrete,u-a*2.324,y+h/2,2.674,2.334,h,.388)
        f.block(deep,u-a*2.324,y+h*.5,a*2.89,1.658,h*.572,.141)
    f.block(slab,u,y+h+.061,0,7.815,.241,6.075)
    if k in (63,66):
        f.block(blue,u,y+h+.211,0,8.151,.15,6.411)
        for j in range(6):f.block(steel,u+(j-2.5)*1.437,y+h+.29,0,.086,.082,6.364)
    else:
        f.block(shutter,u,y+h+.214,0,7.433,.174,5.818)
        for j in range(5):f.block(sand,u+(j-2)*1.686,y+h+.316,0,.216,.162,6.851)
    # Non-identical end stacks, kicker returns and unpoured parapet ends.
    for s in (-1,1):
        span=w*(.26+((k+2*s)%4)*.042)
        f.block(stone,s*(w*.5-span/2),H+.437,s*9.97,span,.88,.386)
        i=(k-63)
        f.block(sand,s*(w*.5-span/2),H+.694,s*10.296,span-.474,.21,.166)
        count=2+i if s>0 else 4-i
        for j in range(count):
            xp=s*(w*.5-span-2.44-4.817*j)
            f.block(slab,xp,H+.473,s*9.7,.624,.947,.675)
            for a in (-1,1):
                f.block(rust,xp+a*.196,H+1.552,s*9.7,.066,1.67,.061)
    emit(k,'端部脚手架、挑边、错层出屋面梯间',330)
    # Distinct roof conditions, form stripping and material stacks.
    ux=[-19.46,-6.72,17.364,-24.322][k-63]
    for j in range(2+(k-63)%3):
        zz=(j-1.5)*3.754+.193*(k-63)
        nx=ux+j*.47*(-1)**k
        mat=[sand,steel2,shutter,steel][(k+j)%4]
        for a in (-1,1):f.block(concrete,nx+3.132*a,H+.163,zz,.459,.331,2.862)
        f.block(mat,nx,H+.687,zz,9.461,1.024,2.431)
        for a in (-1,1):f.block(bright,nx+3.157*a,H+.696,zz,.151,1.054,2.494)
        for i in (-1,0,1):
            f.block(deep,nx,H+1.202,zz+i*.6,9.457,.059,.043)
    if k in (64,66):
        for j in range(4):
            f.block(shutter,8.5+j*4.746,H+.101,-3.617,4.683,.209,8.174)
            f.block(sand,6.129+j*4.746,H+.287,-3.717,.188,.178,8.367)
    else:
        for j in range(5):
            f.block(deep,ux+16.389,H+.189,j*.489-7.387,8.735,.38,.42)
    # Isolated loading platform. Keep the east side gate itself clear.
    G=Frame(x+(-21.39 if k in (63,66) else 12.437),z+(11.783 if k%2 else -11.783),0 if k%2 else pi)
    n=[4,3,2,5][k-63]
    y=4.82*n
    G.block(steel2,0,y-.309,1.713,6.39,.362,5.511)
    for s in (-1,1):
        G.block(caution,s*3.029,y+.753,1.77,.154,1.336,5.22)
        for i in (0,1,2):G.block(steel2,s*3.042,y+.774,-.695+i*2.45,.197,1.785,.192)
        G.bar(steel2,(s*3.013,y-.254,4.265),(s*3.013,y+4.714,-1.82),.109)
    G.block(caution,0,y+.259,4.389,6.186,.82,.201)
    for j in range(-4,5):G.block(black,j*.698,y+.256,4.518,.34,.81,.062)
    G.block(sand,0,y+.291,1.433,4.253,.796,2.21)
    emit(k,'楼板钢筋、模板堆垛与斜拉卸料台',191)

for k,x,z,d,side in [(63,393.63,1987.76,32.67,-1),(64,472.08,1994.44,45.473,1),(65,388.76,2063.51,51.83,-1),(66,467.72,2140.76,32.13,1)]:
    f=Frame(x,z,side*pi/2)
    f.block(concrete,0,14.82,side*6.154,d,.367,1.432)
    for a in (-1,1):
        f.block(steel2,0,15.863,7.462*a,d,.131,.146)
        f.block(caution,0,15.286,7.465*a,d,.216,.142)
        for j in range(9):
            u=(j/8-.5)*d
            f.block(steel2,u,15.288,7.463*a,.114,1.311,.128)
    for j in range(5):
        u=(j/5-.4)*d
        if k==64 or k==65 and j<=2:
            f.block(blue,u,8.135,7.25,d*.2-.235,2.443,.121)
            f.block(net,u,12.333,7.25,d*.2-.148,3.637,.151)
        else:
            f.bar(steel,(u-d*.095,9.71,7.298),(u+d*.095,14.267,7.298),.128)
        for h in (4.335,9.186,14.006):
            f.block(slab,u,h,7.14,d*.20,.662,.792)
    if k in (65,66):
        f.block(slab,0,15.289,0,6.416,1.042,7.113)
        for i in range(6):
            f.block(sand,-2.636+1.04*i,15.872,0,.286,.201,7.293)
    emit(k,'低翼边梁与层间临边防护',184)


def portal(k,f,w):
    # Preserve the two sets of lettering and the outer pilasters. A built-up
    # lintel hides the edge of the sheet canopy without covering the sign.
    f.rail(steel,0,6.684,8.925,w+1.101,[(-.221,.21),(.231,.21),(.231,-.011),(.153,-.01),(.153,-.259),(-.218,-.259)])
    f.block(deep,0,6.391,8.793,w+1.169,.089,.553)
    f.block(bright,0,6.792,9.172,w+1.054,.049,.048)
    n=6 if k==159 else 4
    for i in range(n+1):
        u=(i/n-.5)*(w-.515)
        f.block(deep,u,6.685,9.164,.052,.372,.041)
        if i not in [0,n] and not i==n//2:
            f.block(steel,u,6.188,6.234,.113,.202,5.144)
            f.block(lens,u,6.051,7.014,.148,.085,2.283)
    for s in (-1,1):
        u=(w*.5-.99)*s
        f.block(steel2,u,6.388,6.756,.337,.328,4.234)
        f.bar(steel,(u,9.817,4.677),(u,6.941,8.651),.103)
        f.block(mull,u,9.749,4.765,.453,.512,.277)
        f.block(deep,u,6.959,8.615,.249,.295,.434)
        f.block(bright,u,6.996,8.745,.123,.127,.258)
        for v0,h in ((6.377,6.45),(6.636,.631)):
            if h>4:
                f.block(mull,(10.79 if k==159 else 7.9)*s,h/2,v0,.26,h,.299)
            else:
                f.block(edge,(10.79 if k==159 else 7.9)*s,.399,v0,.535,h,.28)
        # Housings behind flanking panes. Read as shadow rather than signage.
        f.block(steel2,w*.39*s,5.599,3.216,3.288,.223,.935)
        for i in range(6):
            f.rail(mull,w*.39*s,4.185+i*.221,3.159,3.13,[(-.206,.108),(-.206,.156),(.217,.013),(.219,-.049)])
    for n0 in range(4):
        a=n0*.53+3.53
        f.block(steel2,0,.821-.162*n0,a+.191,w*.476,.024,.095)
    emit(k,'雨庇 · 侧向拉杆、铝包边、檐底线灯和踏步收条',198)
    for s in (-1,1):
        # Folded caps at panel divisions. Relief is visible even when the
        # brushed-metal shader is replaced by the phone's low-cost variant.
        for h in (10.41,15.75,21.09):
            f.block(steel2,s*w*.373,h+.227,2.929,w*.205,.098,.392)
            f.rail(bright,s*w*.373,h+.314,2.989,w*.209,bead)
        f.block(mull,s*w*.481,15.986,4.765,.192,17.629,.088)
        for i in range(6):
            f.block(deep,s*w*.481,8.12+3.016*i,4.812,.213,.086,.151)
    f.rail(steel,0,28.381,4.713,w+1.239,drip)
    for s in (-1,1):
        f.block(bright,s*(w*.5+.134),28.408,1.114,.363,.186,7.456)
    emit(k,'门厅 · 双折窗槛、压顶和板缝',219)
portal(159,Frame(819.,1582.5,pi),28.)
portal(160,Frame(736.,1650.,-pi/2),20.)
# More texture on the two bands either side of the high entrance. These
# breaks retain the axial rhythm while leaving the forecourt unobstructed.
f=Frame(819.,1582.5,pi)
for s in (-1,1):
    for a in (15.549,23.604):
        f.block(steel2,a*s,13.401,2.707,.112,23.981,.226)
        for y in (5.611,10.417,15.723,20.913):
            f.block(mull,a*s,y,2.742,.279,.104,.379)
    for i in range(5):
        h=2.183+5.22*i
        f.block(mull,s*19.57,h+.682,1.631,7.782,.114,.34)
        for j in range(2):
            u=(17.524+j*4.077)*s
            f.block(steel2,u,h+.677,1.676,.119,3.9,.392)
    for i in range(4):
        u=(28.539+7.656*i)*s
        f.block(mull,u,13.173,1.107,.087,25.364,.145)
        f.block(pale,u,25.941,1.063,.702,.318,.502)
# Edge trims to the stepped plinth above the recessed high entrance.
for j in (-1,1):
    f.block(steel,j*14.219,28.536,-8.944,.312,.428,26.99)
f.block(steel,0,28.521,-22.329,28.693,.416,.226)
f.rail(bright,0,28.777,-22.338,28.858,drip)
emit(159,'两翼遮阳竖梃、台基与收边',268)

# Faceted west wing. Twin standing channels run over the primary blind.
# Three-sided folds leave discrete thin gloss highlights from oblique views.
f=Frame(736.,1621.,-pi/2)
for j in range(11):
    u=(j-5)*2.1561
    f.block(steel2,u+.097,13.32,3.205,.123,23.64,.22)
    f.block(bright,u-.071,13.318,3.211,.204,23.638,.157)
    for y in [5.244,10.372,15.5,20.628]:
        f.block(mull,u,y,3.249,.433,.099,.206)
for h in [1.422,24.947]:
    f.rail(steel,0,h,3.172,22.119,drip)
    f.block(pale,0,h,2.581,22.16,.211,1.357)
f.block(steel2,0,1.236,2.839,22.119,.129,.961)
emit(160,'西侧深窗 · 非对称铝槽、百叶端封与压脚',196)
f=Frame(747.39,1593.71,-3*pi/4)
for s in (-1,1):
    f.block(mull,s*14.091,16.516,1.161,.336,19.075,.377)
    for i in range(5):
        f.block(deep,s*14.103,8.683+i*4.067,1.349,.391,.071,.082)
    f.block(steel2,s*12.731,3.053,1.937,.529,5.996,.23)
    f.bar(steel,(s*12.762,5.856,2.066),(s*10.713,5.856,2.066),.251)
for i in range(-5,6):
    f.block(steel2,i*2.557,5.798,1.715,.16,.223,2.337)
    if i%2==0:
        f.block(lens,i*2.557,5.622,1.953,.153,.143,1.213)
f.rail(bright,0,6.143,2.964,30.233,drip)
f.rail(mull,0,26.743,.172,30.932,drip)
for h in [8.273,17.015,22.612]:
    f.block(steel2,0,h,1.078,28.994,.111,.143)
emit(160,'转角门廊 · 斜向铝边与檐下次梁',202)

# October 2025 photograph of No. 2 Laboratory, left edge. Looking west,
# the stepped head opposite the lab and the NW chamfer are visible as the
# site concrete frame. Read the vertical openings, parapet returns and roof
# pits. Finished surfaces and the doorway lettering remain interpretative.
f=Frame(819.,1582.5,pi)
for u0,u1 in ((-69.58,-14.83),(14.83,58.284)):
    center=(u0+u1)*.5;length=u1-u0
    for a in (-.257,-22.642):
        f.block(edge,center,27.409,a,length,1.116,.43)
        f.block(pale,center,27.987,a,length+.06,.139,.588)
    count=round(length/5.17)
    for j in range(count+1):
        u=u0+j*length/count
        f.block(stone,u,27.367,-.496,.457,1.18,.586)
        f.block(concrete,u,27.362,-22.33,.379,1.216,.636)
for s in (-1,1):
    f.block(edge,14.617*s,28.857,-9.036,.511,1.514,27.289)
    f.block(pale,14.617*s,29.676,-9.036,.677,.159,27.296)
    f.block(steel2,14.629*s,28.558,-8.91,.529,.236,26.263)
    for i in range(5):
        f.block(edge,14.178*s,28.856,-19.728+i*5.199,.572,1.572,.614)
f.block(edge,0,28.846,4.491,29.64,1.149,.498)
f.block(pale,0,29.471,4.491,29.831,.163,.598)
# Five storeys at the east return. Recessed middle openings share columns
# across three levels, with a wider open top band and a separate ground bay.
for i in range(12):
    u=-24.924-i*(129./31.)
    if u < -69.8:continue
    f.block(edge,u,13.179,.797,.71,15.818,.921)
    f.block(slab,u,13.179,1.249,.346,15.802,.174)
    if i%2==0:
        f.block(edge,u,2.691,.823,.989,5.411,1.027)
        f.block(edge,u,23.624,.825,.816,5.15,.981)
for y in (5.168,10.398,15.628,20.858,26.088):
    f.block(edge,-46.993,y,.757,45.531,.784,1.143)
    f.block(mull,-46.993,y-.411,1.224,45.61,.098,.304)
for s in (-1,1):
    f.block(pale,5.217*s,18.358,3.097,.415,15.712,.619)
for h in (10.224,15.591,20.927,26.136):
    f.block(pale,0,h,3.317,27.899,.486,.889)
emit(159,'施工航拍左缘 · 双层抬高入口、连续三层窗间墙与屋顶围边',318)
m.objects[-1]['source']='https://jijian.nwpu.edu.cn/info/1059/6853.htm'
m.objects[-1]['evidence']='2 号实验楼封顶影像左侧可见北门厅和东翼框架，竣工面未核。'
# Rectangular roof recess on the approach to the NW chamfer. A separate
# perimeter follows the diagonal precisely, then turns along the west block.
f=Frame(819.,1582.5,pi)
u,a=45.034,-7.688
f.block(deep,u,26.577,a,7.814,.135,6.745)
for s in (-1,1):
    f.block(stone,u+s*4.02,27.476,a,.347,1.982,7.223)
    f.block(pale,u+s*4.02,28.547,a,.536,.191,7.408)
    f.block(stone,u,27.476,a+s*3.309,7.817,1.982,.416)
    f.block(pale,u,28.547,a+s*3.309,7.849,.192,.539)
f=Frame(747.39,1593.71,-3*pi/4)
f.block(edge,0,27.316,-.152,30.986,1.309,.441)
f.block(pale,0,28.067,-.15,31.046,.187,.564)
for j in range(-3,4):f.block(stone,j*4.853,27.363,-.407,.394,1.397,.682)
for s in (-1,1):
    f.block(pale,s*6.717,28.842,-7.176,5.773,.175,5.16)
    f.block(steel2,s*6.717,28.963,-7.176,4.904,.077,4.359)
    for t in (-1,1):f.block(edge,s*6.717+t*2.617,29.157,-7.176,.464,.711,5.14)
    for t in (-1,1):f.block(edge,s*6.717,29.157,-7.176+t*2.316,4.777,.711,.445)
f=Frame(736.,1640.,-pi/2)
f.block(edge,1.875,27.347,-.255,78.38,1.179,.491)
f.block(pale,1.875,28.017,-.256,78.46,.184,.611)
for i in range(16):f.block(stone,-36.563+i*5.11,27.34,-.472,.452,1.237,.688)
emit(160,'组图左上角 · 折面压顶、挡墙内肋及采光井围边',292)
m.objects[-1]['source']='https://jijian.nwpu.edu.cn/info/1059/6853.htm'
m.objects[-1]['evidence']='2 号实验楼封顶影像左上角可见斜切角和相邻侧翼局部屋面，未核西向门厅。'


def glazed_strip(f,mat,u,a,w,d,y1,y2):
    # One folded edge per bank, closed undercoat, superimposed glazing
    # separated from the deck. The normal of the top always faces the sky.
    f.rail(mull,u,y1,a,w,[(-d/2,-.175),(d/2,y2-y1-.175),(d/2,y2-y1),(-d/2,0)])
    n=round(w/2.32)
    def P(x,t):return f(x,y1+.036+(y2-y1)*t,a+(t-.5)*d)
    for i in range(n):
        l=u+(i/n-.5)*w+.061
        r=u+((i+1)/n-.5)*w-.061
        quad(mat[i%len(mat)],P(l,.025),P(l,.975),P(r,.975),P(r,.025))
    f.block(bright,u,y1+.018,a-d*.5,w+.117,.147,.125)
    f.block(bright,u,y2+.022,a+d*.5,w+.117,.148,.123)

f=Frame(864.,1675.)
# Support frames land on the two opposing roof slopes, with each foot
# descending into its respective plane. A low vented transom closes the ends.
for s in (-1,1):
    for a in (-1,1):
        f.block(deep,s*7.714,33.218,33.461*a,.719,.794,.891)
    f.block(steel2,s*8.461,34.721,0,.462,.461,67.515)
    f.block(pale,s*9.604,35.081,0,.196,.622,67.593)
    for j in range(9):
        a=8.281*(j-4)
        f.block(mull,s*8.462,33.802,a,.328,1.886,.343)
        f.block(deep,s*8.462,33.079,a,.719,.232,.751)
        f.bar(steel2,(s*8.461,33.501,a),(s*6.438,34.777,a),.131)
        if j<8:
            f.bar(steel,(s*8.465,33.109,a),(s*8.465,34.779,a+3.211),.122)
            f.bar(steel,(s*8.465,34.779,a+5.07),(s*8.465,33.104,a+8.281),.122)
for j in range(9):
    a=8.281*(j-4)
    f.block(steel2,0,34.835,a,19.331,.309,.281)
for s in (-1,1):
    f.block(pale,0,34.925,33.657*s,19.532,.706,.233)
    f.block(deep,0,34.194,33.227*s,15.635,.748,.242)
    for j in range(3):f.block(mull,0,33.913+.261*j,33.377*s,15.762,.131,.331)
for j in [-3,-2,-1,0,1,2,3]:
    f.block(steel,j*2.388,35.078,0,.204,.298,67.436)
for j in range(16):
    a=(j-7.5)*4.153
    glazed_strip(f,pv[j%4:]+pv[:j%4],0,a,19.162,4.014,35.922,35.311)
for j in range(9):
    x=(j-4)*2.392
    for i in range(16):
        a=(i-7.5)*4.153
        # Narrow standing seams. Upper and lower skins already form the
        # sides of the cassette, so a single strip carries the highlight.
        q=(x-.045,35.986,a-1.988);r=(x-.045,35.389,a+2.009)
        quad(bright,f(*q),f(*r),f(x+.045,r[1],r[2]),f(x+.045,q[1],q[2]))
emit(161,'大跨屋顶 · 成排斜板、独立收边、连续纵梁及三角托架')
# Level transitions at both gables should terminate in a closed triangular
# cheek instead of the open crack under the former two floating planes.
for s in (-1,1):
    a=37.873*s
    wallpoints=[(-20.911,30.989),(20.911,30.989),(0.,33.926)]
    pts=[f(x,y,a+b) for b in (-.14,.14) for x,y in wallpoints]
    batch.emit(pale,pts,[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)])
    f.block(steel2,0,31.013,a,41.925,.231,.558)
    for t in (-1,1):
        f.bar(mull,(0,34.071,a+s*.152),(20.986*t,31.164,a+s*.152),.239,.327)
        f.block(steel,13.416*t,31.612,a,.137,1.117,.288)
    f.block(steel2,0,32.246,a,11.018,1.874,.344)
    for i in range(5):
        f.rail(bright,0,31.571+i*.33,a+s*.254,10.836,[(-.088,.13),(-.088,.197),(.165,.031),(.165,-.025)])
for s in (-1,1):
    f.block(steel2,s*20.887,31.126,0,.351,.296,77.811)
    profile(mull,f(s*20.873,31.059,-38.74),f(s*20.873,31.059,38.74),channel)
    for j in range(14):
        a=(j-6.5)*5.742
        f.bar(steel,(s*.116,34.278,a),(s*20.864,31.452,a),.084,.123)
emit(161,'大跨屋顶 · 人字封山板、端部百叶与边沟',298)
# Western court pergola consists of a single slope, with interruption only
# for expansion joints. Supports avoid the service rooms at roof centre.
f=Frame(768.5,1692.)
Y=lambda a:30.342-a*.061
for i in [-2,-1,0,1,2]:
    u=i*7.592
    f.bar(steel2,(u,Y(-7.92)-.45,-7.92),(u,Y(7.92)-.45,7.92),.267,.276,True)
    for s in (-1,1):
        a=6.67*s
        h=Y(a)-.583
        f.block(mull,u,(26.5+h)/2,a,.197,h-26.5,.211)
        f.block(slab,u,26.779,a,.666,.615,.719)
        f.bar(steel,(u,h-1.172,a),(u,h-.012,a-1.49*s),.135)
        if i<2:
            f.bar(steel,(u,h-1.198,a),(u+1.324,h+.075,a),.127)
for i in range(7):
    a=(i-3)*2.571
    f.block(steel2,0,Y(a)-.18,a,32.943,.213,.22)
for i in range(6):
    a=(i-2.5)*2.571
    glazed_strip(f,pv[i%4:]+pv[:i%4],0,a,32.737,2.521,Y(a-1.26),Y(a+1.26))
for i in range(-7,8):
    u=i*2.3376
    f.bar(bright,(u,Y(-7.783)+.054,-7.783),(u,Y(7.783)+.054,7.783),.097,.103,True)
emit(162,'西院光伏雨棚 · 同坡玻璃组件、端架、交叉支座')
f=Frame(786.,1643.5,pi)
u=-1.467
for j in range(4):
    y=7.785+j*5.032
    for s in (-1,1):
        f.block(steel2,u+s*1.438,y,1.889,.143,3.488,.412)
        f.block(bright,u+s*1.529,y,1.976,.142,3.63,.645)
    f.rail(steel2,u,y+1.738,2.034,3.231,drip)
    f.rail(mull,u,y-1.761,2.073,3.241,drip)
    f.block(deep,u,y+.825,2.094,2.846,.121,.102)
    # Shallow opening lights tilt outward at alternating levels.
    if j in (1,3):
        f.bar(glass2,(u,y+.946,2.267),(u,y+1.526,1.991),.078,2.515,True)
        for s in (-1,1):
            f.bar(steel2,(u+1.247*s,y+.912,2.276),(u+1.247*s,y+1.564,1.985),.071)
        f.block(mull,u,y+.933,2.262,2.567,.09,.114)
for j in range(5):
    f.block(mull,0,5.286+j*5.119,1.746,13.864,.05,.048)
for s in (-1,1):
    f.block(mull,s*6.548,13.817,1.741,.133,24.597,.156)
    f.block(pale,s*6.701,13.853,1.883,.196,24.829,.372)
    f.bar(steel,(s*3.961,5.708,1.787),(s*3.961,4.925,4.372),.093)
    f.block(steel2,3.981*s,2.651,2.148,.287,4.511,.958)
    f.block(lens,3.981*s,2.883,2.669,.168,1.13,.126)
f.rail(steel,0,4.891,4.545,9.672,drip)
f.rail(mull,0,26.827,1.92,14.33,drip)
emit(162,'折翼 · 外开悬窗、背衬与悬挑窗楣',171)
# The real construction aerial fixes the short block's uninterrupted inner
# parapet. The pipes, service hatch and east entry remain interpretation.
f=Frame(767.,1728.)
for s in (-1,1):
    f.block(steel2,0,21.379,s*10.203,36.609,.181,.473)
    f.block(steel,0,21.628,s*10.847,37.271,.214,.259)
    f.rail(pale,0,22.426,s*11.341,38.599,bead)
    f.block(steel2,s*18.046,21.389,0,.413,.162,20.251)
    f.block(pale,s*18.978,22.428,0,.679,.219,22.825)
    for j in range(4):
        u=(j-1.5)*8.228
        f.block(deep,u,21.423,s*10.182,.992,.123,.571)
        for a in (-1,1):f.block(steel,u+a*.216,21.496,s*10.182,.049,.048,.545)
for j in (-1,1):
    f.block(deep,0,22.711,j*2.659,6.043,1.429,.298)
    for i in range(6):f.block(mull,0,22.106+.256*i,j*2.865,6.128,.121,.218)
f.rail(steel,0,24.059,-2.882,7.548,drip)
f.rail(steel,0,24.059,2.882,7.548,drip)
emit(163,'矩形低屋顶 · 内侧天沟、收水篦与排风帽',290)
f=Frame(786.5,1728.,pi/2)
for h in (6.092,10.649,15.16,19.378):
    f.block(steel2,0,h,.974,9.651,.399,.34)
    f.rail(bright,0,h+.208,1.172,9.683,bead)
for s in (-1,1):
    f.block(steel2,4.946*s,12.659,2.622,.174,14.911,.206)
    for j in range(5):
        f.block(mull,5.269*s,5.748+j*3.47,2.663,.808,.076,.149)
    f.bar(mull,(4.415*s,5.697,5.001),(4.415*s,7.552,1.24),.12)
    f.block(deep,4.19*s,5.1,4.354,.455,.409,.491)
    f.block(edge,4.19*s,.609,4.354,.488,1.005,.491)
    f.block(mull,4.209*s,2.694,2.23,.579,3.938,.466)
    f.block(lens,4.209*s,2.926,2.532,.21,.876,.177)
    for j in range(6):
        f.block(steel,7.328*s,2.284+j*.179,.868,2.751,.066,.414)
for j in range(-4,5):f.block(steel2,j*1.116,5.198,3.201,.143,.282,3.94)
f.rail(steel,0,5.638,5.297,11.469,drip)
f.block(black,0,5.221,5.201,11.252,.122,.091)
for j in range(3):
    f.block(steel2,0,.662-.162*j,2.304+.53*j,8.872,.037,.079)
emit(163,'短翼门廊 · 层间横梁、斜拉檐口和入口脚灯',196)


# No legible, attributable facade photo for the south-west hall was found.
# Proportions come from the existing registered footprint. Do not introduce
# signage, plant specifications or a reference to a laboratory interior.
f=Frame(594.08,2911.7)
for j in range(-2,3):
    a=12.58*j
    for s in (-1,1):
        u=s*2.003
        f.block(mull,u,19.077,a,.239,.249,10.415)
        f.block(steel2,s*2.197,18.624,a,.224,.953,10.593)
        # Raised continuous split light. Dark sill remains in recessed edge.
        for n in range(6):
            z=a+(n-2.5)*1.583
            f.bar(glass2 if (n+j)%4 else glas,(0.,19.574,z),(s*1.889,19.269,z),.074,1.49,True)
        for n in range(-3,4):
            z=a+n*1.583
            f.bar(bright,(0.,19.604,z),(s*1.983,19.284,z),.106,.109,True)
        for t in (-1,1):
            f.block(steel,u*.5,19.227,a+4.696*t,1.959,.337,.136)
            pts=[f(x,y,a+4.75*t+dz) for dz in (-.085,.085) for x,y in [(0,19.179),(u,19.179),(0,19.569)]]
            side=[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]
            batch.emit(mull,pts,side if s>0 else [tuple(reversed(ff))for ff in side])
    f.block(pale,0,19.613,a,.312,.199,9.799)
    for s in (-1,1):
        f.rail(steel,0,19.081,a+s*5.151,4.548,drip)
for s in (-1,1):
    f.block(steel,s*9.336,18.37,0,.464,.195,64.673)
    profile(mull,f(9.861*s,18.01,-32.161),f(9.861*s,18.01,32.161),channel)
emit(202,'高低跨 · 五段双坡采光器、侧封板与两侧天沟',310)
for side in (-1,1):
    f=Frame(594.08+side*9.28,2911.7,side*pi/2)
    for j in range(6):
        u=(j-2.5)*10.587
        f.block(steel2,u,14.988,.976,9.437,.163,.694)
        # Recessed reveals, with end closures and visible drip slot.
        f.block(mull,u,11.973,.815,9.361,.171,.543)
        for s in (-1,1):
            f.block(mull,u+s*4.651,13.482,.749,.137,3.022,.469)
        if side>0 and j in [3,4]:continue
        f.rail(steel, u,10.674,1.454,7.398,drip)
        f.block(steel2,u,8.524,1.591,.14,3.711,.205)
        for s in (-1,1):
            f.block(steel,u+s*3.332,8.53,1.571,.14,3.771,.208)
            f.bar(mull,(u+2.992*s,10.526,1.578),(u+2.992*s,10.068,1.031),.121)
        f.rail(mull,u,6.653,1.431,6.833,drip)
    for j in [-3,-1,1,3]:
        if side>0 and j==1:continue
        u=j*10.587
        f.bar(steel,(u,18.016,.647),(u,17.564,.969),.151,.154)
        f.bar(steel,(u,.812,.969),(u,.45,1.323),.151,.147)
        f.block(steel2,u,17.631,.908,.366,.481,.41)
        f.block(deep,u,.214,1.477,.824,.221,.741)
        for a in (-1,0,1):
            f.block(steel,u+a*.197,.334,1.49,.11,.037,.674)
emit(202,'齐檐侧窗 · 百叶分段、落水弯头、收口与泄水口',168)
# A restrained vestibule, without branding. Use continuous machined returns,
# recognisable eaves and separated door jambs even in the unlit mesh view.
for x,z,q,w,d in [(610.932,2901.61,pi/2,8.742,3.763),(599.62,2862.0225,pi,6.939,2.82)]:
    f=Frame(x,z,q)
    f.rail(steel,0,4.923,d+1.111,w+2.122,drip)
    f.block(deep,0,4.627,d+1.116,w+1.937,.149,.273)
    for s in (-1,1):
        u=(w*.5+.203)*s
        f.block(steel2,u,4.353,d+.461,.43,.481,.387)
        f.bar(mull,(u,3.714,d+.449),(u,4.476,d-.562),.137)
        f.block(steel,u,2.819,1.619,.314,3.442,.384)
        f.block(white,u,2.687,1.864,.176,1.112,.107)
        f.block(steel2,u,2.156,1.961,.277,.117,.351)
        f.block(steel2,u,3.278,1.961,.277,.117,.351)
        f.block(lens,1.723*s,4.435,d,.178,.189,d-.907)
    for j in (-1,0,1):
        f.block(deep,j*(w*.5-.73),4.089,1.956,.137,.798,.349)
    if q==pi/2:
        for j in range(8):
            u=(j-3.5)*2.001
            f.block(steel2,u,10.272,1.024,.083,2.089,.463)
        for s in (-1,1):
            for a in (5.314,8.329):
                f.block(mull,a*s,7.803,.911,.166,6.514,.384)
        f.rail(steel2,0,11.398,1.428,17.516,drip)
        f.block(deep,0,9.137,.794,15.966,.313,.399)
        for j in range(6):
            f.block(mull,0,9.433+j*.278,1.289,16.339,.093,.461)
        for s in (-1,1):
            f.block(steel2,s*8.361,10.177,1.154,.246,2.313,.309)
    else:
        for j in range(4):
            f.block(mull,(j-1.5)*1.898,10.913,1.271,.182,2.674,.747)
        f.block(steel2,0,12.879,1.626,8.611,.148,.283)
emit(202,'入口与退台 · 双层铝檐、钢角座、灯槽及侧向遮阳',138)
f=Frame(594.08,2944.)
for s in (-1,1):
    f.block(mull,6.594*s,4.97,.828,.253,9.552,.269)
    f.block(pale,6.873*s,4.693,.899,.228,9.211,.392)
    f.block(steel2,s*5.416,9.354,2.495,.239,.317,4.819)
    f.block(lens,s*5.416,9.131,2.934,.187,.197,2.322)
    for j in range(4):
        f.block(deep,s*6.616,1.163+2.432*j,.988,.229,.328,.243)
f.rail(steel,0,9.825,4.933,16.121,drip)
for u in (-4.138,0,4.138):f.block(mull,u,8.725,.858,2.411,.231,.19)
emit(202,'南端装卸檐 · 轨槽与上悬压边',129)


bpy.context.view_layer.update()
if '--editor-only' not in sys.argv: pack['export'](ROOT)


# Capture existing game shells in separate non-exporting collections. Each
# instance set is merged per area, retaining material slots and independent
# vertices for edit-mode linked selection. The JS source still owns them.
context=m.layer('900  游戏底模参考（不再导出）')
context.hide_select=True
cache={}
def context_mat(c):
    if c not in cache:cache[c]=m.material('参考底模｜'+c,c,0,.77)
    return cache[c]
def refmesh(mode):
    src=QA/(mode+'-base.json')
    if not src.is_file():
        print('No optional reference context at',src)
        return
    data=json.loads(src.read_text(encoding='utf-8-sig'))
    for group,a in enumerate(data):
        positions=np.array(a['p'],dtype=np.float64).reshape(-1,3)
        triangles=np.array(a['ix'],dtype=np.int32).reshape(-1,3) if a['ix'] else np.arange(len(positions),dtype=np.int32).reshape(-1,3)
        points=[];faces=[];materials=[];idx=[];table={}
        colours=np.array(a['c'],dtype=np.float64).reshape(-1,3) if a['c'] else None
        if colours is not None:
            means=colours[triangles].mean(axis=1)
            rgb=np.clip(np.where(means<=.0031308,12.92*means,1.055*means**(1/2.4)-.055),0,1)
            facecol=[bytes(row).hex()for row in np.rint(rgb*255).astype('uint8')]
        for item in a['items']:
            matrix=np.array(item[1:]).reshape(4,4,order='F')
            arr=positions@matrix[:3,:3].T+matrix[:3,3]
            offset=len(points)
            points.extend((arr[:,[0,2,1]]*[1,-1,1]).tolist())
            faces.extend((triangles+offset).tolist())
            cols=[item[0]]*len(triangles) if colours is None else facecol
            for colour in cols:
                if colour not in table:
                    table[colour]=len(materials);materials.append(context_mat(colour))
                idx.append(table[colour])
        title='底模 · '+{'dorm':'海天苑四期','south':'北组团','lake':'西南实验楼'}[mode]+f' {1+group:02d}'
        mesh=bpy.data.meshes.new(title)
        mesh.from_pydata(points,[],faces)
        for mat in materials:mesh.materials.append(mat)
        mesh.polygons.foreach_set('material_index',np.array(idx,dtype=np.int32))
        mesh.validate();mesh.update()
        ob=bpy.data.objects.new(title,mesh)
        ob['content']='仅参考。正立面题字、植被、铺装和游戏着色器不在此参考底模中。'
        context.objects.link(ob)
for mode in ('dorm','south','lake'):refmesh(mode)
floor=m.layer('910  工作台底板（不导出）')
floor.hide_select=True
for label,x,z,w,d in [('海天苑',433.,2064.,170.,280.),('北组团',806.,1651.,224.,217.),('西南楼',600.,2901.,78.,145.)]:
    box(context_mat('9b9e90'),x,-.375,z,w,.741,d)
    m.done(floor,'底板 · '+label)
    m.objects.pop()
m.study=m.layer('920  镜头与太阳光')
sun=bpy.data.lights.new('清晨侧光','SUN')
sun.energy=3.15;sun.angle=.112;sun.color=(1.,.896,.758)
lamp=bpy.data.objects.new('清晨侧光',sun)
m.study.objects.link(lamp);lamp.location=(857,-1587,154)
lamp.rotation_euler=Vector((-86,-101,-122)).to_track_quat('-Z','Y').to_euler()
cameras=[]
def cam(label,eye,target,lens):
    ob=m.camera(label,eye,target,lens)
    ob['aim']=target
    cameras.append(ob)
    marker=scene.timeline_markers.new(label,frame=len(cameras));marker.camera=ob
    return ob
cam('01 · 北院与大跨屋顶',(681,126,1501),(802,9,1651),25.)
cam('02 · 海天苑施工内院',(520,82,2118),(437,22,2054),26.)
cam('03 · 西南实验楼屋脊',(651,52,2962),(597,8,2911),25.)
cam('04 · 施工北段升降机',(489,29,1928),(446,15,1961),29.)
cam('05 · 施工车辆出入口',(527,14,2056),(476,8,2052),28.)
cam('06 · 施工南段脚手架',(483,54,2203),(429,17,2160),29.)
cam('07 · 组团北门庇檐',(827.145,4.321,1558.773),(818.881,10.118,1583.16),23.)
cam('08 · 西翼幕墙',(692,19,1642),(742,12,1621),31.)
cam('09 · 大跨厅端架',(819,63,1744),(865,26,1675),31.)
cam('10 · 西院光伏雨棚',(719,50,1733),(771,28,1693),45.)
cam('11 · 院内短翼横梁',(806.5,5.2,1722.3),(786.5,9,1728),24.)
cam('12 · 西南实验楼退台',(640,12.5,2879),(605,7,2901),31.)
scene.frame_start=1;scene.frame_end=len(cameras);scene.frame_set(1);scene.camera=cameras[0]
scene.render.resolution_x=1680;scene.render.resolution_y=1000
scene.world.color=(.43,.52,.59)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type!='VIEW_3D':continue
        space=area.spaces.active;space.clip_end=4000.
        space.region_3d.view_distance=185
        space.region_3d.view_location=Vector(v((811,13,1662)))
        space.region_3d.view_rotation=cameras[0].rotation_euler.to_quaternion()
        space.region_3d.view_perspective='CAMERA'
        space.overlay.show_floor=False;space.overlay.show_extras=False
        space.shading.color_type='MATERIAL';space.shading.show_cavity=True
        space.shading.cavity_type='BOTH'
scene['工程说明']='时间轴第 1–12 帧用于切换查看视角，非角色动画。详见文本编辑器的「阅读说明」。'
readme=bpy.data.texts.new('阅读说明')
readme.write("""唐小天漫游西工大 · 2.2 南区细部
选取 1–12 帧查看不同相机。若当前为自由视角，按数字小键盘 0 回到相机。
编号 063–066、159–163、202 对应游戏建筑分块。每层均为可分离、可编辑的网格。
在编辑模式下，将鼠标放在一个零件上按 L 即可选中该连通零件。
900 组只提供游戏中既有体块的几何上下文，默认禁止选中，不会二次导出。
910 组是工作室底板。920 组是相机与日照。标牌、植被、校内道路和游戏着色器不在本文件中。
确认修改后保存 .blend，并在文本编辑器执行 r22-south-export.py 导回源工程。
导出依据自定义属性 unit_id。detail_limit 为视距上限，0 为长距离可见。
保留在 美术工程/2.2南区/ 下即可自动定位项目根目录。游戏须重新烘焙方可更新。
海天苑四期的独立进度及构件未实测。北组团以校方方案为参照，159 门厅框架、160 切角、163 低屋面见施工航拍。
西南退台实验楼外墙仍为推定。完整核查边界见 qa/r22-south/rows.json。""")
script=bpy.data.texts.new('r22-south-export.py')
script.write((HERE/'r22-south-export.py').read_text(encoding='utf8'))
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(EDIT/'南区十组建筑细化.blend'),compress=True)
if '--preview' in sys.argv:
    scene.render.resolution_percentage=66;scene.cycles.samples=7
    scene.cycles.max_bounces=3;scene.cycles.diffuse_bounces=1
    scene.render.image_settings.file_format='PNG'
    for i in (1,2,3,5,9):
        scene.frame_set(i);scene.camera=cameras[i-1]
        scene.render.filepath=str(QA/f'blender-{i}.png')
        bpy.ops.render.render(write_still=True)

