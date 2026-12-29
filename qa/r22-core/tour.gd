# Native 1080p verification reel, no pre-rendered backplates.
extends SceneTree
var stage
var g
var out=OS.get_environment("CAMPUS_SHOTS")
class Caption extends Control:
	var bold
	var title := ""
	var subtitle := ""
	var number := 0
	func _draw():
		var s=size.x/1920.
		draw_set_transform(Vector2.ZERO,0,Vector2.ONE*s)
		var ice=Color("f4faff")
		var gold=Color("ffdc90")
		var style=StyleBoxFlat.new()
		style.bg_color=Color("092033d9")
		style.set_corner_radius_all(15)
		var w=maxf(bold.get_string_size(title,HORIZONTAL_ALIGNMENT_LEFT,-1,33).x,bold.get_string_size(subtitle,HORIZONTAL_ALIGNMENT_LEFT,-1,22).x)
		draw_style_box(style,Rect2(54,884,w+150,121))
		draw_string(bold,Vector2(82,959),"%02d"%number,HORIZONTAL_ALIGNMENT_LEFT,61,39,gold)
		draw_rect(Rect2(149,914,2,64),Color("ffdc9080"))
		draw_string(bold,Vector2(176,941),title,HORIZONTAL_ALIGNMENT_LEFT,-1,33,ice)
		draw_string(bold,Vector2(176,978),subtitle,HORIZONTAL_ALIGNMENT_LEFT,-1,22,gold)
func _initialize():
	call_deferred("study")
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

	var panel=Caption.new()
	panel.bold=g.hud.bold
	root.add_child(panel)
	panel.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var scenes=[
		[310,180,"星南餐厅  /  朝西","左侧为星天苑 B 座，右侧为餐厅",Vector3(4.,-6.,-6.)],
		[309,180,"弧窗和外梯","西立面  ·  一层超市与二层入口",Vector3(1.,-.72,5.09)],
		[0,270,"从广场上楼","两段外梯  ·  途经休息平台",Vector2(724.59,581.17),Vector2(724.59,608.37),6.05,.173],
		[311,150,"星天苑 G 座","两翼错层与连楼  ·  高差为估算",Vector3(7.,-5.,-6.)],
		[0,360,"从路边走到 G 座","入口缓坡  ·  坡长和坡度待现场核实",Vector2(785.37,272.),Vector2(832.18,272.),7.88,.176],
		[299,150,"北区  /  云天苑","C 座南翼  ·  梯窗与阳台",Vector3(2.59,1.22,-.36)],
		[305,150,"2 号实验楼","天井透空构架  ·  按方案图推定",Vector3(-1.09,1.61,-.93)],
		[312,150,"航宇北组团","东侧入口与折角  ·  局部可辨，背面估算",Vector3(-4.,2.,5.)],
		[301,150,"海天苑四期","工地局部模拟  ·  施工状态为推定",Vector3(-6.31,-4.7,3.56)]]
	var total=0
	for c in scenes:total+=c[1]
	for i in 28:await process_frame
	var preview = "--preview" in OS.get_cmdline_user_args()
	var path=out.path_join("gameplay.mp4")
	var stream={}
	var ffmpeg=OS.get_environment("FILM_FFMPEG")
	if not preview:
		stream=OS.execute_with_pipe(ffmpeg,["-hide_banner","-loglevel","error","-y","-f","rawvideo","-pixel_format","rgba","-video_size","1920x1080","-framerate","60","-i","pipe:0","-an","-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-c:v","libx264","-preset","medium","-crf","18","-maxrate","22M","-bufsize","30M","-g","60","-frames:v",str(total),"-movflags","+faststart",path])
		if stream.is_empty():
			quit(1)
			return

	var frame=0
	g.set_process_input(false)
	for chapter in scenes.size():
		var c=scenes[chapter]
		var count:int=c[1]
		var dist=0.
		var dir=Vector2.ZERO
		var base=Vector2.ZERO
		var start=Vector3.ZERO
		var target=Vector3.ZERO
		panel.title=c[2]
		panel.subtitle=c[3]
		panel.number=chapter+1
		panel.queue_redraw()
		if c[0]>0:
			g.show_view(c[0]-1)
			start=g.cam.position
			var v=g.views[c[0]-1]
			target=Vector3(v[4],v[5],v[6])
		else:
			base=c[4]
			dist=base.distance_to(c[5])
			dir=base.direction_to(c[5])
			g.warp({"x":base.x,"z":base.y,"yaw":atan2(dir.x,-dir.y)})
			g.facing=atan2(dir.x,dir.y)
			g.distance=c[6]
			g.pitch=c[7]
			g.first=false
			g.joystick=Vector2.ZERO
			g._step(1./60.)
			g._camera(1./60.)
		g.hud.hide()
		for i in 22:await RenderingServer.frame_post_draw
		for k in count:
			if c[0]>0:
				var u=(.5-.5*cos(PI*k/(count-1.)))
				g.cam.position=start+c[4]*(u-.5)
				g.cam.look_at(target)
			else:
				var t=k/60.
				var duration=count/60.
				var stim=smoothstep(.14,.42,t)*(1.-smoothstep(duration-.7,duration-.38,t))
				g.joystick=Vector2(0,stim*dist/(14.*(duration-.82)))
				g._step(1./60.)
				g._camera(1./60.)
			frame+=1
			if not preview or k%30==0 or k==count-1:
				if preview:
					for warm in 3:await RenderingServer.frame_post_draw
				await RenderingServer.frame_post_draw
				var shot=root.get_texture().get_image()
				if preview:
					shot.save_jpg(out.path_join("view%d.jpg"%frame),.94)
				else:
					if shot.get_format()!=Image.FORMAT_RGBA8:shot.convert(Image.FORMAT_RGBA8)
					if shot.get_width()!=1920 or shot.get_height()!=1080 or not stream.stdio.store_buffer(shot.get_data()):
						push_error("pipe error")
						quit(4)
						return
		print("motion chapter ",chapter," position ",g.p," travel ",(Vector2(g.p.x,g.p.z)-base).dot(dir)," goal ",dist)
	if not preview:
		stream.stdio.close()
		for i in 1500:
			if not OS.is_process_running(stream.pid):break
			OS.delay_msec(5)
	print("READY frames ",frame)
	await process_frame
	quit(0)
