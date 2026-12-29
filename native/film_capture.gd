extends SceneTree

# Reproducible, frame-locked capture of the live game with the regular UI hidden.
# Start in a fresh profile, and render a private viewport independent of screen DPI.
const SECONDS=[3,3,3,3,3,3,3,3,3,3,4,2,3,3,3,3,3,4,5]
const PI2=PI/2.
const Body=preload("res://play/body_size.gd")
var viewport: SubViewport
var world
var hero
var lens: Camera3D
var dof: CameraAttributesPractical
var path=OS.get_environment("FILM_DIR")
var ffmpeg=OS.get_environment("FILM_FFMPEG")
var width=432
var preview=true
var frames=4
var shots=range(SECONDS.size())
var start:int
var run_time=0
var pipe={}
var kicker:DirectionalLight3D
var fill:DirectionalLight3D
var last_day=-1
var life
var ducks
var dusk=ShaderMaterial.new()

func _initialize():
	render.call_deferred()

func render():
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("width="):width=int(arg.substr(6))
		if arg.begins_with("frames="):frames=int(arg.substr(7))
		if arg.begins_with("shots="):
			shots=[]
			for id in arg.substr(6).split(","):shots.append(int(id))
		if arg=="master":preview=false
	viewport=SubViewport.new()
	viewport.size=Vector2i(width,roundi(width*16./9.))
	viewport.own_world_3d=true
	viewport.render_target_update_mode=SubViewport.UPDATE_ALWAYS
	root.add_child(viewport)
	world=preload("res://game.tscn").instantiate()
	viewport.add_child(world)
	world.set_process(false)
	world.set_quality(2)
	world.set_day(0)
	dusk.shader=Shader.new()
	dusk.shader.code="""
shader_type sky;
uniform sampler2D panorama : source_color, filter_linear_mipmap;
uniform vec3 horizon : source_color;
uniform float glow;
void sky() {
	vec3 dir = normalize(EYEDIR);
	vec3 base=textureLod(panorama,SKY_COORDS,0.).rgb;
	vec3 key=vec3(1.0,.51,.18);
	float light=smoothstep(.19,.75,dot(base,vec3(.3,.59,.11)));
	float haze=1.0-smoothstep(.004,.19,dir.y);
	vec3 sunbeam=base*vec3(1.,.9,.84)*(.84+.18*light)+key*pow(light,4.)*.21;
	COLOR=mix(mix(base,sunbeam,glow),horizon,haze*(1.-glow*.74));
}
"""
	world.env.sky.sky_material=dusk
	# Blend the foot of the Qinling relief into the aerial fog colour.
	var ridge:ShaderMaterial=world.nature.ridge_mat
	var code=ridge.shader.code
	code=code.replace("ALBEDO=mix(rock,atmo,clamp(mist,0.,.93));","ALBEDO=mix(atmo, mix(rock,atmo,clamp(mist,0.,.93)), smoothstep(.00,.114,h));")
	ridge.shader.code=code
	world.sun.directional_shadow_mode=DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	world.sun.directional_shadow_split_1=.044
	world.sun.directional_shadow_split_2=.149
	world.sun.directional_shadow_split_3=.412
	world.sun.shadow_blur=1.6
	world.sun.shadow_normal_bias=.91
	world.env.glow_enabled=true
	world.env.glow_hdr_threshold=1.18
	world.env.glow_hdr_scale=1.8
	world.env.glow_strength=1.
	world.env.glow_intensity=.75
	world.env.ssao_radius=3.5
	world.env.ssao_intensity=3.1
	world.env.ssao_power=1.75
	world.env.ssao_detail=.64
	world.env.ssr_enabled=false
	world.nature.water_mat.set_shader_parameter("steps",15)
	hero=world.player
	for child in hero.get_children():
		if child.get_script()==load("res://play/life.gd"):life=child
	for child in world.nature.get_children():
		if child.get_script()==load("res://nature/wetland.gd"):ducks=child
	hero.testing=true
	hero.set_process(false)
	hero.sound=false
	hero.quality=2
	hero.hud.hide()
	hero.set_process_input(false)
	for i in hero.items.size():hero.taken[i]=true
	lens=hero.cam
	lens.near=.11
	dof=CameraAttributesPractical.new()
	lens.attributes=dof
	# Soft fill and rim only on the player model, using a second render layer.
	for piece in hero.actor.find_children("*","MeshInstance3D",true,false):piece.layers=2
	kicker=DirectionalLight3D.new()
	fill=DirectionalLight3D.new()
	for light in [kicker,fill]:
		world.add_child(light)
		light.light_cull_mask=2
		light.light_specular=.28
	kicker.light_color=Color("fff2d8")
	fill.light_color=Color("deefff")
	Engine.max_fps=0
	viewport.scaling_3d_scale=1.
	viewport.positional_shadow_atlas_size=2048
	viewport.msaa_3d=Viewport.MSAA_4X
	viewport.use_taa=false
	print("FILM_CAMERA ",viewport.size," animations ",hero.player.get_animation_list())
	await process_frame
	for id in shots:
		start=Time.get_ticks_msec()
		var count:int=SECONDS[id]*60 if id<SECONDS.size() else 180
		if not preview:
			var output=path.path_join("c%02d.mp4"%id)
			pipe=OS.execute_with_pipe(ffmpeg,["-hide_banner","-loglevel","error","-y","-f","rawvideo","-pixel_format","rgba","-video_size","%dx%d"%[viewport.size.x,viewport.size.y],"-framerate","60","-i","pipe:0","-an","-vf","scale=1080:1920:flags=lanczos:out_color_matrix=bt709,format=yuv420p","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-c:v","libx264","-preset","veryfast","-crf","12","-g","60","-frames:v",str(count),output])
			if pipe.is_empty():
				push_error("ffmpeg did not launch")
				quit(1)
				return
		for f in (frames if preview else count):
			var t=float(f)/60. if not preview else ((SECONDS[id]-.0167)*f/maxi(1,frames-1) if id<SECONDS.size() else (2.983*f/maxi(1,frames-1) if id>=25 else f))
			cue(id,t)
			if f==0 or preview:
				for warm in range(5 if preview else 8):await RenderingServer.frame_post_draw
			await RenderingServer.frame_post_draw
			var shot=viewport.get_texture().get_image()
			if preview:
				if width>1080:shot.save_png(path.path_join("%02d-%02d.png"%[id,f]))
				else:shot.save_jpg(path.path_join("%02d-%02d.jpg"%[id,f]),.98)
			else:
				if shot.get_format()!=Image.FORMAT_RGBA8:shot.convert(Image.FORMAT_RGBA8)
				if not pipe.stdio.store_buffer(shot.get_data()):
					push_error("ffmpeg write failed "+pipe.stderr.get_as_text())
					quit(1)
					return
		if not preview:
			pipe.stdio.close()
			for j in range(1000):
				if not OS.is_process_running(pipe.pid):break
				OS.delay_msec(5)
			pipe={}
		print("DONE ",id," ",Time.get_ticks_msec()-start," ms")
	await process_frame
	print("CAPTURE_END")
	quit()

