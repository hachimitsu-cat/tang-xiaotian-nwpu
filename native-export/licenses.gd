extends SceneTree
func _init():
	var f=FileAccess.open("res://NOTICES.txt",FileAccess.WRITE)
	f.store_line("Godot Engine 4.5.1 / https://godotengine.org/license/")
	f.store_line(Engine.get_license_text())
	f.store_line(FileAccess.get_file_as_string("res://CAMPUS_CREDITS.txt"))
	f.store_line("Outdoor material maps and skies: Poly Haven (CC0).\nhttps://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky\nhttps://polyhaven.com/a/kloppenheim_06_puresky\n")
	for part in Engine.get_copyright_info():
		f.store_line(part.name)
		for item in part.parts:
			f.store_line(str(item.copyright))
			f.store_line(str(item.license))
	var dict=Engine.get_license_info()
	for license_name in dict:
		f.store_line(license_name)
		f.store_line(dict[license_name])
	f.close()
	quit()
