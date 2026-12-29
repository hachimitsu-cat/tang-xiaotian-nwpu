extends Node3D

# World-space axes and positions mirror the campus plan. Looking north is yaw=0.
const Body = preload("res://play/body_size.gd")
const HUD = preload("res://play/hud.gd")
const Effects = preload("res://play/effects.gd")
const SAVE := "user://tang-native.json"
const COLORS := ["294789","178c82","c64a74","dc702b"]
const ROOMS := [[162,1002,984,"D100"],[163,1335,876,"D102"]]
var cam := Camera3D.new()
var actor: Node3D
var player: AnimationPlayer
var hat_node: Node3D
var trim: StandardMaterial3D
var hud
var effects
var world
var stops: Array
var place_areas: Array
var items: Array
var views: Array
var routes: Array
var buckets := {}
var trunks := {}
var lakes: Array = []
var bridges: Array = []
var mobile := OS.has_feature("mobile") or "--touch" in OS.get_cmdline_user_args()
var quality := 0 if mobile else 1
var day := 0
var sound := true
var skin := 0
var hat := false
var seen := {0:true}
var taken := {}
var moves := {}
var records := {}
var place := 0
var near_room := -1
var p := Vector3(1639,0,1220)
var velocity := Vector3.ZERO
var yaw := -PI / 2.0
var pitch := 0.242
var facing := PI / 2.0
var distance := Body.FOLLOW_DISTANCE
var camera_lift := 0.0
var floor_y := 0.0
var lift_target := 0.0
var flying := false
var dance := false
var first := false
var swim := false
var sprint := false
var photo := false
var taking_photo := false
var fps_on := false
var panel := ""
var view := -1
var view_yaw := 0.0
var view_pitch := 0.0
var target := {}
var race := -1
var ring := 0
var elapsed := 0.0
var clock := 0.0
var notice := ""
var ttl := 0.0
var hud_time := 0.0
var joystick := Vector2.ZERO
var ascend := false
var descend := false
var last_clip := ""
var custom_position := {}
var initialized := false
var testing := "--test" in OS.get_cmdline_user_args() or "--lens" in OS.get_cmdline_user_args()

func _ready():
	world = get_parent()
	var data = JSON.parse_string(FileAccess.get_file_as_string("res://data/info.json"))
	stops = data.stops
	place_areas = data.placeAreas
	views = data.views
	routes = data.routes
	items = data.items
	_index(data)
	if not testing and FileAccess.file_exists(SAVE):
		restore(SAVE,true)
	actor = load("res://play/tang.glb").instantiate()
	actor.scale = Vector3.ONE*Body.MODEL_SCALE
	add_child(actor)
	player = actor.find_child("*AnimationPlayer*",true,false)
	if player:
		player.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
		for clip in player.get_animation_list():
			player.get_animation(clip).loop_mode = Animation.LOOP_LINEAR
	hat_node = actor.find_child("SantaHat",true,false)
	for obj in actor.find_children("*","MeshInstance3D",true,false):
		if obj.mesh == null:
			continue
		var mat = obj.get_active_material(0)
		if mat is StandardMaterial3D and mat.resource_name.begins_with("FlightTrim"):
			if trim == null:
				trim = mat.duplicate()
			obj.set_surface_override_material(0,trim)
	_update_trim()
	cam.near = 0.19
	cam.far = 3800
	cam.fov = 54
	add_child(cam)
	cam.current = true
	effects = Effects.new()
	add_child(effects)
	effects.setup(self)
	add_child(preload("res://play/life.gd").new())
	var canvas := CanvasLayer.new()
	canvas.layer = 5
	add_child(canvas)
	hud = HUD.new()
	hud.g = self
	canvas.add_child(hud)
	hud.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	world.set_quality(quality)
	world.set_day(day)
	initialized = true
	warp_to(0)
	if not mobile:
		get_tree().auto_accept_quit = true
	else:
		get_tree().quit_on_go_back = false

