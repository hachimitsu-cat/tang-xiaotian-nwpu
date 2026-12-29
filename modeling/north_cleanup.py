"""Remove zero-area triangles after coordinate rounding in the workshop exporter."""
from pathlib import Path
import base64,json
import numpy as np

def compact(path):
    parts=json.loads(path.read_text(encoding='utf8'))
    removed=0
    for p in parts:
        n=p['count']
        raw=base64.b64decode(p['vertices'])
        vertices=np.ndarray((n,3),dtype='<i2',buffer=raw,strides=(13,2)).astype(np.int64)
        indices=np.frombuffer(base64.b64decode(p['indices']),dtype='<u2' if n<65536 else '<u4').reshape(-1,3)
        a,b,c=vertices[indices].transpose(1,0,2)
        keep=np.any(np.cross(b-a,c-a)!=0,axis=1)
        removed+=len(indices)-int(keep.sum())
        if keep.all():
            continue
        good=indices[keep]
        p['indices']=base64.b64encode(good.tobytes()).decode('ascii')
        p['triangles']=len(good)
    if removed:
        temp=path.with_suffix('.tmp')
        temp.write_text(json.dumps(parts,separators=(',',':'),ensure_ascii=False),encoding='utf8')
        temp.replace(path)
    print('WORKSHOP_INDEX_CLEANUP',removed,'removed',sum(p['triangles']for p in parts),'kept')

if __name__=='__main__':
    compact(Path(__file__).resolve().parents[1]/'src'/'real-north-workshop-mesh.json')
