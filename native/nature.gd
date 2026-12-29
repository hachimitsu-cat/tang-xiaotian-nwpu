extends Node3D

# Native forest, planted banks, mountain relief and the lake surfaces. Models
# come from the same deterministic construction as the campus source files.
const DIR := "res://nature/"
const SPECIES := [0,0,0,1,2,3,4]
const SUN := [Vector3(.96,1.22,1.14),Vector3(-.97,.213,.269),Vector3(-.87,.439,-.312)]
const SKY := ["cbdde2","efb284","344260"]
const NEAR := [45.0,72.0,107.0]
const FAR := [935.0,1450.0,2010.0]
var trees: Dictionary = {}
var shoreline: Dictionary = {}
var foliage: Array = []
var grass: Array = []
var banks: Array = []
var far_mat := ShaderMaterial.new()
var ridge_mat := ShaderMaterial.new()
var mountains := MeshInstance3D.new()
var water_mat := ShaderMaterial.new()
var water_simple := ShaderMaterial.new()
var water_tiles: Array = []
var random := RandomNumberGenerator.new()
var focus := Vector3(0,-1000,0)
var mobile := OS.has_feature("mobile") or "--touch" in OS.get_cmdline_user_args()
var quality := 0 if mobile else 1
var day := 0
var last_bank := Vector3(0,-1000,0)
var last_water := Vector3(0,-1000,0)

func _ready() -> void:
	random.seed = 19800628
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/info.json"))
	var f = FileAccess.open(DIR+"trees.bin",FileAccess.READ)
	_forest(data.trees,f)
	_banks(f)
	_lotuses(f)
	f.close()
	_ranges()
	_lakes(data.water)
	add_child(preload("res://nature/wetland.gd").new())
	set_day(day)
	set_quality(quality)
	_tick(Vector3(1660,7,1220))

func _load_mesh(f: FileAccess) -> ArrayMesh:
	var n := f.get_32()
	var m := f.get_32()
	if not n: return null
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = f.get_buffer(12*n).to_vector3_array()
	arrays[Mesh.ARRAY_NORMAL] = f.get_buffer(12*n).to_vector3_array()
	arrays[Mesh.ARRAY_TEX_UV] = f.get_buffer(8*n).to_vector2_array()
	arrays[Mesh.ARRAY_COLOR] = f.get_buffer(16*n).to_color_array()
	arrays[Mesh.ARRAY_INDEX] = f.get_buffer(4*m).to_int32_array()
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arrays)
	return mesh

func _solid(texture: Texture2D=null) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.roughness = .94
	m.metallic_specular = .12
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.vertex_color_use_as_albedo = true
	m.albedo_texture = texture
	return m

func _batch(mesh: Mesh, material: Material, size: int, shadows: bool=false, extra: bool=false) -> MultiMeshInstance3D:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.use_custom_data = extra
	mm.mesh = mesh
	mm.instance_count = size
	mm.visible_instance_count = 0
	var obj := MultiMeshInstance3D.new()
	obj.multimesh = mm
	obj.material_override = material
	if not shadows: obj.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(obj)
	return obj

func _put(batch: MultiMeshInstance3D, transform: Transform3D, color: Color) -> void:
	var m := batch.multimesh
	var slot := m.visible_instance_count
	if slot >= m.instance_count: return
	m.set_instance_transform(slot,transform)
	m.set_instance_color(slot,color)
	m.visible_instance_count = slot + 1

