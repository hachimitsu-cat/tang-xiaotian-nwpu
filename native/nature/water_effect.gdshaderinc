uniform sampler2D waves : repeat_enable, filter_linear_mipmap;
uniform sampler2D shore : repeat_disable, filter_linear;
uniform vec3 deep : source_color;
uniform vec3 shallow : source_color;
uniform vec3 sky_tint : source_color;
uniform vec3 solar;
uniform vec3 sun_color : source_color;
varying vec3 pos;
void vertex() {
    pos=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
}
#ifdef SURROUNDINGS
uniform sampler2D color_buffer : hint_screen_texture, repeat_disable, filter_linear;
uniform sampler2D depth_buffer : hint_depth_texture, repeat_disable, filter_nearest;
uniform int steps=8;
uniform float trace_extent=325.;
#endif
void fragment(){
    vec2 p=pos.xz;
    bool square_pool=p.x>1460.;
    float depth=square_pool?.855:texture(shore,(p-vec2(672.,704.))/vec2(768.,1792.)).r;
    if(depth<.18)discard;
    vec3 a=texture(waves,p*vec2(.019,.036)+TIME*vec2(.007,-.011)).xyz-.5;
    vec3 b=texture(waves,p.yx*vec2(.065,.042)-TIME*vec2(.009,.025)+a.xy*.031).xyz-.5;
    vec2 wave=(a.rg+.59*b.gb)*(square_pool?.77:1.);
    vec3 eye=normalize(CAMERA_POSITION_WORLD-pos);
    vec3 N=normalize(vec3(wave.x*.062,1.,wave.y*.061));
    float fr=pow(1.-clamp(dot(N,eye),0.,1.),2.);
    vec3 refl=reflect(-eye,N);
    vec3 base=mix(shallow,deep,smoothstep(.225,.9,depth+.018*a.z));
    vec3 reflected=sky_tint*(.82+.13*refl.y+.068*a.b);
    float weight=.167+.314*fr;
    float inlet=(1.-smoothstep(28.,75.,length(p-vec2(1112.,900.7))))*(square_pool?0.:1.);
    base=mix(base,shallow*vec3(.72,1.54,1.47),inlet*.74);
    #ifdef SURROUNDINGS
        float raylen=length(CAMERA_POSITION_WORLD-pos);
        if(raylen<trace_extent && eye.y<.94) {
            vec3 v=mat3(VIEW_MATRIX)*refl;
            // Inline the depth lookups. The GLES renderer declares these samplers
            // after custom functions and before the main fragment program.
            vec4 result=vec4(0.);
            float lo=.21,hi=0.;
            float t=max(1.,-VERTEX.z*.047);
            int refinements=0;
            for(int i=0;i<16;i++) {
                if(i>=steps && hi==0.)break;
                vec3 probe=VERTEX+v*t;
                if(probe.z>-.1)break;
                vec4 proj=PROJECTION_MATRIX*vec4(probe,1.);
                vec2 uv=proj.xy/proj.w*.5+.5;
                float radius=max(abs(uv.x-.5),abs(uv.y-.5));
                if(radius>.499)break;
                float scene_z=textureLod(depth_buffer,uv,0.).r;
                #if CURRENT_RENDERER == RENDERER_COMPATIBILITY
                    scene_z=scene_z*2.-1.;
                #endif
                vec4 hit=INV_PROJECTION_MATRIX*vec4(uv*2.-1.,scene_z,1.);
                float err=hit.z/max(.00001,hit.w)-probe.z;
                if(err>0.){
                    hi=t;
                    float confidence=(1.-smoothstep(.33,.495,radius))*(1.-smoothstep(1.5,6.,err/(hi-lo+.14)));
                    result=vec4(textureLod(color_buffer,uv,0.).rgb,confidence);
                }else lo=t;
                if(hi>0.){
                    if(++refinements>=4)break;
                    t=(lo+hi)*.5;
                }else t=t*1.82+1.;
            }
            result.a*=(1.-smoothstep(trace_extent*.66,trace_extent,raylen))*(1.-smoothstep(.86,.94,eye.y));
            reflected=mix(reflected,result.rgb*vec3(.88,.94,.93),result.a);
            weight=mix(weight,.39+.48*fr,result.a)*(1.-.187*inlet);
        }
    #endif
    vec3 water=mix(base,reflected,weight);
    water*=mix(.73,1.,smoothstep(.18,.57,depth));
    vec3 fine=texture(waves,p*vec2(.24,.31)+TIME*vec2(.043,.071)).xyz-.5;
    float detail=(1.-smoothstep(17.,90.,-VERTEX.z));
    float contrast=(.04+.08*fr)*detail;
    water+=contrast*(fine.g*.29+fine.x*.42+a.b+b.g*.62)*vec3(.76,.97,1.14);
    float glint=pow(max(0.,dot(refl,solar)),540.);
    water+=sun_color*.59*glint;
    ALBEDO=water*(1.+.047*(a.b+b.r));
}
