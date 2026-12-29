shader_type spatial;
render_mode unshaded,cull_disabled,depth_draw_never;
void fragment(){
    vec2 p=(UV-.5)*vec2(2.42,4.52);
    p.y+=1.17;
    float width=abs(p.x)-p.y*.29;
    float damp=smoothstep(.0,.45,p.y)*(1.-smoothstep(.53,3.31,p.y));
    float ripples=.6+.4*sin(-TIME*3.1+p.y*9.4+abs(p.x)*4.);
    float path=width-.064*ripples;
    float trail=exp(-135.*path*path)+.8*exp(-440.*(path-.134)*(path-.134));
    ALBEDO=vec3(.76,.85,.88);
    ALPHA=.36*trail*ripples*damp;
}
