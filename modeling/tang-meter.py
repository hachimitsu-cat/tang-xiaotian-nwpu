"""Create a separate real-world-scale rig from the seven-pose art project."""
import bpy
from pathlib import Path
from mathutils import Vector
base=Path(__file__).resolve().parents[1]/'美术工程'
bpy.ops.wm.open_mainfile(filepath=str(base/'唐小天角色.blend'),load_ui=True)
scene=bpy.context.scene
rig=bpy.data.objects['TangXiaotian']
scene.frame_set(121)
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=1.
scene.unit_settings.length_unit='METERS'

def extent():
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    lowest,highest=100.,-100.
    for ob in bpy.data.objects:
        if 'game_part' not in ob or ob['layer'] in ('Santa','Boost','Pack'):continue
        ev=ob.evaluated_get(deps)
        mat=ev.matrix_world
        for v in ev.data.vertices:
            z=(mat@v.co).z
            lowest=min(lowest,z)
            highest=max(highest,z)
    return lowest,highest

lo,hi=extent()
scale=1.75/(hi-lo)
print('source',lo,hi,scale)
assert 0.39<scale<0.42
assert rig.parent is None
# Keep the parent and bones at the original relative sizes in rig space.
rig.scale*=scale
rig.location=rig.location*scale-Vector((0,0,lo*scale))
# Preserve the camera framing and irradiance at the now smaller model.
for ob in scene.objects:
    if ob.parent or ob==rig:continue
    ob.location=ob.location*scale-Vector((0,0,lo*scale))
    if ob.type=='CAMERA':
        ob.data.ortho_scale*=scale
        ob.data.dof.focus_distance*=scale
        ob.data.clip_start*=scale
    elif ob.type=='LIGHT':
        ob.data.energy*=scale**2
        if ob.data.type=='AREA':
            ob.data.size*=scale
            ob.data.size_y*=scale
    else:ob.scale*=scale
for screen in bpy.data.screens:
    for area in screen.areas:
        for space in area.spaces:
            if space.type=='VIEW_3D' and space.region_3d:
                space.region_3d.view_location*=scale
                space.region_3d.view_distance*=scale
scene['height_note']='第 121 帧的游戏站姿，鞋底至发梢为 1.750 m。其他姿势有自然起伏。'
scene['standing_m']=1.75
bpy.context.preferences.filepaths.save_version=0
dst=base/'唐小天角色-175cm.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(dst),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(dst),load_ui=True)
scene=bpy.context.scene
assert scene.frame_current==121
lo,hi=extent()
assert abs(lo)<1e-5 and abs(hi-1.75)<1e-5
assert len(bpy.data.objects['TangXiaotian'].data.bones)==33
print('METRIC VALIDATED',lo,hi,scene.unit_settings.length_unit)
for f in (1,21,41,61,81,101,121):
    scene.frame_set(f)
    a,b=extent()
    print(f,round(b-a,4))
    assert 1.25<b-a<2.

