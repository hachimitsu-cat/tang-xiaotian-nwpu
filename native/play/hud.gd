extends Control

const GOLD := Color("f7d391")
const WHITE := Color("f9fcfe")
const INK := Color("173348")
const MUTED := Color("617688")
const DARK := Color("102536ca")
const SOFT := Color("edf3f4")
const BORDER := Color("ffffff55")
const ACCENT := Color("286a72")
const PAPER := Color("f6f8f8")
const MAP_ORIGIN := Vector2(240,0)
const MAP_SIZE := Vector2(1536,3072)
const ZONES := ["东门与湖畔","北区生活圈","教学与运动","海天苑及学院","南区与启翔湖"]

var g
var font := SystemFont.new()
var bold := SystemFont.new()
var atlas: Texture2D
var styles := {}
var hot: Array = []
var drag := {}
var search := LineEdit.new()
var selected := {}
var list_rect := Rect2()
var map_rect := Rect2()
var filtered := []
var scroll := 0
var rows := 0
var opening := -1
var joy := Vector2.ZERO
var joy_origin := Vector2.ZERO
var titles := ["全校地图","探索手册","校园取景","漫游设置"]
var tabs := ["map","journal","views","config"]
var gallery := []
var photo_tex: Texture2D
var photo_index := 0

func _ready():
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	anchor_right = 1
	anchor_bottom = 1
	atlas = load("res://data/map.png")
	font.font_names = PackedStringArray(["Microsoft YaHei UI","Microsoft YaHei","Noto Sans CJK SC","Noto Sans SC","Droid Sans Fallback","sans-serif"])
	bold.font_names = font.font_names
	bold.font_weight = 700
	search.visible = false
	search.clear_button_enabled = true
	search.placeholder_text = "搜索建筑、场地或校门"
	search.add_theme_font_override("font",font)
	search.add_theme_font_size_override("font_size",17)
	search.add_theme_color_override("font_color",INK)
	search.add_theme_color_override("caret_color",INK)
	search.add_theme_color_override("font_placeholder_color",MUTED)
	search.add_theme_stylebox_override("normal",_style(SOFT,7,Color("d4dfe4")))
	search.add_theme_stylebox_override("focus",_style(WHITE,7,ACCENT))
	search.text_changed.connect(func(_q): scroll = 0; queue_redraw())
	search.text_submitted.connect(func(_q):
		if not filtered.is_empty():
			if g.panel=="views":
				g.show_view(filtered[0])
			else:
				selected = g.stops[filtered[0]]
		search.release_focus()
		queue_redraw())
	add_child(search)

func reset_input():
	g.joystick = Vector2.ZERO
	g.ascend = false
	g.descend = false
	joy = Vector2.ZERO
	drag.clear()

func redraw_panel():
	search.visible = g.panel in ["map","views"]
	if not search.visible:
		search.release_focus()
	queue_redraw()

func setup_panel():
	opening = -1
	scroll = 0
	search.clear()
	if g.panel=="map":
		selected = g.target if not g.target.is_empty() else g.stops[g.place]
		opening = int(selected.get("id",-1))
		search.placeholder_text = "搜索建筑、场地或校门"
	if g.panel=="views":
		search.placeholder_text = "按机位编号或名称搜索"
		opening = maxi(0,g.view)
	if g.panel=="gallery":
		gallery.clear()
		var dir := DirAccess.open("user://photos")
		if dir:
			for file in dir.get_files():
				if file.ends_with(".png"):
					gallery.append(file)
			gallery.reverse()
		_load_album(0)

func _load_album(index:int):
	photo_tex = null
	if not gallery.is_empty():
		photo_index = posmod(index,gallery.size())
		var img := Image.load_from_file("user://photos/"+gallery[photo_index])
		if img:
			photo_tex = ImageTexture.create_from_image(img)
	queue_redraw()

func _style(c:Color,r:int=8,b:Color=Color.TRANSPARENT) -> StyleBoxFlat:
	var k := [c,r,b]
	if not styles.has(k):
		var sf := StyleBoxFlat.new()
		sf.bg_color = c
		sf.set_corner_radius_all(r)
		sf.set_content_margin_all(10)
		if b.a>0:
			sf.border_color = b
			sf.set_border_width_all(1)
		styles[k] = sf
	return styles[k]

func box(area:Rect2,c:Color,r:int=8,b:Color=Color.TRANSPARENT):
	draw_style_box(_style(c,r,b),area)

func text_at(at:Vector2,label:String,px:int=16,c:Color=WHITE,width:float=-1.0,center:=false,heavy:=false):
	var face := bold if heavy else font
	draw_string(face,at+Vector2(0,face.get_ascent(px)),label,HORIZONTAL_ALIGNMENT_CENTER if center else HORIZONTAL_ALIGNMENT_LEFT,width,px,c)

func action(id:String,rect:Rect2):
	hot.append([id,rect])

