shader_type spatial;
render_mode cull_disabled,specular_disabled;
void vertex(){
    float w=abs(VERTEX.x);
    float flap=TIME*8.4+float(INSTANCE_ID)*3.61;
    float air=.17+.83*smoothstep(-.41,.16,sin(flap*.12));
    VERTEX.y+=max(0.,w-.093)*air*(.6*sin(flap-w*.68)+.17);
}
void fragment(){ ALBEDO=COLOR.rgb; }
