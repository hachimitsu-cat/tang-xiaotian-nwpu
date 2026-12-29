"""Small game-mesh exporter shared by the Blender facade detail studies. Coordinates X east, Y up, Z south."""
import bpy, math, mathutils, json, base64, struct, sys, random
from math import sin,cos,sqrt,pi,atan2,asin,hypot
from mathutils import Vector,Matrix
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
STUDIO=ROOT/'美术工程'
STUDIO.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=.68
scene.render.engine='CYCLES'
scene.cycles.samples=48
scene.cycles.use_denoising=True
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.resolution_x=2200
scene.render.resolution_y=1360
scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('冬日天光')
scene.world.color=(.42,.54,.69)
X,Z=0.,0.
def v(p):
 x,y,z=p
 return (x-X,Z-z,y)
def linear(i):
 x=i/255.
 return x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4
def material(label,c,finish=0,rough=.69,metal=0):
 m=bpy.data.materials.new(label)
 m.use_nodes=True
 color=tuple(linear(i)for i in bytes.fromhex(c))
 m.diffuse_color=color+(1.,)
 m['rgb8']=list(bytes.fromhex(c))
 m['finish']=finish
 m.roughness=rough;m.metallic=metal
 node=m.node_tree.nodes.get('Principled BSDF')
 node.inputs['Base Color'].default_value=color+(1.,)
 node.inputs['Roughness'].default_value=rough
 node.inputs['Metallic'].default_value=metal
 if finish in (1,8):
    node.inputs['Coat Weight'].default_value=.75
    node.inputs['Coat Roughness'].default_value=.095
 return m
def layer(n):
 c=bpy.data.collections.new(n);scene.collection.children.link(c);return c
objects=[]
class Batch:
 def __init__(self):
    self.verts=[];self.faces=[];self.materials=[];self.slots=[]
 def emit(self,mat,verts,faces):
    if mat not in self.materials:self.materials.append(mat)
    base=len(self.verts)
    self.verts.extend(v(p) for p in verts)
    self.faces.extend(tuple(base+j for j in f) for f in faces)
    self.slots.extend([self.materials.index(mat)]*len(faces))
 def done(self,col,name,bevel=0.,lod=0):
    if not self.faces:return
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(self.verts,[],self.faces)
    for m in self.materials:mesh.materials.append(m)
    mesh.polygons.foreach_set('material_index',np.array(self.slots,dtype=np.int32))
    mesh.validate();mesh.update()
    ob=bpy.data.objects.new(name,mesh);col.objects.link(ob)
    if bevel:
       b=ob.modifiers.new('型材倒角','BEVEL')
       b.width=bevel;b.segments=2;b.use_clamp_overlap=True
       b.limit_method='ANGLE';b.angle_limit=.52;b.harden_normals=True
       ob.modifiers.new('加权法线','WEIGHTED_NORMAL')
    ob['detail_limit']=lod
    objects.append(ob)
    self.__init__()
batch=Batch()
done=batch.done
def quad(m,*p):batch.emit(m,p,[tuple(range(len(p)))])
def face(m,p,q,y,Y,H=None):
 if H is None:H=Y
 quad(m,(p[0],y,p[1]),(q[0],y,q[1]),(q[0],H,q[1]),(p[0],Y,p[1]))
