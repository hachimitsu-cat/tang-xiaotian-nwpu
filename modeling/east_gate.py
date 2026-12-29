"""Editable east entrance in the Chang'an campus game.
+X looks out to the street. Z increases south. The sightlines are fitted to
two photographs, including the front view published on 2025-09-09 by
Nishino Asuka. Details behind the gate not visible on the photos are
interpolated. The temporary welcome display is not part of the base stonework.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
import studio_mesh as S
from studio_mesh import *
study=layer('06  招生季日光与实拍机位')
S.study=study
base=layer('01  花岗石台基｜迎宾广场')
shafts=layer('02  六组圆柱和石材压顶')
tops=layer('03  杯形柱帽和辐条')
trim=layer('04  梁、铁艺栏杆、照明')
letters=layer('05  校名景石及立体字')
sunny=material('外墙石灰岩','d9d5cc',7,.641)
porcelain=material('浅色花岗岩','d1cfc8',7,.59)
silver=material('喷砂金属','b7b7aa',2,.4,.41)
warm=material('内檐浅金','d6c5a5',2,.48,.18)
cold=material('梁底投影','aaa89d',7,.79)
seal=material('石材密缝','7f7a70',7)
iron=material('热浸锌钢栏杆','2e3834',2,.46,.52)
cast=material('铸铁立柱','494d43',2,.42,.34)
lamp=material('磨砂灯罩','ede8cd',7,.28)
ash=material('基座磨石','a4a39f',7,.64)
plinth=material('底座砌块','888787',7,.831)
slab=material('校名花岗岩','bfbdbb',7,.41)
red=material('题字 朱红烤漆','a42426',2,.41,.19)
joint=material('嵌缝砂浆','858480',7,.724)
rim=material('骨白饰边','e2dfd4',7,.61)
rng=random.Random(7421)
shades=[material('灰米色大理石 %d'%i,c,7,.64) for i,c in enumerate(['ddd9d2','d8d5cf','d7d5cd','d9d7d2','dfdcd5'])]
def lathe(m,x,z,levels,n=48,top=False,bottom=False):
 pts=[(x+r*cos(a*2*pi/n),h,z+r*sin(a*2*pi/n))for h,r in levels for a in range(n)]
 ff=[(i+n*j,i+n*(j+1),(i+1)%n+n*(j+1),(i+1)%n+n*j) for j in range(len(levels)-1) for i in range(n)]
 if bottom:ff.append(tuple(range(n)))
 if top:ff.append(tuple(reversed(range((len(levels)-1)*n,len(levels)*n))))
 batch.emit(m,pts,ff)
def sphere(m,x,y,z,r):
 lathe(m,x,z,[(y+r*sin(i*pi/10),max(.003,r*cos(i*pi/10))) for i in range(-5,6)],14)
def crown(z):return 14.72 if abs(z)<20 else 15.39 if abs(z)<40 else 16.12
for k,z in enumerate([-49,-31,-13.8,13.8,31,49]):
 h=crown(z)
 box(plinth,0,.215,z,5.94,.43,5.73)
 for y,h0,w,m in [(.49,.135,5.67,ash),(.99,.89,5.51,porcelain),(1.524,.178,5.63,ash),(1.64,.082,5.88,sunny),(1.78,.21,5.32,porcelain)]:
    box(m,0,y,z,w,h0,w)
 done(base,'台座 %02d | 四层石阶'%(k+1),.022)
 # Six fluted bundles. Each slim cylinder is tiled in full round courses,
 # with a shadow line between cut stone drums, and square returns on each end.
 top=h-4.83
 box(porcelain,0,(1.83+top)*.5,z,3.432,top-1.83,4.914)
 for j in range(5):
    y=1.832+(top-1.83)*j/5
    for s in [-1,1]:
       for n in range(2):
          box(rng.choice(shades),(n-.5)*1.705,y+(top-1.83)*.1,z+2.455*s,1.693,(top-1.83)/5-.017,.052)
       for n in [-1,0,1]:
          x=1.736*s;b=z+n*1.564
          Y=y+(top-1.83)/5
          lathe(rng.choice(shades),x,b,[(y,.733),(y+.021,.764),(Y-.032,.764),(Y-.01,.737)],28)
          lathe(joint,x,b,[(Y-.01,.738),(Y,.738)],28)
 done(shafts,'%02d | 切石分段圆柱与方形侧墙'%(k+1))
 box(silver,0,top+.081,z,5.677,.167,5.6)
 box(cold,0,top+.24,z,5.993,.173,5.89)
 box(ash,0,top+1.25,z,6.116,1.892,6.116)
 for axis in [0,1]:
    for face in [-1,1]:
       for j in range(6):
          a=face*3.073;b=(j-2.5)*1.019
          box(rng.choice(shades),a if axis==0 else b,top+1.25,z+(b if axis==0 else a),.061 if axis==0 else 1.001,1.842,1.001 if axis==0 else .061)
 box(silver,0,top+2.203,z,6.218,.05,6.218)
 box(porcelain,0,top+2.275,z,6.35,.096,6.35)
 box(rim,0,top+2.351,z,6.387,.053,6.387)
 done(shafts,'压顶 %02d | 转角磨边、压缝'%(k+1),.013)
 # The concave bowl is turned in fourteen profile courses. Radial ribs
 # are tapered toward the hub. Keep the wide shadow gap above each cap.
 H=top+2.377
 lathe(ash,0,z,[(H,1.502),(H+.223,1.502),(H+.259,1.64)],56)
 lathe(warm,0,z,[(H+.258,1.623),(H+.349,1.676),(H+.393,1.642)],56)
 lathe(sunny,0,z,[(H+.39,1.58),(H+.521,1.62),(H+.63,1.534),(H+.774,1.617),(H+.982,1.872),(H+1.18,2.232),(H+1.447,2.82),(H+1.648,3.36)],64)
 lathe(warm,0,z,[(H+1.648,3.35),(H+1.689,3.49),(H+1.742,3.601),(H+1.823,3.61)],64)
 lathe(porcelain,0,z,[(H+1.818,3.614),(H+1.891,3.614),(H+1.945,3.671),(H+2.071,3.671)],64)
 lathe(sunny,0,z,[(H+2.071,3.68),(H+2.136,3.681),(H+2.153,3.61)],64,True)
 done(tops,'柱帽 %02d | 双曲剖面'%(k+1))
 for a in range(32):
    t=a*2*pi/32
    p=lambda u,y:(u*cos(t),H+y,z+u*sin(t))
    beam(rim,p(1.578,.539),p(2.245,1.124),.097,.069)
    beam(rim,p(2.245,1.124),p(3.549,1.684),.096,.072)
    cap=p(3.033,1.51)
    post(warm,cap[0],cap[2],cap[1]-.118,cap[1],.086,8)
 done(tops,'柱帽 %02d | 放射形肋板与灯头'%(k+1),0,240)
for s in [-1,1]:
 for j,(a,b,n) in enumerate([(13.8,31,9),(31,49,10)]):
    mid=s*(a+b)/2;L=b-a
    box(cold,0,11.817,mid,3.176,1.742,L)
    for x in [-1.59,1.59]:
       for k in range(n):
          box(rng.choice(shades),x,11.84,s*(a+(k+.5)*L/n),.08,1.595,L/n-.018)
    box(ash,0,10.988,mid,3.367,.111,L)
    box(porcelain,0,12.698,mid,3.392,.086,L)
    done(trim,'横梁 | %s翼 %s跨'%('南' if s>0 else '北',j+1),.016)
    for k in range(39):
       z=s*(a+k*L/38)
       r=.112 if k%5==0 else .067
       post(iron,0,z,.164,3.298,r,6,False)
       lathe(cast,0,z,[(3.119,r*.6),(3.236,r*1.1),(3.377,.005)],6)
    for y in [.37,.69,2.818,3.047]:box(iron,0,y,mid,.106,.105,L)
 done(trim,'锻铁栏栅 | '+('南' if s>0 else '北'),0,380)
 # Short return edging. Side drives remain at +/- 58.
 for j in range(24):
    box(rng.choice([plinth,ash]),6.222,.188,s*(12.01+(j+.5)*1.696),.412,.376,1.678)
 done(base,'灌木池边石 | '+('南' if s>0 else '北'),.017,315)
 for x,zt in [(-2.12,23.15),(-2.5,41.14)]:
    z=s*zt
    post(ash,x,z,0,.467,.551)
    lathe(porcelain,x,z,[(.395,.204),(.578,.218),(.81,.129),(6.646,.082)],12)
    sphere(lamp,x,6.79,z,.281)
    for q in range(4):
       ang=pi*.5*q+.22
       a,b=cos(ang),sin(ang)
       beam(silver,(x,5.731,z),(x+.711*a,6.06,z+.711*b),.065,.074)
       post(silver,x+.711*a,z+.711*b,6.04,6.274,.085)
       sphere(lamp,x+.711*a,6.483,z+.711*b,.253)
 done(trim,'磨砂球灯 | '+('南' if s>0 else '北'),0,340)
# Gently inclined granite name stone. Six individually editable relief glyphs.
box(plinth,9.14,.134,0,2.387,.268,24.14)
box(slab,9.11,1.44,0,1.947,2.349,23.89)
for k in range(10):
 for s in [-1,1]:
    x=9.11+s*1.024
    box(slab,x,1.436,(k-4.5)*2.391,.151,2.362,2.379)
box(porcelain,9.11,2.653,0,2.221,.107,23.939)
done(letters,'校名石 | 浅灰花岗石挂板',.022)
font=bpy.data.fonts.load(str(Path('C:/Windows/Fonts/simkai.ttf')))
for i,c in enumerate('西北工业大学'):
 curve=bpy.data.curves.new(c,'FONT')
 curve.body=c;curve.font=font;curve.align_x='CENTER';curve.align_y='CENTER'
 curve.resolution_u=4;curve.size=1.;curve.extrude=.018;curve.bevel_depth=.003;curve.bevel_resolution=0
 text=bpy.data.objects.new(c,curve);letters.objects.link(text)
 bpy.context.view_layer.update()
 dg=bpy.context.evaluated_depsgraph_get()
 data=bpy.data.meshes.new_from_object(text.evaluated_get(dg))
 bpy.data.objects.remove(text,do_unlink=True)
 bpy.data.curves.remove(curve)
 p=np.array([u.co[:] for u in data.vertices])
 mid=(p.max(axis=0)+p.min(axis=0))*.5
 scale=1.78/max(np.ptp(p,axis=0)[:2])
 for u in data.vertices:
    a,b,d=(np.array(u.co)-mid)*scale
    u.co=v((10.254+d,1.446+b,(2.5-i)*3.885-a))
 data.materials.append(red)
 data.update()
 ob=bpy.data.objects.new(c+' | 题字浮雕',data);letters.objects.link(ob)
 ob['detail_limit']=435;objects.append(ob)
bpy.data.fonts.remove(font)
camera('东祥路正对校门',(86.,2.51,-1.44),(0.,12.76,0.),23.)
camera('校名景石',(31.,1.841,-21.35),(8.,2.72,-2.78),40.)
scene.render.resolution_y=1064
scene.world.color=(.593,.731,.892)
scene['reference']='东门正面实拍 2025-09-09、校方侧影和航拍。尺寸及背面为游戏估算。校名采用楷体近似，未描摹校方题字。'
finish('gate','长安校区东门',study,(80.,19.,-76.),(0,6.,-8.),39.)

