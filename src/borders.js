// Low planting is built from folded leaf blades, two-tone shrubs and flower
// heads. Close meshes are instanced only within walking distance of the camera.
import * as T from 'three'
import {foliageLevel,groundView} from './trees.js'
const tau=Math.PI*2,all=[],last=new T.Vector3(1e6,0,1e6)
const clip=groundView(),span=48
let seed=41253
const r=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
const mix=(a,b)=>a+(b-a)*r(),pick=a=>a[Math.floor(a.length*r())]
const clock={value:0}
function template(style){
 const vertices=[],colors=[],c=new T.Color()
 function v(p,t){vertices.push(...p);colors.push(c.r*t,c.g*t,c.b*t)}
 function blade(x,y,z,a,length,h,w,hump,b){
   const dx=Math.sin(a),dz=Math.cos(a)
   const pt=(q,d,t)=>[x+length*q*dx+d*dz,y+q*h+Math.sin(Math.PI*q)*hump+t,z+length*q*dz-d*dx]
   const A=pt(0,0,0),B=pt(.42,w,0),C=pt(.5,0,w*.46),D=pt(.57,-w,0),E=pt(1,0,0)
   v(A,.27*b);v(B,.63*b);v(C,b)
   v(A,.34*b);v(C,b);v(D,.56*b)
   v(B,.63*b);v(E,.91*b);v(C,b)
   v(C,b);v(E,1.05*b);v(D,.56*b)
 }
 if(style===0){
    for(let i=0;i<29;i++){
       const a=i*2.4+r()*.184,d=mix(.052,.438)
       c.set(pick(['#568336','#426627','#809744','#5e7f3c']))
       blade(.042*Math.sin(a),0,.042*Math.cos(a),a,d,.521-d*.8+mix(-.09,.057),mix(.021,.037),d*.51,1.08)
    }
 }else if(style===1||style===2){
   for(let j=0;j<228;j++){
     let a=2.4*j,h=mix(-.63,1),d=(.426+.018*Math.sin(3*a))*Math.sqrt(1-h*h)
     c.set(style===1?pick(['#4e6e2f','#365326','#6e8537','#779550']):pick(['#5f5727','#864536','#783327','#a94828']))
     blade(Math.sin(a)*d,.444+h*.439,Math.cos(a)*d,a+mix(-.98,.98),mix(.071,.183),mix(-.067,.176),mix(.021,.049),.039,.61+.52*(h+.27))
   }
 }else{
    for(let i=0;i<14;i++){
       const a=i*2.99
       c.set(pick(['#487335','#65813b','#436330']))
       blade(0,.014,0,a,mix(.12,.28),mix(.05,.28),.041,.089,1)
    }
    for(let i=0;i<6;i++){
       let x=mix(-.16,.16),z=mix(-.16,.16),y=mix(.24,.53)
       c.set('#6e7731')
       v([x-.011,0,z],.6);v([x+.008,y,z],.98);v([x+.014,0,z+.018],.42)
       c.set(style===3?pick(['#f8f1d2','#f4e2bb','#f6f8dc']):style===4?pick(['#b49ace','#9879c2','#9064a6']):pick(['#e7b334','#f4af25','#f4c342']))
       for(let j=0;j<6;j++)blade(x,y,z,j*tau/6,.087,.038,.034,.02,1.3)
       c.set('#d79016')
       v([x-.046,y+.032,z-.023],1);v([x+.044,y+.03,z-.031],1.2);v([x,y+.035,z+.033],1)
    }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 const n=g.attributes.normal
 for(let i=0;i<n.count;i++){const x=n.getX(i)*.56,z=n.getZ(i)*.56;n.setXYZ(i,x,Math.sqrt(1-x*x-z*z),z)}
 return g
}
import {divided} from './circulation.js'
export function roadsides(scene,paths,available,kit,blocks,trees,streetHeight,waterCheck){
 const {box,green,wall}=kit
 const bins=Array.from({length:6},()=>[])
 const transform=new T.Object3D()
 function plant(i,x,y,z,w,h=w,d=w,a=r()*tau){
    transform.position.set(x,y,z);transform.rotation.y=a;transform.scale.set(w,h,d);transform.updateMatrix()
    bins[i].push({x,z,mat:transform.matrix.clone()})
 }
 // Dense small leaves along the upper silhouette and occasional fresh red shoots.
 function shrub(x,z,w,h,style=1,y=.003){
   green.shrub(x,y+h*.431,z,w*.838,h*.809,w*.795,style===1?'#415b2c':'#804534',r()*tau)
   plant(style,x,y,z,w,h,w*.94)
 }
 function fringe(x,z,s,style=0,y=.01){
   plant(style,x,y,z,s)
 }
 function clump(x,z,w,red=false,y=.008){
   for(let i=0;i<4;i++){
     const a=i*2.41,d=i?w*.414:0
     shrub(x+d*Math.cos(a),z+d*Math.sin(a),w*mix(.69,1.15),w*mix(.43,.72),red?2:1,y)
   }
 }
 function bed(e,start,end,p,wide,flower,median=false){
   let a=start
   const y=median?.195:.011
   const thick=mix(.63,1.03)
   while(a<end){
     const [x,z]=e.at(a,p+mix(-.13,.13))
     if(!(a>start+1.51&&a<end-1.67&&Math.sin(a*.51+p)>.66))shrub(x,z,wide*mix(.82,1.23),thick*mix(.79,1.18),Math.sin(a*.4+p*.17)>.72?2:1,y)
     a+=mix(.61,.83)*wide
   }
   for(let s=start-.27;s<end+.35;s+=mix(.29,.45)){
      const [x,z]=e.at(s,p+Math.sign(p)*(median?1:-1)*wide*.51+mix(-.19,.19))
      const k=Math.sin(s*1.23+p*.61)>.13&&r()<.72?flower:0
      fringe(x,z,mix(.74,1.32),k,y)
   }
 }
 // Timber and dark coated-steel benches face the sidewalk, with open leg space.
 function bench(e,t,p){
   const [x,z]=e.at(t,p),a=Math.atan2(e.dx,e.dz),sign=Math.sign(p)
   function part(c,x,y,z,w,h,d){const [u,v]=e.at(t+z,p+x*sign);box(c,u,y,v,w,h,d,a)}
   for(let s of [-1,1]){
     for(let k of [-1,1])part('#373f41',k*.327,.361,s*1.041,.096,.69,.106)
     part('#353737',.358,.845,s*1.041,.088,1.457,.12)
     part('#363d43',0,.58,s*1.041,.93,.1,.122)
     part('#3c4042',-.342,.856,s*1.041,.064,.427,.079)
     part('#404745',0,1.067,s*1.041,.796,.064,.079)
   }
   for(let j=-2;j<3;j++)part(j%2?'#926442':'#a87748',j*.184,.71,0,.158,.081,2.776)
   for(let j=0;j<3;j++)part(j===1?'#865537':'#96633d',.28,1.016+j*.211,0,.063,.184,2.776)
   part('#beb8aa',0,.052,0,1.95,.132,3.438)
   wall(x,z,Math.abs(e.dx)*2.74+.827,Math.abs(e.dz)*2.74+.827,1.522)
 }
 const clear=(x,z,l=2)=>!(x>1296&&x<1615&&z>1167&&z<1275)&&!(x>818&&x<1255&&z>2452&&z<2656)&&!(x>1107&&x<1320&&z>1170&&z<1303)&&!waterCheck(x,z)&&!blocks.some(b=>Math.abs(b.x-x)<b.w*.5+l&&Math.abs(b.z-z)<b.d*.5+l)
 const hubs=[0,1,2,3,4,8,9,14,15,19,20,22,23,24,28,32,35]
 for(const e of paths){
    if(!hubs.includes(e.id)||e.l<48)continue
    if(e.id===0&&(e.x<499||e.z>2520))continue
    if(divided(e)){
       for(const [start,end]of available(e)){
         for(let side of [-1,1]){
           for(let a=start+3;a<end-5;a+=mix(14.5,23.49)){
             const b=Math.min(end-2,a+mix(6,14.5))
             bed(e,a,b,side*2.918,1.14,pick([3,4,5]),true)
           }
         }
       }
    }
    const run=e.w>=20?16:11
    for(let side of [-1,1])for(let t=13+5*r();t<e.l-run-13;t+=run+mix(8.33,21)){
       if(e.junctions.some(([a,b])=>t<a? t+run>a-13:t<b+14))continue
       const off=side*(e.w*.5+(e.w>=20?5.57:4.79))
       const spots=[t,t+run*.25,t+run*.5,t+run*.75,t+run].map(s=>e.at(s,off))
       if(!spots.every(([x,z])=>clear(x,z)&&streetHeight(x,z)<.001))continue
       bed(e,t,t+run,off,mix(1.04,1.53),pick([3,4,5]))
       if(r()<.52){
          const [x,z]=e.at(t+2.24,off+side*1.49)
          clump(x,z,mix(1.45,2.282),r()<.37)
       }
       if(r()<.42){
          const x=t+run+3.81,[u,v]=e.at(x,off)
          if(clear(u,v,4)&&streetHeight(u,v)<.01&&!trees.some(b=>Math.hypot(b.x-u,b.z-v)<2.7))bench(e,x,off)
       }
    }
 }
 // Island borders separate the low planting from passing traffic.
 for(let j=0;j<130;j++){
   const a=tau*j/130,rad=5.127+.29*Math.cos(6*a)
   for(let k of [0,.412]){
     const d=rad+k+mix(-.07,.07)
     fringe(1015.45+Math.cos(a)*d,670+Math.sin(a)*d,mix(.92,1.45),k?0:(j%22<11?3:5),.199)
   }
   if(j%3===0)shrub(1015.45+Math.cos(a)*(rad-.46),670+Math.sin(a)*(rad-.46),1.27,1.12,Math.sin(a*6)>.6?2:1,.19)
 }
 for(let j=0;j<55;j++){
   const a=j*2.4,d=Math.sqrt(j)*.54
   shrub(1015.45+Math.cos(a)*d,670+Math.sin(a)*d,1.36,1.7-.078*d,j%14<3?2:1,.19)
 }
 // Protect tree roots and add clustered perennials at selected high-traffic areas.
 for(const t of trees){
   if(t.style===3||t.h<11.4||streetHeight(t.x,t.z)<.16)continue
   for(let j=0;j<9;j++){
     const a=j*tau/9,d=mix(.384,.561)
     fringe(t.x+d*Math.cos(a),t.z+d*Math.sin(a),mix(.434,.744),0,.185)
   }
 }
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
   s.uniforms.wind=clock
   s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     transformed.x+=.031*position.y*position.y*sin(wind*1.64+instanceMatrix[3].x*1.636+instanceMatrix[3].z*.744);`)
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;').replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*.115;\n#include <opaque_fragment>')
 }
 
 for(let i=0;i<bins.length;i++){
   const group=bins[i]
   if(!group.length)continue
   // All active radii are shorter than a cell. At most nine neighbouring
   // cells can contribute, even at the corner of a dense flower bed.
   const cells=new Map()
   for(const item of group){
     const cell=Math.floor(item.x/span)+Math.floor(item.z/span)*128
     if(!cells.has(cell))cells.set(cell,[])
     cells.get(cell).push(item)
   }
   const capacity=[...cells.values()].map(a=>a.length).sort((a,b)=>b-a).slice(0,9).reduce((a,b)=>a+b,0)
   const mesh=new T.InstancedMesh(template(i),m,capacity)
   mesh.count=0;mesh.frustumCulled=false;mesh.receiveShadow=true
   mesh.name=['沿阶草','小叶黄杨','红叶石楠','白花','紫花','黄菊'][i]
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(mesh);all.push({mesh,cells,radius:i===0?35:i<=2?39:47})
 }
}
export function updateBorders(p,t,cam){
 clock.value=t
 const q=foliageLevel(cam)
 if(!clip.refresh(cam,q)&&last.distanceToSquared(p)<5)return
 last.copy(p)
 const key=Math.floor(p.x/span)+Math.floor(p.z/span)*128,scale=[.63,.83,1][q]
 for(const {mesh,cells,radius}of all){
    let n=0
    const range=(radius*scale)**2
    for(let row=-1;row<=1;row++)for(let col=-1;col<=1;col++){
       const group=cells.get(key+col+row*128)
       if(!group)continue
       for(const item of group){
          const x=item.x-p.x,y=1-p.y,z=item.z-p.z
          if(x*x+y*y+z*z<range&&!clip.outside(x,y,z))mesh.setMatrixAt(n++,item.mat)
       }
    }
    mesh.count=n;mesh.visible=n>0
    if(n){
       mesh.instanceMatrix.clearUpdateRanges()
       mesh.instanceMatrix.addUpdateRange(0,n*16)
       mesh.instanceMatrix.needsUpdate=true
    }
 }
}

