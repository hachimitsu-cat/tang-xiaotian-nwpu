"""Fresh Blender import of the portable character and sculpture GLBs."""
import bpy,json,numpy as np
from pathlib import Path
from mathutils import Vector
base=Path(__file__).resolve().parents[1]
out=base/'美术工程'
report={}
for fn in ['唐小天角色.glb','唐小天雕像.glb']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    assert bpy.ops.import_scene.gltf(filepath=str(out/fn),disable_bone_shape=True)=={'FINISHED'}
    bpy.context.view_layer.update()
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE']
    meshes=[o for o in bpy.data.objects if o.type=='MESH']
    assert len(meshes)==127,len(meshes)
    assert len(arm)==int('角色' in fn),len(arm)
    assert not any(o.type in {'CAMERA','LIGHT'}for o in bpy.data.objects)
    dg=bpy.context.evaluated_depsgraph_get()
    lo=np.array([1e6]*3)
    hi=-lo
    n=0
    for o in meshes:
        ev=o.evaluated_get(dg)
        assert len(ev.data.materials)
        a=np.empty(len(ev.data.vertices)*3,dtype=np.float32)
        ev.data.vertices.foreach_get('co',a)
        xyz=a.reshape((-1,3))
        t=np.array(ev.matrix_world)
        pts=xyz@t[:3,:3].T+t[:3,3]
        assert np.isfinite(pts).all()
        lo=np.minimum(lo,pts.min(axis=0));hi=np.maximum(hi,pts.max(axis=0))
        n+=len(ev.data.polygons)
    assert abs(lo[2])<.02 and 4.32<hi[2]<4.36
    if arm:
        assert len(arm[0].data.bones)==25
        assert all(any(m.type=='ARMATURE'for m in o.modifiers)for o in meshes)
    report[fn]={'objects':len(meshes),'bones':len(arm[0].data.bones) if arm else 0,'triangles':n,'min':lo.tolist(),'max':hi.tolist()}
print('TANG_REIMPORT',report)
(base/'qa'/'real-hero'/'blender-glb-import.json').write_text(json.dumps(report,ensure_ascii=False,indent=1),encoding='utf8')