func button(id:String,label:String,rect:Rect2,fill:Color=SOFT,tint:Color=INK,px:int=16,r:int=8,stroke:Color=Color.TRANSPARENT):
	if not g.mobile and rect.has_point(get_local_mouse_position()):
		fill = fill.lightened(0.10)
	box(rect,fill,r,stroke)
	text_at(rect.position+Vector2(0,(rect.size.y-font.get_height(px))/2),label,px,tint,rect.size.x,true)
	action(id,rect)

func _icon(pos:Vector2,name_:String,tint:Color):
	var lines := []
	match name_:
		"map":
			lines = [[-11,-8,-4,-11,4,-8,11,-11,11,8,4,11,-4,8,-11,11,-11,-8],[-4,-11,-4,8],[4,-8,4,11]]
		"config":
			for row in [-8,0,8]:
				var col = 4 if row==0 else -4
				draw_line(pos+Vector2(-10,row),pos+Vector2(col-3,row),tint,2,true)
				draw_line(pos+Vector2(col+3,row),pos+Vector2(10,row),tint,2,true)
				draw_arc(pos+Vector2(col,row),3,0,TAU,21,tint,1.8,true)
		"journal":
			lines = [[0,-8,-10,-10,-10,8,0,10,10,8,10,-10,0,-8,0,10]]
		"photo":
			lines = [[-11,-6,-6,-6,-4,-9,4,-9,6,-6,11,-6,11,9,-11,9,-11,-6]]
			draw_arc(pos+Vector2(0,1),4.7,0,TAU,22,tint,1.8,true)
		"views":
			lines = [[-10,-4,-10,-10,-4,-10],[10,-4,10,-10,4,-10],[10,4,10,10,4,10],[-10,4,-10,10,-4,10],[-7,4,-2,-2,2,2,5,0,7,3]]
			draw_circle(pos+Vector2(4,-5),1.5,tint)
		"flight":
			lines = [[-10,1,-2,-2,3,-8,10,-10,8,-3,2,2,-1,10,-4,4,-10,1],[-5,6,-10,11],[0,-3,4,1]]
		"foot":
			lines = [[-11,10,11,10],[0,5,0,-10],[-7,-3,0,-10,7,-3]]
		"dance":
			lines = [[-6,4,-6,-7,7,-10,7,2],[-6,-3,7,-6]]
			draw_circle(pos+Vector2(-9,6),3.6,tint)
			draw_circle(pos+Vector2(4,4),3.6,tint)
		"badge":
			lines = [[-8,-10,8,-10,4,-3,-4,-3,-8,-10]]
			draw_arc(pos+Vector2(0,4),6.7,0,TAU,26,tint,2,true)
			draw_circle(pos+Vector2(0,4),2.3,tint)
		"close":
			lines = [[-6,-6,6,6],[-6,6,6,-6]]
	for path in lines:
		var points := PackedVector2Array()
		for i in range(0,path.size(),2):
			points.append(pos+Vector2(path[i],path[i+1]))
		draw_polyline(points,tint,1.9,true)

func tool(at:Vector2,id:String,icon:String,key:String="",active:=false,diam:=46):
	var r := diam*0.5
	var a := Rect2(at-Vector2(r,r),Vector2(diam,diam))
	var c := DARK if not active else GOLD
	var tint := WHITE if not active else INK
	if not g.mobile and a.has_point(get_local_mouse_position()):
		c = Color("365870e6")
		tint = WHITE
	box(a,c,int(r),BORDER)
	_icon(at,icon,tint)
	if not key.is_empty() and not g.mobile:
		box(Rect2(at.x+r-13,at.y+r-14,18,18),Color("122c3eeb"),5,BORDER)
		text_at(at+Vector2(r-13,r-14),key,12,WHITE,18,true)
	action(id,a)

func arrow(at:Vector2,angle:float,r:float):
	var points := PackedVector2Array()
	for offset in [Vector2(0,-1),Vector2(0.64,0.73),Vector2(0,0.47),Vector2(-0.64,0.73)]:
		points.append(at+offset.rotated(angle)*r)
	draw_colored_polygon(points,Color("1374c7"))
	points.append(points[0])
	draw_polyline(points,WHITE,maxf(1.3,r/8),true)

