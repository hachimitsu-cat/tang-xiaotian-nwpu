"""Open the standalone file in another Blender process and validate its rig."""
import bpy,sys,json,base64,math,numpy as np
from pathlib import Path
from mathutils import Vector,Matrix
root=Path(__file__).resolve().parents[1]
qa=root/'qa'/'real-hero'
data=json.loads((qa/'source.json').read_text(encoding='utf8'))
bpy.ops.wm.open_mainfile(filepath=str(root/'美术工程'/'唐小天角色.blend'),load_ui=True)
scene=bpy.context.scene
rig=bpy.data.objects['TangXiaotian']
meshes=[o for o in bpy.data.objects if 'game_part' in o]
assert not list(bpy.data.libraries)
assert not [i for i in bpy.data.images if i.filepath and not i.packed_file]
assert len(meshes)==180 and len(rig.data.bones)==33
assert len(scene.timeline_markers)==7 and scene.frame_current==1
assert scene.camera.type=='CAMERA'
assert scene['source_sha256']==data['sha256']
assert not any(o.parent!=rig for o in meshes)
assert all(o.type=='MESH' and len(o.vertex_groups)==1 and len(o.data.materials)==1 for o in meshes)
assert len({o['layer'] for o in meshes})==12
assert len([o for o in bpy.data.objects if o.type=='CAMERA'])==11
assert len([o for o in bpy.data.objects if o.type=='LIGHT'])==6
for o in meshes:
    assert o.vertex_groups[0].name==o['bone']
    assert o['bone'] in rig.data.bones
    assert all(len(v.groups)==1 and abs(v.groups[0].weight-1)<.00001 for v in o.data.vertices)
C=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
def M(data):return Matrix([data[i::4] for i in range(4)])
def world(o,dg,i=0):
    ev=o.evaluated_get(dg)
    return ev.matrix_world@ev.data.vertices[i].co
report=dict(meshes=len(meshes),baseVertices=sum(len(o.data.vertices)for o in meshes),
 basePolygons=sum(len(o.data.polygons)for o in meshes),quads=sum(sum(len(f.vertices)==4 for f in o.data.polygons)for o in meshes),
 shapeAdjustments=sum(o.data.shape_keys is not None for o in meshes),joints=len(rig.data.bones),
 materials=len(set(o.data.materials[0]for o in meshes)),lights=6,cameras=11,poses={})
def key(s):return s['group'],s['ordinal']
r0=data['poses'][0]['world']
for mark in sorted(scene.timeline_markers,key=lambda m:m.frame):
    pose=next(p for p in data['poses'] if p['name']==mark.name)
    scene.frame_set(mark.frame);bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    visible=0;errors=[];hides=[]
    for o in meshes:
        ev=o.evaluated_get(dg)
        co=np.empty(len(ev.data.vertices)*3,dtype=np.float32)
        ev.data.vertices.foreach_get('co',co)
        a=co.reshape((-1,3))
        assert np.isfinite(a).all()
        size=float(np.linalg.norm(np.ptp(a,axis=0)))
        if not pose['visible'].get(o['layer'],True):
            hides.append(size)
            assert size<.00005,(mark.name,o.name,size)
            continue
        assert size>.001,(mark.name,o.name,size)
        visible+=1
        src=next(s for s in data['meshes']if key(s)==(o['game_group'],o['game_part']))
        p=Vector(np.frombuffer(base64.b64decode(data['geometry'][src['geo']]['position']),dtype='<f4',count=3))
        g=next(j['group']for j in data['joints'] if j['name']==o['bone'])
        expected=C@M(pose['world'][g])@M(r0[g]).inverted()@M(src['matrix'])@p
        # A refinement subdivision changes the pole sample. Check the bind
        # position of these pieces directly through the rig transform.
        if o.data.shape_keys or any(m.type!='ARMATURE' for m in o.modifiers):
            br=rig.pose.bones[o['bone']]
            measured=br.matrix@br.bone.matrix_local.inverted()@o.matrix_world@o.data.vertices[0].co
        else:measured=world(o,dg)
        val=(expected-measured).length
        errors.append(val)
        assert val<.00005,(mark.name,o.name,val)
    assert len(errors)==visible
    report['poses'][str(mark.frame)]={'name':mark.name,'active':visible,'maxControlError':max(errors),'hiddenExtent':max(hides or [0.])}
scene.frame_set(1);bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get()
thumb=bpy.data.objects['拇指.R'];b=rig.pose.bones['Thumb.R']
before=world(thumb,dg)
b.rotation_quaternion=b.rotation_quaternion@Matrix.Rotation(.38,4,'X').to_quaternion()
bpy.context.view_layer.update()
report['thumbMovement']=(world(thumb,dg)-before).length
assert report['thumbMovement']>.01
(qa/'blend-check.json').write_text(json.dumps(report,indent=1,ensure_ascii=False),encoding='utf8')
print('BLEND VERIFIED',report)

