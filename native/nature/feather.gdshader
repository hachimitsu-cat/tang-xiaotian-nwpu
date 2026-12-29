shader_type spatial;
render_mode cull_disabled;
varying vec3 local_position;
void vertex(){
    local_position=VERTEX;
}
float noise(vec2 pos){
    return fract(52.982*fract(dot(pos,vec2(.06711056,.00583715))));
}
void fragment(){
    vec3 base=COLOR.rgb;
    if(-VERTEX.z<13.){
        vec3 p=local_position;
        vec2 xy=vec2(p.z+.27*p.y,p.y-.37*abs(p.x));
        float angle=sin((xy.y*1.27-abs(p.x)*.3)*650.+sin(p.z*47.)*1.7);
        float rough=noise(floor(xy*vec2(138.,571.)));
        float stripes=.87+angle*.075+.21*rough;
        float f=1.-smoothstep(3.,13.,-VERTEX.z);
        base*=mix(1.,stripes,f);
        if(p.y>.374){
            float glow=pow(1.-abs(dot(NORMAL,VIEW)),2.);
            base+=vec3(.012,.076,.059)*glow;
        }
    }
    ALBEDO=base;
    ROUGHNESS=.88;
    SPECULAR=.19;
}