func draw_mini(at:Vector2,r:float):
	var c := Vector2(g.p.x,g.p.z)
	var k := 0.28 if g.flying else 0.51
	var points := PackedVector2Array()
	var uv := PackedVector2Array()
	for i in 64:
		var q := Vector2.from_angle(TAU*i/64)*r
		points.append(at+q)
		uv.append((c-MAP_ORIGIN+q.rotated(g.yaw)/k)/MAP_SIZE)
	draw_circle(at,r+5,Color("12283877"))
	draw_polygon(points,PackedColorArray([WHITE]),uv,atlas)
	draw_arc(at,r,0,TAU,72,WHITE,2,true)
	for i in g.stops.size():
		var s = g.stops[i]
		var offset := (Vector2(s.x,s.z)-c).rotated(-g.yaw)*k
		if offset.length()<r-6:
			draw_circle(at+offset,4,WHITE)
			draw_circle(at+offset,3,Color("238a75") if g.seen.has(i) else Color("f39832"))
	for i in g.items.size():
		var item = g.items[i]
		if g.taken.has(i):
			continue
		var v := (Vector2(item.x,item.z)-c).rotated(-g.yaw)*k
		if v.length()<r-5:
			draw_circle(at+v,3,Color("ea5749"))
	if not g.target.is_empty():
		var goal := (Vector2(g.target.x,g.target.z)-c).rotated(-g.yaw)*k
		draw_circle(at+goal.limit_length(r-7),5,Color("5842b0"))
	arrow(at,0,13)
	var north := at+Vector2(0,-r+6).rotated(-g.yaw)
	draw_circle(north,10,INK)
	text_at(north-Vector2(10,9),"N",13,WHITE,20,true,true)
	action("map",Rect2(at-Vector2.ONE*r,Vector2.ONE*(r*2)))

func _draw():
	hot.clear()
	if g.panel!="":
		_panel()
	elif g.view>=0:
		_tour()
	elif g.photo:
		_photo()
	else:
		_walk()
	if g.ttl>0:
		var w := font.get_string_size(g.notice,HORIZONTAL_ALIGNMENT_LEFT,-1,18).x+44
		var pos := Vector2((size.x-w)*0.5,112 if g.panel=="" else size.y-65)
		box(Rect2(pos,Vector2(w,42)),Color("102637eb"),12,BORDER)
		text_at(pos+Vector2(0,9),g.notice,18,WHITE,w,true)
	if g.fps_on:
		box(Rect2(size.x/2-52,16,104,29),DARK,7)
		text_at(Vector2(size.x/2-52,20),"%d FPS" % Engine.get_frames_per_second(),15,WHITE,104,true)

func _walk():
	var place: String = g.locate()
	var edge := 35 if g.mobile else 25
	var w := maxf(227.0,bold.get_string_size(place,HORIZONTAL_ALIGNMENT_LEFT,-1,27).x+44)
	box(Rect2(edge,23,w,79),Color("0a233793"),9)
	box(Rect2(edge,32,4,61),GOLD,2)
	text_at(Vector2(edge+17,32),"西北工业大学　/　长安校区",14,Color("e6edf2"))
	text_at(Vector2(edge+16,53),place,27,WHITE,-1,false,true)
	var tail := "足迹  %02d / %02d" % [g.seen.size(),g.stops.size()]
	if g.race>=0:
		tail = "%s   %d / %d   %.1f s" % [g.routes[g.race].n,g.ring,g.routes[g.race].route.size(),g.elapsed]
	var tw := maxf(w,font.get_string_size(tail,HORIZONTAL_ALIGNMENT_LEFT,-1,15).x+35)
	box(Rect2(edge,108,tw,33),DARK,8)
	text_at(Vector2(edge+15,114),tail,15,WHITE)
	if g.race<0:
		_icon(Vector2(edge+147,124),"badge",GOLD)
		text_at(Vector2(edge+164,114),"%d / %d" % [g.taken.size(),g.items.size()],15,WHITE)
	action("journal",Rect2(edge,108,tw,33))
	var tools := [["config",""],["photo","P"],["views","G"],["journal","J"],["map","M"]]
	var right := size.x-edge-24
	var step := 65 if g.mobile else 58
	for i in tools.size():
		tool(Vector2(right-i*step,48),tools[i][0],tools[i][0],tools[i][1],false,53 if g.mobile else 46)
	if g.mobile:
		draw_mini(Vector2(edge+65,224),60)
		_stick()
		button("first","视角",Rect2(right-34,92,64,44),DARK,WHITE,16,12,BORDER)
		button("sprint","加速",Rect2(edge+195,size.y-92,72,52),GOLD if g.sprint else DARK,INK if g.sprint else WHITE,16,24,BORDER)
		tool(Vector2(right-137,size.y-85),"dance","dance","",g.dance,62)
		tool(Vector2(right-80,size.y-160),"jet","flight","",g.flying,66)
		tool(Vector2(right-23,size.y-78),"jump","foot","",false,83)
		if g.flying:
			button("down","下降",Rect2(right-49,size.y-249,70,51),DARK,WHITE,17,25,BORDER)
		text_at(Vector2(right-119,size.y-130),"降落" if g.flying else "起飞",15,WHITE,78,true)
	else:
		draw_mini(Vector2(104,size.y-103),76)
		var tip := "WASD  移动      Shift  加速      空格  跳跃      V  视角      鼠标拖动  转向"
		if g.flying:
			tip = "WASD  飞行      Shift  加速      空格  上升      C  下降      V  视角"
		box(Rect2(size.x/2-294,size.y-64,588,37),Color("0e273c9a"),9)
		text_at(Vector2(size.x/2-294,size.y-56),tip,15,WHITE,588,true)
		tool(Vector2(right-95,size.y-83),"dance","dance","E",g.dance,63)
		tool(Vector2(right-13,size.y-83),"jet","flight","F",g.flying,63)
		text_at(Vector2(right-134,size.y-44),"鬼畜舞",15,WHITE,78,true)
		text_at(Vector2(right-52,size.y-44),"降落" if g.flying else "起飞",15,WHITE,78,true)
	if g.near_room>=0:
		button("room","入内参观" if g.mobile else "R　入内参观",Rect2(size.x/2-88,size.y-130,176,45),GOLD,INK,18,21)
	_guide()

