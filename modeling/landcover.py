"""Convert Copernicus Sentinel-2 TCI to sRGB terrain tint at the DEM coordinates.
TCI from S2A_49SBT_20251120_0_L2A. 10m near, 20/40m away.
The renderer only samples this field outside of campus. The geometry, map and
gameplay come from independent meshes. Only the derived colour field ships.
"""
from pathlib import Path
from sys import argv,path
ROOT=Path(__file__).resolve().parents[1]
path.insert(0,str(ROOT/'native-tools'/'s2-data'))
import numpy as np
from PIL import Image
from pyproj import Transformer
source=Path(argv[1]) if len(argv)>1 else ROOT/'qa/real-core/refs/s2'
tr=Transformer.from_crs(4326,32649,always_xy=True)
levels=[(2,3,0),(1,8,2),(0,8,2)]
rasters=[np.array(Image.open(source/f's2-{i}.png')) for i,_,_ in levels]
def smooth(x,a,b):
 t=np.clip((x-a)/(b-a),0,1)
 return (3-2*t)*t*t
def query(u,v):
 # Blend down the native image pyramid toward the outer edges of each COG.
 # Where the eastern edge falls outside the tile, fade back to woodland.
 result=np.zeros(u.shape+(3,),np.float32)
 result[:]=[73.,81.,57.]
 for (k,x0,y0),tex in zip(levels,rasters):
    w=1024 if k==0 else 512
    a=u/(2**k)-x0*w-.5;b=v/(2**k)-y0*w-.5
    iy,ix=tex.shape[:2]
    span=np.minimum(np.minimum(a,b),np.minimum(ix-1-a,iy-1-b))
    alpha=(smooth(span,2.,55.)*smooth((10980-u)/2**k,2.,60.))[...,None]
    ai=np.clip(np.floor(a).astype(int),0,ix-2);bi=np.clip(np.floor(b).astype(int),0,iy-2)
    du=np.clip((a-ai)[...,None],0.,1.);dv=np.clip((b-bi)[...,None],0.,1.)
    c=(tex[bi,ai]*(1-du)+tex[bi,ai+1]*du)*(1-dv)+(tex[bi+1,ai]*(1-du)+tex[bi+1,ai+1]*du)*dv
    result+=(c-result)*alpha
 return result
n=4096
field=np.empty((n,n,3),np.uint8)
for y in range(0,n,64):
 x,z=np.meshgrid((np.arange(n)+.5-n*.5)*10.,(np.arange(y,y+64)+.5-n*.5)*10.)
 lon=(2736.36+x/25.654)/3600+108
 lat=35-(3493.26+z/30.82)/3600
 e,t=tr.transform(lon,lat)
 a=query((e-199980)/10.,(3800040-t)/10.)
 # Remove high-frequency contrast in the distant haze. Keep the small
 # pale snow zones at the top of the Qinling ridge.
 luma=a@np.array([.26,.63,.11])
 val=np.clip((luma-41.)/78.,0.,1.)
 vegetation=np.clip((a[:,:,1]-a[:,:,2]+4)/23,0.,1.)
 warm=np.clip((a[:,:,0]-a[:,:,1]+12)/30,0.,1.)
 albedo=a*np.array([.92,1.048,.988])+[7.,10.,10.]
 green=np.stack((58+warm*23+val*45,64+vegetation*22+val*59,43+val*67),axis=2)
 albedo+=(green-albedo)*(.33*(1-smooth(luma,87,149)))[...,None]
 # The near field is modelled and has a dedicated campus material.
 fade=smooth(np.maximum(abs(x)/580,abs(z)/1070),.99,1.27)
 albedo+=(1.-fade[...,None])*([84.,94.,68.]-albedo)
 field[y:y+64]=np.uint8(np.clip(albedo,0,255))
im=Image.fromarray(field)
im.save(ROOT/'native/nature/terrain_color.jpg',quality=92,optimize=True)
print('TERRAIN_COLOR',im.size,'S2A 49SBT',field[1700,2100].tolist())

