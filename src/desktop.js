// Performance policy for the Windows client. UI stays at display resolution.
// Offscreen cameras never invalidate the player's shadow cache.
export const desktop=!!window.__DESKTOP__
export function sendHost(message){if(desktop)window.chrome?.webview?.postMessage(message)}
export function performanceMode(renderer,scene,cam){
 if(!desktop)return null
 document.body.classList.add('windows')
 const info=document.createElement('div')
 info.id='meter';info.hidden=true;document.body.append(info)
 const ctx=renderer.getContext(),adapter=ctx.getExtension('WEBGL_debug_renderer_info')
 const gpu=adapter?ctx.getParameter(adapter.UNMASKED_RENDERER_WEBGL):''
 const software=/SwiftShader|Basic Render|llvmpipe/i.test(gpu)
 const short=gpu.replace(/^ANGLE\s*\([^,]+,\s*/,'').split(/\s+Direct3D|\s*\(0x|,| Vulkan/)[0]
 const canvas=renderer.domElement
 let frames=0,start=0,last=0,level=-1,step=0,streak=0,hold=0,lastDetail=false
 let sun,shadowAt=-Infinity,shadowDay,lastX=0,lastY=0,lastZ=0
 renderer.shadowMap.autoUpdate=false
 const previous=scene.onBeforeRender
 scene.onBeforeRender=function(r,s,c,target){
   previous.call(this,r,s,c,target)
   if(c!==cam||!renderer.shadowMap.enabled)return
   const now=performance.now(),pos=cam.position,day=cam.userData.sun
   const d=(pos.x-lastX)**2+(pos.y-lastY)**2+(pos.z-lastZ)**2
   const refresh=cam.userData.detailed||day!==shadowDay||now-shadowAt>(level===2?0:d>.1?74:200)||d>49
   if(refresh){
     renderer.shadowMap.needsUpdate=true
     shadowAt=now;shadowDay=day;lastX=pos.x;lastY=pos.y;lastZ=pos.z
   }
 }
 const heights=[[720,630,540,480],[900,800,720,630,540],[1440]]
 function ratio(q,detail){
   const maxHeight=detail?[900,1440,2160][q]:heights[q][step]
   const budget=maxHeight*maxHeight*16/9
   return Math.min(devicePixelRatio,Math.sqrt(budget/(innerHeight*innerWidth)))
 }
 function configure(q,detail){
   cam.userData.quality=q;cam.userData.detailed=detail
   if(q!==level){level=q;step=q===1?2:0;streak=0}
   lastDetail=detail;shadowAt=-Infinity;start=0;frames=0;hold=0
   sun??=scene.children.find(m=>m.isDirectionalLight&&m.castShadow)
   const shadow=sun?.shadow
   const side=detail||q===2?3072:1536
   if(shadow&&q&&shadow.mapSize.x!==side){
      shadow.map?.dispose();shadow.map=null;shadow.mapSize.set(side,side)
   }
   const scale=ratio(q,detail)
   if(Math.abs(renderer.getPixelRatio()-scale)>.0001)renderer.setPixelRatio(scale)
 }
 // Stable, coarse resolution tiers avoid reallocating a render target per frame.
 function tick(now,active){
   const delta=now-last;last=now
   if(!active||delta>450||document.hidden){
     start=0;frames=0;return
   }
   if(!start){start=now;frames=0;return}
   frames++
   const span=now-start
   if(span<1050)return
   const fps=frames*1000/span
   start=now;frames=0
   info.textContent=Math.round(fps)+' FPS   ·   '+canvas.width+' × '+canvas.height+'   ·   '+['流畅','均衡','高清'][level]+(lastDetail?'  取景':'')
   if(lastDetail||level===2||now<hold)return
   let next=step
   const low=level===1?30:39
   streak=fps<low?Math.min(-1,streak-1):fps>52?Math.max(1,streak+1):0
   if(streak<=-2)next=Math.min(step+1,heights[level].length-1)
   if(streak>=4)next=Math.max(0,step-1)
   if(next!==step){
     step=next;streak=0;hold=now+2200
     const scale=ratio(level,false)
     if(Math.abs(scale-renderer.getPixelRatio())>.001)renderer.setPixelRatio(scale)
   }
 }
 addEventListener('keydown',e=>{
   if(!['F3','F11'].includes(e.code))return
   e.preventDefault()
   if(e.repeat)return
   if(e.code==='F3')info.hidden=!info.hidden
   if(e.code==='F11')sendHost('fullscreen')
 })
 addEventListener('visibilitychange',()=>{start=0;shadowAt=-Infinity})
 canvas.addEventListener('webglcontextlost',()=>{info.hidden=false;info.textContent='显示设备已断开，正在恢复…'})
 canvas.addEventListener('webglcontextrestored',()=>location.reload())
 return {configure,tick,gpu,software,short}
}
