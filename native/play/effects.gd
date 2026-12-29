extends Node3D

var g
var medals := []
var gates := []
var audio := AudioStreamPlayer.new()
var sounds := {}
var shadow: MeshInstance3D

func _mesh(shape:Mesh, mat:Material, parent:Node) -> MeshInstance3D:
	var obj := MeshInstance3D.new()
	obj.mesh = shape
	obj.material_override = mat
	obj.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(obj)
	return obj

func _surface(col:Color, shiny:float, glow:float) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = col
	m.roughness = 0.37
	m.metallic = shiny
	m.emission_enabled = true
	m.emission = col
	m.emission_energy_multiplier = glow
	return m

func setup(game):
	g = game
	var gold = _surface(Color("ffb544"),0.68,0.22)
	var rim = _surface(Color("ffefb7"),0.55,0.46)
	var cast := CylinderMesh.new()
	cast.top_radius = 0.56
	cast.bottom_radius = 0.56
	cast.height = 0.1
	cast.radial_segments = 24
	var band := TorusMesh.new()
	band.inner_radius = 0.44
	band.outer_radius = 0.49
	band.rings = 24
	band.ring_segments = 6
	var stripe := BoxMesh.new()
	stripe.size = Vector3(0.08,0.075,0.48)
	for item in g.items:
		var coin := _mesh(cast,gold,self)
		coin.position = Vector3(item.x,item.y,item.z)
		coin.visible = false
		for side in [-1,1]:
			_mesh(band,rim,coin).position.y = side*0.051
			for col in [-1,1]:
				var line := _mesh(stripe,rim,coin)
				line.position = Vector3(col*0.13,side*0.057,0)
				line.rotation.y = col*0.46
		medals.append(coin)
	var ring := TorusMesh.new()
	ring.inner_radius = 0.951
	ring.outer_radius = 1.049
	ring.rings = 56
	ring.ring_segments = 8
	var first = _surface(Color("ffbd33"),0.23,0.95)
	var next = _surface(Color("ffeeb5"),0.12,0.2)
	next.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	next.albedo_color.a = 0.45
	for i in 3:
		var gate := _mesh(ring,first if i==0 else next,self)
		gate.visible = false
		gates.append(gate)
	var falloff := Gradient.new()
	falloff.colors = PackedColorArray([Color(0.04,0.04,0.09,0.47),Color(0.07,0.08,0.13,0)])
	var tex := GradientTexture2D.new()
	tex.gradient = falloff
	tex.fill = GradientTexture2D.FILL_RADIAL
	tex.fill_from = Vector2(0.5,0.5)
	tex.fill_to = Vector2(1.0,0.5)
	var dark := StandardMaterial3D.new()
	dark.albedo_texture = tex
	dark.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	dark.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	var plane := PlaneMesh.new()
	plane.size = Vector2(3.38,2.52)*g.Body.MODEL_SCALE
	shadow = _mesh(plane,dark,self)
	add_child(audio)
	audio.volume_db = -16
	for s in [["jet",110,800,0.25],["pick",540,1200,0.17],["jump",220,720,0.13],["dance",320,100,0.18]]:
		sounds[s[0]] = sweep(s[1],s[2],s[3])

# Single short UI and movement effects.
func sweep(begin:float,end:float,seconds:float) -> AudioStreamWAV:
	var wave := AudioStreamWAV.new()
	wave.format = AudioStreamWAV.FORMAT_16_BITS
	wave.mix_rate = 22050
	var samples := int(seconds*wave.mix_rate)
	var bytes := PackedByteArray()
	bytes.resize(samples*2)
	var phase := 0.0
	for i in samples:
		var t := i/float(samples)
		phase += lerpf(begin,end,t)*TAU/wave.mix_rate
		bytes.encode_s16(i*2,int(sin(phase)*minf(1,t*12)*pow(1-t,1.8)*31000))
	wave.data = bytes
	return wave

func beep(cue):
	if sounds.has(cue):
		audio.stream = sounds[cue]
		audio.play()

func update(_dt):
	shadow.position = Vector3(g.p.x,g.floor_y+0.046,g.p.z)
	shadow.visible = g.p.y-g.floor_y<4.0 and not g.swim and not g.first
	for i in medals.size():
		var s = g.items[i]
		var active = not g.taken.has(i) and g.flat(s)<48
		var medal = medals[i]
		if medal.visible!=active:
			medal.visible = active
		if active:
			medal.position.y = s.y + 0.19*sin(g.clock*3+i)
			medal.rotation = Vector3(PI/2.0,g.clock*1.2+i,0)
	for i in gates.size():
		var gate = gates[i]
		if g.race<0 or g.ring+i>=g.routes[g.race].route.size():
			gate.visible = false
			continue
		var route = g.routes[g.race].route
		var j = g.ring+i
		var a = route[j]
		var b = route[j+1] if j+1<route.size() else route[j-1]
		gate.visible = true
		gate.position = Vector3(a[0],a[1],a[2])
		gate.rotation = Vector3(PI/2,atan2(b[0]-a[0],b[2]-a[2]),0)
		gate.scale = Vector3.ONE*(10.5 if g.routes[g.race].fly else 5.48)


