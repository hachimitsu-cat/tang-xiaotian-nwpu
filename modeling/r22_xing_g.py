"""Xing Tian Yuan G. Oblique and plan fix the envelope. Pitch, entrance trim
and exact position of the floor split remain estimates, see the campus log."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from r22_building import *
C=layer('01 · 六层南北错层翼')
A=layer('02 · 连楼与开敞梯间')
D=layer('03 · 门厅、格栅与楼名')
H=layer('04 · 门前缓坡与排水')
R=layer('05 · 屋面设备及楼梯间')
B=layer('06 · 生活阳台与空调机位')
deep=mat('廊道内墙','837e77')
band=mat('茶灰砖','78756d')
ceramic=mat('连楼暖灰面砖','cdc4b4')
plate=mat('阳台浅蓝护板','8eb6ce',2)
panel=mat('集热玻璃','374f60',1,.25)
warm=mat('米色幕帘','c4aa86',2)
surf=mat('细拉毛石材','bcb4a6',4)
drain=mat('沟槽盖板','625c53',2)
# Model origin on the centre of the courtyard. The doorway faces -X.
for wing in (-1,1):
    name='北翼' if wing<0 else '南翼'
    z=wing*28
    for a,b,base,n in [(-43.5,4.28,1.72,6),(7.16,43.5,0.,4)]:
        x=(a+b)/2;w=b-a
        h=27.95+base
        box(ash,x,h/2,z,w,h,13.2)
        box(roof,x,h+.11,z,w+.52,.2,16.89)
        box(band,x,.67,z,w+.044,1.34,13.27)
        for sign in [-1,1]:
            box(iv,x,h+.32,z+sign*8.36,w+.53,.6,.22)
            box(stone,x,h+.19,z+sign*6.71,w+.52,.38,3.27)
            for k in range(6):
                level=k*4.56+.14+base
                box(iv,x,level+.11,z+sign*7.55,w+.15,.222,1.98)
                box(back,x,level+.285,z+sign*7.53,w,.044,1.81)
                box(pale,x,level+1.67,z+sign*8.46,w+.048,.075,.111)
                if sign==wing:
                    box(ceramic,x,level+.75,z+sign*8.282,w,.94,.164)
            box(ash,x,base*.5,z+sign*7.5,w,base+.089,1.93)
        for side in [-1,1]:
            edge=x+side*w/2
            box(stone,edge,h*.5,z,.28,h+.67,16.93)
            box(iv,edge,h+.706,z,.48,.142,17.18)
        done(C,name+(' · 西段抬高' if base else ' · 东段')+' · 结构')
        for sign in [-1,1]:
            for i in range(n):
                step=(w-3.18)/n
                mid=a+1.59+(i+.5)*step
                for j in range(6):
                    y=base+j*4.56+.14
                    t=z+sign*6.616
                    if sign==wing:
                        box(plate,mid,y+.829,z+sign*8.395,step-.38,.693,.092)
                        box(stone,mid-step*.5,y+2.34,z+sign*7.41,.245,4.51,2.07)
                    elif mid<-27:continue
                    cell(mid-.82,y+2.4,t,3.32,2.54,0 if sign>0 else pi,3,pale,rng.random()<.42)
                    box(deep,mid+1.98,y+1.948,t,1.522,3.17,.107)
                    box(iv,mid+1.98,y+1.24,t+.081*sign,1.37,1.78,.15)
                    box(rng.choice(glass),mid+1.98,y+2.832,t+.114*sign,1.231,1.29,.122)
                rain(mid-step*.5,z+sign*8.61,h+.39)
        done(C,name+(' · 西' if base else ' · 东')+' · 推拉窗、外廊和雨落管',lod=334)
        for sign in [-1,1]:
            for j in range(6):
                y=base+j*4.56+.14
                if sign!=wing:
                    box(al,x,y+.68,z+sign*8.46,w,.062,.089)
                    for i in range(n*9+1):
                        box(al,a+w*(i/(9*n)),y+.982,z+sign*8.46,.046,1.36,.05)
                for i in range(n):
                    mid=a+1.59+(i+.5)*(w-3.18)/n
                    if sign==wing:
                        for k in range(-2,3):box(al,mid+k*1.24,y+1.476,z+sign*8.448,.061,.404,.048)
                        if (i+j*2+wing+6)%3!=0:
                            unit(mid+2.48,y+.97,z+sign*8.786,sign)
                            beam(trim,(mid+2.4,y+.381,z+sign*8.67),(mid+2.4,y+.381,z+sign*9.28),.068,.13)
                        if (i*2+j*3+wing+8)%5==0:
                            box(rng.choice([warm,shade,blue]),mid+.648,y+2.58,z+sign*7.83,1.43,1.744,.05)
                    if sign==wing or mid>-25:
                        box(trim,mid+1.44,y+1.87,z+sign*6.79,.162,.05,.127)
        done(B,name+(' · 西' if base else ' · 东')+' · 机架、扶手、晾晒',lod=147)
    box(band,5.72,14.7,z,2.91,29.4,14.81)
    for sign in [-1,1]:
        for j in range(12):
            cell(5.72,1.86+j*2.31,z+sign*7.417,1.66,1.51,0 if sign>0 else pi,2)
        for j in range(6):
            cell(sign*43.68,2.76+j*4.56+(1.72 if sign<0 else 0),z+wing*3.62,2.56,2.66,sign*pi/2,2)
        box(back,sign*43.733,14.07,z-wing*3.57,.19,27.95,2.28)
        for j in range(12):
            cell(sign*43.858,1.778+j*2.25,z-wing*3.57,1.71,1.65,sign*pi/2,2,al,False,glass[1])
    done(C,name+' · 错层缝、梯窗和端墙')
    if wing==1:
        for row in [-1,1]:
            for k in range(15):
                xx=-35.92+2.288*k
                t=z+row*3.09
                p=(xx,31.351,t-2.943);q=(xx,30.278,t+2.943)
                beam(panel,p,q,.146,2.218)
                beam(al,(xx-1.108,p[1]+.052,p[2]),(xx-1.108,q[1]+.052,q[2]),.106,.089)
                for f in [-1,1]:box(trim,xx,30.211-f*.16,t+f*2.624,.154,.964,.127)
    else:
        box(ash,-10,31.182,z,7.34,2.64,7.26)
        box(iv,-10,32.58,z,7.64,.24,7.56)
        for k in range(5):box(trim,-10,30.85+k*.242,z-3.648,5.19,.13,.14)
    done(R,name+' · 集热排架与梯塔',lod=405)
# Recessed side galleries. The west elevation is a real recess with
# inner guardrails, rather than a single wall bearing a window texture.
box(stone,-32.19,12.09,0,7.131,24.18,40.19)
box(ash,-38.18,12.18,0,5.08,24.36,24.52)
box(roof,-34.76,24.48,0,12.76,.38,40.48)
box(iv,-34.76,24.75,0,13.14,.212,40.84)
for k in [-1,1]:
    box(back,-37.571,12.04,k*19.671,7.93,24.08,.883)
    box(ash,-40.85,12.154,k*8.967,1.48,24.308,7.538)
    box(deep,-41.691,12.079,k*12.88,.21,24.158,1.066)
    box(iv,-41.624,12.04,k*5.16,.481,24.08,.43)
    for j in range(5):
        y=.219+j*4.82
        box(iv,-38.37,y,k*16.04,6.37,.351,6.52)
        cell(-35.771,y+2.071,k*16.11,3.061,3.228,-pi/2)
        rails(-41.31,k*12.63,-41.31,k*19.43,y+.19,1.4,10)
        box(back,-41.38,y+.34,k*16.2,.285,.56,6.26)
    rain(-41.997,k*12.617,24.36)
for f in range(5):
    for j in range(-2,3):cell(-28.572,2.46+f*4.64,j*7.55,4.12,3.02,pi/2)
    box(iv,-28.4,4.5+f*4.64,0,.64,.222,39.36)
box(trim,-26.99,4.406,0,3.46,.258,7.16)
box(glass[2],-26.99,4.582,0,3.28,.128,6.98)
for s in [-1,1]:post(al,-25.657,3.266*s,.14,4.354,.16)
done(A,'连楼 · 开放梯廊和内庭雨篷')
box(ceramic,-41.133,21.28,0,1.261,6.361,11.07)
box(dark,-40.783,9.551,0,.19,17.83,10.08)
for i in [-1,0,1]:
    cell(-41.79,21.82,i*4.38,1.311,1.48,-pi/2,2)
for j in range(7):
    zz=(j-3)*1.41
    box(glass[j%3],-40.924,3.074,zz,.14,3.816,1.379)
    box(pale,-41.04,1.726,zz,.173,1.115,1.358)
    box(pale,-41.072,3.107,zz-.699,.149,3.967,.104)
    box(pale,-41.071,4.157,zz,.146,.109,1.399)
    if j in [0,1,5,6]:
        for side in [-1,1]:
            box(pale,-41.05,3.22,zz+side*.517,.181,1.831,.326)
            box(al,-41.177,3.18,zz+side*.361,.04,1.79,.053)
        box(pale,-41.032,3.213,zz,.163,.147,.869)
    else:
        box(al,-41.11,2.303,zz,.168,.092,1.356)
        box(blue,-41.036,3.071,zz,.052,.093,1.356)
        for s in [-1,1]:
            box(al,-41.245,3.055,zz+.532*s,.055,.943,.053)
            for y in [2.648,3.461]:
                box(dark,-41.144,y,zz+.532*s,.193,.038,.057)
    box(trim,-41.167,1.348,zz,.063,.151,1.358)
box(iv,-41.07,1.183,0,.426,.148,10.31)
box(dark,-41.43,5.243,0,1.49,.567,10.31)
box(al,-41.94,5.051,0,.128,.091,10.43)
cell(-40.93,7.48,0,9.886,3.411,-pi/2,8,pale)
for j in range(2):cell(-40.94,11.678+j*4.179,0,9.926,3.661,-pi/2,6)
box(blue,-41.622,9.827,0,1.249,.357,11.95)
box(blue,-41.69,18.141,0,1.209,.247,12.28)
for i in [-1,1]:
    for span in [2.38,4.272]:
        box(blue,-42.102,14.027,i*span,.275,8.47,.217)
    box(blue,-42.15,13.97,i*3.333,.24,.19,1.92)
    for y in [10.32,17.68]:
        box(blue,-42.052,y,i*3.33,.22,.179,1.9)
    box(sky,-41.794,13.887,i*4.898,1.49,8.081,.127)
for k in range(12):
    box(trim,-41.247,10.189+k*.635,0,.363,.053,9.76)
done(D,'西向门厅 · 深窗、凹槽与钢铝格栅')
txt(D,'星天苑 G 座',(-41.955,19.425,0),8.354,1.827,gold,-pi/2,'simkai.ttf',.145)
for s in [-1,1]:
    for i in range(7):
        box(groove,-41.605,12.18,s*(5.366+i*1.094),.033,23.97,.031)
    for i in range(1,23):
        box(groove,-41.612,i*1.041+.39,s*8.896,.048,.034,7.126)
    for zz in [1.213,3.673]:box(light,-41.683,4.933,zz*s,.394,.076,.268)
box(amber,-41.704,4.908,6.446,.131,1.011,1.49)
box(amber,-41.786,4.91,6.446,.046,.896,1.38)
box(dark,-41.781,3.276,5.431,.287,.477,.302)
box(glass[5],-41.938,3.347,5.431,.063,.236,.251)
box(light,-41.943,3.154,5.431,.04,.039,.092)
for s in [-1,1]:
    for yy in (4.475,5.341):
        box(dark,-41.811,yy,6.446+s*.646,.018,.038,.037)
    box(iv,-41.674,4.799,4.61*s,.37,.085,.41)
    for z in [2.397,3.91]:
        box(trim,-41.24,4.643,z*s,.231,.069,1.223)
box(back,-42.153,1.203,0,1.873,.041,5.018)
for j in range(14):
    box(dark,-42.98+.127*j,1.229,0,.064,.016,4.824)
for z in [-3.876,3.876]:
    box(blue,-41.815,3.182,z,.108,.878,.683)
    box(pale,-41.883,3.114,z,.033,.661,.61)
    for k in range(4):box(trim,-41.916,3.297-k*.098,z,.018,.022,.413 if k%2 else .48)
done(D,'门框灯、面砖分缝与铭牌',lod=116)
txt(D,'星天苑',(-41.835,5.097,6.446),.895,.222,dark,-pi/2,'simhei.ttf',.031)
txt(D,'G 座',(-41.835,4.77,6.446),.592,.25,dark,-pi/2,'simhei.ttf',.031)
# One eased surface from the curb to the porch. The game reads the same
# knot values as physics, including the grassy shoulders, from this export.
knots=[785.48,830.9,.189,1.19,272.,5.74,4.46,835.96]
def height(x,z=0):
    a,b,y,Y,mid,w,k,end=knots
    f=max(0,min(1,(x+877-a)/(b-a)))
    return y+(Y-y)*f*f*(3-2*f)*max(0,min(1,1-(abs(z)-w)/k))
def deck(m,x,X,z,Z,e=0):
    quad(m,(x,height(x,z)+e,z),(x,height(x,Z)+e,Z),(X,height(X,Z)+e,Z),(X,height(X,z)+e,z))
xs=[knots[0]-877+i*(knots[1]-knots[0])/40 for i in range(41)]+[-41.04]
for i,(x,X)in enumerate(zip(xs,xs[1:])):
    deck(surf,x,X,-5.74,5.74)
    for s in [-1,1]:
        z,Z=sorted([s*5.74,s*10.20])
        deck(leaf,x,X,z,Z)
        z,Z=sorted([s*3.925,s*4.37])
        deck(red,x,X,z,Z,.014)
        z,Z=sorted([s*5.48,s*5.74])
        deck(groove,x,X,z,Z,.018)
        z,Z=sorted([s*5.74,s*5.94])
        deck(iv,x,X,z,Z,.051)
    if i%4==0:
        deck(groove,x,x+.022,-5.41,5.41,.012)
for k in [-1,1]:
    x=-41.045
    quad(back,(x,.03,k*5.74),(x,height(x),k*5.74),(x,.188,k*10.2),(x,.031,k*10.2))
box(dark,-41.597,1.208,0,.845,.027,4.78)
for x in [-90.369,-50.52]:
    for s in [-1,1]:
        z=4.926*s
        deck(drain,x,x+.606,z-.379,z+.379,.032)
        for i in range(6):deck(trim,x+.051+i*.095,x+.088+i*.095,z-.35,z+.35,.045)
# Closing the outer edges prevents a floating slab at a low camera angle.
for s in [-1,1]:box(back,-66.281,.088,s*10.199,50.48,.201,.022)
done(H,'从西侧道路至门厅 · 连续缓坡、双铺带及植草护坡')
for x,X in zip(xs[:-1],xs[1:]):
    for z in [-5.453,5.453]:
        deck(tile,x,X,z-.031,z+.031,.031)
for x in [-54.37,-60.31,-66.96]:
    for z in [-5.527,5.527]:
        run(al,(x,z),(x+1.88,z),height(x)+.16,.119,.096,height(x+1.88)+.16)
        for t in [.21,1.67]:post(trim,x+t,z,height(x+t),height(x+t)+.14,.097,8)
done(H,'排水边槽与短挡轮段',lod=85)
sm.STUDIO=STUDIO/'2.2星天苑';sm.STUDIO.mkdir(exist_ok=True)
camera('缓坡 · 行人视高',(-82,3.291,1.105),(-41.43,4.38,0),31)
camera('连楼与两翼',(-107,70,-73),(0,13,0),37)
finish('r22-xing-g','星天苑G座与西侧缓坡',study,(-94,9.21,17.84),(-33,9.,1.),34,.003)
(ROOT/'src'/'r22-grade.json').write_text(json.dumps(knots))