func _forest(plants: Array,f: FileAccess) -> void:
	var bark := ShaderMaterial.new()
	bark.shader = preload("res://nature/bark.gdshader")
	bark.set_shader_parameter("bark_tex",load(DIR+"bark.png"))
	var tips := _solid()
	for i in SPECIES.size():
		var j: int = SPECIES[i]
		var m := ShaderMaterial.new()
		m.shader = preload("res://nature/leaf.gdshader")
		m.set_shader_parameter("foliage",load(DIR+"twig"+str(j)+".png"))
		m.set_shader_parameter("wind_strength",2.15 if j==4 else 1.0)
		m.set_shader_parameter("clip_level",.23 if j==4 or j==3 else .34)
		var wood := _batch(_load_mesh(f),bark,384,true)
		var leaves := _batch(_load_mesh(f),m,384,true)
		var detail := _load_mesh(f)
		var near := _batch(detail,tips,96) if detail else null
		foliage.append([wood,leaves,near])
	far_mat.shader = preload("res://nature/distant.gdshader")
	far_mat.set_shader_parameter("atlas",preload("res://nature/grove.png"))
	var far := _batch(QuadMesh.new(),far_mat,plants.size(),false,true)
	far.extra_cull_margin = 28
	var mm := far.multimesh
	for i in plants.size():
		var t: Dictionary = plants[i]
		var id := int(t.get("style",0))
		id = i%3 if id==0 else clampi(id+2,3,6)
		var h := float(t.h)
		var w := h*random.randf_range(.805,1.124)
		var p := Vector3(t.x,.001,t.z)
		var b := Basis(Vector3.UP,random.randf()*TAU).scaled(Vector3(w,h,w))
		var scale_tint := random.randf_range(.704,1.066)
		var color := Color(random.randf_range(.89,1.0)*scale_tint,scale_tint,random.randf_range(.85,1.0)*scale_tint)
		# Group deciduous colour in stands. Preserve the willows and the pines.
		var season := .46*sin(p.x*.058+p.z*.074)+.33*cos(p.z*.053-p.x*.017)+.21*sin(i*15.334)
		if id<3:
			var gold := smoothstep(.17,.83,season)
			if p.x>970. and p.x<1360. and p.z>990. and p.z<1510.: gold=maxf(gold,.72*smoothstep(-.12,.52,season))
			color*=Color.WHITE.lerp(Color(3.42,.918,.391),gold)
		elif id==4: color*=Color(1.68,1.,.61)
		elif id==6: color*=Color(.853,.911,.79)
		var tr := Transform3D(b,p)
		mm.set_instance_transform(i,tr)
		mm.set_instance_color(i,color)
		mm.set_instance_custom_data(i,Color(float(id)/8.,random.randf(),random.randf(),1.))
		var key := Vector2i(floori(p.x/64.),floori(p.z/64.))
		if not trees.has(key): trees[key] = []
		trees[key].append([p+Vector3.UP*9.,id,tr,color])
	mm.visible_instance_count = plants.size()

func _trees(cam: Vector3) -> void:
	var radius: float = NEAR[quality]
	if mobile: radius *= .76
	focus = cam
	far_mat.set_shader_parameter("focus",cam)
	far_mat.set_shader_parameter("radius",radius)
	far_mat.set_shader_parameter("limit2",FAR[quality]*FAR[quality])
	for group in foliage:
		for obj in group:
			if obj: obj.multimesh.visible_instance_count = 0
	if absf(cam.y-9.)>=radius: return
	var detail2 := (radius*.39)*(radius*.39)
	for x in range(floori((cam.x-radius)/64.),floori((cam.x+radius)/64.)+1):
		for z in range(floori((cam.z-radius)/64.),floori((cam.z+radius)/64.)+1):
			var key := Vector2i(x,z)
			if not trees.has(key): continue
			for t in trees[key]:
				var d2 := cam.distance_squared_to(t[0])
				if d2 >= radius*radius: continue
				var group: Array = foliage[t[1]]
				_put(group[0],t[2],Color.WHITE)
				_put(group[1],t[2],t[3])
				if group[2] and d2<detail2: _put(group[2],t[2],t[3])

func _banks(f: FileAccess) -> void:
	var cover := preload("res://nature/groundmap.png")
	for i in 4:
		var shape := _load_mesh(f)
		var mat := ShaderMaterial.new()
		mat.shader=preload("res://nature/ground.gdshader")
		mat.set_shader_parameter("ground_map",cover)
		var count: int = [1800,990,300,58][i]
		var size: float = [16.,13.,22.,22.][i]
		mat.set_shader_parameter("span",size*2.)
		var grass_batch := _batch(shape,mat,count)
		grass_batch.extra_cull_margin = 46
		for j in count:
			var v := Vector3(random.randf_range(-size,size),.007,random.randf_range(-size,size))
			var b := Basis(Vector3.UP,TAU*random.randf())*random.randf_range(.72,1.23)
			var light := random.randf_range(.56,1.)
			_put(grass_batch,Transform3D(b,v),Color(light,light,light))
		grass.append(grass_batch)
	var simple := _solid()
	var stones := SphereMesh.new()
	stones.radial_segments=7
	stones.rings=3
	var reeds := _batch(_load_mesh(f),simple,560)
	var rocks := _batch(stones,simple,880)
	banks=[reeds,rocks]
	var entries:= f.get_32()
	for index in f.get_buffer(entries*4).to_int32_array():
		var x:int = 240+index%1536
		var z:=floori(index/1536.)
		var key:=Vector2i(x>>6,z>>6)
		if not shoreline.has(key): shoreline[key]=[]
		var p:=Vector3(x+random.randf(),.014,z+random.randf())
		var cover_factor:=.49+.23*sin(x*.56+z*.29)+.23*cos(x*.45-z*.379)
		var angle:=random.randf_range(0.,TAU)
		var b:=Basis(Vector3.UP,angle)
		if random.randf()<.11+.81*cover_factor:
			var tr:=Transform3D(b*random.randf_range(.51,1.15),p)
			shoreline[key].append([p,0,tr,Color(.83,.86,.81)])
		if random.randf()<.74:
			var sc:=random.randf_range(.24,1.1)
			var v:=Vector3(sc,.29*sc,.8*sc)
			var tr:=Transform3D(b.scaled(v),p)
			var lum:=random.randf_range(.31,.58)
			shoreline[key].append([p,1,tr,Color(lum,lum*.963,lum*.866)])