func sun(index:int):
	if last_day==index:return
	last_day=index
	world.set_day(index)
	if index==0:
		world.sun.light_energy=1.49
		world.sun.light_color=Color("fff1db")
		world.env.fog_density=.00021
		world.env.ambient_light_energy=.405
		world.env.fog_light_color=Color("d1e5f7")
		world.env.background_energy_multiplier=.99
		world.env.tonemap_exposure=1.13
		world.env.adjustment_contrast=1.109
		world.env.adjustment_saturation=1.066
		world.sun.look_at(Vector3(-.99,-1.,-.76))
	elif index==1:
		world.sun.light_energy=1.82
		world.env.fog_density=.00023
		world.env.fog_light_color=Color("bd8886")
		world.nature.ridge_mat.set_shader_parameter("front",Color("6f688a"))
		world.env.ambient_light_color=Color("c3bfdb")
		world.env.ambient_light_energy=.49
		world.env.background_energy_multiplier=.87
		world.env.tonemap_exposure=1.18
		world.env.adjustment_contrast=1.146
		world.env.adjustment_saturation=1.03
		world.env.sky_rotation=Vector3(0,-.78,0)
	dusk.set_shader_parameter("glow",float(index==1))
	dusk.set_shader_parameter("panorama",world.panorama.panorama)
	dusk.set_shader_parameter("horizon",world.env.fog_light_color)
	world.sun.directional_shadow_max_distance=490.
	world.nature.ridge_mat.set_shader_parameter("atmo",world.env.fog_light_color)
	world.sun.directional_shadow_fade_start=.84

