// Preserve the textured bark above a hand-limed lower trunk.
shader_type spatial;
render_mode cull_disabled,specular_disabled;
uniform sampler2D bark_tex : source_color,repeat_enable,filter_linear_mipmap;
varying vec3 world;
varying vec2 lime;
void vertex(){
    world=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
    vec3 root=MODEL_MATRIX[3].xyz;
    float r=fract(dot(sin(root.xz),vec2(158.15,73.13)));
    float lane=step(4.63,length(MODEL_MATRIX[1].xyz));
    bool waterside=root.x>988.&&root.x<1214.&&root.z>751.&&root.z<1110.;
    lime=vec2((1.39+.42*r)*lane,waterside?.86:.72*step(.112,r));
}
void fragment(){
    vec4 tex=texture(bark_tex,UV);
    vec3 oak=tex.rgb*COLOR.rgb;
    float level=lime.x+.065*(tex.g-.29)+.05*sin(world.x*13.+world.z*19.);
    float painted=(1.-smoothstep(level-.012,level+.018,world.y))*lime.y;
    vec3 wash=vec3(.77,.762,.695)*(.64+.69*tex.r);
    ALBEDO=mix(oak,wash,painted)*mix(.47,1.,smoothstep(-.12,.63,world.y));
    ROUGHNESS=.968;
}
