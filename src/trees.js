import * as T from 'three'

// Campus foliage is generated at startup: full branches near the camera and
// camera-facing, pre-composited crowns beyond the walking area.
const TAU=2*Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z)
let seed=19001
const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
const vary=(a,b)=>a+(b-a)*random(),pick=a=>a[Math.floor(random()*a.length)]
const forest=[],focus=V(1663,0,1220),center=V(-1000,-1000,-1000),clock={value:0}
// Photo/tour views always keep the original desktop close-ups. During play
// only the non-shadow-casting ground details are culled by view direction.
export function foliageLevel(cam){
 return globalThis.__DESKTOP__&&cam&&!cam.userData.detailed?(cam.userData.quality??1):2
}
export function groundView(){
 const current=V(0,0,0),look=V(0,0,0)
 let level=-1,slope,fov,aspect
 return {
   refresh(cam,q){
     if(q===2){const changed=level!==2;level=q;return changed}
     current.set(0,0,-1).applyQuaternion(cam.quaternion)
     if(level===q&&aspect===cam.aspect&&fov===cam.fov&&look.dot(current)>.981)return false
     level=q;aspect=cam.aspect;fov=cam.fov;look.copy(current)
     // Cone around all four viewport corners, with slack for a turn of
     // 11.2 degrees and the walk before the next neighbourhood rebuild.
     slope=Math.cos(Math.atan(Math.tan(fov*Math.PI/360)*Math.hypot(aspect,1))+.21)
     return true
   },
   outside(dx,dy,dz){
     return level<2&&dx*look.x+dy*look.y+dz*look.z+6<slope*Math.sqrt(dx*dx+dy*dy+dz*dz)
   }
 }
}
function canvas(n){let c=document.createElement('canvas');c.width=c.height=n;return c}
function texture(c){
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2
 return t
}
const solarTree={value:V(.96,1.22,1.14)}
const palettes=[
 ['#1e3624','#304626','#445d26','#5d772f','#789034','#94a94b','#b4c764','#d1d98b'],
 ['#563c34','#88605a','#b17c73','#b88782','#ce9a95','#e3b1a9','#efcbc0','#fff3e1'],
 ['#393827','#554a27','#71652e','#938132','#aca041','#bfad4f','#dac568','#efdf8a'],
 ['#162d27','#203931','#254336','#31543e','#3c6247','#527c56','#6c9266','#89ab7e'],
 ['#354529','#506035','#617338','#788e42','#89a64a','#a5c75a','#beda7d','#d6e895']
]
const barkTone=['#746c5b','#665243','#807368','#68584a','#675840']
function bark(){
 const c=canvas(512),a=c.getContext('2d')
 a.fillStyle='#b6ac94';a.fillRect(0,0,512,512)
 for(let i=0;i<5400;i++){
   const x=random()*512,y=random()*512,n=vary(6,78)
   const curl=vary(-7,7),w=vary(.4,i<500?17:4)
   const tone=pick(['#42372c','#625848','#dbc7a7','#ede5ca','#877668'])
   a.globalAlpha=vary(.16,.52);a.strokeStyle=tone;a.lineWidth=w
   for(let y0=y;y0>-120;y0-=512){
     a.beginPath();a.moveTo(x,y0)
     a.bezierCurveTo(x-curl,y0+n*.45,x+curl,y0+n*.61,x+curl*.34,y0+n)
     a.stroke()
   }
 }
 const t=texture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t
}