func _bank_lod(cam: Vector3) -> void:
	last_bank=cam
	for strip in banks: strip.multimesh.visible_instance_count=0
	var r: float = [37.,58.,78.][quality]
	if cam.y>r: return
	for x in range(floori((cam.x-r)/64.),floori((cam.x+r)/64.)+1):
		for z in range(floori((cam.z-r)/64.),floori((cam.z+r)/64.)+1):
			var key:=Vector2i(x,z)
			if not shoreline.has(key): continue
			for s in shoreline[key]:
				if cam.distance_squared_to(s[0])<r*r:
					_put(banks[s[1]],s[2],s[3])


func _lotuses(f: FileAccess) -> void:
	var simple := _solid()
	for id in 2:
		var count := f.get_32()
		var data := f.get_buffer(count*64).to_float32_array()
		var colors := f.get_buffer(count*12).to_float32_array()
		var model: Mesh
		if id==0:
			var disc := CylinderMesh.new()
			disc.radial_segments=13
			disc.top_radius=1.
			disc.bottom_radius=1.
			disc.height=1.
			model=disc
		else:
			var petal := SphereMesh.new()
			petal.radial_segments=7
			petal.rings=4
			petal.radius=1.
			petal.height=2.
			model=petal
		var groups: Dictionary = {}
		for i in count:
			var j := i*16
			var p := Vector3(data[j+12],data[j+13]+.027,data[j+14])
			var b := Basis(Vector3(data[j],data[j+1],data[j+2]),Vector3(data[j+4],data[j+5],data[j+6]),Vector3(data[j+8],data[j+9],data[j+10]))
			var key := Vector2i(floori(p.x/144.),floori(p.z/144.))
			if not groups.has(key): groups[key]=[]
			groups[key].append([Transform3D(b,p),Color(colors[i*3],colors[i*3+1],colors[i*3+2])])
		for key in groups:
			var obj:=_batch(model,simple,groups[key].size())
			obj.visibility_range_end = 324. if id==0 else 208.
			for piece in groups[key]: _put(obj,piece[0],piece[1])

func _ranges() -> void:
	ridge_mat.shader=preload("res://nature/qinling.gdshader")
	ridge_mat.set_shader_parameter("terrain_color",preload("res://nature/terrain_color.jpg"))
	ridge_mat.set_shader_parameter("woodland",preload("res://data/leafy_grass.jpg"))
	var relief=FileAccess.open(DIR+"qinling.bin",FileAccess.READ)
	if mobile:
		relief.seek(12)
		var skip=relief.get_32()
		relief.seek(16+skip)
	var n=relief.get_32()
	var indices=relief.get_32()
	var raw_size=relief.get_32()
	var buf=relief.get_buffer(relief.get_32()).decompress(raw_size,FileAccess.COMPRESSION_GZIP)
	relief.close()
	assert(buf.size()==24*n+4*indices)
	var arrays=[]
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX]=buf.slice(0,n*12).to_vector3_array()
	arrays[Mesh.ARRAY_NORMAL]=buf.slice(n*12,n*24).to_vector3_array()
	arrays[Mesh.ARRAY_INDEX]=buf.slice(n*24).to_int32_array()
	var mesh=ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arrays)
	mountains.mesh=mesh
	mountains.material_override=ridge_mat
	mountains.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mountains)

