"""Render actual Blender cameras from the standalone saved .blend."""
import bpy,sys,json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
qa=root/'qa'/'real-hero'
out=root/'美术工程'
bpy.ops.wm.open_mainfile(filepath=str(out/'唐小天角色.blend'),load_ui=False)
scene=bpy.context.scene
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
scene.render.engine='CYCLES'
scene.cycles.use_denoising=True
scene.cycles.adaptive_threshold=.041
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
# id, camera, pose frame, width, height, sample limit.
shots=[
 ('portrait','A',1,1344,1728,34),
 ('front','B',1,768,990,22),
 ('side','D',1,768,990,22),
 ('back','E',1,768,990,22),
 ('face','F',1,1104,900,28),
 ('angle','C',1,768,990,22),
 ('details','G',1,1104,900,22),
 ('light','A',21,600,780,16),
 ('run','A',41,600,780,16),
 ('jet','H',61,960,780,18),
 ('dance','A',81,600,780,16),
 ('santa','A',101,600,780,18),
 ('idle','A',121,600,780,16),
 ('front-ortho','I',1,780,924,20),
 ('side-ortho','J',1,780,924,20),
 ('back-ortho','K',1,780,924,20)]
for id,cam,frame,w,h,samples in shots:
    if args and id not in args:continue
    scene.frame_set(frame)
    scene.camera=next(o for o in scene.objects if o.type=='CAMERA' and o.name.startswith(cam+' '))
    scene.render.resolution_x=w
    scene.render.resolution_y=h
    scene.cycles.samples=samples
    if frame==101:scene.camera.data.lens*=.93
    if frame in (41,81):scene.camera.data.lens*=.955
    for item in bpy.data.collections['展示底座'].objects:item.hide_render=(cam in 'IJK')
    ortho=cam in 'IJK'
    bpy.data.objects['环形无缝背景'].visible_camera=not ortho
    scene.render.film_transparent=ortho
    scene.render.image_settings.color_mode='RGBA' if ortho else 'RGB'
    fn='proof-'+id if ortho or id in ('jet','dance') else id
    scene.render.filepath=str(out/'唐小天定妆.png' if id=='portrait' else qa/(fn+'.png'))
    print('TANG_RENDER',id,frame,scene.camera.name,flush=True)
    bpy.ops.render.render(write_still=True)
    if frame==101:scene.camera.data.lens/=.93
    if frame in (41,81):scene.camera.data.lens/=.955
(qa/'render-cameras.json').write_text(json.dumps(shots,ensure_ascii=False,indent=1),encoding='utf8')