// Leaf pairs are arranged directly on secondary twigs. The darker bases,
// asymmetrical tips and highlights stay in the texture even at low detail.
export function plantSprig(style){
 const keep=seed
 seed=4983+style
 const t=texture(foliage(style));seed=keep
 return t
}
function foliage(style){
 const c=canvas(768),a=c.getContext('2d'),colors=palettes[style]
 const willow=style===4,pine=style===3,flower=style===1
 a.lineCap='round';a.lineJoin='round'
 function leaf(x,y,rot,len,tint,shape){
   const s=Math.sin(rot),h=Math.cos(rot),w=len*shape
   const tx=x+len*h,ty=y+len*s,u=x+len*.52*h,v=y+len*.52*s
   a.fillStyle=colors[Math.max(0,Math.min(7,tint|0))]
   a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(u-w*s,v+w*h,tx,ty)
   a.quadraticCurveTo(u+w*s*.82,v-w*h*.82,x,y);a.fill()
   if(!pine&&random()<.26){
     a.fillStyle=colors[Math.max(0,Math.min(7,(tint|0)+1))]
     a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(u-w*s,v+w*h,tx,ty);a.fill()
   }
 }
 if(willow){
   for(let j=0;j<39;j++){
     const x0=vary(289,479),x1=vary(74,694),y0=vary(18,132),length=vary(296,703-y0)
     const weight=vary(-1.4,1.5),drift=vary(-36,36),twist=vary(.032,.076)
     let x=x0,y=y0
     for(let k=1;k<=39;k++){
       let u=k/39
       const X=x0+(x1-x0)*(1-Math.pow(1-u,5))+drift*u+7*Math.sin(u*10+j)+3*Math.cos(k*twist)
       const Y=y0+length*(u*.64+u*u*.36)
       a.lineWidth=1.95-u*1.12;a.strokeStyle=pick(['#6c6d39','#807943','#a9ac55'])
       a.beginPath();a.moveTo(x,y);a.lineTo(X,Y);a.stroke()
       const tilt=Math.atan2(Y-y,X-x)
       for(let s of [-1,1])leaf(X,Y,tilt+s*vary(.18,.77),vary(21,48),vary(1,6)+weight-u*.46,vary(.095,.209))
       x=X;y=Y
     }
   }
 }else{
   for(let i=0;i<(pine?22:16);i++){
     const rot=-Math.PI/2+vary(-1.78,1.78),length=vary(163,334)
     const x=384+Math.cos(rot)*length,y=411+Math.sin(rot)*length
     const x0=vary(307,455),y0=vary(451,546)
     const tint=vary(-1.2,1.1)+(383-y)/185
     a.strokeStyle='#61553c';a.lineWidth=vary(1.23,3.2)
     a.beginPath();a.moveTo(x0,y0);a.quadraticCurveTo((x0+x)*.5+vary(-22,22),(y0+y)*.5,x,y);a.stroke()
     for(let j=0;j<17;j++){
       const u=.08+.91*j/17,X=x0+(x-x0)*u,Y=y0+(y-y0)*u
       const q=rot+(j%2?1:-1)*vary(.29,1.39),s=vary(64,147)*(1.3-u*.71)
       a.strokeStyle='#5c5534';a.lineWidth=1.2;a.beginPath();a.moveTo(X,Y);a.lineTo(X+s*Math.cos(q),Y+s*Math.sin(q));a.stroke()
       const b=tint+vary(-.65,1.07)
       for(let k=0;k<(pine?28:10);k++){
         const t=random(),xx=X+Math.cos(q)*s*t,yy=Y+Math.sin(q)*s*t
         const tone=vary(.6,4.32)+b+u*.8+t*.57
         const angle=q+(k%2?1:-1)*vary(.35,1.46)
         if(flower&&random()<.4){
           a.fillStyle=colors[Math.min(7,Math.max(1,(tone|0)+1))]
           a.beginPath();a.ellipse(xx,yy,7,6,angle,0,TAU);a.fill()
         }else leaf(xx,yy,angle,vary(12,32),tone,pine?.104:vary(.364,.69))
       }
     }
   }
 }
 return c
}
function buffer(){
 const pos=[],norm=[],rgb=[],uv=[],faces=[]
 return {
   get count(){return pos.length/3},
   vertex(p,n,c,u=0,v=0){pos.push(...p);norm.push(...n);rgb.push(c.r,c.g,c.b);uv.push(u,v)},
   quad(a,b,c,d){faces.push(a,b,c,a,c,d)},
   build(){
     const g=new T.BufferGeometry()
     for(let [name,data,n] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
     g.setIndex(faces);g.computeBoundingSphere();return g
   }
 }
}
const tone=(c,t=1)=>new T.Color(c).multiplyScalar(t)
function template(style,shape,tile){
 const willow=style===4,pine=style===3,broad=shape!==1
 const wood=buffer(),leaves=buffer(),crown=buffer(),far=canvas(512),a=far.getContext('2d')
 const plans=[],limbs=[]
 function twig(points,radii,segments=5,trunk=false){
   let v=0
   for(let i=0;i<points.length;i++){
     const p=points[i],axis=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize()
     const X=axis.clone().cross(V(0,0,1)).normalize(),Y=axis.clone().cross(X).normalize()
     const k=wood.count,r=radii[i]
     const wash=trunk&&p.y<=.081&&!pine
     if(i){
       v+=p.distanceTo(points[i-1])*3.95
       limbs.push({base:points[i-1],p,r:(radii[i-1]+r)/2,wash})
     }
     for(let j=0;j<=segments;j++){
       const u=j/segments,n=X.clone().multiplyScalar(Math.cos(TAU*u)).addScaledVector(Y,Math.sin(TAU*u))
       const irregular=1+.074*Math.sin(u*TAU*3+p.y*22)+.032*Math.sin(u*TAU*7+p.y*32)
       const c=tone(wash?'#fffefa':barkTone[style],wash?1.27:1.71+Math.cos(u*TAU*3)*.25+Math.cos(u*TAU*8)*.17)
       wood.vertex(p.clone().addScaledVector(n,r*irregular),n,c,u,v)
       if(i&&j<segments){
         const b=k+j-segments-1
         wood.quad(b,b+1,b+segments+2,b+segments+1)
       }
     }
   }
 }
 function clump(p,s,q,depth,edge){
   const w=s*vary(1.14,1.6),h=s*(pine?vary(.39,.63):willow?vary(1.26,1.96):vary(.93,1.31))
   const base=p.clone()
   if(willow)base.y-=h*.365
   const root=p.clone().sub(V(0,.595,0)).normalize(),angle=vary(-.66,.66)
   const bright=(.44+Math.max(.02,p.y-.28)*.84+.148*edge)*vary(.81,1.19)*(willow?1.24:1)
   plans.push({p:base,w,h,angle:willow?angle*.122:angle*.52,bright})
   for(let j=0;j<depth;j++){
     const turn=q+(j===0?0:j===1?1.483:.672)+vary(-.28,.28)
     const tilt=willow?vary(-.19,.18):j===2?vary(.86,1.36):vary(-.59,.65)
     const X=V(Math.cos(turn),0,Math.sin(turn))
     const Y=V(-Math.sin(turn)*Math.sin(tilt),Math.cos(tilt),Math.cos(turn)*Math.sin(tilt))
     const offset=V(vary(-.028,.028),vary(-.023,.023),vary(-.028,.028))
     const k=crown.count
     // Curved leaves avoid the sharp seams of intersecting vertical planes.
     const bend=X.clone().cross(Y).multiplyScalar(vary(-.076,.08))
     const flip=random()<.5
     for(let row=0;row<3;row++)for(let col=0;col<3;col++){
       let x=(col-1)*.5,y=(row-1)*.5
       const u=willow?x:x*Math.cos(angle)-y*Math.sin(angle)
       const v=willow?y:y*Math.cos(angle)+x*Math.sin(angle)
       let pt=base.clone().add(offset).addScaledVector(X,w*u).addScaledVector(Y,h*v).addScaledVector(bend,1.-2*(x*x+y*y))
       const N=root.clone().multiplyScalar(.65).addScaledVector(X,x).addScaledVector(Y,y*.86)
       N.y=Math.max(-.25,N.y+.46);N.normalize()
       const factor=bright*(1+(willow?.2:.69)*y)*vary(.91,1.09)
       crown.vertex(pt,N,tone('#fffef4',factor),flip?.5-x:x+.5,y+.5)
       if(row&&col){let a=k+row*3+col;crown.quad(a-4,a-3,a,a-1)}
     }
   }
 }
 // A woody shoot with alternate, folded pairs of leaves. These tips are
 // true geometry in the walking LOD. The inner crown uses curved branches.
 function shoot(tip,xAxis,zAxis,direction){
   const end=tip.clone().addScaledVector(xAxis,vary(.046,.136)).addScaledVector(zAxis,direction*vary(.034,.098))
   end.y+=vary(-.064,.096)
   let mid=tip.clone().lerp(end,.49);mid.y+=vary(.003,.021)
   twig([tip,mid,end],[.00096,.00068,.00014],3)
   for(let j=0;j<10;j++){
     const f=.04+j*.094
     const petiole=(f<.5?tip:mid).clone().lerp(f<.5?mid:end,(f% .5)*2)
     const angle=Math.atan2(end.z-tip.z,end.x-tip.x)+(j%2?1:-1)*vary(.49,1.62)
     const length=vary(.009,.024)
     const along=V(Math.cos(angle),vary(-.67,.62),Math.sin(angle)).normalize()
     const side=V(-Math.sin(angle),vary(-.67,.67),Math.cos(angle)).normalize()
     const n=side.clone().cross(along).normalize()
     const apex=petiole.clone().addScaledVector(along,length)
     apex.y-=length*.12
     const c=petiole.clone().addScaledVector(along,length*.49).addScaledVector(n,.087*length)
     const pigment=tone(palettes[style][Math.min(7,Math.floor(vary(.2,4.9)+f*1.57+petiole.y))],vary(.66,1.18))
     const k=leaves.count
     for(let dir of [-1,1]){
       const lateral=c.clone().addScaledVector(side,dir*length*.239).addScaledVector(n,-.077*length)
       const N=n.clone().addScaledVector(side,dir*.31).normalize()
       leaves.vertex(petiole,N,pigment.clone().multiplyScalar(.54))
       leaves.vertex(lateral,N,pigment)
       leaves.vertex(apex,N,pigment.clone().multiplyScalar(1.24))
       leaves.vertex(c,N,pigment.clone().multiplyScalar(.93))
       let first=dir===1?k+4:k
       leaves.quad(first,first+1,first+2,first+3)
     }
   }
 }
 if(!pine){
   // Low, asymmetric buttresses. Keep the spreading roots inside tree pits.
   for(let j=0;j<7;j++){
      let t=TAU*j/7+.17*Math.sin(j*3+style),X=V(Math.cos(t),0,Math.sin(t))
      let m=X.clone().multiplyScalar(vary(.016,.024)); m.y=.008
      let foot=X.clone().multiplyScalar(vary(.029,.042)); foot.y=-.001
      twig([V(.0004,.04,0),m,foot],[.011,.0061,.0008],6,true)
   }
 }
 const trunk=[V(0,0,0),V(.001,.028,.001),V(.002,.08,.002),V(.002,.0814,.002)]
 const radius=[.022,.015,.0136,.0136]
 for(let i=0;i<8;i++){
   const d=pine?.002:i<2?.004:.011
   trunk.push(V(vary(-d,d),.184+i*.104,vary(-d,d)));radius.push(.0146-i*.0018)
 }
 twig(trunk,radius,16,true)
 const count=pine?28:willow?16:broad?15:13
 for(let i=0;i<count;i++){
   const f=(i+random()*.65)/count,angle=i*2.39996+vary(-.42,.42)
   const X=V(Math.cos(angle),0,Math.sin(angle)),Z=V(-X.z,0,X.x)
   const y=(pine?.167:willow?.23:broad?.238:.274)+f*(pine?.686:willow?.428:.458)
   const radius=(pine?.23*(1-.93*f):willow?.332-f*.181:broad?.278-f*f*.152:.205-f*f*.097)*vary(.74,1.21)
   const upper=trunk.findIndex(p=>p.y>=y),base=trunk[upper-1]
   const start=base.clone().lerp(trunk[upper],(y-base.y)/(trunk[upper].y-base.y))
   const end=start.clone().addScaledVector(X,radius*.761).addScaledVector(Z,vary(-.04,.04))
   end.y+=pine?vary(-.017,.047):willow?vary(.16,.24):vary(.10,.201)
   const knot=start.clone().lerp(end,.49).addScaledVector(Z,vary(-.019,.019))
   knot.y+=vary(-.026,.026)
   twig([start,knot,end],pine?[.004,.002,.0015]:[.0079,.005,.0036])
   const forks=pine?1:willow?3:2
   for(let j=0;j<forks;j++){
     const tip=end.clone().addScaledVector(X,radius*vary(.11,.54)).addScaledVector(Z,(j-(forks-1)*.5)*vary(.07,.131))
     tip.y+=pine?vary(.017,.044):willow?vary(.027,.134):vary(-.012,.118)
     tip.y=Math.min(tip.y,.914+vary(-.031,.016))
     const mid=end.clone().lerp(tip,.57).addScaledVector(Z,vary(-.018,.018))
     mid.y+=willow?.037:vary(-.018,.014)
     twig([end,mid,tip],[.0031,.00186,.00058],4)
     if(!pine&&!willow){
       let tmp=seed
       shoot(tip,X,Z,j?1:-1)
       if(i%3===1)shoot(tip,X,Z,j?-1:1)
       seed=tmp
     }
     const s=(pine?.264-.16*f:willow?.188:broad?.236:.203)*vary(.76,1.19)
     clump(tip,s,angle+1.57,pine?2:willow?(j===0?2:1):3,1)
   }
   if(!pine&&i%2===0)clump(end,.209,angle,2,0)
 }
 clump(V(0,.893,0),pine?.13:willow?.169:.24,0,3,1)
 // Two atlas halves: tree at eye level and plan view for the aerial camera.
 const atlas=canvas(1024),ctx=atlas.getContext('2d')
 for(let side=0;side<2;side++){
   a.clearRect(0,0,512,512)
   const screen=p=>[256+p.x*470,side?256+p.z*470:512-p.y*476]
   for(const {base,p,r,wash} of limbs){
     a.lineWidth=Math.max(.56,r*918);a.lineCap='round'
     a.strokeStyle=wash?'#b8b4a5':'#504638';a.beginPath();a.moveTo(...screen(base));a.lineTo(...screen(p));a.stroke()
   }
   plans.sort((p,q)=>(side?p.p.y-q.p.y:p.p.z-q.p.z))
   for(const {p,w,h,bright,angle} of plans){
     a.save();a.translate(...screen(p));a.rotate(side?p.x*9:angle)
     const l=side?w*.84:h
     a.drawImage(tile,-w*253,-l*253,w*506,l*506)
     a.restore()
   }
   const b=a.getImageData(0,0,512,512),px=b.data
   for(let k=0;k<px.length;k+=4){
     if(!px[k+3])continue
     const x=((k/4)%512)/512-.5,y=Math.floor(k/2048)/512
     const t=side?.93+.24*x+.11*y:Math.max(.46,1.136+.26*x-.88*y)
     px[k]*=t;px[k+1]*=t;px[k+2]*=t
     px[k+3]=Math.min(255,px[k+3]*1.24)
   }
   a.putImageData(b,0,0)
   ctx.drawImage(far,side*512,0,512,1024)
 }
 return {tips:leaves.count?leaves.build():null,wood:wood.build(),crown:crown.build(),sprite:texture(atlas)}
}
function treeMaterial(map,kind){
 const far=kind==='impostor',bark=kind==='trunk',willow=kind==='willow'
 const material=new T.MeshLambertMaterial({map,vertexColors:!far,side:T.DoubleSide,alphaTest:bark||!map?0:far?.39:.324})
 material.shadowSide=T.DoubleSide
 material.onBeforeCompile=shader=>{
   if(!bark)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
     '#include <normal_fragment_begin>\n normal *= faceDirection;')
   if(far){
     shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',
       'vec3 objectNormal=vec3(0.,1.,0.);')
       .replace('#include <project_vertex>',`
       vec3 origin=instanceMatrix[3].xyz;
       float sy=length(instanceMatrix[1].xyz),sx=length(instanceMatrix[0].xyz);
       vec3 axis=cameraPosition-origin-vec3(0.,sy*.54,0.);
       vec3 horizontal=normalize(vec3(axis.z,.00001,-axis.x));
       float up=abs(normalize(axis).y);
       float aerial=smoothstep(.19,.89,up);
       vec3 vertical=normalize(mix(vec3(0.,1.,0.),cross(normalize(axis),horizontal),aerial));
       vec3 wp=origin+vec3(0.,sy*(.53+.1*aerial),0.)+horizontal*position.x*sx*1.089+vertical*position.y*mix(sy*1.076,sx*1.089,aerial);
       vMapUv.x=vMapUv.x*.492+.004+step(.658,up)*.5;
       vec4 mvPosition=viewMatrix*vec4(wp,1.);
       gl_Position=projectionMatrix*mvPosition;
       `)
     return
   }
   shader.uniforms.heroPoint={value:focus}
   shader.uniforms.breeze=clock
   shader.vertexShader='uniform vec3 heroPoint; uniform float breeze; varying vec3 treeOrigin;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     vec3 wp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
     vec3 axis=heroPoint+vec3(0.,2.,0.)-cameraPosition;
     float d=clamp(dot(wp-cameraPosition,axis)/max(1.,dot(axis,axis)),0.,1.);
     treeOrigin=wp-(cameraPosition+d*axis);
     ${bark?'':willow?`
       float wind=.17*breeze+wp.x*.37+wp.z*.231;
       transformed.x+=.011*(1.-uv.y)*sin(wind+breeze);
       transformed.z+=.006*(1.-uv.y)*sin(wind*.47+breeze*1.24);
     `:`
       transformed.x+=.0026*smoothstep(.25,.93,position.y)*sin(breeze*1.7+wp.x*.3+wp.z*.48);
       transformed.z+=.0018*position.y*cos(breeze*1.4+wp.z*.26);
     `}
     #include <project_vertex>
   `)
   shader.fragmentShader='varying vec3 treeOrigin;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
     '#include <clipping_planes_fragment>\n if(dot(treeOrigin,treeOrigin)<1.017) discard;')
   if(bark){
     shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       float split=texture2D(map,vMapUv*vec2(2.61,1.53)).r;
       float g=texture2D(map,vMapUv*vec2(6.76,3.35)).g;
       diffuseColor.rgb*=clamp(.54+.63*split+.57*g,.53,1.55);
     `)
   }
   if(!bark){
   shader.uniforms.solarTree=solarTree
   shader.vertexShader='varying vec3 leafPlace; varying vec3 localCrown;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       leafPlace=wp;
       localCrown=(mat3(instanceMatrix)*vec3(position.x,position.y-.57,position.z))/length(instanceMatrix[1].xyz);
       #include <project_vertex>
   `)
   shader.fragmentShader='varying vec3 leafPlace; varying vec3 localCrown; uniform vec3 solarTree;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    {
      vec3 toSun=normalize(solarTree);
      vec3 eye=normalize(cameraPosition-leafPlace);
      // Leaf clusters intercept light on the side of the crown facing the sun.
      float lead=smoothstep(-.34,.29,dot(localCrown,toSun));
      float canopyMask=.5+.27*sin(dot(leafPlace,vec3(1.76,2.22,2.76)))+.23*sin(dot(leafPlace,vec3(5.16,-2.87,3.46)));
      float translucency=pow(max(0.,dot(-eye,toSun)),3.);
      float diffuseDay=smoothstep(.1,1.1,directionalLights[0].color.g);
      vec3 rim=vec3(1.13,1.061,.64)*diffuseColor.rgb*directionalLights[0].color;
      outgoingLight*=mix(.83,1.13,canopyMask)*mix(.81,1.09,lead);
      outgoingLight+=rim*(.03+.154*lead*canopyMask+.244*translucency*lead)*diffuseDay;
    }
    #include <opaque_fragment>
   `)
   }
 }
 material.customProgramCacheKey=()=>kind
 return material
}

