"""Xing Tian Yuan South dining hall, surveyed by photograph. Local +Z is
the public front, rotated to west at (729.5,601) on the campus plan."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from r22_building import *
C=layer('01 · 南北侧与后勤翼')
D=layer('02 · 西向大门和深挑檐')
W=layer('03 · 外倾弧形玻璃餐厅')
S=layer('04 · 双跑外梯、平台与接缝')
M=layer('05 · 首层超市与设备廊')
R=layer('06 · 屋面风管与天线')
P=layer('07 · 西侧广场和台明')
paleTile=mat('奶油色外梯砖','d9cbbd',4)
pink=mat('灰粉外墙','b7aa9d')
pearl=mat('半透明帘带','b8d2c9',14,.37)
cobalt=mat('藏蓝压顶','2a577d',2,.29)
sea=mat('曲面玻璃 · 靛青','2b5364',1,.14)
teal=mat('曲面玻璃 · 反射天光','406d7e',1,.16)
brass=mat('门牌灯箱','cfab68',2,.56)
letter=mat('店招深绿字','263731',2)
store=mat('店窗深色玻璃','27383b',1)
concrete=mat('檐下背光','c7bfb2')
haze=mat('三层高窗','658291',1)
lamella=mat('防滑金刚砂','9a9183',7)
brown=mat('压缝棕','786b60')
box(stone,0,9,-34.5,70,18,49)
box(ash,-.8,20.692,-33.21,55.6,5.84,43.26)
box(roof,0,18.076,-34.41,70.31,.191,49.9)
box(roof,-.8,23.76,-33.21,56.05,.337,43.61)
for k in [-1,1]:
    box(iv,-.8,23.993,-33.21+k*21.61,56.21,.415,.243)
    box(iv,-.8+k*27.87,23.993,-33.21,.25,.415,43.04)
    box(iv,k*34.94,18.268,-34.51,.44,.439,49.19)
    box(ash,k*35.013,.614,-34.5,.17,1.22,48.897)
    for i in range(3):
        yy=5.42*(i+1)
        box(ash,k*35.081,yy,-34.53,.298,.275,48.94)
        box(iv,k*35.201,yy+.191,-34.53,.468,.128,49.04)
        for j in range(8):
            z=-12.96-j*5.773
            door=i==0 and j in [2,6]
            cell(k*35.031,2.353 if door else yy-2.31,z,4.35 if door else 3.893,4.29 if door else 2.85,k*pi/2,3,al,rng.random()<.21 and not door)
            if door:
                box(al,k*36.83,4.813,z,4.11,.18,6.73)
                box(glass[2],k*36.82,4.947,z,4.017,.128,6.588)
                for f in [-1,1]:
                    box(trim,k*38.484,2.46,z+f*3.16,.26,4.682,.25)
                    box(light,k*36.38,4.691,z+f*1.52,.237,.078,1.07)
    for z in [-11.38,-27.46,-54.1]:
        rain(35.469*k,z,18.41)
    for f in range(5):
        cell(k*27.1,20.547,-16.22-8.41*f,5.94,2.71,k*pi/2,4)
for i in range(3):
    box(iv,0,i*5.42+5.67,-59.107,70.153,.195,.344)
    for j in range(9):
        door=i==0 and j in [1,7]
        x=-28.95+j*7.232
        cell(x,2.444 if door else 3.121+i*5.42,-59.05,4.64,4.397 if door else 3.11,pi,4,al,rng.random()<.27 and not door)
        if door:
            box(ash,x,4.852,-60.827,7.86,.381,3.433)
            for k in [-1,1]:
                box(dark,x+k*3.144,1.201,-60.593,.36,2.4,.36)
                for h in [.626,1.54,2.04]:box(amber,x+k*3.144,h,-60.593,.377,.227,.377)
for i in range(5):
    cell(-21+i*10.25,20.63,-54.894,7.89,2.48,pi,4,trim)
done(C,'备餐区 · 分层腰线、外窗及卸货门')
# Portal. The large left-hand void exposes a separate tall jamb;
# the narrow blue strip on the right belongs to the service wing.
box(pink,24.044,9.22,-5.004,21.912,18.44,10.05)
box(pink,-10.93,16.84,-4.713,48.293,3.34,10.267)
box(iv,-11.01,15.296,-4.683,48.188,.589,10.329)
for x in [-34.42,-23.54]:
    box(pink,x,7.641,-4.86,1.231,15.282,10.121)
    box(iv,x,7.632,.26,1.266,15.397,.141)
box(iv,0,18.543,-4.82,70.3,.215,10.74)
box(roof,0,18.706,-4.82,69.77,.129,9.68)
box(stone,-.41,18.244,.409,69.19,.108,.07)
rails(-34.72,.084,34.72,.084,18.729,.523,21)
for j in range(3):
    cell(-28.79,2.646+5.453*j,-9.86,2.548,4.343,0,2,trim)
    cell(15.232,2.943+5.24*j,.043,2.247,4.449,0,2,trim,False,glass[0])
    for i in range(8):cell(-20.832+i*4.32,2.481+5.023*j,-9.995,4.09,4.747,0,3,trim,False,glass[1])
for i in range(3):
    cell(-11.848+10.245*i,20.25,-11.559,9.27,2.978,0,5,trim,False,glass[2])
for i in range(7):
    x=-21.426+5.516*i
    box(concrete,x,14.898,-4.813,.467,.284,10.226)
    for z in [-1.796,-6.881]:
        post(trim,x+1.92,z,14.909,15.046,.433,10)
        post(light,x+1.92,z,14.872,14.922,.311,10)
box(ash,-4.58,4.899,-3.39,35.809,.89,13.477)
for x in [-22.176,4.228,12.654]:
    box(stone,x,7.765,-4.12,.465,14.496,.549)
for i in range(9):box(light,-20.42+i*4.05,4.423,-3.18,3.17,.047,.135)
done(D,'双层框景门廊 · 西立面梁、檐底灯与窄窗')
# Six individually cast bronze characters, placed as in the guide photograph.
gilt=mat('钛金字面','ffc541',13,.266,.52)
for i,t in enumerate('星天苑南餐厅'):
    txt(D,t,(-8.694+4.027*i,16.928,.645),2.68 if i!=3 else 2.507,2.155,gilt,0,'simkai.ttf',.31)
for i in range(-25,26):box(groove,i*1.338,16.974,.427,.021,2.937,.02)
for h in [15.826,16.546,17.285,18.013]:box(groove,-10.93,h,.427,48.151,.027,.021)
done(D,'门楣挂板分缝',lod=114)
# A real tapered glazed bay, horizontal mullions following each facet.
def bow(a,t,d=0):
    return (-7.637+sin(a*0.689)/sin(.689)*(14.379+1.628*t),5.235+5.934*t,-3.828+(cos(a*.689)-cos(.689))/(1-cos(.689))*(5.68+1.172*t)+d)
for i in range(16):
    a=i/8-1;b=(i+1)/8-1
    for t,T in zip([0,.229,.446,.63,.83],[.229,.446,.63,.83,1.]):
        m=pearl if t==.63 else (pearl if t==.83 else (teal if (i+int(t*7))%5 else sea))
        quad(m,bow(a,t),bow(b,t),bow(b,T),bow(a,T))
        beam(al if t>=.446 else sky,bow(a,t,.088),bow(b,t,.088),.101,.132)
    beam(sky,bow(a,0,.071),bow(a,1,.071),.11,.137)
    for t,h,d,m in [(0,.213,.46,iv),(.032,.086,.24,cobalt),(.999,.283,.572,cobalt),(1.029,.098,.63,al)]:
        beam(m,bow(a,t,.119),bow(b,t,.119),h,d)
    quad(ash,bow(a,1.025,-1.16),bow(b,1.025,-1.16),bow(b,1.26,-1.16),bow(a,1.26,-1.16))
    for h in [1.057,1.26,1.329]:beam(al,bow(a,h,-1.091),bow(b,h,-1.091),.083,.091)
    beam(al,bow(a,1.245,-1.092),bow(a,1.329,-1.092),.07,.084)
    m=(a+b)/2
    beam(blue,bow(m,.229,.06),bow(m,.441,.06),.072,.071)
    # closed bottom and upper plates visible from underneath and the upper road
    for t in [0.,1.,1.256]:
        shift=0. if t<1.1 else -1.17
        p=bow(a,t,shift);q=bow(b,t,shift)
        f=[p,q,(q[0],q[1],-5.31),(p[0],p[1],-5.31)]
        quad(concrete if t==0 else roof,*(f[::-1] if t==0 else f))
beam(blue,bow(1,0,.09),bow(1,1,.09),.147,.149)
done(W,'弧窗 · 分十六跨外倾幕墙、滴水压顶和平台栏板')
for i in range(16):
    for k in range(5):
        a=-1+(i+(k+.5)/5)/8
        beam(al,bow(a,.018,.171),bow(a,.229,.171),.043,.042)
    for k in range(2+i%4):
        a=(i+rng.random())/8-1
        t=.645+.159*rng.random()
        beam(leaf,bow(a,t,.055),bow(a+.009,t+.017,.063),.089,.047)
for t in [.024,.229]: 
    for i in range(16):beam(al,bow(i/8-1,t,.171),bow((i+1)/8-1,t,.171),.069,.072)
done(W,'玻璃护栏 · 竖杆与贴花',lod=115)
# The west-facing foreground: market recessed below the upper landing,
# pre-cast stair cheek walls and twin fan banks behind the stair.
box(stone,9.82,9.97,-5.704,6.336,9.24,7.994)
cell(9.88,9.82,-1.701,5.86,8.566,0,4,blue,False,glass[0])
box(blue,9.83,9.156,-1.376,5.93,2.79,.216)
box(pink,13.151,7.387,1.561,.602,14.766,3.245)
cell(12.826,7.097,.896,3.38,3.239,-pi/2,3)
box(blue,12.563,9.473,.977,.223,1.373,4.117)
for k in [7.444,8.621,10.305,11.384]:
    box(al,k,6.674,-1.473,.073,2.612,.134)
box(ash,8.55,2.233,-2.462,8.66,4.45,5.74)
cell(9.17,1.713,.438,6.083,3.148,0,5,dark,False,store)
box(brass,9.17,3.927,.68,6.222,1.194,.274)
for j in range(8):box(brown,9.17,3.439+j*.143,.825,6.189,.034,.047)
for i in range(6):
    box(al,6.142+i*1.218,1.751,.623,.052,3.022,.041)
for k in [-1,1]:
    box(al,9.19+k*.152,1.61,.737,.048,1.13,.072)
    box(amber,9.19+k*.189,1.792,.748,.199,.42,.036)
for i in range(4):
    x=11.711 if i==3 else 5.144+i*.637
    box(blue if i==3 else iv,x,1.387,.727,.546,1.066,.04)
    for k in range(7):box(red if k%2 else back,x,1.768-.113*k,.778,.441 if k%3 else .321,.037,.032)
box(back,-6.74,2.236,-1.309,20.98,4.45,2.036)
cell(-6.79,2.313,-.257,20.39,4.107,0,15,dark,False,glass[1])
for i in range(3):box(light,-3.87,3.592+i*.239,.053,14.774,.035,.055)
for j in range(7):
    x=-9.873+j*1.87
    box(back,x,.176,.695,1.771,.231,1.387)
    unit(x,.835,.902,1,True)
    box(trim,x+.816,1.19,.716,.062,1.92,.064)
    beam(trim,(x+.812,2.112,.621),(x+.812,2.289,-.193),.072,.079)
done(M,'商店与入口玻璃门 · 室外机及走线')
txt(M,'大学生超市',(9.434,3.958,.877),4.096,.665,letter,0,'simhei.ttf',.084)
for i in range(8):
    x=5.931+i*.918
    box(al,x,4.39,1.888,.038,.044,2.96)
for y,m in [(2.756,dark),(.571,al)]:
    box(m,9.17,y,.677,6.085,.042,.033)
for m,w,th in [(iv,.618,.041),(red,.504,.075),(amber,.303,.091)]:
    box(m,6.903,3.953,.885,w,w,th)
done(M,'超市门楣与吊顶',lod=84)
box(ash,8.528,4.946,4.862,8.978,.828,3.236)
for x in [4.326,12.654]:box(paleTile,x,2.381,5.637,.584,4.755,.729)
for x in [5.688,9.162,12.063]:post(light,x,4.77,4.456,4.527,.321)
for x0,x1,y0,y1,n in [(-15.57,-9.88,.139,2.332,11),(-5.77,4.11,2.332,5.355,15)]:
    dx=(x1-x0)/n;dy=(y1-y0)/n
    for i in range(n):
        x=x0+(i+.5)*dx;y=y0+(i+1)*dy
        box(tile,x,y-.128,4.911,dx+.004,.253,3.155)
        box(iv,x-dx*.5,y-.018,4.91,.032,.053,3.121)
        for t in [.047,.122]:
            box(lamella,x-dx*.5+t,y+.005,4.91,.027,.018,3.082)
    run(stone,(x0,4.91),(x1,4.91),y0-.312,.468,3.155,y1-.312)
    for z in [3.484,6.363]:
        run(paleTile,(x0,z),(x1,z),y0+.144,1.168,.29,y1+.144)
        run(iv,(x0,z),(x1,z),y0+.767,.098,.316,y1+.767)
        run(back,(x0,z),(x1,z),y0-.385,.096,.326,y1-.385)
        run(al,(x0,z),(x1,z),y0+1.216,.083,.085,y1+1.216)
        for i in range(n+1):
            box(groove,x0+i*dx,y0+i*dy+.141,z+.147,.016,1.092,.018)
            if i%3==0:post(al,x0+i*dx,z,y0+i*dy+.764,y0+i*dy+1.216,.076,8)
for x0,x1,y in [(-9.88,-5.77,2.332),(4.11,12.94,5.355)]:
    x=(x0+x1)/2;w=x1-x0
    box(tile,x,y-.193,4.911,w,.389,3.214)
    box(paleTile,x,y+.134,6.391,w,1.191,.296)
    box(iv,x,y+.76,6.391,w+.041,.099,.329)
    run(al,(x0,6.391),(x1,6.391),y+1.216,.083,.084)
    for j in range(int(w//1.522)+2):
        post(al,x0+w*j/(int(w//1.522)+1),6.391,y+.79,y+1.216,.071,7)
box(ash,-8.584,1.049,4.926,.722,2.049,3.099)
rails(-21.956,3.217,3.928,3.217,5.383,.936,21)
done(S,'双跑外梯 · 26级踏步、金刚砂条及不锈钢栏杆')
for x,z,h in [(13,-14,15),(18,-16,19.83),(29,-16,16),(-5.43,-49,10)]:
    y=18.19 if x==29 else 23.988
    post(trim,x,z,y,y+h,.176)
    post(al,x,z,y,y+1.367,.542)
    for k in [-1,1]:
        beam(trim,(x,y+h*.53,z),(x+2.712*k,y,z+1.538),.084,.073)
        for i in range(3):
            u=y+h*(.66+i*.138)
            box(trim,x+.377*k,u,z,.73,.079,.078)
            box(pale,x+.715*k,u+.217,z,.227,1.716,.345)
for k in range(5):
    x=-19.684+8.59*k
    box(trim,x,24.364,-47.004,3.212,.811,5.11)
    box(al,x,24.815,-47.004,2.872,.136,4.813)
    for j in range(6):box(dark,x-1.077+.427*j,24.914,-47.004,.213,.084,4.32)
for x in [-16.9,-6.15,5.91,16.066]:
    box(iv,x,24.227,-29.3,9.822,.522,5.632)
    box(glass[2],x,24.539,-29.3,9.292,.168,5.16)
    for k in range(7):box(al,x-4.638+k*1.548,24.69,-29.3,.092,.13,5.226)
done(R,'屋面 · 天线、送风机与采光带',lod=534)
box(tile,0,.067,13.43,70.82,.143,26.46)
box(tile,-11.003,.059,-4.922,48.42,.126,10.957)
for k in [-1,1]:
    box(tile,36.782*k,.077,-28,3.478,.149,56.511)
    box(back,k*35.106,.327,-30.12,.47,.314,57.04)
    for a in [11.481,18.062]:
        box(groove,a*k,.145,13.517,.241,.015,26.194)
box(tile,0,.06,-61.242,70.213,.129,4.421)
for z in [9.711,17.257,24.719]:box(groove,0,.148,z,70.639,.018,.185)
for x in [-24.191,-13.461,19.512]:
    for z in [17.77,23.493]:
        box(dark,x,.154,z-.473,2.19,.021,.422)
        for i in range(19):box(trim,x-.997+i*.109,.172,z-.472,.033,.02,.381)
done(P,'广场 · 灰色石材及格栅边沟')
sm.STUDIO=STUDIO/'2.2星天苑';sm.STUDIO.mkdir(exist_ok=True)
camera('西侧 · 外梯近景',(2.11,2.42,24.98),(1.58,7.86,0),27.)
camera('北翼与入口',(-68,41.2,52),(0,9,-12),36.)
finish('r22-star-south','星天苑南餐厅 · 西向入口',study,(8,13.5,76),(0,10.8,-3.62),36,.0025)