func _index(data):
	for tree in data.get("trees",[]):
		if tree.h<4.5:
			continue
		var r:float = minf(1.2,Body.BODY_RADIUS+tree.h*0.018)
		var trunk := Vector4(tree.x,tree.z,r*r,tree.h*0.62)
		for x in range(floori((tree.x-r)/8.0),floori((tree.x+r)/8.0)+1):
			for z in range(floori((tree.z-r)/8.0),floori((tree.z+r)/8.0)+1):
				var k = x+512*z
				if not trunks.has(k):
					trunks[k] = []
				trunks[k].append(trunk)
	# Exported furniture uses the same narrow circles as the desktop level.
	for post in data.get("fixtures",[]):
		var r:float=post[2]
		var fixed:=Vector4(post[0],post[1],r*r,post[3])
		for x in range(floori((fixed.x-r)/8.0),floori((fixed.x+r)/8.0)+1):
			for z in range(floori((fixed.y-r)/8.0),floori((fixed.y+r)/8.0)+1):
				var key:=x+512*z
				if not trunks.has(key):trunks[key]=[]
				trunks[key].append(fixed)
	for wall in data.walls:
		for x in range(floori((wall.a - 0.6)/32.0), floori((wall.b + 0.6)/32.0)+1):
			for z in range(floori((wall.l - 0.6)/32.0), floori((wall.r + 0.6)/32.0)+1):
				var k = x + 2048*z
				if not buckets.has(k):
					buckets[k] = []
				buckets[k].append(wall)
	for lake in data.get("water",[]):
		var points := PackedVector2Array()
		for i in range(0,lake.size()-1,2):
			points.append(Vector2(lake[i],lake[i+1]))
		lakes.append(points)
	for road in data.get("roads",[]):
		for i in range(2,road.ps.size()-1,2):
			var a := Vector2(road.ps[i-2],road.ps[i-1])
			var b := Vector2(road.ps[i],road.ps[i+1])
			bridges.append([a,b,road.w*road.w*0.25,Rect2(a,b-a).abs().grow(road.w*0.5)])

func pool(x:float,z:float) -> bool:
	return x>=536.4 and x<=560.4 and z>=1132 and z<=1182

func wet(x:float,z:float) -> bool:
	if pool(x,z):
		return true
	if x>1227 and x<1305 and z>1200 and z<1233:
		return false
	var here := Vector2(x,z)
	for polygon in lakes:
		if Geometry2D.is_point_in_polygon(here,polygon):
			for seg in bridges:
				if seg[3].has_point(here) and here.distance_squared_to(Geometry2D.get_closest_point_to_segment(here,seg[0],seg[1])) < seg[2]:
					return false
			return true
	return false

func inside(x:float,z:float) -> bool:
	return (x>320 and x<1698-(z-160)*0.027 and z>127 and z<2998 and (z<2105 or x<1618-(z-2105)*0.646)) or (x>1585 and x<1697 and z>=1160 and z<=1280)

func _walls(x:float,z:float) -> Array:
	return buckets.get(floori(x/32.0)+2048*floori(z/32.0),[])

func clear_tree(x:float,z:float,elevation:float,moving:=false) -> bool:
	var k := floori(x/8.0)+512*floori(z/8.0)
	if not trunks.has(k):
		return true
	for t in trunks[k]:
		if elevation>=t.w:
			continue
		var d := Vector2(t.x-x,t.y-z).length_squared()
		if d<t.z and (not moving or d<Vector2(t.x-p.x,t.y-p.z).length_squared()):
			return false
	return true

func _overlaps(w,x:float,z:float) -> bool:
	return x>w.a-Body.BODY_RADIUS and x<w.b+Body.BODY_RADIUS and z>w.l-Body.BODY_RADIUS and z<w.r+Body.BODY_RADIUS

# Knot positions come from Blender together with the G forecourt mesh.
func _support_y(w,x:float,z:float) -> float:
	if not w.has("slope"):
		return w.h
	var s:Array=w.slope
	var across := clampf(1.0-(absf(z-s[4])-s[5])/s[6],0.,1.)
	return lerpf(s[2],s[3],smoothstep(s[0],s[1],x)*across)

