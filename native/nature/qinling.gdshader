// Real elevation mesh, shaded by its surveyed slopes. This is drawn behind
// the campus with compressed depth, so even phone depth buffers stay precise.
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,depth_draw_opaque;
uniform vec3 atmo : source_color;
uniform vec3 front : source_color;
uniform vec3 back : source_color;
uniform vec3 sunlight;
uniform float contrast;
uniform sampler2D terrain_color : source_color,repeat_disable,filter_linear_mipmap_anisotropic;
uniform sampler2D woodland : repeat_enable, filter_linear_mipmap;
varying vec3 hillside;
varying vec3 slope;
varying float air;
void vertex(){
    hillside=VERTEX;
    slope=NORMAL;
    vec3 ray=VERTEX-CAMERA_POSITION_WORLD;
    float dist=length(ray.xz)*.68;
    air=1.-exp(-.000102*max(0.,dist-1350.));
    float compressed=2840.+784.*(1.-exp(-.000095*dist));
    POSITION=PROJECTION_MATRIX*vec4(mat3(VIEW_MATRIX)*normalize(ray)*compressed,1.);
}
void fragment(){
    vec3 n=normalize(slope);
    float light=max(.0,dot(n,sunlight));
    float shade=.46+.54*light;
    float ripple=texture(woodland,hillside.xz*.00375).g;
    float mosaic=texture(woodland,hillside.xz*.000752).r;
    float blue=smoothstep(180.,2180.,hillside.y);
    vec2 loc=(hillside.xz-vec2(1024.,1536.))*(.68/40960.);
    vec3 pigment=texture(terrain_color,.5+loc).rgb;
    float snow=smoothstep(.39,.77,pigment.b)*blue;
    vec3 ridge=mix(front,back,clamp(.17*blue+air*.63,0.,1.));
    float greenbelt=1.-smoothstep(25.,565.,hillside.y);
    float energy=clamp(contrast*4.04-.291,0.,1.);
    vec3 base=mix(ridge,mix(pigment,vec3(.085,.117,.087),.17),(.31+.32*greenbelt)*energy);
    base*=.39+.95*shade+contrast*(ripple-.5)*1.18+contrast*(mosaic-.5)*.83;
    base+=vec3(1.,.943,.816)*(.163*contrast*light*light+.063*contrast*max(0.,1.-n.y)+.44*energy*snow);
    float haze=clamp(air*.49+.036+.103*exp(-max(0.,hillside.y)*.0054),0.,.74);
    float plains=1.-smoothstep(56.,300.,hillside.y);
    haze=mix(haze,.83,smoothstep(.16,.9,air)*plains);
    ALBEDO=mix(max(base,vec3(.001)),atmo*.82,haze);
}
