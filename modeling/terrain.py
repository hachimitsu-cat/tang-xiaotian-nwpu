"""Build an offline 3D skyline from USGS SRTM / Mapzen public DEM tiles.
Source https://registry.opendata.aws/terrain-tiles/ . Uses the public height
data only. The in-game campus itself is level for collision and performance.
Place the two uncompressed .hgt tiles in the directory passed as argument.
"""
from pathlib import Path
import numpy as np, sys, struct, gzip, hashlib
ROOT=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'qa/real-core/refs/tiles'
expected=['9f3d9c9e0635943f425a807bca66cc6dcebb8ea1ffd8d918c81a8f17a321f443','a728ead27a2b8c402ff683d957a95e099738945faf9913e11b8b68425ea8286d']
orig=[]
for i,n in enumerate((34,33)):
 b=(source/f'N{n}E108.hgt').read_bytes()
 if hashlib.sha256(b).hexdigest()!=expected[i]:raise ValueError('Check DEM version and file size.')
 orig.append(np.frombuffer(b,dtype='>i2').reshape(3601,3601)[:3600])
elev=np.vstack(orig).astype(np.float32)
# Local tangent coordinates centred near the public campus. 30 m SRTM
# samples are bilinearly interpolated. No procedural mountain silhouettes.
def height(x,z):
 u=2736.36+x/25.654
 v=3493.26+z/30.82
 a=np.floor(u).astype(int);b=np.floor(v).astype(int)
 du=u-a;dv=v-b
 return ((1.-du)*elev[b,a]+du*elev[b,a+1])*(1.-dv)+((1.-du)*elev[b+1,a]+du*elev[b+1,a+1])*dv
datum=float(height(np.asarray(0.),np.asarray(0.)))
def generate(nx,ny):
 t=np.linspace(.0,1.,ny)[:,None]
 r=1380+t*6620+t**2*13500
 a=np.linspace(0.,np.pi*2,nx)[None,:]
 x=r*np.cos(a);z=r*np.sin(a)
 raw=height(x,z)-datum
 # The southern ridges are visible beyond the boundary. Close the inner
 # skirt below the level campus while retaining the true profile above it.
 h=(raw-9.)*np.clip((r-1380)/525,0.,1.)-.32
 h[0]=-4.0
 d=28.
 n=np.stack([height(x-d,z)-height(x+d,z),np.full_like(x,d*2),height(x,z-d)-height(x,z+d)],axis=-1)
 n/=np.linalg.norm(n,axis=-1,keepdims=True)
 p=np.stack([x/.68+1024,h/.68,z/.68+1536],axis=-1)
 q=np.arange(nx*ny).reshape(ny,nx)[:-1,:-1].flatten()
 index=np.stack([q,q+nx,q+1,q+1,q+nx,q+nx+1],axis=-1)
 raw=p.astype('<f4').tobytes()+n.astype('<f4').tobytes()+index.astype('<i4').tobytes()
 packed=gzip.compress(raw,compresslevel=8,mtime=0)
 print('Qinling',nx*ny,'samples, elevation span',float(h[1:].min()),float(h[1:].max()),'campus datum',datum,'bytes',len(packed))
 return struct.pack('<IIII',nx*ny,index.size,len(raw),len(packed))+packed
(ROOT/'native/nature/qinling.bin').write_bytes(generate(788,173)+generate(385,92))

