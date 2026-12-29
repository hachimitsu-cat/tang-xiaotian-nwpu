"""Derive a distant massing hint from visible roofs in the Sentinel TCI.

The source pixels are about 10 metres wide. They support only a rough
built-up mask, never roof dimensions, heights, windows, roads or navigation.
The central campus is intentionally excluded.
"""
from pathlib import Path
import json,sys
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'native-tools'/'s2-data'))
from pyproj import Transformer
src=Path(sys.argv[1]) if len(sys.argv)>1 else root/'qa/real-core/refs/s2/s2-0.png'
raw=np.asarray(Image.open(src),dtype='float32')[:,:,:3]
tr=Transformer.from_crs(4326,32649,always_xy=True)
x,z=np.meshgrid(np.arange(-1360,3241,14),np.arange(-1220,4041,14))
lon=(2736.36+(x-1024)*.68/25.654)/3600+108
lat=35-(3493.26+(z-1536)*.68/30.82)/3600
e,t=tr.transform(lon,lat)
i=np.int32((e-199980)/10-8192)
j=np.int32((3800040-t)/10-2048)
r,g,b=raw[j,i,:].transpose((2,0,1))
val=.3*r+.58*g+.12*b
bright=(val>143)&(b>121)&(b>g*.815)
# Alternating strips of pale wall and deep shade are also visible across
# the eastern road where the housing blocks cast long November shadows.
shade=(val<56)
next_dark=sum(np.roll(shade.astype(int),h,axis=0) for h in (1,2,3))>=1
bright|=(x>1830)&(x<2810)&(z>180)&(z<1580)&next_dark&(val>107)&(b>87)&(b>g*.74)
def neighbours(a,jm,im):
 return sum(np.roll(np.roll(a.astype(int),k,axis=0),l,axis=1) for k in range(-jm,jm+1) for l in range(-im,im+1))
# Favour compact roof bands surrounded by several other bright pixels, and
# exclude continuous pale farm patches and the bidirectional approach road.
near=neighbours(bright,1,2)
strength=neighbours(bright,5,5)
warm=neighbours((val>115)&(b<g*.88),3,3)
ok=bright&(near>=3)&(strength>=9)&(warm<28)
ok&=(x<206)|(z<-48)|(z>3120)|(x>1833-np.maximum(0,z-2120)*.61)
ok&=~((x>1300)&(x<2020)&(z>1740)&(z<2850))
ok&=~((x>1650)&(x<1810)&(z<2020))
ok&=~((x<0)&(z<1100)&(z>200)&(x>-720))
score=val+near*9.+strength*.89
used=np.zeros_like(ok)
data=[]
for k in np.argsort((-score).ravel()):
  a,c=np.unravel_index(k,ok.shape)
  if not ok[a,c] or used[a,c]:continue
  u,v=int(x[a,c]),int(z[a,c])
  if a<4 or a>ok.shape[0]-5 or c<4 or c>ok.shape[1]-5:continue
  apartment=1830<u<2820 and 200<v<1550
  if apartment:w,d=2,1
  elif strength[a,c]>=18:w,d=1,1
  else:w,d=1,1
  used[a-d:a+1+d,c-w:c+1+w]=True
  data.append([u,v,int(apartment),int(b[a,c]>r[a,c]*1.087)])
dst=root/'src/fringe.json'
dst.write_text(json.dumps(data,separators=(',',':'))+'\n',encoding='utf8')
print(len(data),'distant roof markers',sum(r[2] for r in data),'east')

