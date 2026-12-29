shader_type spatial;
render_mode cull_disabled, diffuse_burley;
// Layered boxwood sprigs have broad upward-facing leaf normals. They catch
// warm sunlight at their tips, with darker self-shadow near the branch.
uniform sampler2D twig : source_color, filter_linear_mipmap_anisotropic, repeat_disable;
varying float occlusion;
varying vec3 facing;
void vertex(){
    vec3 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
    float tip=smoothstep(-.34,.43,VERTEX.y);
    float breeze=sin(dot(p.xz,vec2(.43,.71))+TIME*1.81)+.3*sin(TIME*2.46+p.z*2.2);
    VERTEX.x+=.0046*breeze*tip;
    occlusion=(.57+.61*tip)*(.922+.1*sin(dot(p,vec3(1.17,3.12,1.63))));
    vec3 n=normalize(MODEL_NORMAL_MATRIX*NORMAL);
    facing=mat3(VIEW_MATRIX)*normalize(vec3(n.x*.53,abs(n.y)+.73,n.z*.53));
}
void fragment(){
    vec4 v=texture(twig,UV);
    ALPHA=v.a;
    ALPHA_SCISSOR_THRESHOLD=.407;
    NORMAL=normalize(facing);
    vec3 c=v.rgb*COLOR.rgb*occlusion;
    ALBEDO=c*vec3(.843,.845,.836);
    BACKLIGHT=c*vec3(.29,.31,.168);
    ROUGHNESS=.83;
    SPECULAR=.138;
}
