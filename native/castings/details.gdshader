shader_type spatial;
render_mode cull_disabled,diffuse_burley;
uniform sampler2D oxide : repeat_enable,filter_linear_mipmap;
uniform sampler2D stone : repeat_enable,filter_linear_mipmap;
uniform bool iron;
varying vec2 plane;
void vertex(){
    plane=(MODEL_MATRIX*vec4(VERTEX,1.)).xz;
}
void fragment(){
    float wear=texture(oxide,plane*.87).g;
    float pits=texture(stone,plane*2.17).r;
    vec3 color=COLOR.rgb;
    if(iron){
        color*=clamp(.18+.75*pits+.69*wear,.45,1.19);
        color*=mix(vec3(1.),vec3(1.16,.83,.67),smoothstep(.21,.47,wear));
        METALLIC=.36;
        ROUGHNESS=clamp(.47+.37*wear,.47,.89);
    }else{
        color*=clamp(.52+.36*wear+.46*pits,.63,1.11);
        METALLIC=0.;
        ROUGHNESS=.87;
    }
    #if CURRENT_RENDERER == RENDERER_COMPATIBILITY
        ALBEDO=color;
    #else
        ALBEDO=pow(color,vec3(2.1));
    #endif
}