export function plantTrees(scene,trees){
 const barkMap=bark()
 for(let k=0;k<=4;k++){
   const species=trees.filter(t=>t.style===k||(!k&&!t.style))
   if(!species.length)continue
   const tile=foliage(k),leaves=texture(tile)
   for(let slot=0;slot<(k===0?3:1);slot++){
     const group=k===0?species.filter((_,i)=>(i%3)===slot):species
     if(!group.length)continue
     const {tips,wood:woodGeo,crown:crownGeo,sprite}=template(k,slot,tile)
     function make(geo,map,kind){
       const o=new T.InstancedMesh(geo,treeMaterial(map,kind),group.length)
       o.count=0;o.frustumCulled=false;o.castShadow=kind!=='impostor';o.receiveShadow=o.castShadow
       o.instanceMatrix.setUsage(T.DynamicDrawUsage)
       scene.add(o);return o
     }
     const wood=make(woodGeo,barkMap,'trunk'),crown=make(crownGeo,leaves,k===4?'willow':'canopy')
     // Use the high coverage part of each leaf for the sun pass. Otherwise
     // the alpha of many overlapping, mipmapped twigs seals the entire crown.
     const leafDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:leaves,alphaTest:.5,side:T.DoubleSide})
     leafDepth.onBeforeCompile=s=>{
       s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',`
         float leafAlpha=texture2D(map,vMapUv,-.48).a;
         if(leafAlpha<${k===4||k===3?'.45':'.59'})discard;
       `)
     }
     leafDepth.customProgramCacheKey=()=>k===4||k===3?'narrowLeafShadow':'broadLeafShadow'
     crown.customDepthMaterial=leafDepth
     const detail=tips?make(tips,null,"folded"):null
     if(detail)detail.castShadow=false
     const far=make(new T.PlaneGeometry(1,1),sprite,'impostor'),dummy=new T.Object3D()
     const instances=group.map(({x,z,h})=>{
       const w=h*vary(.782,1.132)
       dummy.position.set(x,.002,z);dummy.scale.set(w,h,w);dummy.rotation.y=random()*TAU;dummy.updateMatrix()
       const col=tone(k===0?pick(['#cfefec','#fcffed','#e8ebc4','#fff5db','#ddeec4','#effacf']):'#fffaf1',vary(.71,1.17))
       return {x,z,mat:dummy.matrix.clone(),col}
     })
     forest.push({instances,woodland:band(crown,wood),distant:band(far),tips:detail&&band(detail)})
   }
 }
 updateTrees(focus)
}
let treeLevel=-1
// Only mark the changed spans for upload. In particular the folded leaf
// and crown buffers are allocated for the whole campus, but usually only
// a few trees enter or leave those bands on any one update.
function band(primary,trunks){
 const order=[]
 let count=0,first=Infinity,last=-1
 function publish(mesh){
   mesh.count=count;mesh.visible=count>0
   if(last<first)return
   for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
     if(!attr)continue
     attr.addUpdateRange(first*attr.itemSize,(last-first+1)*attr.itemSize)
     attr.needsUpdate=true
   }
 }
 return {
   append(tree){
     const i=count++
     if(order[i]===tree)return
     order[i]=tree;first=Math.min(first,i);last=i
     primary.setMatrixAt(i,tree.mat);primary.setColorAt(i,tree.col)
     if(trunks)trunks.setMatrixAt(i,tree.mat)
   },
   flush(){
     publish(primary);if(trunks)publish(trunks)
     count=0;first=Infinity;last=-1
   }
 }
}
export function updateTrees(p,sun,cam){
 if(sun)solarTree.value.copy(sun)
 focus.copy(p);clock.value=performance.now()*.001
 const q=foliageLevel(cam),pos=q<2?cam.position:p
 if(q===treeLevel&&center.distanceToSquared(pos)<(q<2?25:64))return
 treeLevel=q;center.copy(pos)
 const near=[51,77,121][q]**2,leaves=[22,30,38][q]**2,dy=(pos.y-9)**2
 for(const {instances,woodland,distant,tips} of forest){
   for(const t of instances){
     const d=(t.x-pos.x)**2+(t.z-pos.z)**2+dy
     if(d>1580*1580)continue
     if(d<near){
       if(tips&&d<leaves)tips.append(t)
       woodland.append(t)
     }else distant.append(t)
   }
   woodland.flush();distant.flush();if(tips)tips.flush()
 }
}