func height(x:float,z:float,head:float=Body.HEADROOM) -> float:
	var h: float = world.ground(x,z)
	for w in _walls(x,z):
		if head>w.lo and _overlaps(w,x,z):
			h = maxf(h,_support_y(w,x,z))
	return h

# Keep a view on the paving or on a stepped entrance. Grade strips are the
# same walkable risers used for motion. Other low obstacles must stay solid.
func can_land(at:Vector2) -> bool:
	if not inside(at.x,at.y) or wet(at.x,at.y):
		return false
	var y := float(world.ground(at.x,at.y))
	for w in _walls(at.x,at.y):
		if w.lo>=Body.HEADROOM or not _overlaps(w,at.x,at.y):
			continue
		if w.h>0.236 and not w.get("grade",false):
			return false
		y = maxf(y,_support_y(w,at.x,at.y))
	return clear_tree(at.x,at.y,y)

func flat(s) -> float:
	return Vector2(s.x-p.x,s.z-p.z).length()

func meters(s) -> String:
	return "%d m" % roundi(flat(s)*Body.METERS_PER_UNIT)

func _update_trim():
	if trim:
		trim.albedo_color = Color(COLORS[skin])

func _animation(speed:float,dt:float):
	var clip := "Idle"
	if dance:
		clip = "Dance"
	elif flying:
		clip = "JetFlight"
	elif speed>0.08 or p.y>floor_y+0.31:
		clip = "Run"
	elif hat:
		clip = "SantaIdle"
	if player and clip!=last_clip and player.has_animation(clip):
		player.play(clip,0.15)
		last_clip = clip
	if player:
		player.speed_scale = clampf(speed*1.2,0.6,1.42) if clip=="Run" else 1.0
		player.advance(dt)
		# The hat must follow the head in flight and during dances too.
		if hat_node:
			hat_node.visible = hat
			if hat:
				hat_node.scale = Vector3.ONE
	actor.position = p + Vector3.UP*(Body.SOLE_OFFSET-(.86*Body.MODEL_SCALE if swim else 0.0))
	actor.rotation.y = facing + (0.82*sin(clock*10.0) if dance else 0.0)
	effects.update(dt)

func _save_data() -> Dictionary:
	return {"format":"NPU.Tang.1","seen":seen.keys(),"taken":taken.keys(),"moves":moves.keys(),"races":records,"skin":skin,"hat":hat,"sound":sound,"quality":quality,"day":day}

func save(path:String=SAVE) -> bool:
	if testing:
		return true
	var f = FileAccess.open(path,FileAccess.WRITE)
	if f == null:
		return false
	f.store_string(JSON.stringify(_save_data()))
	f.close()
	return true

func restore(path:String,local:=false) -> bool:
	var f = FileAccess.open(path,FileAccess.READ)
	if not f or f.get_length()>65536:
		return false
	var d = JSON.parse_string(f.get_as_text())
	f.close()
	if not d is Dictionary or d.get("format")!="NPU.Tang.1" or not d.get("races") is Dictionary:
		return false
	for kv in [["seen",stops.size()],["taken",items.size()],["moves",stops.size()]]:
		if not d.get(kv[0]) is Array:
			return false
		for v in d[kv[0]]:
			if not (v is float or v is int) or v<0 or v>=kv[1] or v!=int(v):
				return false
	for kv in [[d.seen,seen],[d.taken,taken],[d.moves,moves]]:
		for v in kv[0]:
			kv[1][int(v)] = true
	for i in routes.size():
		var n = d.races.get(str(i),0)
		if (n is float or n is int) and n>0.0:
			records[str(i)] = minf(n,records.get(str(i),1e8))
	if d.get("skin") is float:
		skin = clampi(int(d.skin),0,3)
	hat = d.get("hat",false) == true
	if local:
		quality = clampi(int(d.get("quality",quality)),0,2)
		sound = d.get("sound",true)
		day = clampi(int(d.get("day",0)),0,2)
	else:
		_update_trim()
		save()
	return true

