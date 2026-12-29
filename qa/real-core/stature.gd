# Same-level comparison rig. The additional character and annotations exist
# only in this QA scene. No change is made to the game or the user's save.
extends SceneTree
var stage
var g
var out=OS.get_environment("CAMPUS_SHOTS")

class Caption extends Control:
	var regular
	var bold
	var positions=[]
	func _draw():
		var scale_by=size.x/1920.
		draw_set_transform(Vector2.ZERO,0,Vector2.ONE*scale_by)
		var bg=Color("0d213ecf")
		var gold=Color("ffdc93")
		var typeface=Color("eff6ff")
		var style=StyleBoxFlat.new()
		style.bg_color=bg
		style.set_corner_radius_all(14)
		draw_style_box(style,Rect2(43,38,361,60))
		draw_rect(Rect2(65,54,5,27),gold)
		draw_string(bold,Vector2(87,78),"东门广场    /    角色身高校准",HORIZONTAL_ALIGNMENT_LEFT,-1,24,typeface)
		for i in 3:
			var a=positions[i]/scale_by
			var w=[240,240,210][i]
			style=StyleBoxFlat.new()
			style.bg_color=bg if i!=1 else Color("104b51ee")
			style.set_corner_radius_all(14)
			var y=921
			draw_style_box(style,Rect2(a.x-w*.5,y,w,77))
			draw_string(bold,Vector2(a.x-w*.5,y+49),["原身高  2.96 m","现身高  1.75 m","游戏中的学生"][i],HORIZONTAL_ALIGNMENT_CENTER,w,26,gold if i==1 else typeface)

func _initialize():
	call_deferred("study")

func measure(figure):
	var bottom=INF
	var top=-INF
	for part in figure.find_children("*","MeshInstance3D",true,false):
		if not part.mesh or not part.is_visible_in_tree():continue
		var xf:Transform3D=part.global_transform
		for n in part.mesh.get_surface_count():
			var positions=part.mesh.surface_get_arrays(n)[Mesh.ARRAY_VERTEX]
			for vertex in positions:
				var y=(xf*vertex).y
				bottom=minf(bottom,y)
				top=maxf(top,y)
	return Vector2(bottom,top)
func study():
	if out=="" or not "native-tools/qa-home" in ProjectSettings.globalize_path("user://").replace("\\","/"):
		quit(3)
		return
	stage=load(ProjectSettings.get_setting("application/run/main_scene")).instantiate()
	root.add_child(stage)
	g=stage.player
	g.testing=true
	g.sound=false
	g.set_process(false)
	g.hud.hide()
	g.warp_to(0)
	stage.set_quality(2)
	# Independent copies of the same baked Idle channels in the same light.
	var point=Vector3(1633.,stage.ground(1633.,1220.),1220.)
	var a=point+Vector3(0,0,2.62)
	var b=point+Vector3(0,0,-.361)
	var c=point+Vector3(0,0,-2.64)
	g.p=b
	g.facing=PI*.5-.153
	g._animation(0,0)
	g.actor.show()
	g.hat_node.hide()
	g.player.play("Idle",0.)
	g.player.seek(0.,true)
	var info=[]
	for i in 21:
		g.player.seek(i*g.player.current_animation_length/21.,true)
		var bounds=measure(g.actor)
		info.append([float(bounds.y-bounds.x)*.68,(bounds.x-point.y)*.68])
	var avg=0.
	var foot=0.
	for row in info:avg+=row[0]/21.;foot+=row[1]/21.
	print("NATIVE_HEIGHT_MEAN ",avg," BARE_SOLE_OFFSET ",foot,"m samples ",info.size()," scale ",g.actor.scale)
	var fp=FileAccess.open(out.path_join("stature.json"),FileAccess.WRITE)
	fp.store_string(JSON.stringify({"height":avg,"mean_foot":foot,"scale":g.actor.scale.y,"samples":info},"  "))
	fp.close()
	var former=load("res://play/tang.glb").instantiate()
	stage.add_child(former)
	var old_anim=former.find_child("*AnimationPlayer*",true,false)
	old_anim.callback_mode_process=AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
	old_anim.play("Idle",0.)
	old_anim.seek(.342,true)
	former.find_child("SantaHat",true,false).hide()
	former.position=a+Vector3.UP*.00851
	former.rotation.y=PI*.5-.153
	for m in former.find_children("*","MeshInstance3D",true,false):
		if m.mesh==null:continue
		var mat=m.get_active_material(0)
		if mat is StandardMaterial3D and mat.resource_name.begins_with("FlightTrim"):m.set_surface_override_material(0,g.trim)
	g.player.seek(.342,true)
	g.effects.hide()
	var life
	for child in g.get_children():
		if child.get_script() and child.get_script().resource_path=="res://play/life.gd":
			life=child
			life.set_process(false)
			for m in life.batches:m.visible_instance_count=0
			life.draws[2]=0
			life._place(2,c,PI*.5+.178,1.,0.,0.)
			life.batches[2].visible_instance_count=1
	g.cam.position=point+Vector3(10.,2.28,0)
	g.cam.look_at(point+Vector3.UP*2.12)
	g.cam.fov=33.2
	var panel=Caption.new()
	panel.regular=g.hud.font
	panel.bold=g.hud.bold
	for pos in [a,b,c]:panel.positions.append(g.cam.unproject_position(pos))
	root.add_child(panel)
	panel.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	for i in 24:await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_jpg(out.path_join("comparison.jpg"),.974)
	panel.hide()
	former.hide()
	g.effects.show()
	g.player.seek(.342,true)
	g.cam.position=point+Vector3(6.2,1.96,1.99)
	g.cam.look_at(point+Vector3(0,1.56,-1.54))
	g.cam.fov=36.5
	for i in 14:await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_jpg(out.path_join("walk.jpg"),.974)
	g.actor.rotation.y+=PI
	if life:
		life.draws[2]=0
		life._place(2,c,PI*1.5+.178,1.,0.,0.)
		life.batches[2].visible_instance_count=1
	g.cam.position=point+Vector3(7.2,2.6,-.41)
	g.cam.look_at(point+Vector3(0,1.35,-1.52))
	g.cam.fov=33.6
	for i in 18:await process_frame
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_jpg(out.path_join("back.jpg"),.974)
	print("HEIGHT_OK")
	quit(0 if absf(avg-1.75)<.005 and absf(foot)<.004 else 1)
