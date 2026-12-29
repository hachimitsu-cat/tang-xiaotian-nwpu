shader_type spatial;
render_mode unshaded,cull_disabled,world_vertex_coords;
uniform sampler2D atlas : source_color, filter_linear_mipmap;
uniform vec3 focus;
uniform vec3 sunlight;
uniform float radius;
uniform vec3 light_tint = vec3(1.);
uniform float limit2;
varying vec2 addr;
varying vec2 overhead_addr;
varying vec2 aperture;
varying vec2 local_light;
varying float above;
varying float rand_gain;
void vertex() {
    vec3 root = MODEL_MATRIX[3].xyz;
    vec3 delta = root + vec3(0.,9.,0.) - focus;
    float d2=dot(delta,delta);
    float h=length(MODEL_MATRIX[1].xyz);
    float w=length(MODEL_MATRIX[0].xyz);
    vec3 axis=CAMERA_POSITION_WORLD-root-vec3(0.,h*.54,0.);
    vec3 side=normalize(vec3(axis.z,.00001,-axis.x));
    float up=abs(normalize(axis).y);
    float aerial=smoothstep(.19,.89,up);
    vec3 vertical=normalize(mix(vec3(0.,1.,0.), cross(normalize(axis),side), aerial));
    vec3 crown=root+vec3(0.,h*(.534+.095*aerial),0.);
    float extent = (d2<radius*radius || d2>limit2)?0.:1.;
    VERTEX=crown+extent*(side*(UV.x-.5)*w*1.089+vertical*(.5-UV.y)*mix(h*1.076,w*1.089,aerial));
    float tile=floor(INSTANCE_CUSTOM.x*8.+.5);
    vec2 uv=UV;
    uv.x=mix(uv.x,1.-uv.x,step(.5,INSTANCE_CUSTOM.y));
    uv.x+=sin(TIME*1.42+root.x+root.z)*.0026*(1.-UV.y);
    addr=(vec2(mod(tile,4.),floor(tile*.25))+uv*.982+.009)*.25;
    overhead_addr=addr+vec2(0.,.5);
    above=smoothstep(.549,.73,up);
    aperture=(UV-vec2(.5,.392))*vec2(2.21,-2.67);
    local_light=vec2(dot(sunlight,side),dot(sunlight,vertical));
    rand_gain=.883+INSTANCE_CUSTOM.z*.144;
}
void fragment() {
    vec4 col=texture(atlas,addr);
    if(above>.001)col=mix(col,texture(atlas,overhead_addr),above);
    ALPHA = col.a;
    ALPHA_SCISSOR_THRESHOLD = .315;
    vec2 p=clamp(aperture,vec2(-1.),vec2(1.));
    float direct=clamp(.5+dot(local_light,p)*.875,0.,1.);
    vec3 diffuse=mix(vec3(.447,.489,.507),vec3(1.345,1.209,1.047),direct);
    ALBEDO=col.rgb*light_tint*COLOR.rgb*diffuse*rand_gain;
}