func transfer(load_file:bool):
	var box := FileDialog.new()
	box.use_native_dialog = true
	box.access = FileDialog.ACCESS_FILESYSTEM
	box.file_mode = FileDialog.FILE_MODE_OPEN_FILE if load_file else FileDialog.FILE_MODE_SAVE_FILE
	box.filters = PackedStringArray(["*.json ; 唐小天存档"])
	box.title = "合并存档" if load_file else "导出存档"
	box.current_dir = OS.get_system_dir(OS.SYSTEM_DIR_DOCUMENTS)
	if not load_file:
		box.current_file = "唐小天漫游西工大-存档.json"
	add_child(box)
	box.file_selected.connect(func(path):
		var ok = restore(path) if load_file else save(path)
		pop(("进度已合并" if load_file else "存档已导出") if ok else "文件无效或路径无法写入")
		box.queue_free()
	)
	box.canceled.connect(box.queue_free)
	box.popup_centered_ratio(0.72)

func pop(text:String,seconds:=2.4):
	notice = text
	ttl = seconds
	if hud:
		hud.queue_redraw()

func _fx(cue:String):
	if sound:
		effects.beep(cue)

func warp_to(index:int):
	warp(stops[clampi(index,0,stops.size()-1)])

func warp(s):
	close_panel()
	race = -1
	target = {}
	view = -1
	flying = false
	dance = false
	photo = false
	ttl = 0.0
	sprint = false
	velocity = Vector3.ZERO
	yaw = s.get("yaw",-PI/2)
	var at_apron := int(s.get("id",-1)) == 58
	pitch = (-0.17 if at_apron else -0.03) if first else (0.146 if at_apron else 0.242)
	facing = -yaw + 0.122
	distance = Body.FOLLOW_DISTANCE
	floor_y = height(s.x,s.z)
	p = Vector3(s.x,floor_y,s.z)
	camera_lift = 0
	cam.fov = 54
	_step(0)
	_camera(0)
	hud.queue_redraw()

func close_panel():
	panel = ""
	hud.reset_input()
	hud.redraw_panel()

func menu(label:String):
	if panel == label:
		close_panel()
		return
	hud.reset_input()
	panel = label
	hud.setup_panel()
	hud.redraw_panel()

func go_back():
	if panel!="":
		close_panel()
	elif view>=0:
		view = -1
		cam.fov = 54
		hud.reset_input()
		_step(0)
		_camera(0)
	elif photo:
		photo = false
		hud.reset_input()
	else:
		menu("config")
	hud.queue_redraw()

func jet():
	flying = not flying
	lift_target = minf(p.y+13,245) if flying else 0
	velocity.y = 0
	dance = false
	if flying:
		_fx("jet")
		pop("喷气背包启动" if mobile else "喷气背包启动　空格上升　C 下降")
	hud.queue_redraw()

func jump():
	if not flying and p.y-floor_y<0.18:
		velocity.y = 19.0
		dance = false
		_fx("jump")

func groove():
	if flying:
		pop("先降落，再来一段鬼畜舞")
		return
	if first:
		change_view()
	dance = not dance
	if dance:
		_fx("dance")
		if flat(stops[place])<29 and not moves.has(place):
			moves[place] = true
			save()
			pop(stops[place].n+"　舞蹈打卡")
		else:
			pop(["瓜大瓜大，重力放假！","早八可以迟到，起飞必须准点！","我的绩点正在滑翔。"].pick_random())

func change_view():
	first = not first
	var at_apron := stops.size() > 58 and flat(stops[58]) < 8.0 and not flying
	pitch = (-0.17 if at_apron else -0.04) if first else (0.146 if at_apron else 0.242)
	pop("第一人称" if first else "第三人称",1.2)

func photo_mode():
	photo = not photo
	if photo:
		facing = -yaw
	hud.reset_input()
	hud.queue_redraw()

