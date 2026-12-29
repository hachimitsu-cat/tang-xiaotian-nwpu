import * as T from 'three'
import {glassPass} from './window-light.js'
// Keep the image linear through occlusion and highlight rolloff. A shallow depth
// neighbourhood adds grounding at contacts, recesses and fenestration.
export function lens(renderer,scene,camera){
 const refreshGlass=glassPass(renderer,scene)
 const frame=new T.Scene(),fixed=new T.OrthographicCamera(-1,1,1,-1,0,1),size=new T.Vector2()
 const canHDR=renderer.extensions.has('EXT_color_buffer_float')
 let sun
 const u={sunScreen:{value:new T.Vector3()},beauty:{value:null},depth:{value:null},texel:{value:new T.Vector2()},lens:{value:new T.Vector2()},range:{value:new T.Vector2()},mode:{value:0},economy:{value:false}}
 const mat=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 vUv;
 uniform sampler2D beauty,depth;
 uniform vec2 texel,lens,range;
 uniform float mode;
 uniform bool economy;
 uniform vec3 sunScreen;
 float eyeZ(vec2 t){
   float d=textureLod(depth,t,0.).r;
   return range.x/(1.-d*(1.-range.x/range.y));
 }
 vec3 reconstruct(vec2 t,float z){return vec3(lens*(t*2.-1.),-1.)*z;}
 vec3 nearby(vec2 t){return reconstruct(t,eyeZ(t));}
 vec3 stable(vec3 a,vec3 b){return dot(a,a)<dot(b,b)?a:b;}
 float visibility(float z){
   if(z>(economy?280.:840.)||z<.32)return 1.;
   vec2 v=vUv;
   vec3 p=reconstruct(v,z);
   vec3 dx=stable(nearby(v+vec2(texel.x,0.))-p,p-nearby(v-vec2(texel.x,0.)));
   vec3 dy=stable(nearby(v+vec2(0.,texel.y))-p,p-nearby(v-vec2(0.,texel.y)));
   vec3 n=normalize(cross(dx,dy)+vec3(0.,0.,.0000000001));
   float worldRadius=clamp(.57+.041*z,.72,14.);
   float px=clamp(worldRadius/(2.*lens.y*texel.y*z),4.,37.);
   float spin=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   vec2 dir=vec2(cos(spin),sin(spin));
   float occ=0.;
   int taps=economy?5:12;
   for(int i=0;i<taps;i++){
      dir=mat2(-.737369,.67549,-.67549,-.737369)*dir;
      float f=(float(i)+.65)/float(taps);
      vec2 stepUV=round(dir*(1.3+px*f*f))*texel;
      vec3 delta=nearby(v+stepUV)-p;
      float l=length(delta);
      float ao=max(0.,dot(delta,n)/(l+.0001)-.087);
      occ+=ao*(1.-smoothstep(.34,1.42,l/worldRadius));
   }
   return 1.-min(.62,occ*(economy?.37:.174))*(1.-smoothstep(economy?145.:340.,economy?280.:840.,z));
 }
 void main(){
   vec3 c=texture2D(beauty,vUv).rgb;
   // Single-sample desktop target: soften high-contrast diagonals in the
   // existing colour pass without multisampling the entire HDR/depth buffer.
   if(economy){
     vec3 a=texture2D(beauty,vUv-texel*.44).rgb;
     vec3 b=texture2D(beauty,vUv+texel*.44).rgb;
     vec3 d=abs(a-b);
     float edge=smoothstep(.038,.22,max(max(d.r,d.g),d.b));
     if(edge>.01){
       vec2 t=texel*vec2(-.44,.44);
       c=mix(c,(a+b+texture2D(beauty,vUv-t).rgb+texture2D(beauty,vUv+t).rgb)*.25,edge*.47);
     }
   }
   float z=eyeZ(vUv),occ=visibility(z);
   c*=vec3(occ,occ*.99+.01,occ*.95+.05);
   // Forward scattering and blue airlight build up between the lens and the
   // subject. Skip the sky: the dome already includes its own solar aureole.
   if(mode<1.5&&z<min(1510.,range.y*.998)){
      vec3 aim=normalize(reconstruct(vUv,1.));
      float forward=max(.0,dot(sunScreen,aim));
      float haze=(1.-exp(-.00086*z))*(1.-smoothstep(310.,1250.,z));
      vec3 air=mode<.5?vec3(.344,.468,.58):vec3(.524,.251,.142);
      vec3 sunTone=mode<.5?vec3(1.,.858,.672):vec3(1.,.55,.204);
      c=mix(c,air,.63*haze)+sunTone*(haze*.51*pow(forward,5.)+.066*pow(forward,24.));
   }
   float lum=dot(c,vec3(.2126,.7152,.0722));
   float t=mode<.5?1.:0.;
   float daylight=t;
   float shade=1.-smoothstep(.045,.37,lum);
   c=mix(vec3(lum),c,.925);
   c*=mix(1.06,1.158,daylight);
   c*=mix(vec3(1.),mix(vec3(1.022,1.003,.979),vec3(.919,.98,1.064),shade),daylight);
   c=pow(max(c,vec3(0.)),vec3(1.032+daylight*.041));
   // Compress specular highlights by luminance, preserving hue in shadows.
   vec3 x=max(vec3(0.),c-.453);
   c=min(c,vec3(.453))+x/(1.+1.812*x);
   c+=vec3(.002,.0029,.0036)*daylight;
   c*=1.-.108*pow(dot(vUv-.5,vUv-.5)*1.8,1.5);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.0657216,.059834))))-.5;
   gl_FragColor.rgb+=grain*.008;
 }`})
 frame.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 let rt=null,last=-1
 return function expose(q,day){
    refreshGlass(q,day,camera)
    if(!q){renderer.render(scene,camera);return}
    renderer.getDrawingBufferSize(size)
    const w=size.x,h=size.y
    const fast=!!window.__DESKTOP__&&!camera.userData.detailed
    const samples=fast?(q===2?2:0):(q===2?4:2)
    u.economy.value=fast&&q===1
    if(!rt||last!==samples){
     if(rt)rt.dispose()
     rt=new T.WebGLRenderTarget(w,h,{type:canHDR?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),samples})
     last=samples
    }
    rt.setSize(w,h)
    renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null)
    const a=Math.tan(T.MathUtils.degToRad(camera.fov*.5))
    u.beauty.value=rt.texture;u.depth.value=rt.depthTexture;u.texel.value.set(1/w,1/h)
    sun??=scene.children.find(o=>o.isDirectionalLight)
    if(sun)u.sunScreen.value.subVectors(sun.position,sun.target.position).transformDirection(camera.matrixWorldInverse)
    u.lens.value.set(a*camera.aspect,a);u.range.value.set(camera.near,camera.far);u.mode.value=day
    renderer.render(frame,fixed)
 }
}
