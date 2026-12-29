extends Node3D

# Near-field hardware overlays the original low-cost road material. The binary
# stores just six shared meshes and compact, 24 m spatial bins of transforms.
const RADII := [46.,39.,19.,23.,17.,20.]
const LIMITS := [52,22,520,42,480,180]
const LABELS := ["雨水篦","雨水井盖","行进盲道","篦上落叶","路缘落叶","提示盲道"]
var groups := []
var last := Vector3(0.,-1000.,0.)
var mobile := OS.has_feature("mobile") or "--touch" in OS.get_cmdline_user_args()
var quality := 0 if mobile else 1

func _ready() -> void:
	var hardware:=FileAccess.open("res://castings/hardware.bin",FileAccess.READ)
	var raw_size:=hardware.get_32()
	var stream:=StreamPeerBuffer.new()
	stream.data_array=hardware.get_buffer(hardware.get_length()-4).decompress(raw_size,FileAccess.COMPRESSION_ZSTD)
	hardware.close()
	for i in RADII.size():
		var vertex_count:=stream.get_32()
		var indices:=stream.get_32()
		var a: Array=[]
		a.resize(Mesh.ARRAY_MAX)
		a[Mesh.ARRAY_VERTEX]=stream.get_data(vertex_count*12)[1].to_vector3_array()
		a[Mesh.ARRAY_NORMAL]=stream.get_data(vertex_count*12)[1].to_vector3_array()
		a[Mesh.ARRAY_COLOR]=stream.get_data(vertex_count*16)[1].to_color_array()
		a[Mesh.ARRAY_INDEX]=stream.get_data(indices*4)[1].to_int32_array()
		var cells: Dictionary={}
		for cell in stream.get_32():
			var key:=stream.get_32()
			var rows:=stream.get_32()
			cells[key]=stream.get_data(rows*20)[1].to_float32_array()
		var mesh:=ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,a)
		var mm:=MultiMesh.new()
		mm.transform_format=MultiMesh.TRANSFORM_3D
		mm.mesh=mesh
		mm.instance_count=LIMITS[i]
		mm.visible_instance_count=0
		var group:=MultiMeshInstance3D.new()
		group.name=LABELS[i]
		group.multimesh=mm
		group.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var material:=ShaderMaterial.new()
		material.shader=preload("res://castings/details.gdshader")
		material.set_shader_parameter("iron",i<2)
		material.set_shader_parameter("oxide",preload("res://data/asphalt_02.jpg"))
		material.set_shader_parameter("stone",preload("res://data/concrete_wall_007.jpg"))
		group.material_override=material
		add_child(group)
		groups.append([mm,cells])

func set_quality(q: int) -> void:
	quality=clampi(q,0,2)
	last.y=-1000.

func _update(cam:Vector3) -> void:
	last=cam
	var factor:float=[.71,1.,1.26][quality]
	if mobile: factor*=.82
	for i in groups.size():
		var mm:MultiMesh=groups[i][0]
		var radius:float=RADII[i]*factor
		var flat:=radius*radius-cam.y*cam.y
		if flat<=0.:
			if mm.visible_instance_count: mm.visible_instance_count=0
			continue
		var cells:Dictionary=groups[i][1]
		var n:=0
		var extent:=sqrt(flat)
		for z in range(floori((cam.z-extent)/24.),floori((cam.z+extent)/24.)+1):
			for x in range(floori((cam.x-extent)/24.),floori((cam.x+extent)/24.)+1):
				var key:=x+z*256
				if not cells.has(key): continue
				var rows:PackedFloat32Array=cells[key]
				for j in range(0,rows.size(),5):
					if n>=mm.instance_count: break
					var dx:=rows[j]-cam.x
					var dz:=rows[j+2]-cam.z
					if dx*dx+dz*dz>=flat: continue
					var c:=rows[j+3]
					var s:=rows[j+4]
					var b:=Basis(Vector3(c,0.,s),Vector3(0.,sqrt(c*c+s*s),0.),Vector3(-s,0.,c))
					mm.set_instance_transform(n,Transform3D(b,Vector3(rows[j],rows[j+1],rows[j+2])))
					n+=1
		mm.visible_instance_count=n

func _process(_dt:float) -> void:
	var cam:=get_viewport().get_camera_3d()
	if cam and last.distance_squared_to(cam.global_position)>1.69: _update(cam.global_position)