func _stick():
	joy_origin = Vector2(138,size.y-130)
	draw_circle(joy_origin,84,Color("102b425c"))
	draw_arc(joy_origin,82,0,TAU,64,Color("ffffffaa"),2,true)
	for i in 4:
		var d := Vector2.from_angle(i*PI/2)
		draw_line(joy_origin+d*63,joy_origin+d*74,WHITE,3,true)
	draw_circle(joy_origin+joy,33,Color("ffffffaf"))
	draw_arc(joy_origin+joy,33,0,TAU,42,WHITE,2,true)
	action("stick",Rect2(joy_origin-Vector2(104,104),Vector2(208,208)))

func _guide():
	var dest: Dictionary = g.target
	if g.race>=0:
		var item = g.routes[g.race].route[g.ring]
		dest = {"x":item[0],"y":item[1],"z":item[2],"n":"下一环"}
	if dest.is_empty():
		return
	var a := wrapf(atan2(dest.x-g.p.x,g.p.z-dest.z)-g.yaw,-PI,PI)
	var y:float = float(dest.get("y",g.p.y))-g.p.y
	var label := str(dest.n)+"   "+str(g.meters(dest))+("   上升" if y>9 else "   下降" if y< -9 else "")
	var rect := Rect2(size.x/2-147,58,294,43)
	box(rect,DARK,21)
	arrow(rect.position+Vector2(24,22),a,11)
	text_at(rect.position+Vector2(40,10),label,16,WHITE,238,true)
	action("journal",rect)


func _tour():
	var count := "%03d / %03d" % [g.view+1,g.views.size()]
	var name_: String = g.views[g.view][0]
	var h := 52 if g.mobile else 44
	var w := minf(size.x-110,805)
	var y := size.y-h-26
	var x := (size.x-w)/2
	var tw := maxf(330,bold.get_string_size(name_,HORIZONTAL_ALIGNMENT_LEFT,-1,22).x+46)
	box(Rect2(29,27,tw,77),DARK,12)
	text_at(Vector2(45,35),"校园取景     /     "+count,14,GOLD)
	text_at(Vector2(45,58),name_,22,WHITE,-1,false,true)
	button("views","全部机位",Rect2(size.x-241,28,110,h),DARK,WHITE,17,12,BORDER)
	button("close","返回",Rect2(size.x-121,28,86,h),DARK,WHITE,17,12,BORDER)
	box(Rect2(x-9,y-9,w+18,h+18),Color("0f283cbe"),14)
	for entry in [["prev","上一处",101],["next","下一处",101],["reset","复位",82],["light","光照",82],["minus","缩小",82],["plus","放大",82],["snap","拍照",91],["enter","就地漫游",128]]:
		var bw := float(entry[2])*w/749.0
		var main := str(entry[0])=="enter"
		button(entry[0],entry[1],Rect2(x+2,y,bw-4,h),GOLD if main else Color("ffffff14"),INK if main else WHITE,16,7)
		x += bw
	if g.mobile and g.view not in [162,163]:
		_stick()
		button("jump","上升",Rect2(size.x-131,size.y-221,87,61),DARK,WHITE,17,30,BORDER)
		button("down","下降",Rect2(size.x-131,size.y-143,87,61),DARK,WHITE,17,30,BORDER)

func _photo():
	var center := Vector2(size.x/2,size.y/2)
	for a in [-1,1]:
		for b in [-1,1]:
			var origin := center + Vector2(size.x*0.41*a,size.y*0.35*b)
			draw_polyline(PackedVector2Array([origin-Vector2(20*a,0),origin,origin-Vector2(0,20*b)]),BORDER,2,true)
	button("close","返回",Rect2(35,30,90,49),DARK,WHITE,18,24,BORDER)
	button("snap","保存照片",Rect2(center.x-84,size.y-88,168,56),WHITE,INK,19,28)
	button("minus","缩小",Rect2(center.x-193,size.y-86,97,52),DARK,WHITE,16,26,BORDER)
	button("plus","放大",Rect2(center.x+96,size.y-86,97,52),DARK,WHITE,16,26,BORDER)
	if g.mobile:
		button("gallery","相册",Rect2(size.x-125,30,90,49),DARK,WHITE,18,24,BORDER)

