extends Node3D

# Localised wildlife. One shared vertex-painted model and a single draw per
# species, independent of how many paths are currently inside the view.
const PONDS := [
	Vector2(1261,1159),Vector2(1268,1168),Vector2(1169,1334),
	Vector2(879,2145),Vector2(883,2152),Vector2(957,2236),
	Vector2(1249,1261),Vector2(1146,1027),Vector2(870,2066)]
const FLOCK := [
	Vector4(904,2136,67,15),Vector4(928,2153,60,18),Vector4(922,2167,58,13),
	Vector4(1135,998,23,11),Vector4(1149,1006,24,15),Vector4(1212,1323,35,12)]
var ducks:MultiMesh
var wakes:MultiMesh
var gulls:MultiMesh
var time:=0.
var st:=SurfaceTool.new()
var sphere:=SphereMesh.new()

func _add(mesh:Mesh,material:Material,count:int) -> MultiMesh:
	var batch:=MultiMesh.new()
	batch.transform_format=MultiMesh.TRANSFORM_3D
	batch.mesh=mesh
	batch.instance_count=count
	batch.visible_instance_count=0
	var node:=MultiMeshInstance3D.new()
	node.multimesh=batch
	node.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	node.material_override=material
	add_child(node)
	return batch

func _body(tint:String,pos:Vector3,radius:Vector3,tilt:=0.) -> void:
	var b:=Basis(Vector3.RIGHT,tilt)*Basis.from_scale(radius)
	var normal:=b.inverse().transposed()
	var arrays:=sphere.get_mesh_arrays()
	for index in arrays[Mesh.ARRAY_INDEX]:
		var n:Vector3=arrays[Mesh.ARRAY_NORMAL][index]
		st.set_color(Color(tint))
		st.set_normal((normal*n).normalized())
		st.add_vertex(b*n+pos)

func _section(spec:Array,a:float)->Vector3:
	return Vector3(spec[2]*cos(a),spec[1]+spec[3]*sin(a),spec[0])

func _profile(spec:Array) -> void:
	var slices:=24
	for i in range(1,spec.size()):
		for j in slices:
			for ij in [Vector2i(i-1,j),Vector2i(i,j),Vector2i(i,j+1),Vector2i(i-1,j),Vector2i(i,j+1),Vector2i(i-1,j+1)]:
				var a:=float(ij.y)*TAU/slices
				var u: Array=spec[ij.x]
				var along:=_section(spec[mini(ij.x+1,spec.size()-1)],a)-_section(spec[maxi(ij.x-1,0)],a)
				var across:=Vector3(-u[2]*sin(a),u[3]*cos(a),0.)
				st.set_normal(across.cross(along).normalized())
				st.set_color(Color(u[4]) if sin(a)>.06 or u[0]>.15 else Color("a79576"))
				st.add_vertex(_section(u,a))

func _mallard()->Mesh:
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	_profile([
		[-.735,.265,.012,.008,"413d35"],[-.65,.217,.116,.045,"242320"],
		[-.562,.154,.17,.096,"383332"],[-.432,.131,.204,.142,"453e36"],
		[-.29,.117,.265,.19,"594f42"],[-.1,.116,.283,.218,"695d4d"],
		[.012,.112,.281,.226,"746252"],[.15,.125,.254,.215,"775141"],
		[.26,.135,.223,.237,"603829"],[.36,.131,.164,.216,"663b2a"],
		[.451,.141,.11,.148,"563425"],[.478,.13,.063,.089,"583424"],
		[.5,.132,.006,.01,"563325"]])
	_body("553126",Vector3(0,.32,.272),Vector3(.126,.081,.148))
	_body("cfc6b6",Vector3(0,.371,.299),Vector3(.106,.032,.112))
	_body("142d22",Vector3(0,.444,.311),Vector3(.099,.117,.115),-.165)
	_body("164234",Vector3(0,.536,.357),Vector3(.129,.145,.152),-.25)
	_body("11302c",Vector3(0,.54,.423),Vector3(.126,.108,.128))
	_body("aa8033",Vector3(0,.491,.576),Vector3(.075,.031,.136),.191)
	_body("292722",Vector3(0,.47,.7),Vector3(.036,.013,.022),.06)
	for side in [-1.,1.]:
		_body("101210",Vector3(side*.107,.561,.478),Vector3(.018,.018,.018))
		_body("ccbfa8",Vector3(side*.115,.566,.49),Vector3(.004,.004,.004))
		_body("594d40",Vector3(side*.209,.202,-.115),Vector3(.071,.121,.339),-.05)
		_body("c3c1ae",Vector3(side*.268,.21,-.117),Vector3(.03,.061,.138),-.065)
		_body("203455",Vector3(side*.274,.216,-.122),Vector3(.032,.048,.112),-.077)
		for j in 8:
			var f:=float(j)/7.
			_body("504237" if j%2 else "625342",Vector3(side*(.247-f*.116),.21+f*.067,-.275-f*.109),Vector3(.029,.049,.184),-.038+f*.062)
		for j in 7:
			var f:=float(j)/6.
			_body("5f5041" if j%2 else "716050",Vector3(side*(.247-f*.135),.279+f*.038,-.043-f*.056),Vector3(.046,.032,.148),-.071+f*.058)
	st.index()
	return st.commit()

