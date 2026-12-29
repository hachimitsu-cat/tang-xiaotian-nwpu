import {textures} from './surfaces.js'

// The campus meshes use several different shaders and often share an atlas
// between stone, greenery and glazing. Only attach relief to solid surfaces.
const profiles={
 'school-wings-wall':['.812,.611',0],
 'teaching-wall':['.812,.611',0],
 'lakeside-0':['1.165,.746',0],
 'lakeside-2':['.283,2.81',3],
 'lakeside-3':['.493,.262',1],
 'campus-curtain-stone':['2.1,1.05',0],
 'campus-curtain-frames':['.72,2.82',3],
 'campus-world-finish-2':['2.1,1.05',0],
 'policy-porcelain':['1.6,.85',0],
 'south-tile':['1.42,1.04',0],
 'south-brick':['.428,.153',1],
 'south-paving':['1.19,.95',2],
 'ocean limestone':['1.409,.905',0],
 'ocean gray brick':['.47,.172',1],
 'automation-clay':['.442,.167',1],
 'swimming-wall':['1.832,.975',0],
 'swimming-roof':['2.1,1.58',3],
 'northern2026':['2.24,1.6',4],
 'architecturalSurface2026':['2.24,1.6',4],
 'canteens26':['2.24,1.6',4]
}
const mapList=['castN','castARM','slabN','slabARM','brickN','plasterN','masonry','cracks']
const names=mapList.map(k=>'fabric_'+k).join(',')
const head=`
uniform sampler2D `+names+`;
float fabHash(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
vec3 fabRead(vec3 v){return normalize(v*2.-1.);}
float fabPower(float v){return v*v*v*v;}
`
function pass(variant,size){
 const selector=variant===4?'(finishType<.5||abs(finishType-4.)<.46||abs(finishType-6.)<.46||abs(finishType-7.)<.46)':'true'
 const slab=variant===4?'abs(finishType-4.)<.46':variant===2?'true':'false'
 const metal=variant===4?'abs(finishType-6.)<.46':variant===3?'true':'false'
 return `
   vec3 facadeBaseNormal=normal;
   float facadeLustre=0.;
   if(`+selector+` && length(vViewPosition)<178.){
     vec3 N=inverseTransformDirection(normal,viewMatrix);
     vec3 P=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
     float D=length(vViewPosition);
     float nearby=1.-smoothstep(25.,171.,D);
     bool flatTop=abs(N.y)>.825;
     bool slab=`+slab+`;
     bool metalPlate=`+metal+`;
     bool brick=`+(variant===1?'true':'false')+`;
     vec3 T=flatTop?normalize(cross(vec3(0.,0.,-1.),N)):normalize(vec3(N.z,0.,-N.x));
     vec3 B=normalize(cross(N,T));
     vec2 st=vec2(dot(P,T),dot(P,B));
     vec2 measure=vec2(`+size+`);
     `+(variant===4?'if(flatTop)measure=vec2(2.07,2.12);if(slab)measure/=vec2(1.15,1.25);':'')+`
     vec2 panel=st/measure;
     if(brick)panel.x+=.5*mod(floor(panel.y),2.);
     vec2 tile=floor(panel);
     float salt=fabHash(tile);
     float count=1.-smoothstep(.17,.684,length(fwidth(panel)));
     vec2 edge=fract(panel);
     vec2 e=(.5-abs(edge-.5))*measure;
     float width=max(.0015,length(fwidth(st))*.37);
     float cut=brick?.011:.007;
     float dist=min(e.x,e.y);
     float seam=(1.-smoothstep(cut-width,cut+width,dist))*count*clamp(.024/width,0.,1.);
     vec2 slope=(1.-smoothstep(vec2(cut),vec2(cut+.017+width),e))*sign(edge-.5)*count;
     vec2 uv=st/4.27;
     float base=texture2D(fabric_masonry,uv).r;
     vec3 arm=texture2D(fabric_castARM,uv).rgb;
     vec3 relief=fabRead(texture2D(fabric_castN,uv).xyz);
     if(slab){
        vec2 grid=st/(measure*5.);
        arm=texture2D(fabric_slabARM,grid).rgb;
        relief=fabRead(texture2D(fabric_slabN,grid).xyz);
     }else if(brick){
        relief=fabRead(texture2D(fabric_brickN,st/vec2(4.97,4.47)).rgb);
     }else if(metalPlate){
        relief=fabRead(texture2D(fabric_plasterN,st/vec2(4.36,5.48)).rgb);
     }
     // Dark rain traces collect under vertical joints and on splash courses.
     float rain=texture2D(fabric_cracks,st*vec2(.291,.038)).g;
     float stain=texture2D(fabric_masonry,st*vec2(.073,.028)).g;
     float black=1.-smoothstep(.03,1.19,P.y+.61*(stain-.48)+.39*(rain-.29));
     float streak=smoothstep(.207,.38,rain)*(.13+.48*exp(-e.x*9.))
                      *smoothstep(.29,.887,edge.y);
     float surface=clamp(1.+(base-.492)*.71+(stain-.478)*.39+(arm.r-.976)*.62,.63,1.38);
     float panelTone=1.+(salt-.5)*(brick?.198:metalPlate?.034:.092);
     vec3 tint=vec3(panelTone)*vec3(1.+.036*(salt-.5),1.,1.-.063*(salt-.5));
     vec3 stainColour=mix(vec3(1.),vec3(.69,.638,.546),clamp(black+.78*streak,0.,1.));
     float lit=dot(diffuseColor.rgb,vec3(.299,.587,.114));
     float weight=smoothstep(.036,.197,lit);
     if(metalPlate||slab)weight=max(weight,.7);
     diffuseColor.rgb*=mix(vec3(1.),tint*surface*stainColour*(1.-.318*seam),nearby*weight);
     vec2 crumble=relief.xy*(metalPlate?.23:slab?.91:brick?.72:1.04);
     vec2 nd=(crumble-.285*slope)*nearby*weight;
     normal=normalize(mat3(viewMatrix)*(N+T*nd.x+B*nd.y));
     float roughnessValue=clamp(arm.g*(slab?.63:metalPlate?.48:.91)-.15*salt,.26,.95);
     #ifdef STANDARD
       roughnessFactor=mix(roughnessFactor,roughnessValue,nearby*weight*.72);
     #else
       vec3 V=normalize(vViewPosition);
       float facing=clamp(dot(normal,V),.0,1.);
       vec3 H=normalize(V+directionalLights[0].direction);
       float highlight=pow(max(.0,dot(normal,H)),mix(122.,6.,roughnessValue));
       facadeLustre=(.009*fabPower(1.-facing)+.036*highlight*(1.-roughnessValue))*nearby*weight;
     #endif
   }
 `
}
const done=new WeakSet()
export function finishCampus(scene){
 scene.traverse(o=>{
   if(!o.isMesh)return
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
     if(!m||done.has(m)||m.transparent)continue
     const key=m.customProgramCacheKey().replace('-probe-v1',''),profile=profiles[key]
     if(!profile)continue
     done.add(m)
     const add=m.onBeforeCompile,old=m.customProgramCacheKey(),[size,type]=profile
     m.onBeforeCompile=function(s,r){
       add.call(this,s,r)
       if(s.fragmentShader.includes('facadeBaseNormal')||!s.fragmentShader.includes('#include <normal_fragment_maps>'))return
       for(const name of mapList)s.uniforms['fabric_'+name]={value:textures[name]}
       s.fragmentShader=head+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+pass(type,size))
         .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nnormal=facadeBaseNormal;')
         .replace('#include <opaque_fragment>',`
            outgoingLight+=facadeLustre*(reflectedLight.directDiffuse+vec3(.012))*vec3(1.04,1.11,1.17);
            #include <opaque_fragment>`)
     }
     m.customProgramCacheKey=()=>old+'-relief-1'
     m.needsUpdate=true
   }
 })
}