func _panel():
	draw_rect(Rect2(Vector2.ZERO,size),Color("00132082"))
	var w := minf(size.x-90,998.0)
	var h := minf(size.y-65,637.0)
	var off := Vector2((size.x-w)/2,(size.y-h)/2)
	box(Rect2(off,Vector2(w,h)),PAPER,17)
	box(Rect2(off,Vector2(w,74)),INK,17)
	draw_rect(Rect2(off+Vector2(0,57),Vector2(w,17)),INK)
	for i in 4:
		var active = g.panel==tabs[i]
		button(tabs[i],titles[i],Rect2(off+Vector2(24+i*137,13),Vector2(127,48)),GOLD if active else INK,INK if active else WHITE,18)
	text_at(off+Vector2(w-259,25),ProjectSettings.get_setting("application/config/name")+"  ·  长安校区",14,Color("b8cbd7"))
	tool(off+Vector2(w-38,37),"close","close","",false,43)
	var body := Rect2(off+Vector2(27,95),Vector2(w-54,h-115))
	match g.panel:
		"map", "views":
			_list(body)
		"config":
			_config(body)
		"journal":
			_journal(body)
		"gallery":
			if not photo_tex:
				text_at(body.position+Vector2(0,170),"还没有照片，进入拍照模式试试吧",18,MUTED,body.size.x,true)
				return
			var sz := photo_tex.get_size()
			var ratio := minf(body.size.x/sz.x,(body.size.y-62)/sz.y)
			draw_texture_rect(photo_tex,Rect2(body.position+Vector2((body.size.x-sz.x*ratio)/2,0),sz*ratio),false)
			var o := body.position+Vector2((body.size.x-380)/2,body.size.y-51)
			button("album-","上一张",Rect2(o,Vector2(100,46)),SOFT,INK,17)
			button("album+","下一张",Rect2(o+Vector2(280,0),Vector2(100,46)),SOFT,INK,17)
			text_at(o+Vector2(100,12),"%d / %d" % [photo_index+1,gallery.size()],16,INK,180,true)

func _list(body:Rect2):
	var x := body.position.x
	var y := body.position.y
	var h := body.size.y
	var w := body.size.x
	var tours = g.panel=="views"
	var left := 0.0 if tours else w*0.425
	var right := w-left
	var cols := 2 if tours else 1
	var line_h := 50 if g.mobile else 45
	if not tours:
		box(Rect2(x,y,left-21,h),Color("e1ebea"),12)
		var sw := minf(left-41,(h-48)/2)
		map_rect = Rect2(x+(left-sw-21)/2,y+(h-29-sw*2)/2,sw,sw*2)
		text_at(Vector2(x+2,y+h-35),"© OpenStreetMap contributors",13,INK,left-25,true)
		text_at(Vector2(x+2,y+h-19),"ODbL 1.0   ·   openstreetmap.org/copyright",11,MUTED,left-25,true)
		draw_texture_rect(atlas,map_rect,false)
		for i in g.stops.size():
			var s = g.stops[i]
			var at := _map_xy(s)
			draw_circle(at,5,WHITE)
			draw_circle(at,3.7,Color("258571") if g.seen.has(i) else Color("e6893e"))
		if not selected.is_empty():
			var mark := _map_xy(selected)
			draw_circle(mark,7,Color("7a49a2"))
			draw_arc(mark,9,0,TAU,24,WHITE,2,true)
		arrow(_map_xy(g.p),g.yaw,11)
		text_at(Vector2(x+14,y+11),"北",15,INK)
		arrow(Vector2(x+22,y+46),0,9)
		action("atlas",map_rect)
	x += left
	search.position = Vector2(x,y)
	search.size = Vector2(right,46)
	var term := search.text.strip_edges().to_lower()
	filtered.clear()
	if tours:
		for i in g.views.size():
			if term.is_empty() or ("%03d %s" % [i+1,g.views[i][0]]).to_lower().contains(term):
				filtered.append(i)
	else:
		for i in g.stops.size():
			var tag = g.stops[i]
			var question: String = tag.n+ZONES[int(tag.zone)]+("运20胖妞y20y-20" if i==58 else "")
			if term.is_empty() or question.to_lower().contains(term):
				filtered.append(i)
	rows = maxi(1,floori((h-61-59)/line_h))
	if opening!=-1:
		scroll = floori(float(opening)/cols)-floori(rows/2.0)
		opening = -1
	var max_scroll := maxi(0,ceili(float(filtered.size())/cols)-rows)
	scroll = clampi(scroll,0,max_scroll)
	list_rect = Rect2(x,y+57,right,rows*line_h)
	for n in rows*cols:
		var j := scroll*cols+n
		if j>=filtered.size():
			break
		var idx: int = filtered[j]
		var area := Rect2(x+(right-8)/cols*(n%cols),y+57+floori(float(n)/cols)*line_h,(right-8)/cols-4,line_h-3)
		var on = g.view==idx if tours else selected.get("id",-1)==idx
		var fill := Color("d5e9e6") if on else WHITE
		if not g.mobile and area.has_point(get_local_mouse_position()):
			fill = Color("e0edf0")
		box(area,fill,7)
		var o := area.position+Vector2(12,(area.size.y-23)/2)
		if tours:
			text_at(o,"%03d" % (idx+1),15,ACCENT)
			text_at(o+Vector2(49,0),g.views[idx][0],16,INK,area.size.x-71)
		else:
			var s = g.stops[idx]
			draw_circle(o+Vector2(6,12),4.8,Color("258571") if g.seen.has(idx) else Color("e6893e"))
			text_at(o+Vector2(24,0),s.n,17,INK,area.size.x-150)
			text_at(o+Vector2(area.size.x-101,1),g.meters(s),15,MUTED,88,true)
		action("entry"+str(idx),area)
	if max_scroll>0:
		var thumb := list_rect.size.y*rows/(rows+max_scroll)
		box(Rect2(x+right-5,list_rect.position.y+(list_rect.size.y-thumb)*scroll/max_scroll,5,thumb),Color("a5bcc5"),2)
	if filtered.is_empty():
		text_at(Vector2(x,y+119),"没有匹配的结果",17,MUTED,right,true)
	var foot := body.end.y-50
	if tours:
		text_at(Vector2(x,foot+13),"共 %d 处　点击机位进入取景" % filtered.size(),17,MUTED)
		button("page-","上一页",Rect2(x+right-256,foot,120,48),SOFT,INK)
		button("page+","下一页",Rect2(x+right-126,foot,126,48),INK,WHITE)
	else:
		text_at(Vector2(x,foot+13),selected.get("n",""),16,ACCENT,right-248)
		button("target","导航",Rect2(x+right-233,foot,96,48),SOFT,INK,17,8,Color("cfdce1"))
		button("warp","传送到这里",Rect2(x+right-126,foot,126,48),INK,WHITE,17)

