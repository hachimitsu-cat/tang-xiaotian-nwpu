extends Node3D

const DATA="res://data/"
const MAX_RANGE=[1160.,1650.,2520.]
var shell := ShaderMaterial.new()
var signs := {}
var road := ShaderMaterial.new()
var lawn:ShaderMaterial
var fence:=ShaderMaterial.new()
var far_ground:=ShaderMaterial.new()
var meshes := []
var groups := []
var quality := 1
var then := Vector3(0,-999,0)

func _ready():
	shell.shader=load("res://architecture.gdshader")
	var names={"limestone":"concrete_wall_007","plaster":"concrete_wall_007_nor_gl","brick":"red_brick","green":"leafy_grass","runway":"clean_asphalt","runway_wear":"asphalt_02","sky_tex":"sky0"}
	for k in names:
		shell.set_shader_parameter(k,load(DATA+names[k]+".jpg"))
	shell.set_shader_parameter("skyline",load(DATA+"skyline.png"))
	road.shader=load("res://surface.gdshader")
	var texs={"terrain":"floor","ambient_mask":"contact","spill":"streetlight","turf":"leafy_grass","tar":"clean_asphalt","relief":"clean_asphalt_nor_gl","paving":"concrete_pavement","cracks":"asphalt_02"}
	for k in texs:
		road.set_shader_parameter(k,load(DATA+texs[k]+".jpg"))
	road.set_shader_parameter("lane_field",load(DATA+"road-mask.png"))
	for mat in [shell,road]:mat.set_shader_parameter("cast_field",load(DATA+"shadows.png"))
	lawn=road.duplicate()
	fence.shader=load("res://fence.gdshader")
	lawn.set_shader_parameter("road",false)
	road.set_shader_parameter("road",true)
	_plane(lawn,Vector2(1536,3072),0.)
	far_ground.shader=preload("res://nature/fields.gdshader")
	far_ground.set_shader_parameter("terrain_color",preload("res://nature/terrain_color.jpg"))
	far_ground.set_shader_parameter("meadow",load(DATA+"leafy_grass.jpg"))
	_plane(far_ground,Vector2(9000,9000),-.35)
	var index=JSON.parse_string(FileAccess.get_file_as_string(DATA+"city.json"))
	var f=FileAccess.open(DATA+"city.bin",FileAccess.READ)
	for data in index.meshes:
		var blobs=data.blobs
		var arr=[]
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX]=_unpack(f,blobs[0]).to_vector3_array()
		arr[Mesh.ARRAY_NORMAL]=_unpack(f,blobs[1]).to_vector3_array()
		arr[Mesh.ARRAY_COLOR]=_unpack(f,blobs[2]).to_color_array()
		if blobs[3]!=null:
			arr[Mesh.ARRAY_TEX_UV]=_unpack(f,blobs[3]).to_vector2_array()
		arr[Mesh.ARRAY_INDEX]=_unpack(f,blobs[4]).to_int32_array()
		var mesh=ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arr)
		mesh.surface_set_material(0,_material(data))
		meshes.append(mesh)
	for data in index.groups:
		var obj: GeometryInstance3D
		if data.has("buff"):
			var mm=MultiMesh.new()
			mm.transform_format=MultiMesh.TRANSFORM_3D
			mm.use_colors=true
			mm.mesh=meshes[int(data.id)]
			mm.instance_count=int(data.limits[-1])
			mm.buffer=_unpack(f,data.buff).to_float32_array()
			var batch=MultiMeshInstance3D.new()
			batch.multimesh=mm
			groups.append([batch,mm,data.box,data.limits,data.limit,data.shade,-2])
			obj=batch
		else:
			var s=MeshInstance3D.new()
			s.mesh=meshes[int(data.id)]
			var m=data.mt
			s.transform=Transform3D(Basis(Vector3(m[0],m[1],m[2]),Vector3(m[4],m[5],m[6]),Vector3(m[8],m[9],m[10])),Vector3(m[12],m[13],m[14]))
			s.visibility_range_begin=data.get("start",0.)
			s.visibility_range_end=data.get("end",0.)
			if s.visibility_range_end==0.:s.visibility_range_end=1560.
			s.visibility_range_end_margin=0. if data.has("start") else 5.
			obj=s
		obj.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_ON if data.shade else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(obj)
	print("Campus mesh resources: ",meshes.size(),", blocks: ",index.groups.size(),", bytes: ",f.get_position())
	f.close()
	_update(Vector3(1668,7,1220))

