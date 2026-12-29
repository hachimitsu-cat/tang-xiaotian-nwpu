shader_type spatial;
render_mode cull_disabled, diffuse_burley, specular_schlick_ggx;
#include "res://nature/ground_shade.gdshaderinc"
uniform sampler2D runway : filter_linear_mipmap_anisotropic,repeat_enable;
uniform sampler2D runway_wear : filter_linear_mipmap,repeat_enable;
uniform sampler2D limestone : filter_linear_mipmap,repeat_enable;
uniform sampler2D plaster : hint_normal,filter_linear_mipmap,repeat_enable;
uniform sampler2D brick : filter_linear_mipmap,repeat_enable;
uniform sampler2D green : filter_linear_mipmap,repeat_enable;
uniform sampler2D sky_tex : filter_linear_mipmap,repeat_enable;
// Campus canopy and facade heights in the same local coordinates as the road field.
uniform sampler2D skyline : filter_linear,repeat_disable;
uniform bool glazing_detail = false;
uniform float evening;
uniform float night;
varying vec3 wpos;
varying vec3 wn;
varying float finish;
float salt(vec2 p){return fract(52.982*fract(dot(p,vec2(0.06711,0.005838))));}
vec3 atmosphere(vec3 ray,float blur){
    vec2 uv=vec2(atan(ray.z,ray.x)*.159155+.5,acos(clamp(ray.y,-1.,1.))*.31831);
    return textureLod(sky_tex,uv,blur).rgb;
}
// Primary reflections continue behind the viewer, including trees off screen.
// Use height bounds rather than tracing extra scene geometry on mobile GPUs.
vec3 trace_campus(vec3 origin,vec3 ray,vec3 sky){
    vec3 result=sky;
    float visibility=1.;
    for(int j=0;j<15;j++){
        float t=float(j);
        float s=4.2+t*(2.18+t*.442);
        vec3 hit=origin+s*ray;
        if(hit.y<0.0||hit.y>88.0||visibility<.032)break;
        vec3 band=textureLod(skyline,(hit.xz-vec2(240.,0.))/vec2(1536.,3072.),0.).rgb*91.07143;
        float leaves=smoothstep(band.z-.25,band.z+1.4,hit.y)*smoothstep(hit.y-.12,hit.y+1.55,band.y);
        float brickwork=smoothstep(hit.y,hit.y+2.75,band.x);
        float shade=textureLod(green,hit.xz*.145+hit.yy*.071,2.).g;
        leaves*=.42+.61*shade;
        float rows=smoothstep(.32,.52,fract(hit.y/3.87))*(1.-smoothstep(.79,.94,fract(hit.y/3.87)));
        vec3 wall=mix(vec3(.515,.505,.476),vec3(.229,.296,.32),rows);
        vec3 canopy=mix(vec3(.065,.105,.091),vec3(.285,.344,.183),shade);
        vec3 color=mix(wall,canopy,leaves);
        float opacity=visibility*max(brickwork,leaves)*(1.-smoothstep(80.,153.,s)*.57);
        result+=(color-sky)*opacity;
        visibility-=opacity;
    }
    return max(result,vec3(.01));
}
void vertex(){
 wpos=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
 wn=normalize(MODEL_NORMAL_MATRIX*NORMAL);
 finish=floor(COLOR.a*16.+.5)-1.;
}
void fragment(){
 vec3 n=normalize(wn);
 vec3 V=CAMERA_POSITION_WORLD-wpos;
 float dist=max(.01,length(V));V/=dist;
 float id=finish;
 float closeup=1.-smoothstep(40.,178.,dist);
 vec3 col=COLOR.rgb;
 float rough=.87;
 float spec=.22;
 vec3 glow=vec3(0.);
 vec2 st=abs(n.y)>.73?wpos.xz:vec2(dot(wpos.xz,normalize(vec2(n.z,-n.x)+vec2(.0001))),wpos.y);
 vec2 grid=st/vec2(1.42,.74);
 if(id<.5&&col.g>col.r*1.18&&col.g>col.b*1.03)id=5.;
 bool entrance=wpos.x>1596.4&&wpos.x<1611.58&&abs(wpos.z-1220.)<53.5&&wpos.y<17.2;
 bool deck=id<.5&&wpos.y>.18&&wpos.y<.22&&abs(wpos.x-1112.)<11.74&&abs(wpos.z-900.75)<5.02&&col.r>col.g*1.42;
 bool pedestal=length(wpos.xz-vec2(1116.,1196.))<2.43&&wpos.y<4.2;
 bool runway_slab=id>6.5&&id<7.5&&wpos.y<.095&&wpos.z>2450.&&wpos.z<2662.&&wpos.x>978.&&wpos.x<1270.&&col.r>.706&&col.r<.811;
 if(entrance){
    vec2 uv=abs(n.x)>.61?wpos.zy:wpos.xy;
    float grain=texture(limestone,uv*.32).g;
    float dust=texture(runway_wear,uv*.064).g;
    col*=.77+.31*grain+.115*dust;
    col*=.86+.14*smoothstep(.02,1.66,wpos.y);
    if(id>1.5&&id<2.5){
       rough=.381;spec=.423;METALLIC=.29;
    }else{
       rough=.697;
       NORMAL=normalize(NORMAL+vec3(texture(plaster,uv*.23).rg*2.-1.,0.)*.097*closeup);
    }
 }else if(deck||pedestal){
    float bit=texture(runway,st*.646).g;
    col*=.859+.289*bit;
    if(deck){
       col=mix(col,vec3(.858,.309,.241),.4);
       col*=.882+.21*texture(runway_wear,wpos.xz*.21).g+.056*bit;
    }
    rough=.771;
 }else if(runway_slab){
    vec2 cells=(wpos.xz-vec2(1040.,2551.))*mat2(vec2(.99965,.0266),vec2(-.0266,.99965))/vec2(5.55,6.11);
    vec2 aa=clamp(fwidth(cells),vec2(.001),vec2(.37));
    vec2 rim=.5-abs(fract(cells)-.5);
    vec2 joint=(1.-smoothstep(vec2(.0013),aa+.00271,rim))*min(vec2(1.),.009/aa);
    float grain=texture(runway,st*.223).g;
    float patch=texture(runway_wear,st*.0433).g;
    float smudge=texture(limestone,st*.13).g;
    float slab=.947+.101*salt(floor(cells))-.47*max(joint.x,joint.y);
    col=vec3(.455,.47,.488)*(.33+.63*grain+.34*patch+.36*smudge)*slab;
    rough=.851;
    NORMAL=normalize(NORMAL+vec3(texture(plaster,st*.225).rg*2.-1.,0.)*.119*closeup);
 }else if((id>.5&&id<1.5)||(id>7.5&&id<10.5)){
    n*=dot(n,V)<0.?-1.:1.;
    NORMAL=normalize(mat3(VIEW_MATRIX)*n);
    vec3 r=reflect(-V,n);
    float fres=pow(1.-clamp(dot(n,V),0.,1.),3.);
    vec2 cell=st/vec2(1.56,3.88);
    float blinds=salt(floor(cell));
    float horizon=textureLod(green,r.xz*1.98+st*.001,2.).r;
    vec3 base=mix(col,vec3(.106,.179,.222),.28)*(.68+.33*blinds);
    vec3 sky=atmosphere(r,1.34);
    vec3 landscape=mix(vec3(.22,.227,.176)*(.41+horizon),sky,smoothstep(-.042,.06,r.y-horizon*.12));
    float interior=1.;
    if(glazing_detail&&dist<189.&&abs(n.y)<.77){
        vec2 tan_dir=normalize(vec2(n.z,-n.x)+vec2(.00001));
        vec2 proj=vec2(dot(-V.xz,tan_dir),-V.y)/max(.21,dot(n,V));
        // Vary the set-back of roller shades, with a ceiling slab above each room.
        vec2 room=fract(cell+proj*vec2(.366,.144)*(.54+.46*blinds));
        float jamb=smoothstep(0.,.07,min(room.x,1.-room.x));
        float blind=step(.48+blinds*.6,room.y);
        float slat=sin(room.y*119.)*(1.-smoothstep(24.,65.,dist));
        interior=mix(1.,(.76+jamb*.24)+blind*(.42+slat*.105)+smoothstep(.93,.98,room.y)*.31,closeup);
        landscape=mix(landscape,trace_campus(wpos,r,landscape),closeup*.87);
    }
    col=base*(.86-.33*smoothstep(-.15,.24,r.y))*interior;
    glow=landscape*(.36+.32*fres+.061*blinds)*vec3(.84,.93,1.)*(1.-night*.92);
    glow+=vec3(1.,.717,.383)*step(.71,blinds)*(.12+.36*blinds)*night*interior;
    rough=.194+.058*blinds;spec=.4;
 }else if(id>10.5&&id<11.5){
    // Smooth painted sheet metal. Never project wall tile grout on a fuselage.
    n*=dot(n,V)<0.?-1.:1.;
    NORMAL=normalize(mat3(VIEW_MATRIX)*n);
    vec3 r=reflect(-V,n);
    float rim=pow(1.-clamp(dot(n,V),0.,1.),2.66);
    vec3 paint=mix(vec3(.096,.111,.043),atmosphere(r,1.45),smoothstep(-.052,.032,r.y));
    col*=.822+.035*textureLod(limestone,st*.34,1.1).g;
    if(glazing_detail&&dist<145.)paint=mix(paint,trace_campus(wpos,r,paint),.63*closeup);
    glow=paint*(.104+.369*rim)*(1.-night*.87);
    rough=.289;spec=.552;METALLIC=.309;
    if(wpos.z>2466.&&wpos.z<2554.)col*=.684+.318*smoothstep(-.4,.28,n.y);
 }else if((id>2.5&&id<3.5)||(id>4.5&&id<5.5)){
    vec3 grain=texture(green,(wpos.xz+vec2(.4,-.81)*wpos.y)*.26).rgb;
    col=mix(col,vec3(.172,.248,.109),.62)*(.356+grain*1.14);
    col*=.68+.32*max(n.y,0.);
    if(id<3.5)col*=.73+.59*texture(green,wpos.xz*.0241).rgb;
    rough=.96;
 }else if(id>14.5){
    glow=vec3(1.,.724,.429)*(.21+night*3.45+evening*.83);
 }else if(id>12.5){
    glow=col*(id>13.5?.15:.5+night*.5);
 }else{
    float joint=0.;
    float is_brick=step(11.5,id);
    if(abs(id-6.)<.4||abs(id-2.)<.4){
       rough=.44;spec=.35;grid=st/vec2(2.8,1.68);
    }else if(is_brick>.5){grid=st/vec2(.53,.22);grid.x+=.5*mod(floor(grid.y),2.);}
    else if(abs(id-4.)<.4){grid=st/vec2(1.17,.585);}
    vec2 aa=max(vec2(.002),fwidth(grid));
    vec2 edge=.5-abs(fract(grid)-.5);
    vec2 cut=1.-smoothstep(vec2(.002),aa+.006,edge);
    // Filter each axis independently so mortar doesn't turn into stripes
    // at grazing angles. Metal flashings and rails have continuous finishes.
    vec2 footprint=cut*min(vec2(1.),vec2(.018,.023)/aa);
    float masonry=step(.4,min(abs(id-2.),abs(id-6.)));
    joint=max(footprint.x,footprint.y)*masonry;
    vec2 uv=st/5.61;
    float grain=texture(limestone,uv).g;
    float ref=texture(limestone,st*vec2(.113,.024)).r;
    float rain=(1.-smoothstep(.014,.137,edge.x))*masonry;
    col*=.779+.34*grain+.036*salt(floor(grid))*masonry;
    col*=1.-closeup*(.189*joint+.055*rain*(1.-ref));
    col*=.827+.173*smoothstep(0.,2.4,wpos.y);
    if(is_brick>.5)col*=.67+texture(brick,st/4.).rgb*.73;
    vec2 bump=texture(plaster,uv).rg*2.-1.;
    NORMAL=normalize(NORMAL+vec3(bump,0.)*((.053+.13*masonry)*closeup));
 }
 if(wpos.y<1.97&&n.y>.55){
    vec2 coord=(wpos.xz-vec2(240.,0.))/vec2(1536.,3072.);
    col*=ground_shade(coord,dist,-VERTEX.z,.48);
 }
 col=clamp(col,vec3(0.),vec3(.96));
 #if CURRENT_RENDERER == RENDERER_COMPATIBILITY
   ALBEDO=col;
 #else
   ALBEDO=pow(col,vec3(1.96));
   glow=pow(max(glow,vec3(0.)),vec3(1.5));
 #endif
 ROUGHNESS=rough;SPECULAR=spec;EMISSION=glow;
}