func _map_xy(s) -> Vector2:
	return map_rect.position+(Vector2(s.x,s.z)-MAP_ORIGIN)/MAP_SIZE*map_rect.size

func _config(b:Rect2):
	var x := b.position.x
	var y := b.position.y
	var w := b.size.x
	var pitch := b.size.y/8.0
	var row := 0
	for info in [["画质","quality",["流畅","均衡","高清"],g.quality],["时间","day",["晴天","黄昏","夜晚"],g.day],["服装","skin",["经典蓝","湖水青","樱花粉","日落橙"],g.skin],["头饰","hat",["原版发型","圣诞帽"],int(g.hat)],["音效","sound",["关闭","开启"],int(g.sound)]]:
		var h := pitch*row+y
		text_at(Vector2(x+8,h+11),info[0],18,INK)
		for i in info[2].size():
			var active = i==info[3]
			var step := minf((w-136)/4,171)
			button(info[1]+str(i),info[2][i],Rect2(x+126+step*i,h,step-10,pitch-10),ACCENT if active else WHITE,WHITE if active else INK,17,8,Color("d5e1e4"))
		row += 1
	var a := y+pitch*5+5
	var actions := [["first","切换视角"],["home","回东大门"],["fps","显示帧率" if not g.fps_on else "隐藏帧率"]]
	if g.mobile:
		actions.append(["gallery","游戏相册"])
	else:
		actions.append_array([["full","全屏切换"],["load","合并存档"],["save","导出存档"]])
	actions.append(["quit","退出游戏"])
	var step := w/actions.size()
	for i in actions.size():
		button(actions[i][0],actions[i][1],Rect2(x+step*i,a,step-9,pitch-10),INK,WHITE,16)
	var tip := "左侧摇杆移动，拖动空白区域转向。点箭头图标跳跃，飞行时长按可升高。" if g.mobile else "WASD 移动　 Shift 加速　 空格跳跃或上升　 C 下降　 V 切换视角　 鼠标拖动转向，滚轮调整距离"
	var note := "点左侧地图可传送。探索进度自动保存在本机。手机发热时可切换至流畅档。" if g.mobile else "M 地图　 J 手册　 G 取景　 P 拍照　 F 起飞　 E 鬼畜舞　 F3 帧率　 F11 全屏　 Esc 返回"
	text_at(Vector2(x+5,a+pitch+14),tip,16,MUTED,w-10)
	text_at(Vector2(x+5,a+pitch+49),note,16,MUTED,w-10)

