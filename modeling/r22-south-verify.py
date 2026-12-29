"""Read-only checks of the saved Blender file. Re-export into a temporary QA
folder, then compare against the mesh that the game imports, byte for byte.
Run Blender in background mode with --python-exit-code 9 --python modeling/r22-south-verify.py
"""
from pathlib import Path
import bpy,json,base64,hashlib,numpy as np,tempfile
ROOT=Path(__file__).resolve().parents[1]
QA=ROOT/'qa/r22-south'
path=ROOT/'美术工程/2.2南区/南区十组建筑细化.blend'
bpy.ops.wm.open_mainfile(filepath=str(path))
scene=bpy.context.scene
text=bpy.data.texts.get('r22-south-export.py')
assert text and text.as_string().strip()==(ROOT/'modeling/r22-south-export.py').read_text(encoding='utf8').strip()
assert len(scene.timeline_markers)==12
for i in range(1,13):
    scene.frame_set(i)
    assert scene.camera.name.startswith(f'{i:02d}')
scene.frame_set(1)
items=[o for o in scene.objects if 'unit_id' in o]
assert all(o.type=='MESH' and o.data.polygons and o.name.startswith('#'+str(o['unit_id'])+' ')for o in items)
scope={'__name__':'verification'}
exec(compile(text.as_string(),text.name,'exec'),scope)
file='round22-south-mesh.json'
with tempfile.TemporaryDirectory(dir=QA) as temp:
    root=Path(temp)
    (root/'src').mkdir()
    scope['export'](root)
    rb=(root/'src'/file).read_bytes()
assert rb==(ROOT/'src'/file).read_bytes(),'Saved Blender project did not reproduce the packaged dataset'
source=json.loads(rb.decode())
counts={};stats={}
dtype=np.dtype([('p','<i2',(3,)),('n','i1',(3,)),('rgba','u1',(4,))])
for unit in source['sections']:
    tris=0;verts=0;bad=0;flat=0
    id=unit['id']
    for part in unit['parts']:
        attr=np.frombuffer(base64.b64decode(part['vertices']),dtype=dtype)
        raw=np.frombuffer(base64.b64decode(part['indices']),dtype='<u2' if len(attr)<65536 else '<u4')
        assert len(attr)==part['count'] and len(raw)==3*part['triangles'] and raw.max()<len(attr)
        idx=raw.reshape(-1,3)
        pos=attr['p'].astype('float64')*source['unit']
        nor=attr['n'].astype('float64')/127.
        assert np.max(np.abs(np.linalg.norm(nor,axis=1)-1))<.01
        tri=pos[idx]
        norm=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
        flat+=int((np.linalg.norm(norm,axis=1)<1e-9).sum())
        bad+=int(((norm*nor[idx].mean(axis=1)).sum(axis=1)<-1e-7).sum())
        tris+=len(idx);verts+=len(attr)
        counts[part['limit']]=counts.get(part['limit'],0)+len(idx)
    assert bad==0 and flat==0,(id,bad,flat)
    stats[id]=dict(triangles=tris,vertices=verts,normalErrors=bad,collapsed=flat)
result=dict(blender=bpy.app.version_string,cameras=len(scene.timeline_markers),parts=len(items),triangleCount=sum(counts.values()),byViewDistance=counts,meshBytes=len(rb),identicalReexport=True,sha256=hashlib.sha256(rb).hexdigest(),units=stats)
(QA/'mesh-check.json').write_text(json.dumps(result,indent=2),encoding='utf8')
print('Verified',result['parts'],'parts',result['triangleCount'],'triangles')