func snap():
	if taking_photo:
		return
	taking_photo = true
	hud.hide()
	await RenderingServer.frame_post_draw
	var shot = get_viewport().get_texture().get_image()
	var file = "Tang-"+Time.get_datetime_string_from_system().replace(":","-")+".png"
	var path = OS.get_system_dir(OS.SYSTEM_DIR_PICTURES).path_join(file)
	var ok = shot.save_png(path) if not mobile else ERR_UNAVAILABLE
	if ok!=OK:
		DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path("user://photos"))
		path = "user://photos/"+file
		ok = shot.save_png(path)
	hud.show()
	taking_photo = false
	if ok==OK:
		_fx("pick")
		pop("已保存在游戏相册" if path.begins_with("user:") else "已保存到图片文件夹")
	else:
		pop("保存失败，请检查存储空间")


func show_view(index:int):
	close_panel()
	photo = false
	view = posmod(index,views.size())
	var v = views[view]
	cam.position = Vector3(v[1],v[2],v[3])
	var delta := Vector3(v[4],v[5],v[6])-cam.position
	view_yaw = atan2(delta.x,-delta.z)
	view_pitch = -asin(clampf(delta.normalized().y,-1,1))
	cam.rotation = Vector3(-view_pitch,-view_yaw,0)
	cam.fov = float(v[8]) if v.size()>8 and v[8]!=null else 54.0
	actor.hide()
	effects.hide()
	ttl = 0.0
	hud.queue_redraw()

func enter_view():
	if view<0:
		return
	for room in ROOMS:
		if view==int(room[0]):
			warp({"x":room[1],"z":room[2],"yaw":view_yaw})
			return
	var src := cam.position
	if view==169:
		src = Vector3(1004.9,1.3,1077.4)
	if src.y<25.0 or view>=130:
		for j in 24:
			var count := 1 if j==0 else 16
			for k in count:
				var test := Vector2(src.x,src.z)+Vector2.from_angle(TAU*k/16.0)*float(j)*1.2
				if can_land(test):
					warp({"x":test.x,"z":test.y,"yaw":view_yaw})
					distance = Body.ENTRY_DISTANCE
					facing = PI - yaw
					return
	warp_to(int(views[view][7]))

func custom_warp(s):
	var here := Vector2(s.x,s.z)
	for j in 48:
		var count := 1 if j==0 else 26
		for k in count:
			var test := here+Vector2.from_angle(TAU*k/26.0)*float(j)*1.5
			if can_land(test):
				warp({"x":test.x,"z":test.y,"yaw":yaw})
				return
	pop("附近没有落脚点，请重选")

func begin_race(index:int):
	var track = routes[index]
	var start = track.route[0]
	var next = track.route[1]
	var dir := Vector2(next[0]-start[0],next[2]-start[2]).normalized()
	warp({"x":start[0]-dir.x*18,"z":start[2]-dir.y*18,"yaw":atan2(dir.x,-dir.y)})
	flying = track.fly
	p.y = start[1] if flying else floor_y
	pitch = 0.178 if flying else 0.23
	facing = PI-yaw
	race = index
	ring = 0
	elapsed = 0
	lift_target = 0
	pop("出发！顺次穿过金环")

func _race_step(dt:float):
	elapsed += dt
	var route = routes[race].route
	var r = route[ring]
	if Vector3(p.x,p.y+Body.AIM_HEIGHT,p.z).distance_to(Vector3(r[0],r[1],r[2])) < (12 if routes[race].fly else 7):
		ring += 1
		_fx("pick")
		if ring>=route.size():
			records[str(race)] = minf(elapsed,records.get(str(race),1e8))
			pop("完成挑战　%.1f 秒　个人最佳 %.1f 秒" % [elapsed,records[str(race)]],4)
			race = -1
			save()