func _lakes(paths: Array) -> void:
	water_mat.shader=preload("res://nature/water.gdshader")
	water_simple.shader=preload("res://nature/water_low.gdshader")
	for mat in [water_mat,water_simple]:
		mat.set_shader_parameter("waves",preload("res://nature/ripples.png"))
		mat.set_shader_parameter("shore",preload("res://nature/depth.png"))
	# Small individual water tiles keep the expensive screen copy local.
	var pool := [1483,1191,1561,1191,1561,1249,1483,1249]
	var cells: Dictionary = {}
	for ps in paths+[pool]:
		var line:=PackedVector2Array()
		for i in range(0,ps.size(),2): line.append(Vector2(ps[i],ps[i+1]))
		var rect:=Rect2(line[0],Vector2.ZERO)
		for v in line: rect=rect.expand(v)
		for i in range(floori(rect.position.x/124.),ceili(rect.end.x/124.)):
			for j in range(floori(rect.position.y/124.),ceili(rect.end.y/124.)):
				var key := Vector2i(i,j)
				var a := Vector2(i*124,j*124)
				var poly := PackedVector2Array([a,a+Vector2(124,0),a+Vector2(124,124),a+Vector2(0,124)])
				for segment in Geometry2D.intersect_polygons(line,poly):
					if segment.size()<3: continue
					if not cells.has(key): cells[key]=[]
					cells[key].append(segment)
	for key in cells:
		var points:=PackedVector3Array()
		var idx:=PackedInt32Array()
		for poly in cells[key]:
			var offset:=points.size()
			for v in poly: points.append(Vector3(v.x,.109,v.y))
			for k in Geometry2D.triangulate_polygon(poly):idx.append(offset+k)
		if idx.is_empty(): continue
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX]=points
		arrays[Mesh.ARRAY_INDEX]=idx
		var mesh:=ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arrays)
		var obj:=MeshInstance3D.new()
		obj.mesh=mesh
		obj.material_override=water_simple
		obj.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(obj)
		water_tiles.append([obj,obj.get_aabb()])

func _water_lod(cam: Vector3) -> void:
	last_water=cam
	var r := 0. if quality==0 or (mobile and quality==1) else (171. if quality==1 else 356.)
	for tile in water_tiles:
		var bb: AABB = tile[1]
		var near := cam.distance_squared_to(cam.clamp(bb.position,bb.end)) < r*r
		var chosen := water_mat if near else water_simple
		if tile[0].material_override!=chosen: tile[0].material_override=chosen

func set_day(i: int) -> void:
	day=clampi(i,0,2)
	if not water_mat.shader: return
	far_mat.set_shader_parameter("sunlight",SUN[day].normalized())
	far_mat.set_shader_parameter("light_tint",[Vector3(1.02,.987,1.015),Vector3(.91,.72,.59),Vector3(.29,.39,.57)][day])
	ridge_mat.set_shader_parameter("sunlight",SUN[day].normalized())
	ridge_mat.set_shader_parameter("atmo",Color(SKY[day]))
	ridge_mat.set_shader_parameter("front",Color(["30464e","554c6c","101d34"][day]))
	ridge_mat.set_shader_parameter("back",Color(["7c93a7","c3897e","2f4165"][day]))
	ridge_mat.set_shader_parameter("contrast",.083 if day==2 else .236)
	for mat in [water_mat,water_simple]:
		mat.set_shader_parameter("deep",Color(["1e4442","324343","101e26"][day]))
		mat.set_shader_parameter("shallow",Color(["56775c","625b4c","22353b"][day]))
		mat.set_shader_parameter("sky_tint",Color(["64819b","ceab96","314764"][day]))
		mat.set_shader_parameter("sun_color",Color(["fffbdf","ffd798","a3c5ef"][day]))
		mat.set_shader_parameter("solar",SUN[day].normalized())

func set_quality(q: int) -> void:
	quality=clampi(q,0,2)
	if not water_mat.shader: return
	focus=Vector3(0,-1000,0)
	last_bank=focus
	last_water=focus
	water_mat.set_shader_parameter("steps",8 if quality==1 else 11)
	water_mat.set_shader_parameter("trace_extent",145.0 if quality==1 else 325.0)
	for group in foliage:
		group[1].cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF if quality==0 else GeometryInstance3D.SHADOW_CASTING_SETTING_DOUBLE_SIDED

func _tick(cam: Vector3) -> void:
	if focus.distance_squared_to(cam)>=16.: _trees(cam)
	if last_bank.distance_squared_to(cam)>=36.: _bank_lod(cam)
	if last_water.distance_squared_to(cam)>=100.: _water_lod(cam)
	for i in grass.size():
		var obj: MultiMeshInstance3D=grass[i]
		obj.visible=cam.y<24. and (quality>0 or i==0)
		if obj.visible:
			var size: float = [32.,26.,44.,44.][i]
			obj.position=Vector3(round(cam.x/size)*size,0.,round(cam.z/size)*size)

func _process(_delta: float) -> void:
	var cam:=get_viewport().get_camera_3d()
	if cam: _tick(cam.global_position)
