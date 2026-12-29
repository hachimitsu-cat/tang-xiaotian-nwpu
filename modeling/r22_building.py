"""Blender reconstruction. Local building units follow the game (0.68 m)."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import studio_mesh as sm
from studio_mesh import *
study=sm.study=layer('90 · 校对镜头及日光')
def mat(n,c,f=0,r=.68,k=0):return material(n,c,f,r,k)
iv=mat('暖白檐口','e1ddd2')
ash=mat('米黄面砖','c6bca9')
stone=mat('砂岩 · 避光面','b7ad9d')
back=mat('阴影 · 混凝土','8a8276')
dark=mat('内嵌 · 暗框','414852',2,.48,.34)
black=mat('凹缝 · 胶条','252b2c',7)
al=mat('铝合金 · 氧化银','c5cbca',2,.37,.58)
trim=mat('铝灰','828e93',2,.44,.43)
blue=mat('靛蓝框','345e87',2,.53,.33)
sky=mat('湖蓝框','538bb2',2,.33,.46)
glass=[mat('玻璃 %02d'%i,c,1,.19,.14)for i,c in enumerate(['315267','354e5b','4e6a77','334b57','547081','273d4d'])]
tile=mat('浅灰花岗岩','cac3b5',4)
red=mat('锈红铺装带','a36856',4)
groove=mat('浅槽','a2988b',7)
roof=mat('防水保护层','98978c',7)
pale=mat('瓷白铝','e1e5df',2)
gold=mat('立体金字','f1b642',2,.28,.69)
light=mat('门口下照灯','fff3d3',15)
shade=mat('浅帘','c9c2aa',2)
leaf=mat('细叶','577952',5)
amber=mat('警示铜色','e4ae52',2)
rng=random.Random(4949)
def txt(col,text,pos,w,h,metal=gold,angle=0,font='simkai.ttf',depth=.08):
    curve=bpy.data.curves.new(text,'FONT')
    curve.body=text;curve.align_x='CENTER';curve.align_y='CENTER';curve.resolution_u=3
    curve.font=bpy.data.fonts.load(str(Path('C:/Windows/Fonts')/font),check_existing=True)
    curve.extrude=depth/2
    ob=bpy.data.objects.new(text,curve);col.objects.link(ob);bpy.context.view_layer.update()
    me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    size=ob.dimensions
    sx=w/max(.001,size.x);sy=h/max(.001,size.y)
    me.transform(Matrix.Translation(v(pos))@Matrix.Rotation(angle,4,'Z')@Matrix.Rotation(pi/2,4,'X')@Matrix.Diagonal((sx,sy,1.,1.)))
    bpy.data.objects.remove(ob,do_unlink=True)
    bpy.data.curves.remove(curve)
    piece=bpy.data.objects.new('铭牌 · '+text,me);me.materials.append(metal);col.objects.link(piece);piece['detail_limit']=450.
    objects.append(piece)
# Windows lie on the local +z plane; p along the facade, d projects outwards.
def cell(x,y,z,w,h,angle=0,n=3,frame=al,blind=False,tint=None):
    C=cos(angle);S=sin(angle)
    def part(m,p,q,d,a,b,c):
        X=x+p*C+d*S;Z=z-p*S+d*C
        beam(m,(X-C*a/2,y+q,Z+S*a/2),(X+C*a/2,y+q,Z-S*a/2),b,c)
    part(dark,0,0,.002,w+.19,h+.21,.061)
    part(tint or rng.choice(glass),0,0,.057,w,h,.088)
    part(frame,0,-h/2,.138,w+.28,.108,.33)
    part(frame,0,h/2,.113,w+.17,.131,.22)
    for i in range(n+1):part(frame,w*(i/n-.5),0,.124,.087 if i in (0,n) else .065,h,.103)
    part(frame,0,h*.22,.12,w,.073,.102)
    if blind:
        a=rng.choice([.16,.26,.42,.64])
        part(rng.choice([shade,iv,back]),0,h*(.5-.5*a),.105,w-.09,h*a-.05,.012)
def rails(x1,z1,x2,z2,y,h,n,material=al,Y=None):
    if Y is None:Y=y
    for j in range(n+1):
        t=j/n
        post(material,x1+(x2-x1)*t,z1+(z2-z1)*t,y+(Y-y)*t,y+(Y-y)*t+h,.068,6,False)
    for a in [.36,1.]:run(material,(x1,z1),(x2,z2),y+h*a,.069,.068,Y+h*a)
def rain(x,z,top):
    post(trim,x,z,.19,top,.135,8)
    for i in range(1,int(top/2.25)+1):post(dark,x,z,i*2.25-.044,i*2.25+.044,.161,8)
def unit(x,y,z,sgn=1,pair=False):
    for t in range(2 if pair else 1):
        Y=y+t*.928
        box(pale,x,Y,z,1.49,.918,.624)
        a=x-.171
        def disc(c,R,depth):
            pts=[(a,Y,z+depth*sgn)]+[(a+R*cos(i*pi/10),Y+R*sin(i*pi/10),z+depth*sgn)for i in range(20)]
            batch.emit(c,pts,[(0,i+1,(i+1)%20+1)[::sgn] for i in range(20)])
        disc(dark,.394,.318)
        disc(black,.276,.321)
        disc(trim,.083,.33)
        for i in range(-3,4):
            u=i*.097
            box(trim,a+u,Y,z+.343*sgn,.021,2*sqrt(.145-u*u),.019)
        box(sky,x+.492,Y+.245,z+.335*sgn,.282,.085,.062)
        box(groove,x+.581,Y-.028,z+.337*sgn,.017,.313,.025)
    for k in [-1,1]:box(trim,x+.53*k,y-.502,z,.094,.104,.8)