func _landmarks():
	var best := INF
	var dirty := false
	for i in stops.size():
		var s = stops[i]
		var d2 := Vector2(s.x-p.x,s.z-p.z).length_squared()
		if d2<best:
			best = d2
			place = i
		if d2<676 and p.y<55 and not seen.has(i):
			seen[i] = true
			pop("新地标　"+s.n if seen.size()<stops.size() else "已走遍长安校区！")
			_fx("pick")
			dirty = true
	for i in items.size():
		var s = items[i]
		if not taken.has(i) and absf(p.y+Body.AIM_HEIGHT-s.y)<4.22 and flat(s)<4.09:
			taken[i] = true
			_fx("pick")
			if taken.size()==items.size():
				pop("三航收藏家　纪念章已集齐")
			elif taken.size()==1 or taken.size()%10==0:
				pop("获得三航纪念章　%d / %d" % [taken.size(),items.size()])
			dirty = true
	if dirty:
		save()
	if not target.is_empty() and flat(target)<14:
		pop("已到达　"+target.n)
		target = {}
		_fx("pick")
	near_room = -1
	if not flying and race<0 and p.y<1:
		for room in ROOMS:
			if Vector2(p.x-room[1],p.z-room[2]).length()<21:
				near_room = room[0]

func locate() -> String:
	if pool(p.x,p.z):
		return "室外游泳池"
	# A nearby landmark may be across the road from this courtyard.
	if p.z<657:
		for area in place_areas:
			if p.x>=area[1] and p.z>=area[2] and p.x<=area[3] and p.z<=area[4]:
				return area[0]
	if flat(stops[place])<127:
		return stops[place].n
	if swim:
		return "启真湖" if p.z<1800 else "启翔湖"
	if p.z<660:
		return "北区"
	if p.z<1460:
		return "教学区"
	return "海天苑" if p.z<1940 else "南区"

func _key(k) -> int:
	return int(Input.is_physical_key_pressed(k))

func _axes() -> Vector2:
	return (Vector2(_key(KEY_D)-_key(KEY_A),maxi(_key(KEY_W),_key(KEY_UP))-maxi(_key(KEY_S),_key(KEY_DOWN))) + joystick).limit_length()

func _vertical() -> int:
	return maxi(_key(KEY_SPACE),int(ascend)) - maxi(maxi(_key(KEY_C),_key(KEY_CTRL)),int(descend))

func _step(dt:float):
	clock += dt
	yaw += (_key(KEY_RIGHT)-_key(KEY_LEFT))*dt*2.27
	var axis := _axes()
	var fast := sprint or _key(KEY_SHIFT)==1
	swim = not flying and p.y<0.7 and wet(p.x,p.z)
	var speed := 9 if swim else (87 if fast else 43) if flying else (28 if fast else 14)
	var dir := Vector2(axis.x,-axis.y).rotated(yaw)
	var amount := 1.0-exp(-dt*(7.0 if flying else 14.0))
	velocity.x = lerpf(velocity.x,dir.x*speed,amount)
	velocity.z = lerpf(velocity.z,dir.y*speed,amount)
	if dir.length_squared()>0.003:
		dance = false
		facing = lerp_angle(facing,atan2(dir.x,dir.y),1-exp(-dt*17))
	elif dance:
		facing = lerp_angle(facing,-yaw,1-exp(-dt*16))
	if flying:
		var vertical := _vertical()
		if vertical!=0 or p.y>=lift_target-0.28:
			lift_target = 0
		var target_v := float(vertical)*(44 if fast else 25) if vertical!=0 else clampf((lift_target-p.y)*4,0,18)
		velocity.y = lerpf(velocity.y,target_v,1-exp(-9*dt))
	else:
		velocity.y = maxf(velocity.y-dt*44,-51)
	# Never skip a whole stair tread during a slow frame or a sprint.
	var stride := .8 if flying or p.y>floor_y+.34 else .279
	var n := maxi(1,ceili(dt*velocity.abs()[velocity.abs().max_axis_index()]/stride))
	for k in n:
		var next := p + velocity*dt/float(n)
		if inside(next.x,p.z) and clear_tree(next.x,p.z,p.y,true) and height(next.x,p.z,p.y+Body.HEADROOM)<p.y+0.25:
			p.x = next.x
		if inside(p.x,next.z) and clear_tree(p.x,next.z,p.y,true) and height(p.x,next.z,p.y+Body.HEADROOM)<p.y+0.25:
			p.z = next.z
		floor_y = height(p.x,p.z,p.y+Body.HEADROOM)
		if next.y>p.y:
			for w in _walls(p.x,p.z):
				if w.lo>0 and _overlaps(w,p.x,p.z) and p.y+Body.HEADROOM<=w.lo+0.0001 and next.y+Body.HEADROOM>w.lo:
					next.y = w.lo-Body.HEADROOM-.005
					velocity.y = 0
		if next.y<=floor_y:
			next.y = floor_y
			velocity.y = 0
		p.y = minf(next.y,245)
	if race>=0:
		_race_step(dt)
	_landmarks()
	effects.show()
	_animation(minf(1.0,Vector2(velocity.x,velocity.z).length()/(52.0 if flying else 25.0)),dt)

