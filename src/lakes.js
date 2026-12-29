import * as T from 'three'
import {water,roads,blocks} from './plan.js'
import {hideReflectionDetail} from './window-light.js'

// The lake outlines, bridge cutouts and planted shallows share the same depth mask.
const left=672,top=704,width=768,height=1792,TAU=2*Math.PI
const colors=[
 ['#2d544c','#738260','#a1b9c6','#fffbdf'],
 ['#384644','#6a6857','#ceab96','#ffd798'],
 ['#101e26','#22353b','#314764','#a3c5ef']
].map(row=>row.map(x=>new T.Color(x)))
let uniforms,birds,waterSurface,world,reflection
const mirror=new T.PerspectiveCamera(),lastView=new T.Vector3(),lastRotation=new T.Quaternion(),look=new T.Vector3()
let refreshed=-100,lastMode=-1
const pool=[1483,1191,1561,1191,1561,1249,1483,1249]
const regions=[]
for(const path of [...water,pool]){
 const bounds=new T.Box3()
 for(let i=0;i<path.length;i+=2)bounds.expandByPoint(new T.Vector3(path[i],0,path[i+1]))
 regions.push(bounds.expandByScalar(.5))
}
const clip=new T.Frustum(),clipMatrix=new T.Matrix4()
const waterCells=[regions[regions.length-1]]
// The winding streams have very wide axis-aligned bounds. Reuse their existing
// coverage mask to avoid rendering water reflections while facing dry land.
function indexWater(pixels){
 const size=48
 for(let z=0;z<height;z+=size)for(let x=0;x<width;x+=size){
   let l=size,r=-1,a=size,b=-1
   for(let j=0;j<size&&z+j<height;j++)for(let i=0;i<size&&x+i<width;i++){
     if(pixels[4*((z+j)*width+x+i)]<32)continue
     l=Math.min(l,i);a=Math.min(a,j);r=Math.max(r,i);b=Math.max(b,j)
   }
   if(r>=l)waterCells.push(new T.Box3(new T.Vector3(x+l+left-1,-.5,z+a+top-1),new T.Vector3(x+r+left+2,.5,z+b+top+2)))
 }
}

// A tile of overlapping wave trains. Two drifting copies are sampled in world
// coordinates to preserve the perceived scale as the camera moves over the lake.
function makeRipples(){
 const n=256,data=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=TAU*i/n,z=TAU*j/n,k=4*(j*n+i)
   const u=x+.087*Math.sin(3*z-x),v=z+.068*Math.cos(4*x-z)
   data[k]=128+37*Math.cos(2*u+5*v)+35*Math.sin(7*u+3*v)+35*Math.cos(9*u-13*v)
   data[k+1]=128+32*Math.sin(2*u+7*v)+44*Math.cos(13*v-3*u)+29*Math.sin(13*u+21*v)
   data[k+2]=128+49*Math.cos(9*v-2*u)+35*Math.sin(5*u+3*v)+22*Math.cos(14*u-11*v)
   data[k+3]=255
 }
 const tex=new T.DataTexture(data,n,n)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true
 return tex
}

