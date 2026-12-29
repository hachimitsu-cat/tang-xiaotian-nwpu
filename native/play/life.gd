extends Node3D
# Six animated student meshes and six bicycle meshes cover the full campus.
# Recheck candidate routes only when the player moves to a different area.
var g
var steps := ShaderMaterial.new()
var batches := []
var routes := []
var racks := []
var draws := PackedInt32Array()
var tiles := []
var nearby := []
var last := Vector3(0,-999,0)
var last_quality := -1
var clock := 0.0

func _ready():
	g = get_parent()
	var f = FileAccess.open("res://play/life.bin",FileAccess.READ)
	steps.shader = preload("res://play/walk.gdshader")
	var bike := StandardMaterial3D.new()
	bike.vertex_color_use_as_albedo = true
	bike.roughness = 0.61
	for i in 12:
		var obj := MultiMeshInstance3D.new()
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.use_custom_data = i<6
		mm.mesh = _mesh(f)
		mm.instance_count = 36
		mm.visible_instance_count = 0
		obj.multimesh = mm
		obj.material_override = steps if i<6 else bike
		obj.extra_cull_margin = 1.2
		add_child(obj)
		batches.append(mm)
		draws.append(0)
	var data = JSON.parse_string(f.get_buffer(f.get_32()).get_string_from_utf8())
	routes = data.routes
	racks = data.parking
	f.close()

func _mesh(f:FileAccess) -> ArrayMesh:
	var n := f.get_32()
	var count := f.get_32()
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = f.get_buffer(12*n).to_vector3_array()
	a[Mesh.ARRAY_NORMAL] = f.get_buffer(12*n).to_vector3_array()
	a[Mesh.ARRAY_TEX_UV] = f.get_buffer(8*n).to_vector2_array()
	a[Mesh.ARRAY_COLOR] = f.get_buffer(16*n).to_color_array()
	a[Mesh.ARRAY_TEX_UV2] = f.get_buffer(8*n).to_vector2_array()
	a[Mesh.ARRAY_INDEX] = f.get_buffer(4*count).to_int32_array()
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,a)
	return mesh

func _place(i:int,point:Vector3,angle:float,multiplier:float=1.0,pace:float=0.0,phase:float=0.0):
	var n := draws[i]
	if n>=36:
		return
	var t := Transform3D(Basis(Vector3.UP,angle).scaled(Vector3.ONE*multiplier),point)
	batches[i].set_instance_transform(n,t)
	if i<6:
		batches[i].set_instance_custom_data(n,Color(pace/3.0,phase/TAU,0,1))
	draws[i] += 1

func _rebuild(eye:Vector3,q:int):
	last = eye
	last_quality = q
	nearby.clear()
	var range_limit:float = [84,136,171][q]
	for i in routes.size():
		var route = routes[i]
		if eye.distance_squared_to(Vector3(route[0],1,route[1]))<pow(range_limit+route[4],2):
			nearby.append(i)
	for i in range(6,12):
		draws[i] = 0
	for bike in racks:
		var point := Vector3(bike[0],0,bike[1])
		if eye.distance_squared_to(point)<range_limit*range_limit:
			point.y = g.height(point.x,point.z,2.7)
			if point.y>1.9:
				continue
			_place(6+int(bike[3]),point,bike[2])
	for i in range(6,12):
		batches[i].visible_instance_count = draws[i]

func _process(dt):
	if not g.initialized or not g.panel.is_empty():
		return
	var eye:Vector3 = g.cam.global_position
	if last.distance_squared_to(eye)>100 or g.quality!=last_quality:
		_rebuild(eye,g.quality)
	clock += dt
	steps.set_shader_parameter("seconds",clock)
	for i in 6:
		draws[i] = 0
	for index in nearby:
		var w = routes[index]
		var phase:float = w[6]
		var pace:float = w[7]
		var length:float = w[4]
		var cycle := fmod(clock*pace+phase*8,4.0*length)
		var d := minf(cycle,4*length-cycle)-length
		var point := Vector3(w[0]+d*w[2],0,w[1]+d*w[3])
		if point.distance_squared_to(g.p)<17 or point.distance_squared_to(eye)<21:
			continue
		# Campus lawns and elevated aprons use the same collision strips as
		# the player. The road height field alone does not contain these.
		point.y = g.height(point.x,point.z,2.7)
		if point.y>1.9 or not g.clear_tree(point.x,point.z,point.y):
			continue
		var turn := minf(1.0,(length-absf(d))/0.68)
		var heading:float = w[5]+(PI if cycle>2*length else 0.0)+signf(-d if cycle>2*length else d)*(1-turn)*PI*0.5
		_place(index%6,point,heading,w[8],pace,phase)
	for i in 6:
		if batches[i].visible_instance_count!=draws[i]:
			batches[i].visible_instance_count = draws[i]