func _camera(dt:float):
	if first:
		actor.hide()
		cam.position = p + Vector3(0,Body.CAMERA_EYE+0.028*minf(1,velocity.length()/15)*sin(clock*13.4),0)
		cam.rotation = Vector3(-pitch,-yaw,0)
		return
	camera_lift = lerpf(camera_lift,float(flying),1-exp(-dt*5))
	var e := clampf(pitch+camera_lift*0.28,-0.16,1.54)
	var d := distance*(1+0.46*camera_lift)
	var dir := Vector3(-sin(yaw)*cos(e),sin(e),cos(yaw)*cos(e))
	var center := p + Vector3(0,Body.AIM_HEIGHT,0)
	var i := 0.43
	while i<d:
		var pos := center+dir*i
		if pos.y<0.46 or height(pos.x,pos.z,pos.y)>pos.y:
			d = maxf(0.46,i-0.4)
			break
		i += 0.37 if i<22 else 0.9
	actor.visible = d>.97
	cam.position = center + dir*d
	cam.rotation = Vector3(-e+(0.046 if photo else 0.157)*clampf(d/8,0,1),-yaw,0)

func _free_view(dt:float):
	if view in [162,163]:
		return
	var axis := _axes()
	var speed := 58 if sprint or _key(KEY_SHIFT) else 11
	cam.rotation = Vector3(-view_pitch,-view_yaw,0)
	var dir := -cam.basis.z*axis.y + cam.basis.x*axis.x + Vector3.UP*_vertical()
	if dir.length_squared()>0:
		cam.position += dir*speed*dt
		cam.position = cam.position.clamp(Vector3(241,0.64,72),Vector3(1970,352,3050))

func rotate_view(delta:Vector2):
	var scale := 720.0/maxf(hud.size.y,360)
	if view>=0:
		if view not in [162,163]:
			view_yaw += delta.x*cam.fov*0.019/720*scale
			view_pitch = clampf(view_pitch+delta.y*cam.fov*0.019/720*scale,-1.55,1.55)
	elif panel=="":
		yaw += delta.x*0.0056*scale
		pitch = clampf(pitch+delta.y*0.0044*scale,-1.42 if first else -0.156,1.439)

func zoom(delta:float):
	if view>=0:
		cam.fov = clampf(cam.fov*exp(delta*0.105),10,104)
	else:
		distance = clampf(distance*exp(delta*0.105),2.36 if photo else 4.28,107 if flying else 39)

func _process(delta:float):
	if not initialized:
		return
	var dt := minf(0.1,delta)
	if panel=="":
		if view>=0:
			_free_view(dt)
		else:
			_step(dt)
			_camera(dt)
	ttl = maxf(0,ttl-delta)
	hud_time += delta
	if hud_time>=0.071:
		hud_time = 0
		hud.queue_redraw()

func _notification(what:int):
	if not initialized:
		return
	if what==NOTIFICATION_WM_GO_BACK_REQUEST:
		go_back()
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT or what==NOTIFICATION_APPLICATION_PAUSED:
		hud.reset_input()
		save()
