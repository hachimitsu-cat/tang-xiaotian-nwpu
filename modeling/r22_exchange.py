"""Write the two multi-building reference scenes for inspection in a glTF viewer."""
import bpy, struct, json
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'美术工程'
for zone in ['2.2中区','2.2南区']:
    src,=(root/zone).glob('*.blend')
    dst=src.with_suffix('.glb')
    bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
    bpy.ops.export_scene.gltf(filepath=str(dst),export_format='GLB',export_apply=True,export_yup=True,export_cameras=False,export_lights=False)
    data=dst.read_bytes()
    assert data[:4]==b'glTF' and struct.unpack_from('<I',data,8)[0]==len(data)
    js=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    assert not any('uri' in b for b in js['buffers']) and len(js['meshes'])>=20
    print('EXPORTED',zone,dst.name,len(js['meshes']),len(data))

