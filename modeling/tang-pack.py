"""One indexed, vertex-coloured static pose for the game. Imported by tang.py."""
import bpy,base64,struct,json,os
from pathlib import Path
from mathutils import Vector
def budget(ob):
    g=ob['game_group'];i=ob['game_part'];layer=ob['layer']
    if len(ob.data.vertices)==144:return 216 # concentric bands must share angular vertices
    if g=='Head':
        return [1976,1310,171,239,272,268,257,238,98,98,134,54,98,134,54,72,113,153][i]
    if g.startswith('Eye'):return [189,144,144,116,113,67,41,112,81][i]
    if g.startswith('Ear'):return [256,152,121][i]
    if g.startswith('Glasses'):return 438
    if g.startswith('Patch'):return [399,483,313,36,36,36,36,36][i]
    if layer=='Spine':return [657,92,109,112,46,119,129,46,40,84,110,101,72,151,103,151,103][i]
    if layer=='Helmet':return [543,615,750,56,216,216][i]
    if g.startswith('Elbow'):return [243,84,81,81,156,96,96,88,88,133,88,88,88,88][i]
    if g.startswith('Shoulder'):return [337,96,88][i]
    if g.startswith('Knee'):return [278,91,92,87,42,226,155,132][i]
    return 186
def finish(ob):
    layer=ob['layer']
    col=ob.data.materials[0]['sRGB']
    if col=='acf3ff':return 15
    if col in {'283d57','6589a5'} or layer=='Helmet':return 11
    if layer in {'Head','Hair','Eyes'}:return 14
    if layer=='Specs' or col in {'ffc258','ffb836','c6d3e1','ffef6a'}:return 6
    return 4
def build(root,qa,active,render_test=False):
    scene=bpy.context.scene
    scene.frame_set(1)
    dg=bpy.context.evaluated_depsgraph_get()
    cp=bpy.data.collections.new('Export temporary static shape')
    scene.collection.children.link(cp)
    pairs=[]
    for ob in active:
        ev=ob.evaluated_get(dg)
        me=bpy.data.meshes.new_from_object(ev,depsgraph=dg)
        me.transform(ev.matrix_world)
        me.calc_loop_triangles()
        tmp=bpy.data.objects.new('LOD '+ob.name,me)
        cp.objects.link(tmp)
        target=budget(ob)
        if len(me.loop_triangles)>target+9:
            d=tmp.modifiers.new('近景简化','DECIMATE')
            d.ratio=target/len(me.loop_triangles)
            d.use_collapse_triangulate=True
        pairs.append((ob,tmp))
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    verts=bytearray();ids=[];lookup={};raw=struct.Struct('<hhhbbbBBBB')
    counts={};dropped=0
    for sr,tmp in pairs:
        ev=tmp.evaluated_get(dg)
        me=ev.to_mesh()
        me.calc_loop_triangles()
        color=list(bytes.fromhex(sr.data.materials[0]['sRGB']))+[finish(sr)]
        normals=me.corner_normals
        base=len(ids)
        for tri in me.loop_triangles:
            face=[];loc=[]
            for j,k in zip(tri.vertices,tri.loops):
                x,y,z=me.vertices[j].co
                u=normals[k].vector
                if u.length_squared<.9:u=tri.normal
                if u.length_squared<.9:break
                nx,ny,nz=u.normalized()
                pos=(round(x*5000.),round(z*5000.),round(-y*5000.))
                loc.append(pos)
                face.append(raw.pack(*pos,round(nx*127.),round(nz*127.),round(-ny*127.),*color))
            if len(face)!=3 or len(set(loc))!=3:
                dropped+=1;continue
            a,b,c=map(Vector,loc)
            if (b-a).cross(c-a).length_squared<.5:
                dropped+=1;continue
            for key in face:
                n=lookup.get(key)
                if n is None:
                    n=len(lookup);lookup[key]=n;verts.extend(key)
                ids.append(n)
        ev.to_mesh_clear()
        counts[sr.name]=(len(ids)-base)//3
    assert 0<len(lookup)<65536 and len(ids)%3==0
    assert min(counts.values())>0
    ix=struct.pack('<%dH'%len(ids),*ids)
    obj=dict(name='唐小天 · 雕像点赞',limit=0,count=len(lookup),triangles=len(ids)//3,
             vertices=base64.b64encode(verts).decode(),indices=base64.b64encode(ix).decode())
    data=json.dumps([obj],ensure_ascii=False,separators=(',',':'))
    report=dict(bytes=len(data.encode()),vertices=len(lookup),triangles=len(ids)//3,
                parts=len(pairs),dropped=dropped,perObject=counts)
    (qa/'statue-report.json').write_text(json.dumps(report,indent=1,ensure_ascii=False),encoding='utf8')
    print('HERO_STATUE',report['bytes'],len(lookup),len(ids)//3,len(pairs),'dropped',dropped,flush=True)
    tmpfile=qa/'statue.tmp'
    tmpfile.write_text(data,encoding='utf8')
    os.replace(tmpfile,root/'src'/'statue-mesh.json')
    if render_test:
        for ob in active:ob.hide_render=True
        scene.render.resolution_percentage=53;scene.cycles.samples=7
        scene.render.filepath=str(qa/'statue-lod.png')
        bpy.ops.render.render(write_still=True)
        for ob in active:ob.hide_render=False
    for _,tmp in pairs:
        me=tmp.data
        bpy.data.objects.remove(tmp,do_unlink=True)
        bpy.data.meshes.remove(me)
    bpy.data.collections.remove(cp)

