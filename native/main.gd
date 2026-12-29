extends Node3D
const DIRS := [Vector3(.96,1.22,1.14),Vector3(-.97,.213,.269),Vector3(-.87,.439,-.312)]
var sun=DirectionalLight3D.new()
var env=Environment.new()
var panorama=PanoramaSkyMaterial.new()
var city
var nature
var castings
var player
var elevation:PackedByteArray
var quality=1
var day=0
var small:=OS.has_feature("mobile") or "--touch" in OS.get_cmdline_user_args()
var previous_size:=Vector2i.ZERO
var scale_bias:=1.
var duration:=0.
var samples:=0
var streak:=0
var desktop:=RenderingServer.get_current_rendering_method()=="forward_plus"
var test:=false
var args:=OS.get_cmdline_user_args()
var load_time:=Time.get_ticks_msec()

func _ready():
	test="--test" in args or "--lens" in args
	if not small: DisplayServer.window_set_min_size(Vector2i(820,495))
	Engine.max_fps=60 if small else 120
	if test and not "--cap" in args:
		Engine.max_fps=0
		DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	var we=WorldEnvironment.new()
	env.background_mode=Environment.BG_SKY
	env.sky=Sky.new()
	env.sky.radiance_size=Sky.RADIANCE_SIZE_128
	env.sky.sky_material=panorama
	env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
	env.reflected_light_source=Environment.REFLECTION_SOURCE_SKY
	env.fog_enabled=true
	env.fog_sky_affect=.105
	env.fog_sun_scatter=.031
	env.adjustment_enabled=true
	env.adjustment_contrast=1.153 if desktop else 1.044
	if desktop:
		env.tonemap_mode=Environment.TONE_MAPPER_FILMIC
		env.tonemap_exposure=1.013
		env.tonemap_white=2.56
		env.ssao_radius=2.1
		env.ssao_power=1.78
		env.ssao_intensity=2.42
		env.ssao_light_affect=.62
		env.ssr_max_steps=56
		env.ssr_depth_tolerance=.35
	env.adjustment_saturation=1.068
	we.environment=env
	add_child(we)
	sun.directional_shadow_mode=DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS if desktop else DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	sun.directional_shadow_split_1=.083 if desktop else .215
	sun.directional_shadow_split_2=.248
	sun.directional_shadow_split_3=.561
	sun.directional_shadow_blend_splits=true
	sun.shadow_bias=.047
	sun.shadow_normal_bias=.84
	sun.shadow_blur=1.21
	add_child(sun)
	elevation=FileAccess.get_file_as_bytes("res://data/elevation.bin")
	city=load("res://city.gd").new()
	add_child(city)
	castings=load("res://castings.gd").new()
	add_child(castings)
	nature=load("res://nature.gd").new()
	add_child(nature)
	player=load("res://play.gd").new()
	add_child(player)
	print("NATIVE_READY ",Time.get_ticks_msec()-load_time,"ms  ",RenderingServer.get_video_adapter_name()," / ",RenderingServer.get_current_rendering_method())
	if test: _test.call_deferred()

func ground(x:float,z:float)->float:
	if x<240 or x>=1776 or z<0 or z>=3072:return 0.
	return elevation[int((x-240.)*2.)+int(z*2.)*3072]*.001

func set_quality(q:int):
	quality=clampi(q,0,2)
	city.set_quality(quality)
	nature.set_quality(quality)
	castings.set_quality(quality)
	if desktop:
		env.ssao_enabled=q>0
		env.ssr_enabled=q==2
		get_viewport().msaa_3d=[Viewport.MSAA_DISABLED,Viewport.MSAA_2X,Viewport.MSAA_4X][q]
	else:
		get_viewport().msaa_3d=Viewport.MSAA_2X if quality==2 and not small else Viewport.MSAA_DISABLED
	scale_bias=1.
	streak=0
	samples=0
	duration=0
	_resize()
	_shadows()

