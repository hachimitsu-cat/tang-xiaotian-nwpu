shader_type spatial;
render_mode cull_disabled;
varying vec3 world;
void vertex(){world=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec2 local=vec2(world.x+world.z,world.y);
 vec2 st=vec2(local.x+local.y,local.x-local.y)*6.;
 vec2 d=abs(fract(st)-.5);
 if(min(d.x,d.y)>.026||length(VERTEX)>62.) discard;
 ALBEDO=vec3(.081,.147,.122);
 ROUGHNESS=.84;
}
