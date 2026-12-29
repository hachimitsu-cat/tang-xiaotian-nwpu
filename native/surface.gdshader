shader_type spatial;
render_mode cull_disabled,diffuse_burley;
#include "res://nature/ground_shade.gdshaderinc"
uniform sampler2D terrain : filter_linear_mipmap_anisotropic,repeat_disable;
uniform sampler2D lane_field : filter_linear_mipmap_anisotropic,repeat_disable;
uniform sampler2D ambient_mask : filter_linear_mipmap,repeat_disable;
uniform sampler2D turf : filter_linear_mipmap,repeat_enable;
uniform sampler2D tar : filter_linear_mipmap_anisotropic,repeat_enable;
uniform sampler2D relief : hint_normal,filter_linear_mipmap,repeat_enable;
uniform sampler2D paving : filter_linear_mipmap_anisotropic,repeat_enable;
uniform sampler2D cracks : filter_linear_mipmap,repeat_enable;
uniform bool road;
uniform sampler2D spill : repeat_disable,filter_linear;
uniform float lamps;
varying vec3 wp;
varying float kind;
void vertex(){
 wp=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
 kind=floor(COLOR.a*16.+.5)-1.;
}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float line(float v,float width){
 float w=clamp(fwidth(v),.0001,.5);
 return (1.-smoothstep(width,width+w,abs(fract(v+.5)-.5)))*min(1.,width*4./w);
}
void fragment(){
 vec2 p=wp.xz;
 vec2 atlas=(p-vec2(240.,0.))/vec2(1536.,3072.);
 float occl=texture(ambient_mask,atlas).r;
 float grit=texture(tar,p/5.14).g;
 float smudge=texture(cracks,p/16.2).g;
 float near=1.-smoothstep(38.,135.,length(VERTEX));
 vec3 col=COLOR.rgb;
 float id=kind;
 float rough=.82;
 if(!road){
    col=texture(terrain,atlas).rgb;
    float grass=smoothstep(.022,.12,col.g-max(col.r,col.b));
    float roadmix=smoothstep(.021,.08,col.b-col.r)*(1.-step(.77,col.r));
    vec3 lawn=texture(turf,p/7.26).rgb;
    vec3 stone=texture(paving,p/8.3).rgb;
    if(col.g>col.r&&col.g>col.b&&col.r<.385)grass=1.;
    vec2 cell=p/vec2(1.47,1.47);
    float cut=max(line(cell.x,.007),line(cell.y,.007));
    float tile=step(.66,col.r)*step(col.b,col.r)*step(abs(col.r-col.g),.123);
    col=mix(col,vec3(dot(col,vec3(.25,.65,.1)))*vec3(.884,.91,.936),.82*tile);
    col=col*(.568+.69*stone)*(.954+.062*hash(floor(cell)))*(1.-tile*cut*.38*near);
    col=mix(col,vec3(.306,.331,.349)*(.51+grit),roadmix*.8);
    col=mix(col,vec3(.332,.409,.221)*(.335+1.33*lawn)*(.79+.42*smudge),grass*.96);
 }else if(id<.5){
    // Channels store the concrete sections, wheel tracks and gutter grime
    // in world space through curves and the rounded union of intersections.
    vec3 trace=texture(lane_field,atlas).rgb;
    float mix_tar=clamp(trace.r*1.08,0.,1.);
    float dust=texture(cracks,mat2(vec2(.757,.652),vec2(-.652,.757))*p/31.7).r;
    float stone=texture(paving,p/6.81).g;
    float inset=texture(tar,p/1.94).g;
    float aggregate=.59+.83*grit+.42*(inset-.42)*near;
    float wear=1.-.106*trace.g-.24*trace.b;
    vec3 tar_col=vec3(.313,.322,.328)*aggregate*(.77+.37*dust+.18*smudge);
    vec2 slabs=p/vec2(6.2,7.1);
    float seam=max(line(slabs.x,.0029),line(slabs.y,.0027));
    vec3 cement=vec3(.546,.532,.495)*(.617+.61*stone+.213*smudge)
      *(.954+.066*hash(floor(slabs)))*(1.-.43*seam*near);
    col=mix(tar_col,cement,mix_tar)*wear;
    col=mix(col,col*vec3(1.067,1.,.89),.45*trace.b+.2*dust);
    rough=clamp(.824+.18*(grit-.5)-.082*trace.g+.066*trace.b,.57,.97);
 }else if(id<1.5){
    vec2 cell=p/vec2(1.15,.574);
    cell.x+=.5*mod(floor(cell.y),2.);
    float cut=max(line(cell.x,.006),line(cell.y,.012));
    col=vec3(.574,.574,.566)*(.492+texture(paving,p/8.8).g*.82+.18*grit)*(.889+.18*hash(floor(cell)))*(1.-near*cut*.41);
 }else if(id<2.5){
    vec3 block=vec3(.665,.661,.644);
    if(p.y>1534.&&p.y<1918.&&abs(p.x-680.)<27.)
       block=mix(vec3(.153,.163,.159),vec3(.878,.625,.162),step(1.,mod(UV.x/1.28,2.)));
    col=block*(.71+.51*grit)*(.938+.122*hash(vec2(floor(UV.x/1.28),4.)))
       *(1.-.51*line(UV.x/1.28,.008)*near)*(.52+.48*smoothstep(.015,.18,wp.y));
 }else if(id<3.5){
    float bump=line((UV.y>.5?p.y:p.x)*7.,.098);
    if(UV.y>.018&&UV.y<.982)bump=1.-smoothstep(.2,.34,length(fract(p*8.)-.5));
    col=vec3(.718,.559,.256)*(.71+.425*grit+near*(.233*bump-.33*max(line(p.x/.46,.016),line(p.y/.46,.016))));
 }else if(id<4.5){
    float edge=1.-smoothstep(.012,.072,min(UV.y,1.-UV.y));
    float flake=hash(floor(p*59.));
    float scuff=smoothstep(.542,.989,.39*flake+.45*smudge+.43*grit);
    col*=mix(.89,.775+.44*grit-near*(.22*scuff+.09*edge),.96);
    rough=.69+.097*grit;
 }else if(id<5.5){
    vec2 a=abs(UV-.5);
    float gap=step(.39,fract(UV.x*13.3+.86))*step(a.x,.443)*step(a.y,.38)*step(.036,a.y);
    float frame=step(.439,a.x)+step(.381,a.y);
    float bolt=1.-smoothstep(.017,.036,length((a-vec2(.437,.394))*vec2(1.91,1.)));
    col=vec3(.271,.251,.218)*(.49+grit+.21*frame)*(1.-.9*gap)+vec3(.174)*bolt;
    rough=.67;
 }else if(id<6.5){
    float r=length(UV-.5);
    if(r>.494)discard;
    vec2 u=UV-.5;
    float bevel=step(.355,r)*step(r,.411)+step(.452,r)*step(r,.477);
    float engraving=max(line(dot(u,vec2(17.,17.)),.087),line(dot(u,vec2(-17.,17.)),.087));
    float key=1.-smoothstep(.015,.034,length(abs(u)-vec2(.423,.013)));
    col=vec3(.337,.283,.234)*(.37+grit+.39*bevel+.22*engraving*step(.14,r))*(1.-.63*key);
    rough=.65;
 }else if(id<7.5){
    col=texture(turf,p/7.2).rgb*vec3(.7,.867,.52);
 }else if(id<8.5){
    col=vec3(.404,.392,.362)*(.65+.68*grit)*(1.-.46*line(UV.x/.978,.007));
 }else{col*=.65+.74*grit;}
 vec2 bump=texture(relief,p/5.14).rg*2.-1.;
 float bump_scale=road&&id<.5?.384:road&&id>3.5?.097:.19;
 NORMAL=normalize(NORMAL+mat3(VIEW_MATRIX)*vec3(bump.x,0.,bump.y)*(bump_scale*near));
 col*=ground_shade(atlas,length(VERTEX),-VERTEX.z,grit);
 col=clamp(col*mix(.35,1.,occl),vec3(.01),vec3(.91));
 #if CURRENT_RENDERER == RENDERER_COMPATIBILITY
   ALBEDO=col;
 #else
   ALBEDO=pow(col,vec3(2.02));
 #endif
 if(lamps>.01){
   float pools=texture(spill,atlas).r;
   EMISSION=vec3(1.,.72,.38)*lamps*pools*ALBEDO*.86;
 }
 ROUGHNESS=rough;
 SPECULAR=.22;
}
