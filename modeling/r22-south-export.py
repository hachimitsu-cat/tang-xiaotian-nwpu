"""Export editable Blender 4.5 sections into the game's studio mesh format.
In Blender, open the supplied .blend and run this file as a Text block after
editing any visible group whose object has the integer property 'unit_id'.
The imported facade references, cameras and ground do not get packaged.
"""
from pathlib import Path
from base64 import b64encode
from struct import Struct
import bpy, json, numpy as np

# Offsets for quantisation in game coordinates. One unit is 0.68 metres.
ORIGIN = {
    63: (433.82, 1961.69), 64: (437.95, 2027.23),
    65: (434.29, 2099.59), 66: (429.54, 2166.81),
    159: (819., 1582.5), 160: (736., 1646.), 161: (864., 1675.),
    162: (772., 1672.), 163: (767., 1728.), 202: (601., 2902.)
}
SCALE = .003
STRIDE = Struct('<hhhbbbBBBB')

def calc_part(ob, dg, origin):
    ox, oz = origin
    ev = ob.evaluated_get(dg)
    mesh = ev.to_mesh()
    try:
        # Accept hand-edited transforms and bevel modifiers on re-export.
        mesh.transform(ev.matrix_world)
        if ev.matrix_world.to_3x3().determinant()<0:
            mesh.flip_normals()
        mesh.calc_loop_triangles()
        table, points, ix = {}, bytearray(), []
        colours=[]
        for mat in mesh.materials:
            node=next((n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None) if mat.use_nodes else None
            linear=node.inputs['Base Color'].default_value if node else mat.diffuse_color
            def gamma(x):return max(0,min(255,round(255*(x*12.92 if x<=.0031308 else 1.055*x**(1/2.4)-.055))))
            colours.append([gamma(x) for x in linear[:3]]+[int(mat.get('finish',0))])
        verts, normals = mesh.vertices, mesh.corner_normals
        for tri in mesh.loop_triangles:
            rgb=colours[tri.material_index]
            for k,i in zip(tri.loops,tri.vertices):
                x,y,z=verts[i].co
                nx,ny,nz=normals[k].vector
                key=STRIDE.pack(round((x-ox)/SCALE),round(z/SCALE),round((-y-oz)/SCALE),
                                round(127*nx),round(127*nz),round(-127*ny),*rgb)
                j=table.get(key)
                if j is None:
                    j=len(table)
                    table[key]=j
                    points.extend(key)
                ix.append(j)
        indices=np.array(ix,dtype='<u2' if len(table)<65536 else '<u4')
        return dict(name=ob.name,limit=ob.get('detail_limit',0),count=len(table),triangles=len(ix)//3,
                    vertices=b64encode(points).decode(),indices=b64encode(indices.tobytes()).decode())
    finally:
        ev.to_mesh_clear()

def export(root):
    dg = bpy.context.evaluated_depsgraph_get()
    obs=[o for o in bpy.context.scene.objects if 'unit_id' in o and o.type=='MESH']
    assert set(int(o['unit_id'])for o in obs)==set(ORIGIN)
    result=dict(unit=SCALE,sections=[])
    for uid,(x,z) in ORIGIN.items():
        group=sorted((o for o in obs if o['unit_id']==uid),key=lambda o:o.name)
        parts=[calc_part(ob,dg,(x,z)) for ob in group]
        print('Unit',uid,'objects',len(parts),'triangles',sum(p['triangles'] for p in parts))
        result['sections'].append(dict(id=uid,origin=[x,0,z],parts=parts))
    out=root/'src'/'round22-south-mesh.json'
    dest=out.with_suffix('.json.tmp')
    dest.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    dest.replace(out)
    print('Exported',len(obs),'objects, bytes',out.stat().st_size)

if __name__=='__main__':
    # 美术工程/2.2南区/<name>.blend
    root=Path(bpy.data.filepath).resolve().parents[2]
    if not (root/'src'/'studio.js').is_file():
        raise FileNotFoundError('请把工程放回项目内 美术工程/2.2南区/ 再运行，或在调用 export() 时指定项目根目录。')
    export(root)