func camera(pos:Vector3,target:Vector3,fov:float,roll=0.,focal=0.,amount=.1):
	# Compose tracking shots about the real actor at its calibrated height.
	# Free cameras (including the survey comparisons) stay in map space.
	if hero.actor.visible:
		var anchor:Vector3=hero.actor.position
		var k:float=Body.MODEL_SCALE
		pos=anchor+(pos-hero.p)*k
		target=anchor+(target-hero.p)*k
		focal*=k
	lens.position=pos
	lens.look_at(target)
	lens.rotate_object_local(Vector3.BACK,deg_to_rad(roll))
	lens.fov=fov
	dof.dof_blur_far_enabled=focal>0.
	if focal>0.:
		dof.dof_blur_far_distance=focal
		dof.dof_blur_far_transition=focal*2.35
		dof.dof_blur_amount=amount
	kicker.look_at(-lens.basis.x-lens.basis.z*(-1.)+Vector3.DOWN*.77)
	fill.look_at(-lens.basis.z+Vector3.DOWN*.15)
	fill.light_energy=.335 if world.day==0 else .625
	kicker.light_energy=1.19 if world.day==0 else 1.8

func pose(pos:Vector3,heading:float,clip:String,phase:float,bank=0.):
	hero.actor.show()
	hero.effects.show()
	hero.p=pos
	hero.facing=heading
	hero.floor_y=world.ground(pos.x,pos.z)
	hero.flying=clip=="JetFlight"
	hero.dance=clip=="Dance"
	hero.race=-1
	hero.clock=phase
	if hero.player.current_animation!=clip:
		hero.player.play(clip,.21 if not preview and clip=="Idle" and hero.player.current_animation=="JetFlight" else 0.)
	if clip=="Idle" and not preview and pos.x>1500.:hero.player.advance(1./60.)
	else:hero.player.seek(fposmod(phase,hero.player.current_animation_length),true)
	hero.actor.position=pos+Vector3.UP*Body.SOLE_OFFSET
	hero.actor.rotation=Vector3(0,heading,bank)
	hero.hat_node.visible=false
	hero.effects.update(0.)

