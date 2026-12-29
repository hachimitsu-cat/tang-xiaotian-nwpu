"""Export a standalone static figure and a rigged, editable GLB at frame 1.
The native .blend is saved before temporary export copies are made.
"""
import bpy
from mathutils import Vector
def export(out,rig,active,js):
    sc=bpy.context.scene
    sc.frame_set(1)
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    col=bpy.data.collections.new('临时导出')
    sc.collection.children.link(col)
    def empty(name,parent=None):
        ob=bpy.data.objects.new(name,None)
        col.objects.link(ob);ob.parent=parent;return ob
    root=empty('TangXiaotian.Statue')
    root['units']='game units; front +Z in glTF'
    groups={}
    copies=[]
    for src in active:
        ev=src.evaluated_get(dg)
        me=bpy.data.meshes.new_from_object(ev,depsgraph=dg)
        W=ev.matrix_world.copy()
        n=src.name
        src.name='SRC '+n
        ob=bpy.data.objects.new(n,me)
        col.objects.link(ob)
        k=src['layer']
        if k not in groups:groups[k]=empty('Tang.'+k,root)
        ob.parent=groups[k]
        ob.matrix_world=W
        for key in ('game_group','game_part','bone','layer'):
            ob[key]=src[key]
        copies.append(ob)
    def select(objects,primary):
        bpy.ops.object.select_all(action='DESELECT')
        for o in objects:o.select_set(True)
        bpy.context.view_layer.objects.active=primary
        bpy.context.view_layer.update()
    def save(name,skinned):
        result=bpy.ops.export_scene.gltf(filepath=str(out/name),export_format='GLB',
           export_yup=True,export_texcoords=False,export_normals=True,
           export_materials='EXPORT',export_apply=False,export_animations=False,
           export_skins=skinned,export_morph=False,use_selection=True,export_extras=True,
           export_lights=False,export_cameras=False)
        assert result=={'FINISHED'},result
    select([root]+list(groups.values())+copies,root)
    save('唐小天雕像.glb',False)

    # Rebind to the photographed pose. An importer that ignores animations
    # will still see the correct hand, thumb, head and accessory placement.
    needed=set()
    for ob in copies:
        b=rig.pose.bones[ob['bone']]
        while b:
            needed.add(b.name);b=b.parent
    arm=bpy.data.armatures.new('静态角色控制骨')
    new=bpy.data.objects.new('TangXiaotian.Pose',arm)
    col.objects.link(new)
    select([new],new)
    bpy.ops.object.mode_set(mode='EDIT')
    for j in js:
        n=j['name']
        if n not in needed:continue
        pb=rig.pose.bones[n]
        b=arm.edit_bones.new(n)
        b.head=pb.head
        b.tail=pb.tail
        b.align_roll(pb.matrix.to_3x3()@Vector((0.,0.,1.)))
        if pb.parent:b.parent=arm.edit_bones[pb.parent.name]
    bpy.ops.object.mode_set(mode='OBJECT')
    for ob in copies:
        ob.data.transform(ob.matrix_world)
        ob.parent=new
        ob.matrix_world.identity()
        ob.location=(0.,0.,0.)
        ob.rotation_euler=(0.,0.,0.)
        ob.scale=(1.,1.,1.)
        g=ob.vertex_groups.new(name=ob['bone'])
        g.add(list(range(len(ob.data.vertices))),1.,'REPLACE')
        m=ob.modifiers.new('关节绑定','ARMATURE')
        m.object=new
    select([new]+copies,new)
    save('唐小天角色.glb',True)
    print('TANG_GLB',len(copies),'meshes',len(needed),'bind bones',flush=True)

