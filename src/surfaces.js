import scans from './scans.js'
import * as T from 'three'
import asphalt from '../assets/clean_asphalt.jpg'
import cracks from '../assets/asphalt_02.jpg'
import path from '../assets/concrete_tiles_02.jpg'
import pavement from '../assets/concrete_pavement.jpg'
import grass from '../assets/leafy_grass.jpg'
import masonry from '../assets/concrete_wall_007.jpg'
import bricks from '../assets/red_brick.jpg'
import {MeshLambertMaterial} from 'three'
export const textures={}
const load=new T.TextureLoader()
export const ready=Promise.all(Object.entries({asphalt,cracks,path,pavement,grass,masonry,bricks,...scans}).map(async ([key,url])=>{
 const t=await load.loadAsync(url)
 t.wrapT=t.wrapS=T.RepeatWrapping;t.anisotropy=6
 textures[key]=t
}))
export function terrain(t){
 const m=new T.MeshLambertMaterial({map:t})
 m.onBeforeCompile=s=>{
 let pre=''
 for(const [key,texture]of Object.entries(textures)){
 s.uniforms[key]={value:texture};pre+='uniform sampler2D '+key+';\n'
 }
 s.fragmentShader=pre+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 p=vec2(240.+vMapUv.x*1536.,3072.-vMapUv.y*3072.);
 vec3 c=diffuseColor.rgb;
 float geo=1.-smoothstep(.09,.7,length(fwidth(p)));
 vec3 concrete=texture2D(masonry,p/9.4).rgb;
 float grain=texture2D(asphalt,p/5.).r;
 float tile=texture2D(path,p/7.8).g;
 float tile2=texture2D(pavement,p.yx/11.6).g;
 float weather=texture2D(cracks,p/26.).g;
 vec3 turf=texture2D(grass,p/8.6).rgb;
 float wet=texture2D(grass,p/49.).g;
 vec2 u=p-vec2(1601.,1220.);
 // Jointed grey granite on the East Gate forecourt, concrete pavers on the flanks.
 if(u.x>67.&&u.x<112.&&abs(u.y)<700.){
    // Through road with worn hatching and stop bars in front of the east entrance.
    vec3 asphaltColor=vec3(.124,.138,.15)*pow(grain*2.36+.35,2.)*(weather*2.61+.43);
    vec2 h=abs(mod(vec2(p.x+u.y,p.x-u.y),6.)-3.);
    float a=abs(u.y),b=abs(u.x-89.5);
    bool lines=a<50.&&b<18.&&(min(h.x,h.y)<.2||b>17.6||a>49.5);
    bool axis=a>=50.&&abs(b-.43)<.14;
    bool cross=a>52.&&a<60.&&mod(u.x,2.34)<1.13&&b<20.;
    bool white=abs(b-20.6)<.18||cross||a>62.&&abs(b-10.6)<.17&&mod(a,10.)<4.61;
    diffuseColor.rgb=mix(asphaltColor,white?vec3(.63):vec3(.65,.45,.075),(lines||axis||white)?.72*min(1.,weather*2.+.47):0.);
 }else if(u.x>-65.&&u.x<=67.&&abs(u.y)<61.){
    float stripe=abs(u.y);
    vec2 stoneUV=vec2(p.x/2.15,u.y/2.85);
    vec2 g=abs(fract(stoneUV)-.5);
    float joint=1.-smoothstep(.486,.499,max(g.x,g.y));
    float variation=fract(57.13*fract(dot(floor(stoneUV),vec2(.071826,.019578))));
    float tex=pow(grain*2.45+.217,2.)*(.29+1.28*concrete.g)*(.42+1.43*tile2)*(.74+weather*1.14);
    float albedo=(.34+.092*variation)*tex;
    bool border=mod(stripe+7.,23.)<.55||mod(u.x,9.36)<.26;
    vec3 color=border?vec3(.17,.189,.203):vec3(.89,.914,.973)*albedo;
    if(stripe>43.)color=vec3(.68,.73,.74)*(.78*tile);
    if(stripe>48.&&u.x<1.||stripe<52.&&u.x>0.&&u.x<9.87||u.x<1.&&u.x>-63.&&stripe>17.&&stripe<30.)color=turf*vec3(.21,.41,.08);
    if(u.x< -5.&&u.x> -29.||stripe>31.&&stripe<43.){
      color=vec3(.106,.115,.13)*pow(grain*2.31+.32,2.)*(weather*2.61+.39);
      
      if(stripe>31.&&stripe<43.&&abs(stripe-37.)<.18&&mod(p.x,10.)<5.)color=vec3(.64,.59,.47);
      joint=1.;
    }
    diffuseColor.rgb=color*(1.-.45*(1.-joint)*geo);
 }else if(c.g>c.r*1.23&&c.g>c.b*1.39){
    float alpha=smoothstep(.035,.15,c.g-c.r);
    vec3 field=vec3(.202,.304,.091)*turf*(wet*1.3+.27)*min(1.23,c.g*1.76);
    diffuseColor.rgb=mix(c,field*1.22,alpha);
 }else if(c.b>c.r&&c.r>.08&&c.b-c.r<.18&&c.g-c.r<.098){
    diffuseColor.rgb=vec3(.118,.134,.144)*pow(.3+grain*2.39,2.)*(weather*2.31+.42);
 }else if(c.r>.38&&c.r-c.b<.5&&abs(c.g-c.r)<.23){
    diffuseColor.rgb=c*vec3(.75,.78,.84)*pow(.31+tile*1.7,2.)*(weather*.42+.864);
 }else diffuseColor.rgb*=concrete.g*.58+.712;
 `)
 }
 return m
}
// Shared facade shader, local variations depend on the building's world position.
export function exterior(k,tex){
 const m=new MeshLambertMaterial({map:tex})
 m.userData.nightLight={value:0}
 m.customProgramCacheKey=()=>String(k)+'side'
 m.onBeforeCompile=s=>{
 s.uniforms.grassMap={value:textures.grass};s.uniforms.nightLight=m.userData.nightLight;s.uniforms.masonry={value:textures.masonry};s.uniforms.bricks={value:textures.bricks}
 s.vertexShader='varying vec3 globalP;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 globalP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`)
 s.fragmentShader='varying vec3 globalP;uniform sampler2D grassMap;uniform float nightLight;uniform sampler2D masonry;uniform sampler2D bricks;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 uv=fract(vMapUv);
 vec3 tone=texture2D(masonry,vMapUv*.83).rgb;
 vec3 brick=texture2D(bricks,vMapUv*1.35).rgb;
 float grunge=texture2D(masonry,vMapUv/6.).r;
 float randomValue=fract(59.12*fract(dot(floor(vMapUv),vec2(.0327,.1322))));
 float base=1.-.48*exp(-globalP.y*.38);
 vec3 facadeRGB=diffuseColor.rgb;
 if(facadeRGB.b>facadeRGB.r*1.22&&facadeRGB.r<.55){
    vec3 view=normalize(globalP-cameraPosition);
    vec3 N=inverseTransformDirection(normalize(vNormal),viewMatrix);
    vec3 mirror=reflect(view,N);
    float skyReflection=smoothstep(-.04,.31,mirror.y);
    float grazing=1.-abs(dot(view,N));
    vec2 angle=vec2(atan(mirror.z,mirror.x),mirror.y);
    float reflectionTex=texture2D(masonry,angle*vec2(.8,2.)).r;
    float tree=texture2D(grassMap,angle*vec2(.7,1.8)).g;
    float horizon=smoothstep(-.1,.127,mirror.y-.21*tree+.03+globalP.y*.002);
    vec3 environment=mix(vec3(.041,.082,.061)*(.59+tree),vec3(.23,.36,.49)*(.73+.63*reflectionTex),horizon);
    vec2 interiorUv=vMapUv+.32*vec2(view.x+view.z,view.y)/max(.17,1.-grazing);
    float roomWall=step(.965,fract(interiorUv.x*.62));
    float fixture=step(.981,fract(interiorUv.y+.23))*step(.422,fract(interiorUv.x*2.));
    float slat=mod(uv.y*29.,1.);
    vec3 pane=facadeRGB*mix(.54,1.14,randomValue)*(.312+grunge*1.23);
    if(randomValue<.21&&uv.y>.52)pane=mix(pane,vec3(.269,.277,.27),.32+slat*.35);
    diffuseColor.rgb=pane*(1.-roomWall*.34)+.046*fixture+environment*(.12+.24*skyReflection+.436*grazing*grazing);
    if(nightLight>.5&&randomValue<.39) diffuseColor.rgb+=vec3(3.58,1.75,.497)*(.51+uv.y*randomValue);
 }else{
    diffuseColor.rgb*=pow(.43+tone*1.14,vec3(1.3))*base;
    ${k===1?'if(facadeRGB.r>facadeRGB.g*1.26)diffuseColor.rgb=brick*brick*.91;':''}
 }
 `)
 }
 return m
}
// World-space stone, steel and architectural glass for close-up assemblies.
// Coordinates stay fixed when the viewer moves along an elevation.
export function finish(m){
 m.customProgramCacheKey=()=> 'campus-world-finish-2'
 m.onBeforeCompile=s=>{
   s.uniforms.facingTile={value:textures.masonry}
   s.uniforms.leafReflection={value:textures.grass}
   s.vertexShader='varying vec3 surfaceP;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    surfaceP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`)
   s.fragmentShader='varying vec3 surfaceP;uniform sampler2D facingTile,leafReflection;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 P=surfaceP;
    vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
    vec2 coords=abs(nWorld.y)>.62 ? P.xz : vec2(dot(P.xz,vec2(nWorld.z,-nWorld.x)),P.y);
    float micro=texture2D(facingTile,coords*.71).r;
    float macro=texture2D(facingTile,coords*.052).g;
    float tileWear=texture2D(facingTile,coords*vec2(.22,.094)).b;
    vec3 hue=diffuseColor.rgb;
    float nearWall=1.-smoothstep(70.,179.,length(cameraPosition-P));
    float damp=.69+.31*smoothstep(.01,1.71,P.y+.167*micro);
    float face=abs(nWorld.y)<.42?1.:0.;
    float grain=.71+micro*.238+macro*.16+tileWear*.182;
    if(hue.r>.18&&hue.b<hue.r*1.31){
       vec2 band=abs(fract(coords/vec2(2.1,1.05))-.5);
       float edge=1.-smoothstep(.483,.499,max(band.x,band.y));
       outgoingLight*=mix(.966,grain*(1.-.145*(1.-edge)*face)*damp,nearWall);
    }else if(hue.b>hue.r*1.32&&hue.b>.034&&face>.5){
       vec3 view=normalize(P-cameraPosition),mirror=reflect(view,nWorld);
       vec2 rad=vec2(atan(mirror.z,mirror.x),mirror.y);
       float sky=texture2D(facingTile,rad*vec2(.85,1.74)).r;
       float canopy=texture2D(leafReflection,rad*vec2(.66,1.5)).g;
       float l=smoothstep(-.04,.135,mirror.y+.053+.002*P.y-.24*canopy);
       vec3 env=mix(vec3(.058,.098,.079)*(.68+canopy),vec3(.236,.407,.536)*(.6+sky*.85),l);
       float grazing=pow(1.-clamp(abs(dot(nWorld,view)),0.,1.),2.);
       float bright=smoothstep(.115,.37,fogColor.g);
       outgoingLight=outgoingLight*.78+env*(.173+.38*grazing)*bright;
    }else outgoingLight*=.945+.071*micro+.031*tileWear;
    #include <opaque_fragment>`)
 }
 return m
}
