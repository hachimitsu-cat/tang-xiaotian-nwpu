"""Check unretouched Windows --lens captures. Python 3.11, Pillow and NumPy."""
import hashlib, json, sys
from pathlib import Path
from PIL import Image
import numpy as np

gallery=Path(sys.argv[1] if len(sys.argv)>1 else 'qa/r22-core/gallery')
dest=Path(sys.argv[2] if len(sys.argv)>2 else '原生版测试/2.2.0/取景读取检查.json')
count=len(json.loads(Path('native/data/info.json').read_text(encoding='utf-8'))['views'])
names=[f'view{i}.jpg' for i in range(1,count+1)]+[f'views{i}.jpg' for i in (0,2,3,15,58)]
measurements=[]
same={}
for name in names:
    p=gallery/name
    with Image.open(p) as im:
        im.load()
        size=im.size
        light=np.array(im.convert('L'))[::4,::4].astype(float)
    same.setdefault(hashlib.sha256(p.read_bytes()).hexdigest(),[]).append(name)
    measurements.append(dict(name=name,dimensions=list(size),brightness=round(light.mean(),2),
        stdev=round(light.std(),2),dark=round((light<5).mean(),4),clipped=round((light>250).mean(),4)))
identical=[group for group in same.values() if len(group)>1]
suspect=[v['name'] for v in measurements if v['dark']>.5 or v['clipped']>.5 or v['stdev']<10 or v['dimensions']!=[1920,1080]]
out=dict(count=len(names),identical=identical,suspect=suspect,pictures=measurements)
dest.parent.mkdir(parents=True,exist_ok=True)
dest.write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
print(len(names),'frames. Identical:',identical,'Please review:',suspect)
if suspect or identical:sys.exit(1)
