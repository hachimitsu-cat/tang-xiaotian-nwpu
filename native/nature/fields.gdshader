// The low relief below the DEM uses the same 2025-11 Sentinel colour field.
shader_type spatial;
render_mode cull_disabled,unshaded,fog_disabled;
uniform vec3 air_color : source_color;
uniform vec3 field_light : source_color;
uniform sampler2D terrain_color : source_color,repeat_disable,filter_linear_mipmap_anisotropic;
uniform sampler2D meadow : repeat_enable,filter_linear_mipmap;
varying vec2 ground_coord;
void vertex(){ground_coord=(MODEL_MATRIX*vec4(VERTEX,1.)).xz;}
void fragment(){
    vec2 loc=(ground_coord-vec2(1024.,1536.))*(.68/40960.);
    vec3 c=texture(terrain_color,loc+.5).rgb;
    float band=texture(meadow,ground_coord*.00237).g;
    float grass=texture(meadow,ground_coord*.045).g;
    float d=length(CAMERA_POSITION_WORLD.xz-ground_coord)*.68;
    float scatter=1.-exp(-.000102*max(0.,d-1350.));
    float haze=mix(.139+.49*scatter,.83,smoothstep(.16,.9,scatter));
    vec3 patch=mix(c,vec3(.117,.168,.069),.16)*(.55+.84*band+.42*grass);
    float exposed=smoothstep(200.,1700.,d);
    patch*=field_light;
    ALBEDO=mix(patch,air_color*.82,mix(.0,haze,exposed));
}
