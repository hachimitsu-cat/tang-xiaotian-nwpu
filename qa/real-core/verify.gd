# Exercise the same physics, save/restore and warps as the exported application.
# Only run with the isolated APPDATA directory set by verify.ps1.
extends SceneTree
var campus
var player
var failing := []
var stats:Dictionary = {}
var total := 0

func _initialize():
	call_deferred("verify")

func check(ok:bool,what:String):
	total+=1
	if not ok:
		failing.append(what)
		if failing.size()<22: print("FAIL ",what)

func walk(tag:String,a:Vector2,b:Vector2,sprinting:bool=false,hz:int=60,turn_back:bool=false):
	var forward:Vector2=a.direction_to(b)
	var length:float=a.distance_to(b)
	if turn_back:
		# Same landing as ascent. A fresh warp here correctly goes under the stairs.
		player.yaw=atan2(forward.x,-forward.y)
		player.velocity=Vector3.ZERO
	else:
		player.warp({"x":a.x,"z":a.y,"yaw":atan2(forward.x,-forward.y)})
	player.sprint=sprinting
	player.joystick=Vector2(0,1)
	var before:float=player.p.y
	var reached:=false
	var was_wet:=false
	var rise:=0.0
	for i in range(ceili((length/(28.0 if sprinting else 14.0)+.5)*hz)):
		player._step(1./hz)
		if player.swim: was_wet=true
		rise=maxf(rise,absf(player.p.y-before))
		before=player.p.y
		if (Vector2(player.p.x,player.p.z)-a).dot(forward)>length-.2:
			reached=true
			break
	player.joystick=Vector2.ZERO
	var pos=Vector2(player.p.x,player.p.z)
	check(reached and not was_wet and rise<(.25*ceili((28. if sprinting else 14.)/hz/.279)+.009) and pos.distance_to(b)<maxf(.67,28./hz+.2),tag+" end="+str(pos)+" wet="+str(was_wet)+" maxStep="+str(rise))
	stats[tag]=[snappedf(pos.x,.01),snappedf(pos.y,.01),snappedf(rise,.001)]

