"""Build the Chang'an library and Qizhen Hall as an editable Blender scene.
Run from project root with Blender 4.5 --background --factory-startup --python modeling/landmarks.py.
Coordinates here follow the game (X east, Y up, Z south). Blender uses Z up.
No photographs, satellite tiles or library installers are embedded as textures.
"""
import bpy, math, mathutils, json, base64, struct, sys, random
from math import sin,cos,sqrt,pi,atan2,asin,hypot
from mathutils import Vector,Matrix
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
STUDIO=ROOT/'美术工程'
STUDIO.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=.68
scene.render.engine='CYCLES'
scene.cycles.samples=48
scene.cycles.use_denoising=True
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.resolution_x=2200
scene.render.resolution_y=1360
scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('冬日天光')
scene.world.color=(.42,.54,.69)
X,Z=1128.,1176.
def v(p):
 x,y,z=p
 return (x-X,Z-z,y)
def linear(i):
 x=i/255.
 return x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4
def material(label,c,finish=0,rough=.69,metal=0):
 m=bpy.data.materials.new(label)
 m.use_nodes=True
 color=tuple(linear(i)for i in bytes.fromhex(c))
 m.diffuse_color=color+(1.,)
 m['rgb8']=list(bytes.fromhex(c))
 m['finish']=finish
 m.roughness=rough;m.metallic=metal
 node=m.node_tree.nodes.get('Principled BSDF')
 node.inputs['Base Color'].default_value=color+(1.,)
 node.inputs['Roughness'].default_value=rough
 node.inputs['Metallic'].default_value=metal
 if finish in (1,8):
    node.inputs['Coat Weight'].default_value=.75
    node.inputs['Coat Roughness'].default_value=.095
 return m
def layer(n):
 c=bpy.data.collections.new(n);scene.collection.children.link(c);return c
lib=layer('01  图书馆 | 弧形主馆')
fins=layer('02  挑檐与竖向遮阳')
qiz=layer('03  启真楼 | 南翼')
roofs=layer('04  屋面与采光构架')
doors=layer('05  首层通廊 | 雨棚与门扇')
well=layer('06  采光井 | 锥形玻璃与栏杆')
garden=layer('07  草坡 | 路面与临水驳岸')
study=layer('08  实拍视角 | 日光')
ivory=material('象牙白烤漆铝板','deded9',6,.37,.26)
trim=material('压条 | 银灰铝合金','afb9bc',2,.27,.58)
silver=material('拉丝不锈钢','aab2b3',2,.285,.73)
iron=material('深灰热断桥铝','3c5058',2,.39,.41)
reveal=material('铝板背阴','68747a',2,.46,.25)
stone=material('浅灰花岗石','ccc9be',0)
sill=material('窗下泛水','899797',6,.46,.26)
granite=material('剁斧花岗石','8e938f',4)
pave=material('塔楼前广场','bcc0bd',4)
joint=material('分缝与压顶阴影','515954',7)
tile=material('暗红透水砖','996958',4)
slab=material('檐底与梁','b5b9b6',0)
sheet=material('钛锌板屋面','8d9291',6,.52,.31)
flashing=material('屋面上翻','a5aaa9',6,.42,.45)
grass=material('草坪','668045',3,.92)
window=[material(f'主幕墙 | 分格 {i+1}',c,1,.18,.18)for i,c in enumerate(['285165','375969','416779','405f72','335668','324f65','365865'])]
reflect=[material(f'启真楼 | 单元玻璃 {i+1}',c,1,.147,.22)for i,c in enumerate(['1d4d60','254f69','306079','23536b','1c475c','2d5e6f'])]
ice=material('夹层钢化玻璃顶','6892a1',8,.14,.25)
tint=material('中空深色玻璃','1f404e',8,.17,.16)
blue=material('玻璃采光井','14455d',8,.18,.36)
back=material('内层遮阳','354853',7,.78)
light=material('乳白灯罩','f3f3ed',7,.35)
rnd=random.Random(301244)
objects=[]
class Batch:
 def __init__(self):
    self.verts=[];self.faces=[];self.materials=[];self.slots=[]
 def emit(self,mat,verts,faces):
    if mat not in self.materials:self.materials.append(mat)
    base=len(self.verts)
    self.verts.extend(v(p) for p in verts)
    self.faces.extend(tuple(base+j for j in f) for f in faces)
    self.slots.extend([self.materials.index(mat)]*len(faces))
 def done(self,col,name,bevel=0.,lod=0):
    if not self.faces:return
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(self.verts,[],self.faces)
    for m in self.materials:mesh.materials.append(m)
    mesh.polygons.foreach_set('material_index',np.array(self.slots,dtype=np.int32))
    mesh.validate();mesh.update()
    ob=bpy.data.objects.new(name,mesh);col.objects.link(ob)
    if bevel:
       b=ob.modifiers.new('型材倒角','BEVEL')
       b.width=bevel;b.segments=2;b.use_clamp_overlap=True
       b.limit_method='ANGLE';b.angle_limit=.52;b.harden_normals=True
       ob.modifiers.new('加权法线','WEIGHTED_NORMAL')
    ob['detail_limit']=lod
    objects.append(ob)
    self.__init__()