func cue(id:int,t:float):
	var u=t/SECONDS[id] if id<SECONDS.size() else (t/3. if id>=25 else 0.)
	var m=lerpf(u,smoothstep(0.,1.,u),.36)
	hero.actor.hide()
	hero.effects.hide()
	if life:life.visible=not id in [15,16,17]
	sun(1 if id in [1,10,14,18] or id>=19 else 0)
	match id:
		0:
			var descent=clampf(1.-t/1.39,0.,1.)
			var hit=maxf(t-1.39,0.)
			var r=smoothstep(0.,1.42,hit)
			var p=Vector3(1639,world.ground(1639,1220)+33.*descent*descent,1220)
			var a=PI2+.1-.31*descent
			pose(p,a,"JetFlight" if descent>0. else "Idle",.94+t)
			var d=10.8-5.9*r
			var theta=PI2+descent*.33-.22+r*.34
			camera(p+Vector3(sin(theta)*d,1.09+descent*4.2+r*1.25,cos(theta)*d),p+Vector3.UP*(2.29+.86*r),52.+5.5*descent-4.*r,descent*5.,d+1.,.14)
		1:
			camera(Vector3(1090.+47.*m,57.+37*m,820.+145*m),Vector3(1120,67-16.*m,1540-65*m),46.-3.*u,2.8-2.8*m)
		2:
			camera(Vector3(1631.-7.*m,2.29+.64*m,1232.6-23.*m),Vector3(1609.,2.41+.38*m,1229.22-17.73*m),55.,1.6-2.2*m)
		3:
			camera(Vector3(1557.-9.*m,1.26+2.8*m,1208+21.*m),Vector3(1511,6.,1220),38.+6.*m)
		4:
			camera(Vector3(1242.-72*m,121.-56.*m,1497-24.*m),Vector3(1160,22,1224),55.-3.*m,-3.+3.*m)
		5:
			var p=Vector3(715.67+1.413*u,0.,1290.-25.5*u)
			p.y=world.ground(p.x,p.z)
			pose(p,PI,"Run",t*1.1)
			camera(p+Vector3(-1.25+.85*m,1.61+2.12*m,8.4+2*m),p+Vector3(0,2.37,-1.27),52.,-3.+4.*m,13.,.074)
		6:
			var p=Vector3(1034.44+4.85*u,0.,725.+24*u)
			var jump=clampf((t-.68)/1.26,0.,1.)
			p.y=world.ground(p.x,p.z)+sin(jump*PI)*3.32
			pose(p,.196,"Run",t,0.06*sin(jump*PI))
			camera(p+Vector3(-1.16+3.98*m,1.52-sin(jump*PI)*1.04,8.2-1.6*m),p+Vector3.UP*2.42,49.+7.*sin(jump*PI),4.*cos(u*PI),9.,.123)
		7:
			var p=Vector3(1207.-20.*u,2.3+46.*m,1407.-28.*u)
			pose(p,-2.6,"JetFlight",t+.18)
			var a=PI/2.-1.05*m
			camera(p+Vector3(sin(a)*13.,2.+5*m,cos(a)*13.),p+Vector3.UP*2.47,57.+u*6.,4.-10.*m,23.,.025)
		8:
			var turn=smoothstep(.691,1.,u)
			var p=Vector3(1448.-164.*u,15.92+6.8*u,1217.-6.44*smoothstep(.25,.82,u)-12.4*turn*turn)
			var a=.053+.63*turn
			pose(p,-PI2-a,"JetFlight",t,.065*sin(u*TAU)-.161*turn)
			hero.race=0
			hero.ring=1 if p.x>1378 else (2 if p.x>1288 else 3)
			hero.effects.update(0.)
			camera(p+Vector3(15.76*cos(a),4.27+m*2.3,15.76*sin(a)),p+Vector3(-6.*cos(a),2.47,-6.*sin(a)),64.,3.3*cos(u*TAU)-turn*4.)
		9:
			var p=Vector3(525.,.0,996.)
			p.y=world.ground(p.x,p.z)
			pose(p,.6+.72*sin(t*10.),"Dance",t+.1)
			var a=.1+1.05*m
			camera(p+Vector3(sin(a)*10.,1.4+1.8*m,cos(a)*10.),p+Vector3.UP*2.31,46.+2.5*sin(t*10.),2.8*sin(t*5.),12.,.16)
		10:
			if ducks:ducks.time=t
			var p=Vector3(1169.+3.35*sin(2+t*.197),.92,1334.+2.94*cos(2+t*.197))
			camera(p+Vector3(5.-7.*m,.49+.03*m,11.-3.65*m),p,42.,0.,15.-6.*m,.053)
		11:
			camera(Vector3(1142.+5.*m,2.2+3.*m,2539.+8.*m),Vector3(1169.,8.45,2531.),45.-4.*m)
		12:
			var a=lerpf(-1.25,-.12,m)
			camera(Vector3(1193.+106.*sin(a),23.+28.*u,2517.+106.*cos(a)),Vector3(1193,9,2517),56.+4.*u,3.8-7.*m)
		13:
			camera(Vector3(872.+12.*m,2.8+9.*m,982.-6.*m),Vector3(936.,21.,930.),52.-4.*m)
		14:
			var p=Vector3(1215.,1.51,1234.)
			pose(p,1.81,"Idle",1.43+t*.6)
			camera(p+Vector3(8.-3.3*m,1.21+.98*m,3.9-4.*m),p+Vector3.UP*(2.37+.66*m),51.,.0,11.-5.*m,.123)
			fill.light_energy=.31
			kicker.light_color=Color("ffdf96")
			kicker.light_energy=1.8
		15:
			var r=smoothstep(1.,3.22,t)
			# West side of the dining hall. Local +X runs towards the south.
			var clearance=2.16*(smoothstep(1.,1.7,t)-smoothstep(1.84,2.98,t))
			camera(Vector3(708.5+clearance,1.85+1.95*r,606.-6.*r),Vector3(729.5,8.10+3.3*r,608.-6.65*r),46.2+41.*r+clearance*1.65)
		16:
			var r=smoothstep(1.,3.22,t)
			camera(Vector3(1534.2-5.9*r,2.2+33.*r,680.+32.*r),Vector3(1534.2-9.8*r,15.36-2.*r,589.),34.2+13.*r)
		17:
			var r=smoothstep(1.333,4.32,t)
			camera(Vector3(1641.76-17.*r,2.18+33.*r,1220.-15.*r),Vector3(1601.-21.*r,15.97-2.82*r,1220.),89.4-5.*r)
		18:
			var p=Vector3(1591.-283.*u,52.+71.*m,1222.+24.*m)
			pose(p,-PI2+.1,"JetFlight",t,.016*cos(t*3.))
			var d=13.+14.*m
			camera(p+Vector3(d,3.8+u*3.,2.1*sin(u*TAU)),p+Vector3(-6.,6.+4.*m,0),57.,-2.6+2.6*m)
		19,20,21,22,23,24:
			var a=[Vector3(1418,37.,1244),Vector3(1385,50.,1220),Vector3(1255,61.,1350),Vector3(1406,58.,1250.),Vector3(1598,47.,1220),Vector3(1319,43.,1226)][id-19]
			var angle=[.16,-.02,.43,.21,.0,.0][id-19]
			var d=9.85+t*.14
			pose(a,PI2-angle-.06+t*.053,"JetFlight",1.22+t*.14,.21-t*.147)
			var head=hero.actor.find_child("Head",true,false)
			if head!=null: head.rotation.x-=.226+t*.042
			var spine=hero.actor.find_child("Spine",true,false)
			if spine!=null: spine.rotation.x-=.17
			var eye=a+Vector3(cos(angle)*d,3.21+t*.5,sin(angle)*d)
			camera(eye,a+Vector3.UP*(3.44+t*.025)+Vector3(sin(angle),0,-cos(angle))*(t-1.5)*.174,50.,.0,13.,.006)
			fill.light_energy=.58
			kicker.light_color=Color("ffdf96")
			kicker.light_energy=3.66
		25,26,27,28,29,30:
			var idx=id-25
			world.env.sky_rotation.y=[.92,.92,.36,.65,-.98,-.44][idx]
			var air=[Color("9fb2b8"),Color("8797ad"),Color("99a9ad"),Color("919da1"),Color("8ca3a8"),Color("a7b1c0")][idx]
			world.env.fog_light_color=air
			world.env.fog_density=[.00040,.00049,.00042,.00032,.00046,.00028][idx]
			world.env.ambient_light_energy=.54
			world.env.ambient_light_color=Color("bcc5e2")
			world.env.background_energy_multiplier=.78
			world.env.adjustment_saturation=1.
			world.env.tonemap_exposure=1.07
			world.sun.light_energy=1.96
			world.sun.light_color=Color("ffc384")
			world.sun.look_at(Vector3(1.,-.24,-.66))
			var ridge=world.nature.ridge_mat
			ridge.set_shader_parameter("atmo",air)
			ridge.set_shader_parameter("front",Color("405271"))
			ridge.set_shader_parameter("back",Color("8e8095"))
			ridge.set_shader_parameter("contrast",.141)
			dusk.set_shader_parameter("horizon",air)
			dusk.set_shader_parameter("glow",.88)
			match id:
				25: camera(Vector3(1090.+47.*m,47.+26*m,821.+106*m),Vector3(1120,67-16.*m,1540-65*m),46.-3.*u,2.8-2.8*m)
				26: camera(Vector3(1064.+39.*m,41.+11*m,878.+96*m),Vector3(1116,64.-4.*m,1540),44.-2.*u,2.5-2.4*m)
				27: camera(Vector3(984.+67.*m,63.+14*m,855.+87*m),Vector3(1164,48.+26.*m,1511),43.+3.*u,-3.+3.1*m)
				28: camera(Vector3(1155.-95.*m,59.+9*m,911.+72*m),Vector3(1098,55.+14.*m,1513),47.-3.*u,-2.+1.8*m)
				29: camera(Vector3(1084.+54.*m,36.+32*m,806.+141*m),Vector3(1112,62.+11.*m,1515),44.-3.*u,1.-1.*m)
				30: camera(Vector3(1226.-95.*m,45.+18*m,823.+132*m),Vector3(1088,55.+5.*m,1506),43.-4.*u,3.-2.8*m)

