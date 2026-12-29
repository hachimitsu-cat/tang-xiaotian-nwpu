// Separated building and canopy shadows for each sun position. Smoothly
// replace real-time shadows when transitioning to the distant tree atlas.
uniform sampler2D cast_field : filter_linear,repeat_disable;
uniform vec2 cascade_end = vec2(174.,72.);
uniform float shade_phase;
vec3 ground_shade(vec2 loc,float range_d,float depth,float grain) {
    if(shade_phase>1.5)return vec3(1.);
    vec4 cast=texture(cast_field,loc);
    vec2 val=shade_phase<.5?cast.rg:vec2(cast.b,clamp((cast.a-.37647)*1.6038,0.,1.));
    float tree=cascade_end.y<=0.?1.:smoothstep(.715*cascade_end.y,cascade_end.y+14.,range_d);
    float block=cascade_end.x<=0.?1.:smoothstep(.789*cascade_end.x,cascade_end.x+1.,depth);
    float dark=max(block*val.x,tree*val.y*(.86+.24*grain));
    float fill=shade_phase>.5?.323:.391;
    // Color in these two surface shaders is sRGB until the final conversion.
    return mix(vec3(1.),vec3(1.)-fill*vec3(1.09,1.,.806),dark);
}