function aboveWater(renderer,cam,quality,time,mode){
 const active=renderer&&cam&&quality>0&&cam.position.y<106
 const fast=!!window.__DESKTOP__&&cam&&!cam.userData.detailed
 if(cam)cam.userData.waterCapture=false
 let near=false
 if(active){
   clip.setFromProjectionMatrix(clipMatrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
   near=(fast?waterCells:regions).some(rect=>rect.distanceToPoint(cam.position)<126&&clip.intersectsBox(rect))
 }
 if(!near){uniforms.reflectionStrength.value=0;return}
 const w=fast?(quality===2?640:448):800
 const shift=cam.position.distanceToSquared(lastView)
 if(shift<35*35&&mode===lastMode&&uniforms.reflectionStrength.value>0&&reflection?.width===w&&time>=refreshed){
   // The ripple shader runs every frame even when the reflected buildings stay
   // still. Keep the captured camera matrix in sync with its cached texture.
   const quiet=fast&&shift<.36&&Math.abs(cam.quaternion.dot(lastRotation))>.9996
   const interval=fast?(quiet?2.5:quality===2?.16:.28):(quality===2?.1:.176)
   if(time-refreshed<interval)return
 }
 if(!reflection){
   reflection=new T.WebGLRenderTarget(w,w*9/16,{depthBuffer:true,stencilBuffer:false})
   reflection.texture.name='Campus water reflection'
   uniforms.reflectionMap.value=reflection.texture
 }else reflection.setSize(w,w*9/16)
 // The reflected image and its camera matrix always update together. A slightly
 // wider field of view avoids a hard border when panning between captures.
 cam.getWorldDirection(look);look.y*=-1
 mirror.position.copy(cam.position)
 mirror.position.y=.16-cam.position.y
 mirror.lookAt(look.add(mirror.position))
 mirror.userData.reflection=!!fast
 mirror.aspect=cam.aspect;mirror.near=cam.near;mirror.far=cam.far
 mirror.fov=Math.min(127,cam.fov*1.13);mirror.updateProjectionMatrix();mirror.updateMatrixWorld(true)
 uniforms.reflectionVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
 const prevTarget=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate,pending=renderer.shadowMap.needsUpdate
 const excluded=[]
 if(fast)hideReflectionDetail(world,excluded)
 for(const o of world.children){
   if(!o.visible)continue
   if(o===waterSurface||o.geometry?.type==='PlaneGeometry'&&o.geometry.parameters.width>=1400){
     excluded.push(o);o.visible=false
   }
 }
 try{
   renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(reflection)
   renderer.clear()
   renderer.render(world,mirror)
   uniforms.reflectionStrength.value=1
   cam.userData.waterCapture=true
   lastView.copy(cam.position);lastRotation.copy(cam.quaternion);refreshed=time;lastMode=mode
 }finally{
   renderer.setRenderTarget(prevTarget);renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=pending
   for(const o of excluded)o.visible=true
 }
}

function mapDepth(){
 const c=document.createElement('canvas')
 c.width=width*2;c.height=height*2
 const a=c.getContext('2d')
 a.fillStyle='#000';a.fillRect(0,0,c.width,c.height)
 a.scale(2,2);a.translate(-left,-top);a.lineJoin='round';a.lineCap='round'
 function trace(ps){a.beginPath();for(let i=0;i<ps.length;i+=2)a.lineTo(ps[i],ps[i+1])}
 for(const ps of water){
   trace(ps);a.closePath();a.save();a.clip()
   a.fillStyle='white';a.fill()
   for(let i=28;i>=1;i--){
     const shade=Math.round(40+215*Math.sqrt(i/28))
     a.lineWidth=2*i;a.strokeStyle='rgb('+[shade,shade,shade].join(',')+')';a.stroke()
   }
   a.restore()
 }
 a.strokeStyle=a.fillStyle='#000'
 for(const {ps,w,custom} of roads){if(custom)continue;trace(ps);a.lineWidth=w+(w>=9?5.5:.11);a.stroke()}
 for(const {x,z,w,d} of blocks.slice(0,204))a.fillRect(x-w/2-7,z-d/2-7,w+14,d+14)
 a.fillRect(1227,1200,78,33);a.fillRect(1291,1163,330,108)
 for(const [x,z,r] of [[822,2224,34],[1192,1942,52]]){
   a.beginPath();a.arc(x,z,r,0,TAU);a.fill()
 }
 const texture=new T.CanvasTexture(c)
 texture.flipY=false
 const mini=document.createElement('canvas')
 mini.width=width;mini.height=height
 const ctx=mini.getContext('2d');ctx.drawImage(c,0,0,width,height)
 const pixels=ctx.getImageData(0,0,width,height).data
 if(window.__DESKTOP__)indexWater(pixels)
 return {texture,depth:(x,z)=>pixels[4*((Math.floor(z)-top)*width+Math.floor(x)-left)]/255}
}

function surface(scene,texture){
 const geometry=new T.BufferGeometry(),v=[],idx=[]
 for(const ps of [...water,pool]){
   const offset=v.length/3,outline=[]
   for(let i=0;i<ps.length;i+=2){
     outline.push(new T.Vector2(ps[i],ps[i+1]));v.push(ps[i],.08,ps[i+1])
   }
   for(const triangle of T.ShapeUtils.triangulateShape(outline,[]))for(const i of triangle)idx.push(i+offset)
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));geometry.setIndex(idx)
 uniforms={...T.UniformsUtils.clone(T.UniformsLib.fog),
   mapDepth:{value:texture},time:{value:0},hero:{value:new T.Vector3()},
   waves:{value:makeRipples()},reflectionMap:{value:null},reflectionStrength:{value:0},reflectionVP:{value:new T.Matrix4()},
   deep:{value:colors[0][0]},shallow:{value:colors[0][1]},sky:{value:colors[0][2]},spark:{value:colors[0][3]}}
 const mat=new T.ShaderMaterial({
   uniforms,fog:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
   vertexShader:`
    #include <fog_pars_vertex>
    varying vec3 pos;
    varying vec4 projection;
    uniform mat4 reflectionVP;
    void main(){
      pos=position;
      projection=reflectionVP*vec4(position,1.);
      vec4 mvPosition=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
   fragmentShader:`
    #include <fog_pars_fragment>
    varying vec3 pos;
    varying vec4 projection;
    uniform sampler2D mapDepth,waves,reflectionMap;
    uniform float time,reflectionStrength;
    uniform vec3 deep,shallow,sky,spark,hero;
    void main(){
      vec2 p=pos.xz;
      bool bronze=p.x>1460.;
      float d=bronze?.83:texture2D(mapDepth,(p-vec2(672.,704.))/vec2(768.,1792.)).r;
      if(d<.18)discard;
      float t=time;
      vec3 eye=normalize(cameraPosition-pos);
      float radius=length(hero.xz-p);
      float ring=(1.-smoothstep(.52,5.2,radius))*(1.-smoothstep(.04,.96,hero.y))*sin(radius*6.2-t*6.);
      vec3 a=texture2D(waves,p*vec2(.019,.036)+t*vec2(.007,-.011)).xyz-.5;
      vec3 b=texture2D(waves,p.yx*vec2(.065,.042)-t*vec2(.009,.025)+a.xy*.031).xyz-.5;
      vec2 wave=(a.rg+.56*b.gb)*(bronze?.72:1.);
      wave+=ring*.72*(p-hero.xz)/max(.1,radius);
      vec3 N=normalize(vec3(wave.x*.145,1.,wave.y*.136));
      float fresnel=pow(1.-clamp(dot(N,eye),0.,1.),2.);
      vec3 reflected=reflect(-eye,N);
      vec3 base=mix(shallow,deep,smoothstep(.26,.96,d+.023*a.b));
      vec3 ambient=sky*(.86+.14*clamp(reflected.y,0.,1.)+.065*a.b);
      float captured=0.;
      if(reflectionStrength>.01&&projection.w>0.){
        vec2 uv=.5+.5*projection.xy/projection.w;
        uv+=wave*vec2(.008,.027)*clamp(42./projection.w,.28,1.);
        float bound=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
        captured=reflectionStrength*smoothstep(.0,.04,bound);
        vec3 image=texture2D(reflectionMap,uv).rgb;
        ambient=mix(ambient,image*vec3(.88,.96,.9),captured);
      }
      float weight=mix(.24+.4*fresnel,.36+.55*fresnel,captured);
      vec3 color=mix(base,ambient,weight);
      vec3 sun=normalize(vec3(105.,152.,77.));
      float sparkle=pow(max(0.,dot(reflected,sun)),540.);
      color+=spark*(sparkle*.56+max(0.,ring)*.077);
      color*=1.+.05*(a.b+b.r);
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`
 })
 waterSurface=new T.Mesh(geometry,mat);scene.add(waterSurface)
}

const lotusCells=[]
function lotuses(scene,depth){
 let seed=552
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const pads=[],petals=[],o=new T.Object3D()
 function part(buf,c,x,y,z,w,h,d,rot=0,lean=0){
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(lean,rot,0,'YXZ');o.updateMatrix()
   buf.push([o.matrix.clone(),new T.Color(c)])
 }
 for(let i=0;i<1200;i++){
   const x=693+rand()*672,z=753+rand()*1664,h=depth(x,z)
   if(!(h>.45&&h<.7))continue
   for(let j=0;j<10;j++){
     const X=x+rand()*16-8,Z=z+rand()*15-7,r=.63+rand()*.88
     if(z>=1210&&z<1460&&x>1080)continue
     if(!(depth(X,Z)>.4&&depth(X+2,Z)>.25&&depth(X-2,Z)>.25&&depth(X,Z-2)>.25&&depth(X,Z+2)>.25))continue
     const y=.161+rand()*.09
     part(pads,rand()>.5?'#42754d':'#748e45',X,y,Z,r,.06,r*.92,rand()*TAU,.041)
     if(rand()>.28)continue
     const tone=rand()>.5?'#ff8eb2':'#ffbdd0'
     const rise=.42+rand()*.36
     part(petals,'#519346',X,y+.5*rise,Z,.052,.56*rise,.052)
     for(let k=0;k<8;k++){
       let a=TAU*k/8
       part(petals,tone,X+.29*Math.sin(a),y+rise,Z+.29*Math.cos(a),.183,.101,.337,a,-.62)
     }
     part(petals,'#ffda52',X,y+rise+.076,Z,.176,.168,.176)
   }
 }
 function batch(buf,geo){
   // Partition by bank so a glance towards one pond does not submit every
   // flower from both ends of campus. Share geometry and material per species.
   const groups=new Map(),material=new T.MeshLambertMaterial()
   for(const entry of buf){
     const e=entry[0].elements
     const key=window.__DESKTOP__?Math.floor(e[12]/112)+64*Math.floor(e[14]/112):0
     if(!groups.has(key))groups.set(key,[])
     groups.get(key).push(entry)
   }
   for(const group of groups.values()){
     const m=new T.InstancedMesh(geo,material,group.length)
     m.userData.waterDecoration=true
     group.forEach(([mt,c],i)=>{m.setMatrixAt(i,mt);m.setColorAt(i,c)})
     scene.add(m)
     if(window.__DESKTOP__){
       m.computeBoundingSphere()
       lotusCells.push({mesh:m,range:buf===pads?263:135})
     }
   }
 }
 batch(pads,new T.CylinderGeometry(1,1,1,13,1,false,0,TAU-.24))
 batch(petals,new T.SphereGeometry(1,8,5))
}

const paths=[[904,2136,67,15],[928,2153,60,18],[922,2167,58,13],[1135,998,23,11],[1149,1006,24,15],[1212,1323,35,12]]
function flock(scene){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(paths.length*18*3),3).setUsage(T.DynamicDrawUsage))
 birds=new T.Mesh(geo,new T.MeshBasicMaterial({color:'#fffdf5',side:T.DoubleSide}))
 birds.frustumCulled=false;scene.add(birds)
}

export function initLakes(scene){
 world=scene
 const {texture,depth}=mapDepth()
 surface(scene,texture);lotuses(scene,depth);flock(scene)
}
export function updateLakes(t,p,daylight=0,renderer,cam,quality=0){
 uniforms.time.value=t;uniforms.hero.value.copy(p)
 if(cam&&lotusCells.length){
   const scale=[.78,1,1.45][quality]
   for(const {mesh,range} of lotusCells){
     const {center,radius}=mesh.boundingSphere
     mesh.visible=!!cam.userData.detailed||center.distanceToSquared(cam.position)<(radius+range*scale)**2
   }
 }
 const [a,b,c,d]=colors[daylight]
 uniforms.deep.value=a;uniforms.shallow.value=b;uniforms.sky.value=c;uniforms.spark.value=d
 birds.material.color.copy(d)
 const points=birds.geometry.attributes.position
 let n=0
 paths.forEach(([x,z,r,h],i)=>{
   let theta=.27*t+i*.39,cs=Math.cos(theta),sn=Math.sin(theta)
   let X=x+r*cs,Y=h+1.18*Math.sin(theta*3),Z=z+r*sn
   function point(u,v,w){points.setXYZ(n++,X+cs*u-sn*w,Y+v,Z+sn*u+cs*w)}
   for(const s of [-1,1]){
     let flap=Math.sin(6.7*t+i)*.5
     point(0,0,.812);point(s*.23,0,0);point(0,0,-.76)
     point(0,0,.36);point(s*.85,.31+flap*.44,.12);point(0,0,-.43)
     point(0,0,-.43);point(s*.85,.31+flap*.44,.12);point(s*1.8,flap,-.61)
   }
 })
 points.needsUpdate=true
 aboveWater(renderer,cam,quality,t,daylight)
}