func _journal(b:Rect2):
	var w := b.size.x
	var x := b.position.x
	var y := b.position.y
	var entries := [["长安足迹",g.seen.size(),g.stops.size()],["三航纪念章",g.taken.size(),g.items.size()],["舞蹈打卡",g.moves.size(),g.stops.size()]]
	for i in 3:
		var col := x+w*i/3.0
		box(Rect2(col,y,w/3-8,104),Color("e2edec"),12)
		text_at(Vector2(col+16,y+11),entries[i][0],16,ACCENT)
		text_at(Vector2(col+16,y+39),"%02d / %02d" % [entries[i][1],entries[i][2]],23,INK,-1,false,true)
		box(Rect2(col+16,y+81,w/3-42,5),WHITE,2)
		box(Rect2(col+16,y+81,(w/3-42)*float(entries[i][1])/entries[i][2],5),ACCENT,2)
	text_at(Vector2(x,y+121),"计时挑战",22,INK,-1,false,true)
	if g.race>=0 or not g.target.is_empty():
		button("cancel","结束导航或挑战",Rect2(x+w-174,y+111,164,43),GOLD,INK)
	var dh := (b.size.y-164)/maxi(g.routes.size(),1)
	for i in g.routes.size():
		var a = g.routes[i]
		var yy:float = y+166+i*dh
		box(Rect2(x,yy,w-8,dh-8),WHITE,11)
		text_at(Vector2(x+16,yy+13),a.n,20,INK,-1,false,true)
		text_at(Vector2(x+16,yy+51),a.info,16,MUTED,w-340)
		text_at(Vector2(x+w-304,yy+dh/2-17),"最佳  %.1f 秒" % g.records[str(i)] if g.records.has(str(i)) else "尚未挑战",15,ACCENT,158,true)
		button("race"+str(i),"出发",Rect2(x+w-132,yy+dh/2-29,104,48),INK,WHITE,18)



func _hit(p:Vector2) -> String:
	for i in range(hot.size()-1,-1,-1):
		if hot[i][1].has_point(p):
			return hot[i][0]
	return ""

func _press(index:int,p:Vector2):
	if g.taking_photo or (search.visible and search.get_rect().has_point(p)):
		return
	if search.has_focus():
		search.release_focus()
	var id := _hit(p)
	if id=="stick" or (id.is_empty() and g.mobile and g.panel=="" and not g.photo and p.x<260 and p.y>size.y-256):
		drag[index] = ["stick",p,scroll]
		_stick_move(p)
	elif id=="jump" or id=="down":
		drag[index] = [id,p,scroll]
		if id=="jump":
			g.ascend = true
			if g.view<0:
				g.jump()
		else:
			g.descend = true
	elif not id.is_empty() or g.panel!="":
		drag[index] = [id,p,scroll]
	else:
		drag[index] = ["look",p,scroll]

func _stick_move(p:Vector2):
	joy = (p-joy_origin).limit_length(56)
	g.joystick = Vector2(joy.x,-joy.y)/56.0
	if g.joystick.length()<0.09:
		g.joystick = Vector2.ZERO
	queue_redraw()

func _motion(index:int,p:Vector2):
	if not drag.has(index):
		return
	var d = drag[index]
	if d[0]=="stick":
		_stick_move(p)
	elif d[0]=="look":
		g.rotate_view(p-d[1])
		d[1] = p
	elif g.panel in ["map","views"] and list_rect.has_point(d[1]):
		scroll = int(d[2])+roundi((d[1].y-p.y)/(50.0 if g.mobile else 45.0))
		queue_redraw()

func _release(index:int,p:Vector2):
	if not drag.has(index):
		return
	var d = drag[index]
	drag.erase(index)
	match d[0]:
		"stick":
			g.joystick = Vector2.ZERO
			joy = Vector2.ZERO
		"jump":
			g.ascend = false
		"down":
			g.descend = false
		"look","":
			return
		"atlas":
			if map_rect.has_point(p):
				select_at(p)
		_:
			if p.distance_to(d[1])<25 and _hit(p)==d[0]:
				run_action(d[0])
	queue_redraw()

func select_at(p:Vector2):
	var coord := (p-map_rect.position)/map_rect.size*MAP_SIZE+MAP_ORIGIN
	var best := 14.0
	var idx := -1
	for i in g.stops.size():
		var d := _map_xy(g.stops[i]).distance_to(p)
		if d<best:
			best = d
			idx = i
	search.clear()
	if idx>=0:
		selected = g.stops[idx]
		opening = idx
	elif g.inside(coord.x,coord.y):
		selected = {"x":coord.x,"z":coord.y,"n":"自选位置"}
	else:
		g.pop("请选择校区内的位置")
	queue_redraw()