def beam(m,p,q,w,d,up=None):
 a,b=Vector(p),Vector(q);u=(b-a).normalized()
 if up is None:up=(1,0,0) if abs(u.y)>.995 else (0,1,0)
 v1=(u.cross(Vector(up))).normalized()*(d/2)
 v2=(v1.cross(u)).normalized()*(w/2)
 if (a-b).length<.0001:return
 pts=[c+v2*i+v1*j for c in (a,b)for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 batch.emit(m,pts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def box(m,x,y,z,w,h,d):
 beam(m,(x-w*.5,y,z),(x+w*.5,y,z),h,d)
def post(m,x,z,y,Y,diameter,n=12,cap=True):
 r=diameter*.5
 a=[(x+r*cos(i*2*pi/n),h,z+r*sin(i*2*pi/n))for h in (y,Y)for i in range(n)]
 f=[(i,n+i,n+(i+1)%n,(i+1)%n)for i in range(n)]
 if cap:f.extend([tuple(range(n)),tuple(range(2*n-1,n-1,-1))])
 batch.emit(m,a,f)
def run(m,p,q,y,h,w,Y=None):
 if Y is None:Y=y
 beam(m,(p[0],y,p[1]),(q[0],Y,q[1]),h,w)
def ring(m,x,z,y,r,w,h,n=96):
 for k in range(n):
    a=k*pi*2/n;b=(k+1)*pi*2/n
    run(m,(x+cos(a)*r,z+sin(a)*r),(x+cos(b)*r,z+sin(b)*r),y,h,w)
def patch(m,p,q,a,b):
 quad(m,p,q,a,b)


def camera(name,p,target,focal):
 data=bpy.data.cameras.new(name);data.lens=focal;data.clip_end=1800.
 ob=bpy.data.objects.new(name,data);study.objects.link(ob);ob.location=v(p)
 ob.rotation_euler=(Vector(v(target))-ob.location).to_track_quat('-Z','Y').to_euler()
 return ob
records=[]
def pack(asset,units):
 dg=bpy.context.evaluated_depsgraph_get()
 for ob in objects:
    ev=ob.evaluated_get(dg);mesh=ev.to_mesh();mesh.calc_loop_triangles()
    table={};points=bytearray();ix=[];raw=struct.Struct('<hhhbbbBBBB')
    verts=mesh.vertices;cols=mesh.materials
    lookup=[list(m['rgb8'])+[int(m['finish'])] for m in cols]
    corners=mesh.corner_normals
    for tri in mesh.loop_triangles:
       rgb=lookup[tri.material_index]
       for k,i in zip(tri.loops,tri.vertices):
          x,y,z=verts[i].co
          nx,ny,nz=corners[k].vector
          key=raw.pack(round(x/units),round(z/units),round(-y/units),round(nx*127),round(nz*127),round(-ny*127),*rgb)
          j=table.get(key)
          if j is None:
             j=len(table);table[key]=j;points.extend(key)
          ix.append(j)
    index=np.array(ix,dtype='<u2' if len(table)<65536 else '<u4')
    records.append(dict(name=ob.name,limit=ob['detail_limit'],count=len(table),triangles=len(ix)//3,
                        vertices=base64.b64encode(points).decode(),indices=base64.b64encode(index.tobytes()).decode()))
    ev.to_mesh_clear()
 path=ROOT/'src'/(asset+'-mesh.json')
 path.write_text(json.dumps(records,separators=(',',':'),ensure_ascii=False),encoding='utf8')
 print('EXPORTED',asset,len(records),sum(p['triangles'] for p in records))
def finish(key,label,study,primary,target,focus,scale=.002):
 sun_data=bpy.data.lights.new('斜阳','SUN');sun_data.energy=3.65;sun_data.angle=.061
 sun=bpy.data.objects.new('斜阳',sun_data);study.objects.link(sun)
 sun.location=(102,-99,120);sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
 scene.camera=camera('正面斜视图',primary,target,focus)
 for screen in bpy.data.screens:
    for ar in screen.areas:
       if ar.type=='VIEW_3D':
          space=ar.spaces.active
          space.clip_end=3600
          space.region_3d.view_distance=80
          space.region_3d.view_location=Vector(v(target))
          space.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
          space.overlay.show_floor=False;space.overlay.show_extras=False;space.shading.color_type='MATERIAL'
          space.shading.show_cavity=True
          space.shading.cavity_type='BOTH'
 bpy.context.view_layer.update()
 bpy.ops.wm.save_as_mainfile(filepath=str(STUDIO/(label+'.blend')),compress=True)
 pack(key,scale)
 if '--preview' in sys.argv:
    scene.cycles.samples=13;scene.render.resolution_percentage=82
    scene.render.filepath=str(STUDIO/(label+'建模预览.png'))
    bpy.ops.render.render(write_still=True)
 if '--glb' in sys.argv:
    bpy.ops.export_scene.gltf(filepath=str(STUDIO/(label+'.glb')),export_format='GLB',export_apply=True,export_yup=True,export_cameras=False,export_lights=False)
