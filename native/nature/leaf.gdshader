shader_type spatial;
render_mode cull_disabled, specular_disabled;
uniform sampler2D foliage : source_color, filter_linear_mipmap;
uniform float wind_strength = 1.0;
uniform float clip_level = 0.37;
varying float exposure;
varying float edge;
void vertex() {
    vec3 pos = (MODEL_MATRIX * vec4(VERTEX,1.0)).xyz;
    float phase = TIME * 1.56 + dot(pos.xz,vec2(.311,.256));
    float bend = smoothstep(.18,.92,VERTEX.y);
    VERTEX.xz += wind_strength * bend * vec2(.0038*sin(phase)+.00067*cos(pos.y*6.1+TIME*4.),.0029*cos(phase*.72+TIME*.46));
    exposure = .68 + .34*bend + .13*sin(pos.x*1.8+pos.z*2.22+pos.y);
    edge = .05+.13*max(0.,NORMAL.y);
}
void fragment() {
    vec4 leaf = texture(foliage, UV);
    ALPHA = leaf.a;
    ALPHA_SCISSOR_THRESHOLD = clip_level;
    vec3 tint = leaf.rgb*COLOR.rgb*exposure;
    float lightness=dot(tint,vec3(.23,.62,.15));
    tint=mix(tint,vec3(lightness),.155);
    ALBEDO = tint*vec3(.81,.83,.87);
    ROUGHNESS = .97;
    BACKLIGHT = tint*vec3(.58,.57,.38)*(.51+edge);
}