func _input(event:InputEvent):
	if not g.initialized or event.device==InputEvent.DEVICE_ID_EMULATION:
		return
	if event is InputEventKey and event.pressed:
		if search.has_focus():
			if event.keycode==KEY_ESCAPE:
				search.release_focus()
				get_viewport().set_input_as_handled()
			return
		if not event.echo:
			_keyboard(event.keycode)
		return
	if event is InputEventScreenTouch:
		if not g.mobile:
			g.mobile = true
			queue_redraw()
		if event.pressed:
			_press(event.index,event.position)
		else:
			_release(event.index,event.position)
	elif event is InputEventScreenDrag:
		_motion(event.index,event.position)
	elif event is InputEventMouseMotion:
		_motion(-2,event.position)
	elif event is InputEventMouseButton:
		if event.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN] and event.pressed:
			var sign_ := 1 if event.button_index==MOUSE_BUTTON_WHEEL_DOWN else -1
			if g.panel in ["map","views"]:
				scroll += 3*sign_
				queue_redraw()
			elif g.panel=="":
				g.zoom(sign_)
		elif event.button_index==MOUSE_BUTTON_LEFT:
			if event.pressed:
				if event.double_click and g.panel=="map" and map_rect.has_point(event.position):
					select_at(event.position)
					run_action("warp")
				else:
					_press(-2,event.position)
			else:
				_release(-2,event.position)

func _keyboard(code:int):
	if code==KEY_ESCAPE:
		g.go_back()
		return
	if code==KEY_F3:
		run_action("fps")
	elif code==KEY_F11:
		run_action("full")
	elif g.panel!="":
		match code:
			KEY_M: g.menu("map")
			KEY_J: g.menu("journal")
			KEY_G: g.menu("views")
			KEY_ENTER: 
				if g.panel=="map": run_action("warp")
			KEY_PAGEUP: run_action("page-")
			KEY_PAGEDOWN: run_action("page+")
			KEY_UP: scroll -= 1
			KEY_DOWN: scroll += 1
	elif g.view>=0:
		match code:
			KEY_LEFT: run_action("prev")
			KEY_RIGHT: run_action("next")
			KEY_G: g.go_back()
			KEY_P: g.snap()
			KEY_ENTER: g.enter_view()
			KEY_M: g.menu("views")
	elif g.photo:
		match code:
			KEY_P: g.photo_mode()
			KEY_ENTER: g.snap()
	else:
		match code:
			KEY_M: g.menu("map")
			KEY_J: g.menu("journal")
			KEY_G: g.show_view(0)
			KEY_P: g.photo_mode()
			KEY_F: g.jet()
			KEY_R: 
				if g.near_room>=0: g.show_view(g.near_room)
			KEY_SPACE: g.jump()
			KEY_E: g.groove()
			KEY_V: g.change_view()
	queue_redraw()

func run_action(id:String):
	if id in tabs or id=="gallery":
		g.menu(id)
		return
	match id:
		"close": g.go_back()
		"snap": g.snap()
		"photo": g.photo_mode()
		"prev": g.show_view(g.view-1)
		"next": g.show_view(g.view+1)
		"reset": g.show_view(g.view)
		"minus": g.zoom(1.6)
		"plus": g.zoom(-1.6)
		"light":
			g.day = (g.day+1)%3
			g.world.set_day(g.day)
			g.save()
		"enter": g.enter_view()
		"room": g.show_view(g.near_room)
		"jet": g.jet()
		"dance": g.groove()
		"first":
			g.close_panel()
			g.change_view()
		"sprint": g.sprint = not g.sprint
		"target":
			if g.view>=0:
				g.close_panel()
				g.go_back()
			g.race = -1
			g.target = selected
			g.close_panel()
		"warp":
			if selected.has("id"):
				g.warp(selected)
			else:
				g.custom_warp(selected)
		"cancel":
			g.race = -1
			g.target = {}
			g.close_panel()
		"page-": scroll -= rows
		"page+": scroll += rows
		"album-": _load_album(photo_index-1)
		"album+": _load_album(photo_index+1)
		"home": g.warp_to(0)
		"save": g.transfer(false)
		"load": g.transfer(true)
		"fps": g.fps_on = not g.fps_on
		"full":
			var full := DisplayServer.window_get_mode()==DisplayServer.WINDOW_MODE_FULLSCREEN
			DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED if full else DisplayServer.WINDOW_MODE_FULLSCREEN)
		"quit":
			g.save()
			get_tree().quit()
		_:
			if id.begins_with("entry"):
				var i := int(id.substr(5))
				if g.panel=="views":
					g.show_view(i)
				else:
					selected = g.stops[i]
			elif id.begins_with("race"):
				g.begin_race(int(id.substr(4)))
			elif id.length()>1:
				var i := int(id.right(1))
				match id.left(-1):
					"quality":
						g.quality = i
						g.world.set_quality(i)
					"day":
						g.day = i
						g.world.set_day(i)
					"skin":
						g.skin = i
						g._update_trim()
					"hat": g.hat = bool(i)
					"sound":
						g.sound = bool(i)
						g._fx("pick")
					_: return
				g.save()
	queue_redraw()