func _shadows():
	sun.shadow_enabled=quality!=0 and day!=2
	sun.directional_shadow_max_distance=[52.,174.,352.][quality]
	sun.directional_shadow_fade_start=.82

func set_day(i:int):
	day=clampi(i,0,2)
	panorama.panorama=load("res://data/sky1.jpg" if day==1 else "res://data/sky0.jpg")
	env.sky_rotation=Vector3(0,[3.04,1.62,3.04][day],0)
	env.background_energy_multiplier=[1.,.94,.086][day]
	env.ambient_light_color=Color(["d6e4f6","ffc8b1","abbdee"][day])
	env.ambient_light_energy=[.438,.42,.208][day] if not desktop else [.373,.446,.272][day]
	env.fog_light_color=Color(["cbdde2","efb284","344260"][day])
	env.fog_density=[.00026,.00044,.00066][day]
	sun.look_at(-DIRS[day],Vector3.UP)
	sun.light_energy=[.564,.549,.139][day] if not desktop else [1.43,1.44,.313][day]
	sun.light_color=Color(["fff1d6","ffb474","a2c4ff"][day])
	sun.light_angular_distance=0.
	city.set_day(day)
	nature.set_day(day)
	_shadows()

func _resize():
	var size=get_window().size
	previous_size=size
	var target:float=([578.,720.,950.] if small else [810.,1080.,1440.])[quality]
	var pixels=maxi(1,size.x*size.y)
	get_viewport().scaling_3d_scale=clampf(sqrt(target*target*1.778/pixels)*scale_bias,.47,1.)

func _process(dt:float):
	if get_window().size!=previous_size:_resize()
	if test or quality==2 or not player or player.panel!="" or dt>.23:return
	duration+=dt
	samples+=1
	if duration<1.45:return
	var fps=samples/duration
	samples=0
	duration=0.
	if fps<(28. if small else 43.):streak=mini(-1,streak-1)
	elif fps>(52. if small else 66.):streak=maxi(1,streak+1)
	else:streak=0
	if streak<=-2 or streak>=4:
		scale_bias=clampf(scale_bias+(.085 if streak>0 else -.125),.625,1.)
		streak=0
		_resize()

func _test():
	var dir=OS.get_environment("CAMPUS_SHOTS")
	var views_to_test="0,2,3,58"
	var q=1
	for s in args:
		if s.begins_with("q="):q=int(s.substr(2))
		if s.begins_with("at="):views_to_test=s.substr(3)
		if s.begins_with("time="):set_day(int(s.substr(5)))
	set_quality(q)
	await get_tree().create_timer(.7).timeout
	var lens="--lens" in args
	for id in views_to_test.split(","):
		if lens and not id.begins_with("s"):player.show_view(int(id)-1)
		else:player.warp_to(int(id.trim_prefix("s")))
		for _j in range(12):await get_tree().process_frame
		await RenderingServer.frame_post_draw
		if not dir.is_empty() and not "--skip-pictures" in args:
			var path=dir.path_join(("view" if lens else "stop")+id+".jpg")
			if "--clean" in args:player.hud.hide()
			await RenderingServer.frame_post_draw
			get_viewport().get_texture().get_image().save_jpg(path,.96)
			if "--clean" in args:player.hud.show()
		var frames=0
		var intervals=[]
		var start=Time.get_ticks_usec()
		var t0=start
		var a0:float=player.yaw
		var goal=120000 if lens and not "--hold-view" in args else 3900000
		while t0-start<goal:
			if not lens:player.yaw=a0+sin((t0-start)*.00000161)*1.28
			await get_tree().process_frame
			var t1=Time.get_ticks_usec()
			intervals.append(t1-t0)
			t0=t1
			frames+=1
		intervals.sort()
		print("SAMPLE ",id," fps=",snappedf(1000000.*frames/(t0-start),.1)," p95=",snappedf(intervals[int(frames*.95)]*.001,.01),"ms  draws=",Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)," tris=",Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME),"  scale=",get_viewport().scaling_3d_scale," size=",get_window().size)
	print("NATIVE_OK")
	get_tree().quit()
