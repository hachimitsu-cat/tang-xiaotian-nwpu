import * as T from 'three'

// Capture the actual campus in linear colour for the glass. While walking,
// refill one direction at a time. A cut/teleport takes a complete new probe.
// Never bind a cube face for both reading and writing in the same pass.
const uniforms={
  campusProbe:{value:null},probeWeight:{value:0},
  probeCentre:{value:new T.Vector3()},probeDay:{value:0}
}
const fragment=`
uniform samplerCube campusProbe;
uniform vec3 probeCentre;
uniform float probeWeight,probeDay;
vec3 returnFromGlass(vec3 lit,vec3 P,vec3 n,float amount){
   vec3 toEye=cameraPosition-P;
   float dist=length(toEye);
   float strength=probeWeight*amount*(1.-smoothstep(122.,305.,dist));
   if(strength<.002)return lit;
   vec3 V=normalize(toEye);
   float front=abs(dot(n,V));
   vec3 axis=abs(n.x)>.66?vec3(0.,0.,1.):vec3(1.,0.,0.);
   vec2 uv=vec2(dot(P,axis),P.y)/vec2(1.874,3.116);
   vec2 pane=floor(uv);
   float id=fract(52.982*fract(dot(pane,vec2(.06711056,.00583715))));
   // Slight differences between adjacent panes, plus mild bow at the edges.
   vec2 tilt=(fract(uv)-.5)*.006+vec2(id-.5,fract(id*31.7)-.5)*.007;
   vec3 refl=reflect(-V,normalize(n+axis*tilt.x+vec3(0.,tilt.y,0.)));
   vec3 offset=P-probeCentre;
   float extent=mix(58.,140.,smoothstep(13.,100.,dist));
   // Project against the local sky and a ground plane. Correct tangential
   // parallax only, so a long look down a facade doesn't reflect its own back.
   vec3 lateral=offset-dot(offset,n)*n;
   float groundDistance=clamp(P.y/max(.016,-refl.y),1.,extent);
   vec3 parallax=normalize(refl*groundDistance+lateral*.74);
   vec3 aim=normalize(mix(refl,parallax,.73));
   vec3 sky=textureCube(campusProbe,aim).rgb;
   vec3 reflected=sky*vec3(.76,.91,.999);
   float fresnel=.19+.59*pow(1.-front,3.5);
   float variance=.79+.34*id;
   float sun=probeDay<.5?1.:probeDay<1.5?.83:.49;
   vec3 low=lit*(.62-.18*fresnel)+reflected*(fresnel+.136)*variance;
   low*=mix(.84,1.,smoothstep(.15,4.1,P.y));
   return mix(lit,low,strength*sun);
}
`
const glassNames=new Set(['school-wings-glazing','teaching-glazing','lakeside-1','south-glass','campus-curtain-glass','swimming-glass','automation-glass'])
const composite=new Set(['northern2026','architecturalSurface2026','canteens26'])
const installed=new WeakSet()
export function bindWindowLight(scene){
  scene.traverse(object=>{
    if(!object.isMesh)return
    for(const mat of Array.isArray(object.material)?object.material:[object.material]){
      if(!mat||installed.has(mat)||mat.transparent)continue
      installed.add(mat)
      if(object.name==='室外泳池 · 水面'&&mat.uniforms){Object.assign(mat.uniforms,uniforms);continue}
      let key=mat.customProgramCacheKey().replace('-relief-1','')
      let venue=composite.has(key)
      let pane=glassNames.has(key)||mat.userData?.northernGlass
      if(!venue&&!pane)continue
      const old=mat.onBeforeCompile
      mat.onBeforeCompile=function(s,renderer){
         old.call(this,s,renderer)
         if(s.vertexShader.includes('varying vec3 windowP;')||!s.fragmentShader.includes('#include <opaque_fragment>'))return
         Object.assign(s.uniforms,uniforms)
         const factor=venue?'(finishType>.5&&finishType<1.5?1.:0.)':'1.'
         s.vertexShader='varying vec3 windowP;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
           windowP=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz+cameraPosition;
         `)
         s.fragmentShader='varying vec3 windowP;\n'+fragment+s.fragmentShader.replace('#include <opaque_fragment>',`
          {
            float glazed=${factor};
            if(glazed>0.&&probeWeight>.001){
               vec3 orient=inverseTransformDirection(normal,viewMatrix);
               outgoingLight=returnFromGlass(outgoingLight,windowP,orient,glazed);
            }
          }
          #include <opaque_fragment>`)
      }
      mat.customProgramCacheKey=()=>key+'-probe-v1'
      mat.needsUpdate=true
    }
  })
}
// Small trim, blades of grass and fine road relief are well below a texel
// in a moving reflection. Keep the street base and tree silhouettes.
const detailCache=new WeakMap()
const fineFinish=/^(?:近地植被 \/|路网 · 人行道|标线 · |铸铁雨水篦|球墨铸铁井盖|行进盲道|落叶|沟边落叶|提示盲道|沿阶草|小叶黄杨|红叶石楠|白花|紫花|黄菊)/
export function hideReflectionDetail(scene,hidden){
  let data=detailCache.get(scene)
  if(!data||data.size!==scene.children.length){
    data={size:scene.children.length,list:[]}
    scene.traverse(o=>{
      if(!o.isMesh)return
      const key=o.material?.customProgramCacheKey?.()
      const shrub=key?.startsWith('automation-')&&o.geometry.type==='SphereGeometry'
      if(shrub||o.userData.waterDecoration||o.userData.isSign||fineFinish.test(o.name)||key==='ornamental-foliage'||key==='folded')data.list.push(o)
    })
    detailCache.set(scene,data)
  }
  for(const o of data.list)if(o.visible){o.visible=false;hidden.push(o)}
}
function createCapture(size,fast){
 const rt=new T.WebGLCubeRenderTarget(size,{type:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false})
 const camera=new T.CubeCamera(2.7,413,rt)
 camera.coordinateSystem=T.WebGLCoordinateSystem
 camera.updateCoordinateSystem()
 if(fast)for(const eye of camera.children)eye.userData.reflection=true
 const position=camera.position
 return {rt,camera,position}
}
export function glassPass(renderer,scene){
  let current=null,incoming=null,mode=-1,level=-1,next=0,clock=0,incomingDay=-1
  const centre=new T.Vector3()
  const directions=[0,1,4,5,2,3]
  return function update(q,day,view){
    uniforms.probeWeight.value=0
    if(!q||view.position.y>112)return
    const fast=!!window.__DESKTOP__&&!view.userData.detailed
    const size=fast?(q===2?192:128):(q===2?320:192)
    // A single-shot camera must have a complete capture immediately. During
    // play, swap only whole cube maps and never capture six directions at once.
    const profile=fast?-q:q
    if(!current||level!==profile){
       if(current){current.rt.dispose();incoming.rt.dispose()}
       level=profile;next=0;mode=-1
       current=createCapture(size,fast);incoming=createCapture(size,fast)
    }
    centre.copy(view.position)
    centre.y=Math.max(3.1,Math.min(31.,centre.y*.73+2.1))
    const displacement=current.position.distanceTo(centre)
    const time=performance.now()
    const stale=mode!==day||displacement>52
    const reset=next!==0&&(incomingDay!==day||incoming.position.distanceToSquared(centre)>49*49)
    const cut=reset||stale&&(!fast||next===0)
    const use=()=>{
       if(mode!==day||fast&&current.position.distanceToSquared(centre)>52*52)return
       uniforms.probeWeight.value=1
       uniforms.campusProbe.value=current.rt.texture
       uniforms.probeCentre.value.copy(current.position)
       uniforms.probeDay.value=day
    }
    if(fast&&view.userData.waterCapture){use();return}
    if(!cut&&(!next&&displacement<(fast?15:8.25)||time-clock<(fast?(stale?45:112):68))){use();return}
    if(!next||cut){
       incoming.position.copy(centre)
       incoming.camera.updateMatrixWorld(true)
       incomingDay=day
       next=0
    }
    const previous=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate,pending=renderer.shadowMap.needsUpdate
    const oldXr=renderer.xr.enabled,skip=[]
    uniforms.campusProbe.value=null
    if(fast)hideReflectionDetail(scene,skip)
    // Exclude the local character, interface marks and transparent flat decals.
    // The sky dome and the trees must remain in the capture.
    for(const obj of scene.children){
      if(!obj.visible||!obj.isMesh)continue
      if(obj.userData.isSign||obj.material?.transparent&&obj.material?.side!==T.BackSide){
        obj.visible=false;skip.push(obj)
      }
    }
    try{
       renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.xr.enabled=false
       for(let count=cut&&!fast?6:1;count>0;count--){
          const i=directions[next++]
          renderer.setRenderTarget(incoming.rt,i)
          renderer.render(scene,incoming.camera.children[i])
       }
       if(next>=6){const old=current;current=incoming;incoming=old;next=0;mode=day}
       clock=time
    }finally{
       renderer.setRenderTarget(previous)
       renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=pending;renderer.xr.enabled=oldXr
       for(const obj of skip)obj.visible=true
       use()
    }
  }
}
