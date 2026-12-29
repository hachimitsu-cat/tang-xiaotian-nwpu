shader_type spatial;
render_mode cull_disabled,specular_disabled,world_vertex_coords;
uniform sampler2D ground_map : repeat_disable, filter_nearest;
uniform float span;
void vertex(){
    vec2 raw=MODEL_MATRIX[3].xz;
    vec2 local=raw-CAMERA_POSITION_WORLD.xz;
    vec2 offset=-floor(local/span+.5)*span;
    vec2 base=raw+offset;
    vec2 uv=(base-vec2(240.,0.))/vec2(1536.,3072.);
    float turf=textureLod(ground_map,uv,0.).r*255.;
    float edge=length(local+offset)/span;
    if(turf<5.||min(uv.x,uv.y)<0.||max(uv.x,uv.y)>1.||edge>.49){
        VERTEX=vec3(base.x,0.,base.y);
    }else{
        VERTEX.xz+=offset;
        VERTEX.y*=1.-smoothstep(.36,.49,edge);
        VERTEX.x+=.18*VERTEX.y*sin(TIME*2.1+base.x*.72+base.y*.39);
    }
}
void fragment(){
    ALBEDO=COLOR.rgb*vec3(.86,.86,.94);
    BACKLIGHT=ALBEDO*.35;
    ROUGHNESS=.99;
}