func verify():
	if not OS.get_environment("TANG_QA_ROOT") in ProjectSettings.globalize_path("user://").replace("\\","/") or OS.get_environment("TANG_QA_ROOT").is_empty():
		printerr("Refusing to touch the real save")
		quit(4)
		return
	campus=load(ProjectSettings.get_setting("application/run/main_scene")).instantiate()
	root.add_child(campus)
	player=campus.player
	player.testing=true
	player.sound=false
	player.seen.clear()
	player.taken.clear()
	player.moves.clear()
	player.records.clear()
	player.set_process(false)
	player.first=false
	for i in player.stops.size():
		var s=player.stops[i]
		check(player.can_land(Vector2(s.x,s.z)),"stop "+str(i)+" "+s.n)
		player.warp_to(i)
		player._step(.016)
		check(player.seen.has(i) and player.p.y<2,"stamp "+str(i))
		player.groove()
		check(player.dance and player.moves.has(i),"dance "+str(i))
	stats["marks"]=player.seen.size()
	stats["dances"]=player.moves.size()
	for i in player.items.size():
		var medal=player.items[i]
		check(player.can_land(Vector2(medal.x,medal.z)),"medal "+str(i)+" "+str(medal))
		player.warp(medal)
		player._step(.016)
		check(player.taken.has(i),"take "+str(i))
	stats["medals"]=player.taken.size()
	var walked:=0
	var anchors:=0
	for i in player.views.size():
		player.show_view(i)
		var pos=player.cam.position
		var v=player.views[i]
		check(player.view==i and is_finite(player.cam.fov) and player.cam.fov>1,"camera "+str(i+1))
		var walkable:bool=pos.y<25.0 or i>=130
		player.enter_view()
		var at=Vector2(player.p.x,player.p.z)
		check(player.view==-1 and player.can_land(at),"walk landing "+str(i+1)+" "+str(at))
		if walkable:
			walked+=1
			check(at.distance_to(Vector2(pos.x,pos.z))<32.,"walk offset "+str(i+1)+" to "+str(at))
		else:
			anchors+=1
			var stop=player.stops[int(v[7])]
			check(at.distance_to(Vector2(stop.x,stop.z))<.25,"aerial anchored "+str(i+1))
		if i==162 or i==163:check(player.near_room==i,"hall "+str(i+1))
	stats["views"]=player.views.size()
	stats["local_landings"]=walked
	stats["linked_landings"]=anchors
	for i in player.routes.size():
		player.begin_race(i)
		var route=player.routes[i].route
		var prev=player.p
		for j in route.size():
			var ring=route[j]
			var goal=Vector3(ring[0],ring[1]-player.Body.AIM_HEIGHT,ring[2])
			var n=ceili(prev.distance_to(goal)/.38)
			var valid:=true
			for k in range(1,n+1):
				var pos=prev.lerp(goal,float(k)/n)
				if not player.inside(pos.x,pos.z) or not player.clear_tree(pos.x,pos.z,pos.y) or player.height(pos.x,pos.z,pos.y+player.Body.HEADROOM)>pos.y+.217:
					valid=false
					break
			check(valid,"route "+str(i)+" leg "+str(j))
			player.p=goal
			prev=goal
			if player.race>=0:player._race_step(1.0)
		check(player.race<0 and player.records.has(str(i)),"race finish "+str(i))
	stats["races"]=player.records.size()
	check(absf(player.stops[12].yaw-PI*.5)<.001,"west facade facing B")
	for row in [[306,"星天苑 G 座"],[307,"星天苑 G 座"],[308,"星天苑 G 座"],[298,"星天苑 B 座"],[313,"星天苑 A 座"],[229,"星天苑南餐厅"],[309,"星天苑南餐厅"]]:
		player.show_view(row[0]-1)
		player.enter_view()
		check(player.locate()==row[1],"arrival label "+str(row[0])+" "+player.locate())
	for hz in [15,30,60,120]:
		walk("g_up_"+str(hz),Vector2(784.92,272),Vector2(834.2,272),true,hz)
		check(absf(player.p.y-1.19)<.01,"G entrance level "+str(hz))
		walk("g_down_"+str(hz),Vector2(834.2,272),Vector2(784.92,272),true,hz)
		walk("stair_up_"+str(hz),Vector2(724.59,583.),Vector2(724.59,608.8),false,hz)
		check(absf(player.p.y-5.355)<.01,"dining landing "+str(hz))
		walk("stair_down_"+str(hz),Vector2(724.59,608.8),Vector2(724.59,583.),false,hz,true)
		check(player.p.y<.21,"dining base "+str(hz))
	for xy in [[785.8,.189],[808.19,.6895],[831.7,1.19],[834.2,1.19]]:
		check(absf(player.height(xy[0],272)-xy[1])<.003,"slope "+str(xy))
	walk("canteen_entry",Vector2(699.1,603.2),Vector2(726.92,603.2))
	for leg in [
		["ht4_gate",Vector2(510.56,2052),Vector2(479.42,2052)],
		["lab2_west",Vector2(703,1473),Vector2(785,1473)],
		["lab2_walk_s",Vector2(780,1506.95),Vector2(872,1506.95)],
		["lab2_walk_n",Vector2(780,1439.05),Vector2(872,1439.05)],
		["lab2_portal",Vector2(947,1473),Vector2(864,1473)],
		["lab2_stop_a",Vector2(939,1460),Vector2(924,1460)],
		["lab2_stop_b",Vector2(924,1460),Vector2(924,1473)],
		["lab2_passage_n",Vector2(827.9,1387),Vector2(827.9,1439.05)],
		["lab2_passage_s",Vector2(827.9,1547),Vector2(827.9,1509)]
	]:
		walk(leg[0],leg[1],leg[2])
		walk(leg[0]+"_back",leg[2],leg[1])
	walk("bridge_west",Vector2(1128.5,897.375),Vector2(1098,903.61))
	walk("bridge_east",Vector2(1098,903.61),Vector2(1128.5,897.375))
	walk("mechanics",Vector2(1296,968.516),Vector2(1319,968.516))
	walk("automation",Vector2(1577,1487),Vector2(1450.,1487))
	walk("gym_east",Vector2(1595,523),Vector2(1573,523))
	walk("gym_south",Vector2(1531,613),Vector2(1531,583))
	walk("gym_west",Vector2(1453,523),Vector2(1478,523))
	walk("gym_back",Vector2(1505,457.825),Vector2(1486,457.825))
	for hz in [15,30,60,120]:
		walk("sprint"+str(hz),Vector2(1595,523),Vector2(1573,523),true,hz)
		check(player.p.y>=9.1,"sprint to first landing "+str(hz))
	walk("lab_2",Vector2(936,1473),Vector2(864,1473))
	walk("lab_arch",Vector2(827.9,1547),Vector2(827.9,1509))
	walk("east_class",Vector2(1415,813.24),Vector2(1360.32,813.24))
	walk("digital",Vector2(872,745.56),Vector2(840.671,745.56))
	walk("dining",Vector2(708.17,305),Vector2(708.17,282))
	walk("west_class",Vector2(900,968),Vector2(900,1015))
	walk("west_south",Vector2(897,1051),Vector2(897,1089))
	walk("east_gate_n",Vector2(1637,1161.2),Vector2(1587,1161.2))
	walk("east_gate_s",Vector2(1637,1279),Vector2(1587,1279))
	player.warp({"x":547.0,"z":1146.0,"yaw":0.0})
	player._step(.02)
	check(player.swim,"pool swim")
	player.warp_to(0)
	var yaw:float=player.yaw
	player.rotate_view(Vector2(70,0))
	player._camera(.05)
	check(player.yaw>yaw,"right drag")
	player.change_view()
	player._camera(0)
	check(absf((player.cam.position.y-player.p.y)*player.Body.METERS_PER_UNIT-1.62)<.002,"eye 1.62")
	player.change_view()
	check(absf(player.actor.scale.y*4.35006*.68-1.75)<.001,"game avatar height")
	check(player.actor.scale.is_equal_approx(Vector3.ONE*player.Body.MODEL_SCALE),"proportional scaling")
	player.jump()
	for i in 15:player._step(1./60.)
	check(player.p.y>2.0,"jump")
	for i in 60:player._step(1./60.)
	check(absf(player.p.y-player.floor_y)<.01,"land")
	player.jet()
	for i in 90:player._step(1./60.)
	check(player.flying and player.p.y>10,"flight")
	for clip in ["Idle","Run","Dance","SantaIdle","JetFlight"]:
		check(player.player and player.player.has_animation(clip),"animation "+clip)
	player.testing=false
	player.hat=true
	player.skin=2
	var path="user://native-verification.json"
	check(player.save(path),"isolated test save")
	player.skin=0
	player.hat=false
	player.seen.clear()
	check(player.restore(path,true) and player.hat and player.skin==2 and player.seen.size()==player.stops.size(),"save roundtrip")
	player.testing=true
	stats["checks"]=total
	stats["failed"]=failing
	var file=FileAccess.open(OS.get_environment("TANG_QA_REPORT"),FileAccess.WRITE)
	file.store_string(JSON.stringify(stats,"  "))
	file.close()
	print("VERIFY ",total," checks / ",failing.size()," failures ",stats.get("local_landings")," local walk starts")
	quit(0 if failing.is_empty() else 1)
