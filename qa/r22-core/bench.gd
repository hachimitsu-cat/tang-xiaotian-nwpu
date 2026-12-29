# Full scene in real time, rendered to screen. No frame capture or video writer.
extends SceneTree

func _initialize():
	call_deferred("bench")

func bench():
	var out=OS.get_environment("CAMPUS_SHOTS")
	if out=="" or not "native-tools/qa-home" in ProjectSettings.globalize_path("user://").replace("\\","/"):
		quit(3)
		return
	var stage=load(ProjectSettings.get_setting("application/run/main_scene")).instantiate()
	root.add_child(stage)
	var g=stage.player
	stage.set_quality(2)
	g.testing=true
	g.sound=false
	g.first=false
	g.set_process(false)
	g.set_process_input(false)
	var report=[]
	for r in [
		["G",Vector2(785.37,272.),Vector2(833.11,272.),.65,7.88,.176],
		["stair",Vector2(724.59,581.17),Vector2(724.59,608.37),.45,6.05,.173],
		["Lab2",Vector2(947.,1473.),Vector2(864.,1473.),1.,7.8,.196]]:
		var p:Vector2=r[1]
		var dir=p.direction_to(r[2])
		g.warp({"x":p.x,"z":p.y,"yaw":atan2(dir.x,-dir.y)})
		g.facing=atan2(dir.x,dir.y)
		g.distance=r[4]
		g.pitch=r[5]
		g.joystick=Vector2.ZERO
		g._step(.01)
		g._camera(.01)
		for warm in 48:await process_frame
		var dt=.0083
		var spans=[]
		var t0=Time.get_ticks_usec()
		var prev=t0
		var scales=[]
		g.joystick=Vector2(0,r[3])
		var length=p.distance_to(r[2])
		while prev-t0<15000000 and (Vector2(g.p.x,g.p.z)-p).dot(dir)<length-.26:
			g._step(minf(dt,.1))
			g._camera(minf(dt,.1))
			await process_frame
			var t=Time.get_ticks_usec()
			dt=float(t-prev)*.000001
			spans.append((t-prev)*.001)
			scales.append(root.scaling_3d_scale)
			prev=t
		var error=Vector2(g.p.x,g.p.z).distance_to(r[2])
		if error>1.5 or spans.is_empty():
			printerr("Walk failed ",r[0]," ",g.p)
			quit(1)
			return
		spans.sort()
		var n=spans.size()
		var stat={"area":r[0],"frames":n,"seconds":snappedf((prev-t0)*.000001,.001),"fps":snappedf(n*1e6/(prev-t0),.1),"p95":snappedf(spans[int(n*.95)],.01),"p99":snappedf(spans[int(n*.99)],.01),"max_ms":snappedf(spans[-1],.01),"min_scale":scales.min(),"end_distance":snappedf(error,.01),"display":[root.size.x,root.size.y]}
		print("WALK_TEST ",stat)
		report.append(stat)
	var f=FileAccess.open(out.path_join("motion.json"),FileAccess.WRITE)
	f.store_string(JSON.stringify(report,"  "))
	f.close()
	quit(0)