func _plane(mat,dimensions,y):
	var node=MeshInstance3D.new()
	var p=PlaneMesh.new()
	p.size=dimensions
	p.material=mat
	node.mesh=p
	node.position=Vector3(1008,y,1536)
	node.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(node)

func _unpack(f,desc) -> PackedByteArray:
	return f.get_buffer(int(desc[1])).decompress(int(desc[0]),FileAccess.COMPRESSION_ZSTD)

func _material(m):
	if m.k==2: return fence
	if m.k>0: return road
	if m.t<0: return shell
	var key=int(m.t)*8+int(m.a)*2+int(m.b)
	if signs.has(key): return signs[key]
	if m.get("boxwood",false):
		var sprig=ShaderMaterial.new()
		sprig.shader=preload("res://nature/boxwood.gdshader")
		sprig.set_shader_parameter("twig",load(DATA+"art/t"+str(int(m.t))+".png"))
		signs[key]=sprig
		return sprig
	var mat=StandardMaterial3D.new()
	mat.albedo_texture=load(DATA+"art/t"+str(int(m.t))+".png")
	mat.vertex_color_use_as_albedo=true
	mat.vertex_color_is_srgb=true
	mat.cull_mode=BaseMaterial3D.CULL_DISABLED
	mat.roughness=.79
	mat.metallic_specular=.19
	if m.a:
		mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
		mat.alpha_scissor_threshold=.016
	signs[key]=mat
	return mat

func set_quality(q:int):
	quality=q
	var radius:float=[-19.,72.,107.][q]
	if OS.has_feature("mobile") or "--touch" in OS.get_cmdline_user_args():radius*=.76
	var span:=Vector2([-5.,174.,352.][q],radius)
	for mat in [road,lawn,shell]:mat.set_shader_parameter("cascade_end",span)
	shell.set_shader_parameter("glazing_detail",q>0 and RenderingServer.get_current_rendering_method()=="forward_plus")
	then.y=-999

func set_day(i:int):
	for mat in [road,lawn,shell]:mat.set_shader_parameter("shade_phase",float(i))
	far_ground.set_shader_parameter("air_color",Color(["cbdde2","efb284","344260"][i]))
	far_ground.set_shader_parameter("field_light",Color(["e2e2da","e89d68","3d5976"][i]))
	for mat in [road,lawn]:mat.set_shader_parameter("lamps",[0.,.18,1.][i])
	shell.set_shader_parameter("evening",float(i==1))
	shell.set_shader_parameter("night",float(i==2))
	shell.set_shader_parameter("sky_tex",load(DATA+("sky1" if i==1 else "sky0")+".jpg"))

func _process(_dt):
	var cam=get_viewport().get_camera_3d()
	if cam and then.distance_squared_to(cam.global_position)>18.:
		_update(cam.global_position)

func _update(p:Vector3):
	then=p
	var factor:float=[1.52,1.,.68][quality]
	for g in groups:
		var b=g[2]
		var dx:float=p.x-clampf(p.x,b[0],b[2])
		var dz:float=p.z-clampf(p.z,b[1],b[3])
		var d:float=sqrt(dx*dx+dz*dz+maxf(0,p.y-46.)**2)*factor
		var tier:=4
		if d>MAX_RANGE[quality] or (g[4]>0. and d>g[4]): tier=-1
		elif d>740.: tier=0
		elif d>366.: tier=1
		elif d>194.: tier=2
		elif d>92.: tier=3
		if g[6]==tier: continue
		g[6]=tier
		var amount:int=0 if tier<0 else int(g[3][tier])
		g[0].visible=amount>0
		if amount>0:g[1].visible_instance_count=amount