batch=Batch()
done=batch.done
def quad(m,*p):batch.emit(m,p,[tuple(range(len(p)))])
def face(m,p,q,y,Y,H=None):
 if H is None:H=Y
 quad(m,(p[0],y,p[1]),(q[0],y,q[1]),(q[0],H,q[1]),(p[0],Y,p[1]))
def beam(m,p,q,w,d,up=None):
 a,b=Vector(p),Vector(q);u=(b-a).normalized()
 if up is None:up=(1,0,0) if abs(u.y)>.995 else (0,1,0)
 v1=(u.cross(Vector(up))).normalized()*(d/2)
 v2=(v1.cross(u)).normalized()*(w/2)
 if (a-b).length<.0001:return
 pts=[c+v2*i+v1*j for c in (a,b)for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 batch.emit(m,pts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def box(m,x,y,z,w,h,d):
 beam(m,(x-w*.5,y,z),(x+w*.5,y,z),h,d)
def post(m,x,z,y,Y,diameter,n=12,cap=True):
 r=diameter*.5
 a=[(x+r*cos(i*2*pi/n),h,z+r*sin(i*2*pi/n))for h in (y,Y)for i in range(n)]
 f=[(i,n+i,n+(i+1)%n,(i+1)%n)for i in range(n)]
 if cap:f.extend([tuple(range(n)),tuple(range(2*n-1,n-1,-1))])
 batch.emit(m,a,f)
def run(m,p,q,y,h,w,Y=None):
 if Y is None:Y=y
 beam(m,(p[0],y,p[1]),(q[0],Y,q[1]),h,w)
def ring(m,x,z,y,r,w,h,n=96):
 for k in range(n):
    a=k*pi*2/n;b=(k+1)*pi*2/n
    run(m,(x+cos(a)*r,z+sin(a)*r),(x+cos(b)*r,z+sin(b)*r),y,h,w)
def patch(m,p,q,a,b):
 quad(m,p,q,a,b)


# The real fan building has a tall mast over the east glass prow, a sloping
# seam and a light band of reveals at each floor and mezzanine.
A,B=105.,96.
start,end=X-A,X+A
floor=10.2;step=6.36
cap=lambda x:min(61.94,20.84+(x-start)*.197)
arc=lambda a,r=0:(X+(A+r)*sin(a),Z-(B+r)*cos(a))
N=140
for i in range(N):
 a,b=pi*(i/N-.5),pi*((i+1)/N-.5)
 p,q=arc(a),arc(b)
 h,k=cap(p[0]),cap(q[0])
 # Each bay has an outer panel, recessed vestibule glazing, soffit and metal deck.
 face(rnd.choice(window),q,p,floor-.18,k,h)
 face(tint,arc(b,-3.84),arc(a,-3.84),.05,floor)
 quad(sheet,(X,cap(X),Z),(q[0],k,q[1]),(p[0],h,p[1]))
 quad(slab,(X,floor-.4,Z),(p[0],floor-.4,p[1]),(q[0],floor-.4,q[1]))
done(lib,'主馆 | 北侧弧形单元幕墙')
for i in range(N):
 a,b=pi*(i/N-.5),pi*((i+1)/N-.5)
 p,q=arc(a),arc(b);h,k=cap(p[0]),cap(q[0])
 # Screen blades extend beyond the edge of the roof at the eastern tip.
 extra=3.82*max(0,sin(a))**2
 def around(m,y,t,depth,r,rise=0):run(m,arc(a,r),arc(b,r),y,t,depth,y+rise)
 x,z=arc(a,.34)
 dx,dz=sin(a),-cos(a)
 width=.224 if i%3==0 else .151
 f=floor
 while f<h-.15:
    around(ivory,f,.765,.57,.02)
    around(iron,f+.492,.09,.478,.08)
    if f+4.86<h:around(trim,f+4.82,.12,.194,.108)
    f+=step
 # A fin is built in its own plane with a distinct exposed edge cap.
 u=min(a+.001,b)
 run(ivory if i%3==0 else trim,arc(a,-.045),arc(a,.77),.5*(floor+h+extra),h+extra-floor,width)
 run(iron,arc(a,.78),arc(a,.826),.5*(floor+h+extra),h+extra-floor,.071)
 if extra>.04:around(trim,.5*(h+k)+extra,.239,.45,.31,k-h)
 around(ivory,h,.706,.86,.056,k-h)
 around(iron,floor-.405,.193,.684,-.14)
 around(sill,.315,.612,.33,-3.78)
 around(trim,4.73,.195,.32,-3.78)
 run(iron,arc(a,-3.913),arc(a,-3.646),floor/2,floor,.127)
 if i%4==0:
    x,z=arc(a,-1.7);u=arc(a,-2.356);v0=arc(a,-1.044)
    run(stone,u,v0,floor*.5,floor,1.247)
    run(granite,u,v0,.342,.68,1.337)
done(fins,'弧形幕墙 | 竖梃与外挑翼板')
# Southern glazed elevation, tall uninterrupted corner bay.
for i in range(102):
 x=start+i*(end-start)/102
 x1=x+210/102
 face(rnd.choice(window),(x,Z),(x1,Z),floor,cap(x),cap(x1))
 box(iron,x,(cap(x)+floor)*.5,Z+.045,.093,cap(x)-floor,.135)
 box(trim,x+.033,(cap(x)+floor)*.5,Z+.113,.032,cap(x)-floor,.068)
for i in range(80):
 x=start+7+i*2.45
 face(rnd.choice(reflect),(x,Z-5.5),(x+2.45,Z-5.5),.02,floor)
 box(iron,x,floor*.5,Z-5.415,.143,floor,.196)
for s in (-1,1):face(tint,(X+s*A,Z),(X+s*(A-7),Z-5.5),0,floor)
box(trim,X,4.83,Z-5.36,196,.124,.24)
box(iron,X,.336,Z-5.42,196,.64,.29)
done(lib,'主馆 | 南侧窗墙与透明端部')
for i in range(18):
 x=1030+i*11.48
 box(stone,x,floor*.5,Z-.95,1.374,floor,1.57)
 box(granite,x,.338,Z-.95,1.456,.672,1.65)
 for j in range(9):box(sill,x,.944+j*1.06,Z-.95,1.395,.033,1.581)
 for s in (-1,1):box(iron,x+s*.573,floor*.5,Z-.132,.046,floor,.113)
done(doors,'门廊 | 干挂石材柱与底座',.012)
for i in range(17):
 y=floor+i*step*.5
 left=max(start,start+(y-20.84)/.197);right=end-22.71
 if left<right-.54:
    mid=(left+right)*.5;w=right-left
    box(reveal,mid,y-.131,Z+.599,w,1.012,1.082)
    box(ivory,mid,y+.144,Z+1.088,w,1.054,.292)
    box(trim,mid,y+.739,Z+.672,w,.113,1.433)
    box(iron,mid,y-.43,Z+.77,w,.125,1.129)
    for j in range(31):
       x=1023+j*6.17
       if x>left:box(sill,x,y+.164,Z+1.237,.057,1.038,.024)
 if i%2==0:
    a=max(left,right)
    if end>a+.3:
       box(slab,(a+end)*.5,y,Z+.161,end-a,.71,.46)
       box(iron,(a+end)*.5,y-.485,Z+.116,end-a,.114,.239)
done(fins,'主馆 | 十七层水平遮阳板及端封')
# Sloping roof. The single linear skylight follows the diagonal in the aerial.
run(ivory,(start,Z+.49),(end,Z+.49),cap(start)+.05,1.08,1.42,cap(end)+.24)
run(iron,(start,Z+.795),(end,Z+.795),cap(start)-.54,.164,.946,cap(end)-.31)
for i in range(-63,64):
 x=X+i*1.634
 length=B*sqrt(max(0.,1-((x-X)/A)**2))
 box(flashing,x,cap(x)+.082,Z-length*.5,.068,.18,length)
for i in range(70):
 x=1049+i*1.895
 x1=x+1.895
 def sky(x,k):return (x,cap(x)+1.003,1124+.091*(x-1115)+k)
 quad(ice if i%4!=0 else tint,sky(x,0),sky(x,13.85),sky(x1,13.85),sky(x1,0))
 beam(trim,sky(x,0),sky(x,13.85),.17,.127)
 for k in [0.,4.61,9.23,13.85]:
    beam(flashing,sky(x,k),sky(x1,k),.255 if k in (0,13.85)else .135,.191)
 for k in [0,13.85]:
    p,q=sky(x,k),sky(x1,k)
    quad(sill,p,(x,cap(x),p[2]),(x1,cap(x1),q[2]),q)
done(roofs,'主馆 | 折板屋面和连续天窗')
post(ivory,end,Z,.05,64.53,1.49,24)
post(trim,end,Z,64.45,68.1,.98,20)
post(ivory,end,Z,68.,94.47,.629,24)
post(trim,end,Z,94.4,96.4,.245,18)
for j in range(10):post(trim,end,Z,j*6.36+1.02,j*6.36+1.15,1.571,24)
done(lib,'东端标志杆 | 分节塔冠')

# Qizhen Hall is the low segment of the same fan. The leading glazed ribbon
# projects beyond the first-floor openings, with a recessed service terrace.
height=25.25;stilt=9.68;theta=1.398
west=lambda a,r=0:(1125-(111+r)*cos(a),Z+(131+r)*sin(a))
D=west(theta);J=(1086,Z);extent=D[1]-Z;drift=(D[0]-J[0])/extent
east=lambda z,r=0:(J[0]+drift*(z-Z)+r,z)
for i in range(62):
 a=theta*i/62;b=theta*(i+1)/62
 p=west(a);q=west(b);u=west(a,-4.42);d=west(b,-4.42)
 face(rnd.choice(reflect),p,q,stilt-.21,height)
 face(tint,u,d,.11,stilt)
 quad(sheet,(J[0],height,Z),(p[0],height,p[1]),(q[0],height,q[1]))
 quad(slab,(J[0],stilt-.1,Z),(q[0],stilt-.1,q[1]),(p[0],stilt-.1,p[1]))
 run(ivory,west(a,-.145),west(a,.945),(height+stilt)*.5,height-stilt+.85,.289)
 run(trim,west(a,.946),west(a,1.04),(height+stilt)*.5,height-stilt+.87,.148)
 for y in (stilt,stilt+7.31,height):
    run(ivory,p,q,y,.95,1.29)
    run(iron,p,q,y-.563,.092,1.19)
 run(sill,u,d,.48,.972,.462)
 run(iron,west(a,-4.31),west(a,-4.53),stilt*.5,stilt,.137)
 if i%4==0:
    run(stone,west(a,-.63),west(a,-2.11),stilt*.5,stilt,1.34)
face(slab,west(0),(1023,Z),0,height);face(reveal,(1023,Z),J,20.84,height)
done(qiz,'启真楼 | 西面弧窗与铝板翼')
for j in range(54):
 z=Z+extent*j/54;z1=z+extent/54
 p=east(z);q=east(z1);u=east(z,-5.6);d=east(z1,-5.6)
 face(rnd.choice(reflect),q,p,stilt,height)
 face(rnd.choice(reflect),d,u,0,stilt)
 run(iron,east(z,-.033),east(z,.145),(height+stilt)*.5,height-stilt,.136 if j%4 else .246)
 run(trim,east(z,.146),east(z,.189),(height+stilt)*.5,height-stilt,.065)
 run(iron,east(z,-5.49),east(z,-5.71),stilt/2,stilt,.149)
 if j%5==2:
    x=east(z,-.837)[0];box(stone,x,stilt*.5,z,1.41,stilt,1.407)
    box(granite,x,.25,z,1.61,.51,1.57)
for y in (height,stilt):
 run(ivory,J,D,y,.944,1.234)
 run(iron,J,D,y-.513,.09,.945)
for y in (12.12,16.61,18.71,22.99):run(trim,J,D,y,.124,.264)
done(qiz,'启真楼 | 临湖大玻璃与架空柱')
# A long raised, metal-capped roof light and a pair of lower ribbed panels.
for j in range(69):
 z=Z+2+j*1.805
 left=1125-111*sqrt(max(0,1-((z-Z)/131)**2))+1.11
 right=east(z,-1.11)[0]
 if right-left>1:box(flashing,(left+right)*.5,height+.093,z,right-left,.201,.123)
for x,z,w,d in [(1045,1209,42,21),(1061,1246,42,17)]:
 box(reveal,x,height+.617,z,w,1.13,d)
 box(ivory,x,height+1.197,z,w+.59,.286,d+.64)
 box(ice,x,height+1.36,z,w-.67,.13,d-.72)
 for j in range(25):box(trim,x+(j-12)*(w-.813)/24,height+1.467,z,.135,.139,d-.51)
 for j in range(6):box(trim,x,height+1.467,z+(j-2.5)*(d-.76)/5,w-.63,.137,.106)
# Bridge canopy and two solid legs just behind the east line.
p=east(1183,-10.28);q=east(1295,-10.28)
run(sill,p,q,height+.523,.98,9.5)
run(ivory,p,q,height+1.007,.25,10.5)
for z in (1183,1294):run(ivory,east(z,-16),east(z,-1.85),height+.956,1.45,1.13)
for z in [1183.3+k*2.47 for k in range(46)]:
 run(trim,east(z,-15.43),east(z,-5.09),height+1.172,.121,.077)
done(roofs,'启真楼 | 天光顶与上层连廊')
# Freestanding canopy with stainless drip nose, support shoes and layered glass.
for i in range(-4,4):
 x=1130+i*2.5
 box(tint,x+1.24,2.648,1170.82,2.419,5.154,.178)
 box(trim,x,2.672,1170.97,.113,5.21,.183)
 box(silver,x+1.25,.26,1171.03,2.44,.36,.114)
 box(silver,x+1.25,4.098,1171.04,2.44,.108,.132)
 box(reveal,x+1.25,5.231,1171.07,2.51,.245,.11)
 for side in (-1,1):
    t=x+(2.16 if i%2==0 else .34)+side*.081
    post(silver,t,1171.273,1.16,3.19,.082,8)
    for y in (1.35,3.013):box(silver,t,y,1171.173,.089,.074,.247)
box(iron,1130,6.151,1176.3,24.1,.51,11.94)
for i in range(16):
 x=1118.75+i*1.5
 box(ice,x,6.416,1176.3,1.449,.094,11.79)
 box(trim,x+.72,6.453,1176.3,.085,.143,11.86)
for x in [1119,1141]:
 for z in [1171.08,1181.281]:
    post(granite,x,z,.072,.684,.677,12)
    post(silver,x,z,.66,6.25,.386,12)
    post(iron,x,z,5.74,6.014,.509,12)
 box(reveal,x,5.921,1176.3,.279,.321,11.95)
box(ivory,1130,6.328,1182.23,24.39,.43,.168)
box(iron,1130,7.114,1181.971,21.816,1.574,.536)
box(trim,1130,7.915,1181.971,21.947,.078,.612)
for i in range(-3,4):
 box(light,1130+i*3.2,5.868,1178.88,.362,.044,.362)
ex=east(1230)[0]
run(ivory,east(1222,-1),east(1238,-1),6.541,.625,11.52)
run(iron,east(1222,4.68),east(1238,4.68),7.061,1.834,.44)
for j in range(7):
 z=1222.65+2.311*j
 run(iron,east(z,-5.35),east(z,-5.019),2.773,5.41,.126)
 run(silver,east(z,-5.354),east(z,-4.99),2.261,1.57,.081)
done(doors,'出入口 | 玻璃门扇、内外拉手、明框雨篷',.024,420)


# Landform and paving. The graded grass and the curved low wall on the
# lake go all the way to the stepped footway underneath the south hall.
def rise(z):
 return .087+1.415*max(0.,sin(pi*min(1.,max(0.,(z-1170)/134))))**.845
def rim(z):
 return 1095+141*sqrt(max(0.,1-((z-1174)/131)**2))
def terrace(z):
 return east(z,-.49)[0]
def lawn_point(z,x=0,y=0):return (rim(z)+x,rise(z)+y,z)
for j in range(133):
 z=1171+j;a=z+1
 l,r=terrace(z),rim(z)
 u,t=terrace(a),rim(a)
 y=rise(z);h=rise(a)
 quad(grass,(l,y,z),(u,h,a),(t,h,a),(r,y,z))
 quad(granite,(r,y,z),(t,h,a),(t,-.1,a),(r,-.1,z))
 quad(reveal,(l,y,z),(l,-.1,z),(u,-.1,a),(u,h,a))
 if z>=1232:
    for m,x,dy,w,d in [(tile,-.88,.049,1.5,.087),(granite,0,.109,.35,.214),(iron,.148,-.03,.13,.22)]:
       beam(m,lawn_point(z,x,dy),lawn_point(a,x,dy),d,w)
    if j%12==0:
       x=r-.185
       post(iron,x,z,y+.06,y+.72,.122,8)
       post(light,x,z,y+.72,y+.954,.156,8)
for j in range(54):
 z=1176+2.26*j;z1=z+2.26
 h=rise(z);h1=rise(z1)
 def edging(r,x):return(east(r,x)[0],rise(r)+.078,r)
 quad(tile,edging(z,0),edging(z1,0),edging(z1,7.56),edging(z,7.56))
 for x in (.12,7.53):
    beam(stone,edging(z,x),edging(z1,x),.135,.315)
for j in range(15):
 z=1176+j;z1=z+1
 r=1230.1
 y=rise(z)+.036;h=rise(z1)+.036
 quad(pave,(1084,y,z),(1084,h,z1),(r,h,z1),(r,y,z))
for z in (1182,1188,1191):
 for i in range(22):box(granite,1087.2+i*6.63,rise(z)+.045,z,6.546,.031,.059)
for j in range(26):
 x=1084+j*5.712
 for z in range(1177,1191,2):beam(granite,(x,rise(z)+.048,z),(x,rise(z+2)+.048,z+2),.039,.051)
# Main bridge and its kerb to the plaza.
for j in range(16):
 x=1227+j*4.738
 w=min(1,j/4)
 h=(1-w)*.921+w*.135
 t=(1-min(1,(j+1)/4))*.921+min(1,(j+1)/4)*.135
 quad(pave,(x,h,1200),(x,h,1233),(x+4.74,t,1233),(x+4.74,t,1200))
 for z in (1200.35,1232.7):
    beam(granite,(x,h+.082,z),(x+4.74,t+.082,z),.194,.572)
    beam(reveal,(x,.17,z),(x+4.74,.17,z),.289,.842)
done(garden,'启真湖畔 | 弧形草坡、步道与驳岸')
def curved(m,pts,width,dy):
 # Cubic Hermite interpolation with central tangents.
 path=[]
 for k in range(len(pts)-1):
    a=Vector(pts[k]);b=Vector(pts[k+1])
    s=(b-Vector(pts[max(0,k-1)]))*.5;t=(Vector(pts[min(len(pts)-1,k+2)])-a)*.5
    for j in range(11):
       u=j/11
       path.append(a.lerp(b,u*u*(3-2*u))+(s*(1-u)-t*u)*u*(1-u))
 path.append(Vector(pts[-1]))
 seg=[]
 for i,p in enumerate(path):
    dx,dz=(path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
    seg.append([(p.x+dz*d,rise(p.y-dx*d)+dy,p.y-dx*d) for d in (-width/2,width/2)])
 for a,b in zip(seg,seg[1:]):quad(m,a[0],b[0],b[1],a[1])
# Two rows of ginkgos frame the narrow walk in the entrance photograph.
curved(pave,[(1093,1212),(1102,1211),(1112,1209),(1123,1207),(1130,1202),(1146,1201),(1172,1201),(1191,1201),(1207,1201),(1218,1203),(1229,1211)],3.63,.055)
curved(pave,[(1212,1184),(1215,1196),(1219,1203),(1228,1212),(1233,1215)],10.18,.046)
curved(tile,[(1129,1182),(1129,1199),(1127,1207),(1122,1215)],2.74,.052)
curved(tile,[(1107,1294),(1119,1291),(1121,1283),(1114,1269),(1109,1253),(1107,1235),(1114,1225),(1136,1220),(1142,1222)],2.81,.055)
curved(pave,[(1154,1239),(1158,1253),(1175,1258),(1195,1244),(1207,1240),(1219,1238)],1.37,.043)
curved(pave,[(1144,1230),(1134,1235),(1121,1245),(1114,1250),(1103,1251)],1.56,.075)
curved(pave,[(1163,1218),(1176,1218),(1198,1220),(1210,1229),(1224,1231)],1.37,.078)
curved(pave,[(1126,1232),(1121,1220),(1116,1204)],1.37,.091)
curved(pave,[(1132,1299),(1135,1308),(1139,1319),(1141,1323)],1.33,.047)
done(garden,'草坡 | 石板和红色步道')
# Dark conical roof light. Segmented panes leave a visible open inner lip.
tx,tz=1154.,1224.
h=rise(tz)
post(pave,tx,tz,h-.26,h+.23,28.44,80)
post(iron,tx,tz,h+.22,h+9.52,14.39,64)
post(granite,tx,tz,h+9.52,h+9.583,14.288,64)
post(ice,tx,tz,h+9.583,h+9.685,13.92,64)
ring(trim,tx,tz,h+9.87,7.42,.29,.35)
ring(reveal,tx,tz,h+9.83,7.13,.17,.46)
ring(trim,tx,tz,h+.294,11.67,.284,.195)
for k in range(64):
 a=pi*k/32;b=pi*(k+1)/32
 def point(ang,r,y):return (tx+sin(ang)*r,h+y,tz+cos(ang)*r)
 quad(blue if k%5 else tint,point(a,7.42,9.78),point(a,11.66,.212),point(b,11.66,.212),point(b,7.42,9.78))
 beam(trim if k%4==0 else iron,point(a,7.48,9.78),point(a,11.72,.214),.082,.105)
 if k%2==0:
    beam(iron,point(a,11.121,1.62),point(b,11.121,1.62),.078,.124)
 if k%4==0:beam(silver,point(a,0.,9.73),point(a,7.13,9.73),.126,.126)
 if k%4 or k in (0,32):continue
 x,_,z=point(a,7.53,10)
 post(silver,x,z,h+9.94,h+10.84,.079,8)
ring(silver,tx,tz,h+10.83,7.53,.091,.079)
done(well,'采光井 | 蓝灰拼板、拉索和内圈天窗')
# Low masonry retaining walls and railing on projecting entrance platforms.
for start0,stop in ((1182,1206),(1265,1297)):
 for z in range(start0,stop):
    def dp(z,r,h):return (east(z,r)[0],rise(z)+h,z)
    beam(slab,dp(z,6.7,.59),dp(z+1,6.7,.59),1.08,1.24)
    beam(ivory,dp(z,6.7,1.17),dp(z+1,6.7,1.17),.131,1.34)
    for hh in (1.27,2.21):beam(silver,dp(z,6.7,hh),dp(z+1,6.7,hh),.089,.091)
    beam(trim,dp(z,6.7,1.18),dp(z,6.7,2.21),.073,.078)
    for j in range(4):beam(trim,dp(z+.25*j,6.7,1.25),dp(z+.25*j,6.7,2.14),.028,.048)
done(doors,'南翼 | 矮墙、平台和栏杆',.012,240)
# Reference pad with the mascot sculpture. Figure stays in the shared character rig.
cx,cz=1116,1196
ch=rise(cz)
# The paving follows the slope of the lawn, so its far lip never floats.
for k in range(88):
 a,b=2*pi*k/88,2*pi*(k+1)/88
 def pad(theta,r,dy):
    z=cz+r*sin(theta)
    return (cx+r*cos(theta),rise(z)+dy,z)
 quad(pave,pad(a,12.15,.087),pad(b,12.15,.087),pad(b,14.64,.087),pad(a,14.64,.087))
 for r in (12.15,14.64):
    beam(granite,pad(a,r,.121),pad(b,r,.121),.09,.164)
post(granite,cx,cz,ch+.17,ch+.49,3.64,48)
post(ivory,cx,cz,ch+.48,ch+1.04,2.95,48)
done(garden,'唐小天 | 雕塑圆座')


# Lighting and cameras are kept in the editable file but omitted from game meshes.
def camera(name,p,target,focal):
 data=bpy.data.cameras.new(name);data.lens=focal;data.clip_end=1800.
 ob=bpy.data.objects.new(name,data);study.objects.link(ob);ob.location=v(p)
 ob.rotation_euler=(Vector(v(target))-ob.location).to_track_quat('-Z','Y').to_euler()
 return ob
sun_data=bpy.data.lights.new('下午日照','SUN');sun_data.energy=3.7;sun_data.angle=.085
sun=bpy.data.objects.new('下午日照',sun_data);study.objects.link(sun)
sun.location=(230,-130,248);sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
scene.camera=camera('图书馆南立面',(1289,107,1540),(1120,24,1183),47.)
camera('启真楼玻璃细部',(1142,4,1270),(1097,11,1262),38.)
camera('北侧幕墙与屋面',(1294,127,928),(1128,31,1141),38.)
camera('采光井与草坡',(1209,19,1287),(1155,8,1223),46.)
for screen in bpy.data.screens:
 for ar in screen.areas:
    if ar.type=='VIEW_3D':
       space=ar.spaces.active
       space.clip_end=3500
       space.region_3d.view_distance=292
       space.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
       space.overlay.show_floor=False;space.overlay.show_extras=False;space.shading.color_type='MATERIAL'
       space.shading.show_cavity=True
       space.shading.cavity_type='BOTH'
scene['source']='长安校区南侧实拍与公开航拍的目测复建 | 长安校区局部游戏单位，每单位约0.68米'
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(STUDIO/'图书馆与启真楼.blend'),compress=True)
# Export evaluated faces with split normals. Indexed geometry is 1 cm in plan
# units, 8 bits per normal component. Finish drives the native PBR shader.
records=[]
def pack():
 dg=bpy.context.evaluated_depsgraph_get()
 for ob in objects:
    ev=ob.evaluated_get(dg);mesh=ev.to_mesh();mesh.calc_loop_triangles()
    table={};points=bytearray();ix=[];raw=struct.Struct('<hhhbbbBBBB')
    verts=mesh.vertices;cols=mesh.materials
    lookup=[list(m['rgb8'])+[int(m['finish'])] for m in cols]
    corners=mesh.corner_normals
    for tri in mesh.loop_triangles:
       rgb=lookup[tri.material_index]
       for k,i in zip(tri.loops,tri.vertices):
          x,y,z=verts[i].co
          nx,ny,nz=corners[k].vector
          key=raw.pack(round(x*100),round(z*100),round(-y*100),round(nx*127),round(nz*127),round(-ny*127),*rgb)
          j=table.get(key)
          if j is None:
             j=len(table);table[key]=j;points.extend(key)
          ix.append(j)
    index=np.array(ix,dtype='<u2' if len(table)<65536 else '<u4')
    records.append(dict(name=ob.name,limit=ob['detail_limit'],count=len(table),triangles=len(ix)//3,
                        vertices=base64.b64encode(points).decode(),indices=base64.b64encode(index.tobytes()).decode()))
    ev.to_mesh_clear()
pack()
(ROOT/'src'/'library-mesh.json').write_text(json.dumps(records,separators=(',',':'),ensure_ascii=False),encoding='utf8')
print('LIBRARY_READY',len(objects),'objects',sum(a['triangles'] for a in records),'triangles')
if '--preview' in sys.argv:
 scene.cycles.samples=12;scene.render.resolution_percentage=76
 scene.render.filepath=str(STUDIO/'图书馆建模预览.png')
 bpy.ops.render.render(write_still=True)
if '--glb' in sys.argv:
 bpy.ops.export_scene.gltf(filepath=str(STUDIO/'图书馆与启真楼.glb'),export_format='GLB',export_apply=True,export_yup=True,export_cameras=False,export_lights=False)