func _gull()->Mesh:
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	_body("cbc9bd",Vector3(0,.012,0),Vector3(.133,.124,.464))
	_body("e3dfd5",Vector3(0,.056,.391),Vector3(.102,.111,.171))
	_body("ad8034",Vector3(0,.048,.579),Vector3(.031,.024,.11))
	_body("b8b9b4",Vector3(0,.006,-.477),Vector3(.197,.029,.187),-.12)
	for s in [-1.,1.]:
		var last:=Vector3(s*.055,.03,0)
		var length:=.241
		for span in [Vector4(.38,.095,.067,.213),Vector4(.74,.123,.145,.163),Vector4(1.03,.067,.084,.134),Vector4(1.21,.025,-.033,.018)]:
			var next:=Vector3(span.x*s,span.y,span.z)
			var new_width:float=span.w
			var u:=Vector3(0,0,length)
			var v:=Vector3(0,0,new_width)
			var c:=Color("2c3138") if span.x>1.2 else Color("aeafb0")
			for p in [last-u,last+u,next+v,last-u,next+v,next-v]:
				st.set_normal(Vector3.UP)
				st.set_color(c)
				st.add_vertex(p)
			last=next
			length=new_width
	st.index()
	return st.commit()

func _ready()->void:
	sphere.radial_segments=12
	sphere.rings=7
	var mat:=ShaderMaterial.new()
	mat.shader=preload("res://nature/feather.gdshader")
	ducks=_add(_mallard(),mat,PONDS.size())
	var wing:=ShaderMaterial.new()
	wing.shader=preload("res://nature/wing.gdshader")
	gulls=_add(_gull(),wing,FLOCK.size())
	var trail:=ShaderMaterial.new()
	trail.shader=preload("res://nature/wake.gdshader")
	trail.render_priority=3
	var plane:=PlaneMesh.new()
	plane.size=Vector2(2.42,4.52)
	wakes=_add(plane,trail,PONDS.size())

func _process(dt:float) -> void:
	time+=dt
	var cam:=get_viewport().get_camera_3d()
	if not cam:return
	var eye:=cam.global_position
	var count:=0
	for i in PONDS.size():
		var p:Vector2=PONDS[i]
		var q:=Vector3(p.x,.135,p.y)
		if eye.distance_squared_to(q)>180.*180.:continue
		var a:=time*.197+i
		q+=Vector3(3.35*sin(a),.024*sin(time*3.+i),2.94*cos(a))
		var b:=Basis(Vector3.UP,a+1.57)
		ducks.set_instance_transform(count,Transform3D(b,q))
		q-=b.z*1.06
		q.y=.146
		wakes.set_instance_transform(count,Transform3D(b,q))
		count+=1
	if count!=ducks.visible_instance_count:
		ducks.visible_instance_count=count
		wakes.visible_instance_count=count
	count=0
	for i in FLOCK.size():
		var path:Vector4=FLOCK[i]
		var q:=Vector3(path.x,path.w,path.y)
		if eye.distance_squared_to(q)>390.*390.:continue
		var a:=time*.214+i*.39
		q+=Vector3(cos(a)*path.z,1.18*sin(a*3.),sin(a)*path.z)
		var b:=Basis(Vector3.UP,-a)*Basis(Vector3.BACK,-.174)
		gulls.set_instance_transform(count,Transform3D(b,q))
		count+=1
	if count!=gulls.visible_instance_count: gulls.visible_instance_count=count
