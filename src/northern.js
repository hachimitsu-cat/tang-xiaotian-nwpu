// See qa/northern/refs.json for observations and estimated details.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {venueFinish} from './stadium.js'
import {addStudioModel} from './studio.js'
import workshop from './real-north-workshop-mesh.json'
import {north22} from './round22-north.js'

const pi=Math.PI,tau=pi*2,ivory='#e2ded1',stone='#c7c4b9',ash='#acaba4',smoke='#444d51',iron='#748188',silver='#c7ceca',white='#f0f1ed',glass='#264e5e',deep='#192c36',pave='#d9d4c7'
export const northernIds=[57,58,59,67,68,69,70,71,72,73,74,75,79,80,81,82,83,84,85,86,87,88,93,94,96,97]
export function northern(scene,wall,trees=[],kit={}){
 // Existing tree scatter is loaded before this district. Clear only the
 // enclosed work compounds, entry steps and the doors they obstruct. The
 // strips between the perimeter and road remain available for street trees.
 for(let j=trees.length-1;j>=0;j--){
   const {x,z}=trees[j]
   const inStar=z>326.4&&z<521.6&&x>681.4+(z-327)*27/194&&x<765.1+(z-327)*27/194
   const inCloud=z>204.3&&z<430.7&&x>978.3+(z-205)*32/225&&x<(z<=293?1109.7+(z-205)*24/88:1133.7+(z-293)*23/137)
   const entrance=x>829&&x<864&&z>480&&z<500||x>636&&x<663&&z>479&&z<499||
     x>488&&x<508&&z>435&&z<467||x>1027&&x<1068&&z>439&&z<454
   if(inStar||inCloud||entrance)trees.splice(j,1)
 }
 const root=new T.Group()
 root.name='长安校区 · 北区场馆与生活区';scene.add(root)
 let group,X,Z,axis
 const panels=[],detail=[],lettering=[],shade=[],dummy=new T.Object3D()
 const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,12),wheel=new T.TorusGeometry(.41,.043,4,15),bush=new T.IcosahedronGeometry(1,1)
 const up=new T.Vector3(0,1,0),vec=(...p)=>new T.Vector3(...p)
 const source=venueFinish(),material=source.clone()
 // Roof glass and large windows have finish == 1. The same batch
 // contains the opaque masonry, so reflection must use that selector.
 material.userData.northernGlass=true
 material.customProgramCacheKey=()=>'northern2026'
 material.onBeforeCompile=shader=>{
   source.onBeforeCompile(shader)
   shader.fragmentShader=shader.fragmentShader
     .replace('if(p.z<900.&&p.y<27.)','if(false)')
     .replace('rough=.164;metal=.15;shine=.48;', 'rough=.168;metal=.12;shine=.41;')
     .replace('diffuseColor.rgb=albedo*backlight*(hash<.25?blinds:1.);',`
       diffuseColor.rgb=albedo*backlight*(hash<.25?blinds:1.);
       float skyBand=smoothstep(.43,.61,fract(p.y*.1683));
       diffuseColor.rgb*=.68+.53*skyBand+.14*sin(p.x*.67+p.z*.38);
     `)
 }
 function start(name,x,z,s=1){
   group=new T.Group();group.name=name;group.position.set(x,0,z);group.rotation.y=s===1?0:s===-1?pi:s*pi/4
   root.add(group);X=x;Z=z;axis=s
 }
 const solid=(x,z,w,d,h,lo=0)=>Math.abs(axis)===1?wall(X+x*axis,Z+z*axis,w,d,h,lo):wall(X+z*axis/2,Z-x*axis/2,d,w,h,lo)
 const tree=(x,z,h,style=0)=>trees.push(Math.abs(axis)===1?{x:X+x*axis,z:Z+z*axis,h,style}:{x:X+z*axis/2,z:Z-x*axis/2,h,style})
 const tr=new T.Vector3(),nm=new T.Matrix3(),tint=new T.Color()
 let nearOnly=false
 function piece(g,c,f,x,y,z,w=1,h=1,d=1,a=0,b=0,r=0){
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
   if(a?.isQuaternion)dummy.quaternion.copy(a)
   else dummy.rotation.set(b,a,r,'YXZ')
   dummy.updateMatrix();nm.getNormalMatrix(dummy.matrix)
   const t=nearOnly||w*h+w*d+h*d<1.4||g===wheel?detail:panels
   const {position:P,normal:N}=g.attributes
   tint.set(c)
   for(let i=0;i<(g.index?.count??P.count);i++){
     const id=g.index?g.index.getX(i):i
     tr.fromBufferAttribute(P,id).applyMatrix4(dummy.matrix)
     t.push(tr.x,tr.y,tr.z)
     tr.fromBufferAttribute(N,id).applyNormalMatrix(nm)
     t.push(tr.x,tr.y,tr.z,tint.r,tint.g,tint.b,f)
   }
 }
 const box=(c,x,y,z,w,h,d,f=0,a=0,b=0,r=0)=>piece(cube,c,f,x,y,z,w,h,d,a,b,r)
 const metal=(c,x,y,z,w,h,d,a=0,b=0,r=0)=>box(c,x,y,z,w,h,d,2,a,b,r)
 const post=(c,x,y,z,r,h,f=2)=>piece(cylinder,c,f,x,y,z,r,h,r)
 function rod(c,A,B,r=.056,rect=false){
   const a=vec(...A),b=vec(...B),dir=b.clone().sub(a),m=a.lerp(b,.5),q=new T.Quaternion().setFromUnitVectors(up,dir.clone().normalize())
   piece(rect?cube:cylinder,c,2,m.x,m.y,m.z,r,dir.length(),r,q)
 }
 function rails(x,z,u,v,y,h=1.11,pitch=2.8){
   const n=Math.ceil(Math.hypot(x-u,z-v)/pitch)
   for(let j=0;j<=n;j++)metal(iron,x+(u-x)*j/n,y+h*.5,z+(v-z)*j/n,.071,h,.071)
   for(let t of [.31,.67,1])rod(t===1?silver:iron,[x,y+t*h,z],[u,y+t*h,v],t===1?.084:.043,true)
 }
 function contact(x,z,w,d,power=.46,y=.156){
   const g=new T.PlaneGeometry(w,d)
   g.rotateX(-pi/2);g.translate(x,y,z)
   g.setAttribute('opacity',new T.Float32BufferAttribute([power,power,power,power],1))
   shade.push(g)
 }
 // A label atlas carries the entrance signs. Raised lettering has
 // a dark return and a bright bevel, independent of the underlying facade.
 const atlas=document.createElement('canvas')
 atlas.width=2048;atlas.height=2048
 const pen=atlas.getContext('2d')
 let tx=5,ty=4
 function ink(draw,x,y,z,w,h,a=0,depth=0,W=470,H=122){
   if(tx+W>2043){tx=5;ty+=137}
   pen.save();pen.translate(tx,ty)
   pen.beginPath();pen.rect(0,0,W,H);pen.clip();draw(pen,W,H);pen.restore()
   for(let layer=0;layer<=(depth?4:0);layer++){
     const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv,cs=[]
     for(let j=0;j<4;j++){
       uv.setXY(j,(tx+uv.getX(j)*W)/atlas.width,1-(ty+(1-uv.getY(j))*H)/atlas.height)
       cs.push(...(layer?[.199,.136,.076]:[1,1,1]))
     }
     g.setAttribute('color',new T.Float32BufferAttribute(cs,3))
     g.rotateY(a);g.translate(x-layer*depth*Math.sin(a)/4,y-.016*layer,z-layer*depth*Math.cos(a)/4)
     lettering.push(g)
   }
   tx+=W+10
 }
 function title(t,x,y,z,w,h,vertical=false,blue=true){
   const pitch=(vertical?h:w)/t.length
   for(let j=0;j<t.length;j++){
     const a=(j-(t.length-1)/2)*pitch
     ink((p,W,H)=>{
       const gold=p.createLinearGradient(0,11,0,H)
       for(let [n,c] of [[0,'#fff6ae'],[.28,'#ffda4d'],[.56,'#ffb611'],[.85,'#e79000'],[1,'#ffc531']])gold.addColorStop(n,blue?['#5876a0','#204d83','#133368','#132c5c','#305a90'][[0,.28,.56,.85,1].indexOf(n)]:c)
       p.textAlign='center';p.textBaseline='middle';p.font='bold 112px KaiTi, STKaiti, "Microsoft YaHei", sans-serif'
       p.strokeStyle=blue?'#29395e':'#a36204';p.lineWidth=5.2;p.strokeText(t[j],W/2,H*.52,111)
       p.fillStyle=gold;p.fillText(t[j],W/2,H*.51,111)
     },x+(vertical?0:a),y-(vertical?a:0),z,vertical?w:pitch*.89,vertical?pitch*.95:h,0,.19,124,124)
   }
 }
 function sign(t,x,y,z,w,h,a=0){
   ink((p,W,H)=>{
     p.fillStyle='#106a96';p.fillRect(0,0,W,H)
     p.fillStyle='#f0f5ed';p.fillRect(4,4,W-8,3);p.fillRect(4,H-6,W-8,3)
     p.font='bold 66px "Microsoft YaHei",sans-serif';p.textAlign='center';p.textBaseline='middle'
     p.fillText(t,W/2,H*.52,W-29)
   },x,y,z,w,h,a)
 }
 const tex=new T.CanvasTexture(atlas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=6
 const type=new T.MeshBasicMaterial({map:tex,alphaTest:.43,vertexColors:true})
 const ao=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-4,
   vertexShader:`attribute float opacity;varying vec3 spot;
   void main(){spot=vec3(uv*2.-1.,opacity);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 spot;
   void main(){float g=max(0.,1.-dot(spot.xy,spot.xy));gl_FragColor=vec4(.025,.02,.016,g*g*spot.z);}`
 })
 function complete(){
   const buf=new T.InterleavedBuffer(new Float32Array(panels.concat(detail)),10)
   const full=new T.BufferGeometry(),far=new T.BufferGeometry(),lod=new T.LOD()
   for(let [k,n,i] of [['position',3,0],['normal',3,3],['color',3,6],['finish',1,9]]){
      const a=new T.InterleavedBufferAttribute(buf,n,i)
      full.setAttribute(k,a);far.setAttribute(k,a)
   }
   far.setDrawRange(0,panels.length/10)
   for(const g of [full,far]){
     const mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=true
     lod.addLevel(mesh,g===full?0:253,.08)
   }
   group.add(lod)
   if(lettering.length)group.add(new T.Mesh(mergeGeometries(lettering),type))
   if(shade.length)group.add(new T.Mesh(mergeGeometries(shade),ao))
   if(facades.length){const layer=new T.Mesh(mergeGeometries(facades),bayMat);layer.receiveShadow=true;group.add(layer);facades.length=0}
   panels.length=detail.length=lettering.length=shade.length=0
 }
 function windowBay(x,y,z,w,h,n=2,a=0,door=false,tint=glass){
   const sin=Math.sin(a),cos=Math.cos(a)
   const frame=(c,u,v,o,W,H,D,f=2)=>box(c,x+cos*u+sin*o,y+v,z+cos*o-sin*u,W,H,D,f,a)
   frame(deep,0,0,0,w+.24,h+.24,.2,7)
   frame(tint,0,0,.114,w,h,.067,1)
   for(let j=0;j<=n;j++)frame(iron,-w*.5+j*w/n,0,.18,.073,h+.08,.091)
   for(let t of [-.5,.5,.211])frame(t===-.5?silver:iron,0,t*h,.184,w+.16,.087,t===-.5?.38:.096)
   if(door){
     for(let j=0;j<n;j++){
       const u=(j+.5)*w/n-w/2+(j%2?-1:1)*(w/n*.5-.17)
       frame(silver,u,-.117*h,.26,.064,1.08,.087)
     }
     frame('#b5d3d2',0,-.143*h,.193,w,.081,.049)
     frame('#849496',0,-.444*h,.201,w,.28,.134)
   }
 }
 // The two older dormitory groups have a very different balcony layout.
 // Build the courtyard wings, projections, balcony slabs and metalwork in
 // 3-D. A separate shared atlas holds recessed glazing and fine balusters.
 const bayAtlas=document.createElement('canvas')
 bayAtlas.width=1024;bayAtlas.height=768
 const p=bayAtlas.getContext('2d'),facades=[]
 for(let style=0;style<12;style++){
   const x0=style%4*256,y0=Math.floor(style/4)*256
   p.save();p.translate(x0,y0)
   const rect=(c,x,y,w,h)=>{p.fillStyle=c;p.fillRect(x,y,w,h)}
   if(style<8){
     rect('#394242',0,0,256,256)
     for(let i=0;i<3;i++){
       const x=7+i*82
       const light=p.createLinearGradient(0,14,0,244)
       light.addColorStop(0,'#46748a');light.addColorStop(.46,'#8ba6ad')
       light.addColorStop(.52,'#476572');light.addColorStop(1,'#273940')
       rect(light,x,6,76,243)
       for(let j=0;j<9;j++)rect('rgba(35,52,57,.19)',x+5+j*8,20,4,214)
       if((style+i)%5===1){
         for(let j=0;j<51;j++)rect('#d0cbbb',x,54+j*3,75,2)
         rect('#73716e',x,205,75,4)
       }
       if((style+i)%4===2){
         rect('#1c272a',x+6,57,71,161)
         rect('#e3e8e5',x+62,57,8,162)
       }
       if(i===0&&style<4)rect(['#25aac3','#0e91ba','#1baacb','#1c85ac'][style],x,132,76,117)
       if(i===2&&style>4)rect('#989588',x,62,34,186)
       rect('#dae1df',x-4,3,6,249)
       rect('#8da3ae',x+2,3,2,249)
     }
     rect('#e3e4e1',4,47,248,6)
     rect('#c7d4d9',4,4,247,5)
     rect('#d7dddc',3,244,250,6)
     if(style>=4)rect('#d3dad6',3,162,250,5)
   }else if(style<10){
     const c=style===8?'#e2e8e5':'#939eac'
     for(let i=0;i<13;i++)rect(c,4+i*20,2,3,251)
     for(const y of [2,56,244])rect(c,3,y,249,8)
   }else if(style===10){
     rect('#d6d5c7',0,0,256,256)
     rect('#4b5256',12,12,153,232)
     for(let i=0;i<21;i++)rect('#b2b8b4',14+i*7,14,3,228)
     rect('#bb4d37',189,33,51,16)
     rect('#767e7d',191,67,49,7)
   }else{
     rect('#d8d9cc',0,0,256,256)
     for(let j=0;j<10;j++)rect('#686d6b',9,12+j*23,238,10)
   }
   p.restore()
 }
 const bayTex=new T.CanvasTexture(bayAtlas)
 bayTex.colorSpace=T.SRGBColorSpace;bayTex.anisotropy=5
 const bayMat=new T.MeshLambertMaterial({map:bayTex,alphaTest:.44})
 function bay(style,x,y,z,w,h,a=0){
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
   for(let k=0;k<4;k++)uv.setXY(k,(style%4*256+2+252*uv.getX(k))/1024,1-(Math.floor(style/4)*256+254-252*uv.getY(k))/768)
   g.rotateY(a);g.translate(x,y,z);facades.push(g)
 }

 function mass(x,z,w,d,h,c=stone,gate=null,gap=9,clear=5.1){
   if(gate===null){box(c,x,h/2,z,w,h,d);solid(x,z,w,d,h)}
   else{
     for(let s of [-1,1]){
       const l=w/2-s*(gate-x)-gap/2,u=x+s*(w-l)*.5
       box(c,u,h/2,z,l,h,d);solid(u,z,l,d,h)
       box(iron,gate+s*gap/2,1.1,z,.19,2.2,d+.21,7)
     }
     box(c,gate,(h+clear)*.5,z,gap,h-clear,d);solid(gate,z,gap,d,h,clear)
     for(let b of [-1,1])metal(ivory,gate+b*2.27,clear-.06,z,.29,.114,d-1)
   }
   box('#818583',x,h+.085,z,w-.31,.164,d-.43,7)
   for(let s of [-1,1]){
     box(c,x,h+.299,z+s*(d*.5-.14),w,.627,.28)
     box(c,x+s*(w*.5-.14),h+.299,z,.28,.627,d-.56)
     metal(silver,x,h+.64,z+s*(d*.5-.14),w+.14,.083,.41)
   }
   contact(x,z,w*1.58,d*1.86,.78)
 }
 function bays(x,z,w,n,f,step=4.6,a=0,mode=0,skip=null,y0=0){
   const dx=w/n,u=Math.cos(a),v=Math.sin(a)
   for(let j=0;j<f;j++){
     let y=y0+j*step
     for(let i=0;i<n;i++){
       const l=dx*(i+.5)-w/2,X=x+l*u,Z=z-l*v
       if(j===0&&skip!==null&&Math.abs(X-skip)<5.26+dx*.37)continue
       bay((mode?0:4)+(i+j*3)%4,X+v*.044,y+step*.52,Z+u*.044,dx*(mode?.849:.71),step*(mode?.834:.634),a)
       if(mode){
         bay(8+i%2,X+v*1.19,y+.75,Z+u*1.19,dx-.08,1.23,a)
         if(i%2===0)bay(10,X+v*.51+dx*u*.305,y+.85,Z+u*.51-dx*v*.305,1.12,.819,a)
       }
     }
     if(mode)box(ivory,x+v*.651,y+step-.115,z+u*.651,w,.23,1.32,7,a)
   }
   if(mode)for(let i=0;i<=n;i+=2){
     let l=dx*i-w/2
     box(mode===1?'#adafa8':'#e7e6dd',x+l*u+v*.663,y0+f*step*.5,z-l*v+u*.663,.21,f*step,1.39,7,a)
   }
 }
 function vent(x,y,z,n=2){
   for(let i=0;i<n;i++){
     let u=x+3*i
     metal('#bcc4c3',u,y+.71,z,2.67,1.42,1.967)
     for(let j=0;j<6;j++)metal('#4f6468',u,y+j*.18+.25,z+1,2.34,.091,.072)
     post(smoke,u,y+1.447,z,.72,.09)
   }
 }
 function lawn(x,z,w,d){
   box(stone,x,.129,z,w,.257,d)
   box('#69844a',x,.245,z,w-.4,.15,d-.4,3)
   for(let i=0;i<w-2;i+=2.6)piece(bush,i%3<1?'#587a43':'#50773e',5,x-w/2+i+1.42,.87,z,1.91,1.11+.13*Math.sin(i),Math.min(1.59,d*.417))
 }
 function roofDisc(x,y,z,r){
   post('#778084',x,y+.22,z,r,.44)
   post('#bfc5be',x,y+.54,z,r+.11,.24)
   post('#dbe4e3',x,y+.706,z,r-.23,.102,8)
 }
 function bed(path,c='#86a659',h=.33,f=3){
   const poly=new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)))
   piece(new T.ShapeGeometry(poly),c,f,0,h,0,1,1,1,0,-pi/2)
   for(let j=0;j<path.length;j++){
     let [x,z]=path[j],[u,v]=path[(j+1)%path.length]
     box('#b8b1a6',(x+u)/2,(h+.12)*.5,(z+v)/2,Math.hypot(u-x,v-z)+.05,h-.064,.207,7,-Math.atan2(v-z,u-x))
   }
 }


 // Six open bays above the recessed screen. The side wall on the
 // right carries a single vertical line of blue raised letters.
 start('翱翔学生中心 · 南广场',1098,563)
 const trav='#e3d4c4'
 // Keep the court behind the entry open to the north as on the plan.
 mass(21.8,-47,67.4,49,23.6,trav)
 // The competition aerial reveals a much lower western gallery with
 // a yellow corner canopy and a planted roof court behind the arcade.
 // The roof of the west wing wraps a sunken lightwell. Split it into
 // four parapet runs around a real hole, with glazing in the reveals.
 const westLo=-54.98,westHi=-19.37
 for(const [x,z,w,d,h] of [
   [-55,-68.24,30,26.52,13.4],[-55,25.565,30,89.87,13.4],
   [-66.74,-37.175,6.52,35.61,13.4],[-42.74,-37.175,5.48,35.61,13.4],
   [-54.48,-37.175,18,35.61,5.07]
 ]){
   box(trav,x,h*.5,z,w,h,d)
   box(h>10?'#84837d':'#837c6f',x,h+.072,z,w,.144,d,7)
   solid(x,z,w,d,h+.14)
 }
 for(const s of [-1,1]){
   for(const [x,z,w,d] of [[-55+s*14.82,-5.5,.34,152],[-55,-5.5+s*75.82,29.36,.34],
      [-54.48+s*9.1,-37.175,.31,35.79],[-54.48,-37.175+s*17.96,18.47,.31]]){
     box('#c4bfb2',x,13.73,z,w,.66,d)
     metal('#bcbab3',x,14.08,z,w+.12,.096,d+.121)
   }
   const z=s>0?westHi:westLo
   for(let j=0;j<2;j++){
     const y=7.36+j*3.84
     windowBay(-54.48+s*8.92,y,-37,28.92,2.38,11,-s*pi/2,false,'#4a6466')
     windowBay(-54.48,y,z-s*.051,13.27,2.38,6,s>0?pi:0,false,'#516762')
   }
   for(let i=0;i<8;i++)metal('#a69f92',-54.48+s*8.61,9.27,-52.08+4.24*i,.62,8.09,.265)
   metal('#757b75',-54.48+s*8.57,9.58,-37.17,.97,.267,35.55)
 }
 box('#515d51',-54.48,5.28,-37.175,12.2,.16,30.84,3)
 contact(-55,-5.5,42,168,.77)
 // The northern side of the student centre is visible past the cranes
 // in the July 2026 Yuntianyuan site image. A high, nearly blank stone
 // fly tower sits above a much darker and lower service block.
 mass(34,-80,40,17,25.56,'#d6d2c9')
 mass(34,-94.51,40,12,10.03,'#515d62')
 bays(.93,-71.5,24,5,5,4.6,pi)
 bays(-70,-5.5,147,27,3,4.36,-pi/2)
 bays(-55,-81.53,27,5,3,4.34,pi)
 bays(-40,-52,55,10,3,4.31,pi/2)
 bays(-11.94,-47,46.5,9,5,4.6,-pi/2)
 // Light bridges above the rear court. The waiting-hall photos
 // establish only the adjoining blank stone return and horizontal joints.
 for(let z of [-61,-36.5]){
   box('#6b787a',-26,8.84,z,28.42,5.12,4.01,7)
   solid(-26,z,28,4.02,11.41,6.28)
   for(let s of [-1,1]){
     windowBay(-26,8.89,z+s*2.06,27.63,3.85,13,s===1?0:pi)
     metal(silver,-26,11.29,z+s*2.21,28.33,.274,.421)
   }
 }
 box('#aeaba0',-25.94,.091,-49.71,28,.182,53.61,4)
 for(let x of [-35.71,-16.16]){
   lawn(x,-49.26,5.52,39.87)
   for(let z of [-68,-46.8,-29])tree(x,z,7.42,0)
 }
 mass(-47.63,-85.42,14,7.67,17.28,'#c8c6bf')
 for(let k=1;k<=4;k++)metal('#a6a39e',-47.63,k*3.76,-89.29,14.09,.123,.144)
 box('#a7a49b',-47.62,17.84,-84.97,11.64,.417,6.13)
 // The stair enclosure has narrow vent slots and an outside head flashing.
 for(let j=0;j<4;j++){
   const y=1.91+3.94*j
   windowBay(-43.22,y,-89.353,1.38,2.817,1,pi,false,'#48616a')
   if(j!==0)windowBay(-40.58,y,-85.66,1.53,2.84,1,pi/2)
   for(let k=0;k<6;k++)metal('#969489',-50.79,y-.68+.25*k,-89.42,4.11,.108,.19)
 }
 for(let s of [-1,1])metal('#9f988c',-47.64+s*6.69,8.49,-89.46,.217,16.96,.246)
 windowBay(-60.78,2.27,-81.57,9.57,4.07,6,pi,true)
 metal(iron,-60.78,4.63,-83.19,12.35,.427,4.01)
 for(let k=0;k<2;k++){
   const z=-76.28+k*13.21
   vent(-64.9,13.71,z,4)
   metal(iron,-60.34,15.17,z-1.47,13.21,.24,.19)
 }
 for(let i=0;i<10;i++){
   const x=15.98+4.01*i
   if(i<3||i>6){
     windowBay(x,4.59,-100.61,2.51,7.26,2,pi,false,'#293c44')
     box('#7e8584',x+1.75,4.93,-100.74,.36,9.76,.57)
   }
   if(i)box('#b4b1a9',x-1.94,18.11,-88.523,.049,15.81,.063,7)
 }
 for(let i=1;i<=6;i++){
   const y=10.34+i*2.23
   box('#aaa9a3',34,y,-88.54,40.18,.065,.072,7)
   for(let s of [-1,1])box('#b5b2aa',34+20.03*s,y,-80,.079,.065,17,7)
 }
 windowBay(34,2.29,-100.64,15.63,4.01,9,pi,true)
 box('#4c5a60',34,4.74,-102.7,17.15,.372,5.51,2)
 sign('翱翔学生中心',34,4.99,-105.52,8.31,1.02,pi)
 box('#bab3a7',34,.104,-105.91,25.19,.204,11.34,4)
 for(let i=0;i<4;i++)box(stone,34,.094+i*.093,-109.16+.81*i,20.39,.18+i*.172,.838,4)
 metal('#36484c',34,9.39,-100.94,40.34,1.66,.941)
 for(let i of [-1,1]){
   const x=47.87+2.05*i
   post('#cecdbf',x,11.03,-94.92,1.13,1.78)
   post('#f2efe2',x,12.05,-94.92,1.37,.35)
   piece(new T.SphereGeometry(1,12,5),'#d6d4c2',2,x,12.21,-94.92,1.39,.54,1.39)
   for(let k=0;k<4;k++)post('#b1afa3',x,10.88+k*.213,-94.92,1.236,.093)
 }
 // Long horizontal shadow line and the pilasters below the west return.
 metal('#465459',13.76,9.17,-86.1,.69,2.37,29.24)
 for(let i=0;i<5;i++){
   const z=-98.57+5.89*i
   windowBay(13.94,4.36,z,4.06,6.49,3,-pi/2)
   box('#bdb8ac',13.22,4.12,z+2.34,1.56,8.23,.91)
 }
 for(let i=0;i<4;i++)metal('#c4bfc0',15.42+i*3.52,24.28,-73.88,.21,1.96,1.29)
 bays(55.5,-47,47,9,5,4.6,pi/2)
 windowBay(54.09,4.37,-94.51,9.02,7.46,5,pi/2)
 windowBay(-55,6.63,70.52,24.4,10.34,9,0,false,'#384d54')
 for(let j=0;j<8;j++){
   let z=8.14*j-8.5
   windowBay(-39.98,3.39,z,5.64,6.53,4,pi/2,true)
   windowBay(-39.98,9.78,z,5.36,3.19,3,pi/2,false,'#263f4a')
   box(trav,-38.71,6.74,z-4.04,2.87,13.47,2.07)
   metal('#acaa9f',-38.63,1.08,z-4.04,3,2.14,2.21)
 }
 box(trav,-38.65,12.85,28.22,3.07,1.53,83.49)
 for(const z of [52.71,69.05])box(trav,-38.44,6.71,z,3.15,13.42,2.1)
 windowBay(-40,5.2,60.87,14.03,9.83,8,pi/2,true)
 // Projecting yellow drum, not a rectangular fascia.
 piece(new T.CylinderGeometry(1,1,1,32),'#e5b829',7,-39.98,9.81,60.88,4.47,2.95,7.05)
 piece(new T.CylinderGeometry(1,1,1,32),'#af8732',2,-39.98,8.36,60.88,4.5,.15,7.08)
 sign('翱翔学生中心',-35.38,9.61,60.88,4.74,.68,pi/2)
 for(let j=-2;j<=2;j++){
   const z=60.88+j*2.63
   post('#a8b1ac',-36.59,2.23,z,.051,4.38)
   post('#566966',-36.59,.21,z,.177,.34)
 }
 for(let z of [28.17,36.31,44.45,52.59]){
   box('#736f6a',-37.51,6.82,z,2.48,13.19,1.26)
   box('#e4ded1',-36.15,7.14,z,.33,12.66,1.66)
   metal('#d3c7b6',-37.61,.74,z,3.71,1.48,1.78)
 }
 metal('#d7d6c8',-37.92,13.54,32.04,4.43,.243,78.79)
 for(let j=-2;j<=2;j++){
   const z=2.28+j*1.71
   box('#bdbab3',-34.38,2.89,z,3.86,5.79,1.47)
   metal('#847976',-32.41,5.68,z,.162,.347,1.52)
 }
 for(let j=0;j<5;j++)metal(iron,-38.45,8.25,55.16+j*2.85,4.06,.086,.119)
 box('#44545b',-38.3,10.48,1.61,4.58,7.21,10.08,7)
 for(let j=0;j<6;j++)for(let k=0;k<4;k++)metal('#283744',-35.96,8.52+k*1.28,-2+j*1.38,.171,.204,.44)
 // Round rooflights on the west gallery, and a low glazed link.
 for(let j=0;j<4;j++)roofDisc(-45.61,13.56,15.32+j*11.6,2.25)
 vent(-63.2,13.58,26.42,6)
 for(let j=0;j<3;j++)metal(iron,-57.99+j*.46,13.75,37.21,.116,.23,53.21)
 for(let j=0;j<7;j++)metal(iron,-57.53,13.93,12+j*8,1.54,.15,.184)
 box('#b7b6aa',-32.24,.121,9.98,12.93,.244,13.77,4)
 for(let j=0;j<4;j++)for(let k=0;k<3;k++)box((j+k)%2?'#6686ae':'#c8d1d7',-36.76+3.1*j,.264,5.48+k*4.4,3.06,.069,4.35,7)
 // Two rows of circular rooflights in front of the white auditorium
 // roof. Keep the six slotted openings visible from the south plaza.
 box('#b6b0a1',12.33,27.14,-47.14,49.2,6.92,39.66,7)
 box('#b6b0a1',0,30.39,-16.24,73.86,.42,22.14,7)
 for(let s of [-1,1]){
   let u=s>0?36.42:-11.59
   box(trav,u,27.29,-36.14,1.53,7.22,62.02)
   metal(silver,u,31.01,-36.14,1.64,.226,62.09)
 }
 box('#b5b4a6',0,30.94,-6.09,72.45,.674,1.39)
 for(let j=0;j<4;j++){
   const x=(j-1.5)*15.36
   for(let k=0;k<2;k++)roofDisc(x,30.63,-12.14-k*10.13,3.95)
   const u=12.36+(j-1.5)*11.18
   metal('#e4e2db',u,31.23,-45.85,11.12,1.24,31.81)
   metal('#a0a6a5',u-5.39,31.98,-45.83,.25,.38,31.91)
   for(let k=0;k<4;k++)metal('#bfc2be',u-4.19+k*2.79,31.89,-45.81,.14,.086,31.74)
 }
 for(let s of [-1,1])vent(s*15.19+10.46,30.67,-32.81)
 // The east wing runs alongside the campus shuttle lane.
 for(let j=0;j<8;j++){
   const z=-68.35+j*5.93
   box(iron,56.13,11.61,z,1.17,23.22,.61,7)
   box('#3b4546',57.67,17.43,z,4.41,.47,.45,2)
   rod(iron,[55.94,19.72,z],[59.09,17.52,z],.104,true)
 }
 box('#4e5655',57.05,17.55,-47.65,3.35,.27,47.84,7)
 metal(silver,59.01,17.62,-47.65,.319,.883,47.98)
 for(let k=0;k<5;k++)box('#aab2b2',53.81,11.01,-97.73+5.8*k,1.39,22.02,.487,7)
 // The north tower deliberately has almost no openings on its high
 // north face. Its side return and the waiting concourse are glazed.
 vent(23.3,25.79,-82.33,5)
 for(let s of [-1,1]){
   const x=34+20.048*s
   windowBay(x,17.04,-79.2,7.1,11.03,3,s*pi/2,false,'#44545b')
   for(let k=0;k<4;k++)metal('#979b90',x+s*.194,11.625+3.55*k,-79.2,.631,.194,7.23)
   for(let k=0;k<=3;k++)metal('#b9b8ad',x+s*.117,17.07,-84.22+3.35*k,.774,14.37,.184)
 }
 for(let i=0;i<2;i++)roofDisc(46.4,25.74,-84.12+7.92*i,2.45)
 for(let j of [-1,1]){
   mass(j*32.68,-10,11.48,25,31.7,trav)
   for(let i=0;i<5;i++)windowBay(j*38.44,i*5.32+3.94,-10,10,3.64,5,j*pi/2)
   for(let i=0;i<3;i++)post(iron,j*34+i*1.11,33.04,-4,.071,4.27-i*.86)
   metal('#a6b0b2',j*34.67,32.31,-4,3.04,1.33,1.5)
   for(let k=0;k<4;k++)box(ivory,j*(23.7-k*.03),14.32,-19+5.2*k,1.43,15.15,1.82)
   for(let k=0;k<3;k++){
     let x=j*(27.45+4*k)
     lawn(x,6.87,3.92,4.4)
     piece(bush,'#50733a',5,x,2.34,6.39,2.11,2.13,1.93)
   }
 }
 box(trav,0,29.27,-.41,53.9,6.12,6.05)
 box(trav,0,21.01,-.41,53.9,1.65,6.05)
 for(let i=-2;i<=2;i++)box(trav,i*9.2,24,.87,1.11,4.57,3.51)
 metal(silver,0,32.34,2.47,76.9,.18,.48)
 box('#706e6a',0,12.36,-20.9,54,20.1,3.5)
 windowBay(0,12.11,-16.85,46,11.28,21)
 for(let y of [8.31,11.45,14.63])metal('#8b9294',0,y,-16.6,46,.16,.16)
 for(let j=-3;j<=3;j++)box(trav,j*6,22.57,-11.73,1.35,4.59,1.35)
 for(let j of [-1,1]){
   box(ivory,j*7.29,13.67,-3.7,1.17,14.6,1.17)
   box(ivory,j*20.58,14.27,-7.75,1.27,15.42,1.22)
 }
 box('#363436',0,14.19,-3.81,13.4,8.24,.76,7)
 box('#181b1d',0,14.2,-3.38,12.91,7.56,.09,7)
 windowBay(0,7.81,-3.84,13.13,4.28,8,0,true)
 title('翱翔学生中心',32.31,21.23,2.85,2.53,16.27,true)
 box(trav,0,2.75,-10.27,54,5.5,24.85)
 solid(0,-10,54,24,6)
 for(let i=0;i<26;i++){
   let z=15.3-i*.51,h=.21*(i+1)
   box('#b3aca0',0,h/2,z,29,h,.536,4)
   box(ivory,0,h,z+.153,29,.072,.14)
   solid(0,z,29,.515,h)
 }
 for(let j of [-1,1]){
   for(let i=0;i<4;i++){
     let h=1.41*(i+1),z=14.01-i*3.11
     box(stone,j*16.67,h/2,z,4.22,h,3.22)
     box('#547443',j*16.67,h+.15,z,3.83,.56,2.95,5)
   }
   rod(silver,[j*14.22,1.14,15.28],[j*14.22,6.58,2.58],.076)
   for(let i=0;i<7;i++)post(iron,j*14.22,.71+i*.84,14.93-i*2.06,.059,1.23)
   if(j>0)for(let i=0;i<3;i++){
     let z=17.62+i*16,x=j*35.94
     tree(x,z,8.7+(i%2)*1.75,0)
     box('#99968d',x,.185,z,3.15,.369,3.15)
     box('#706960',x,.369,z,2.47,.088,2.47,7)
     post(smoke,x-j*2.76,2.76,z+4,.077,5.42)
     post('#c6c4bf',x-j*2.76,5.48,z+4,.41,.342)
   }
 }
 // A shallow dark court and the low glazed connector are visible
 // below the checkerboard deck in the fair-day aerial.
 box('#b8afa0',-29.46,6.69,-14.51,19.27,13.32,12.81)
 solid(-29.46,-14.51,19.27,12.81,13.38)
 for(let k=0;k<4;k++){
   const x=-36.61+4.87*k
   windowBay(x,3.39,-8.017,3.79,4.79,3,0,k===3,'#394a46')
   for(let j=0;j<4;j++)metal('#737773',x,.947+j*.214,-7.774,3.73,.084,.162)
   box('#55633e',x,13.71,-7.88,4.82,.92,.86,5)
 }
 for(let s of [-1,1])metal('#837f77',-29.46+s*9.45,9.86,-7.86,.313,6.87,.36)
 box('#d6cabe',.2,.07,40,79,.14,80,4)
 for(let j=-4;j<=4;j++)box('#aaa49b',9*j,.142,48,.13,.014,57,7)
 for(let j=0;j<6;j++)box('#afa79d',0,.142,24+9*j,79,.014,.135,7)
 // Bent beds and circular paving shown in the fair photograph. The
 // permanent central approach is unobstructed, without temporary tents.
 // Curved low borders are distinct from the light stone apron.
 const smoothBorder=(points,c)=>{
   const loop=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),true)
   bed(loop.getPoints(points.length*4).slice(0,-1).map(p=>[p.x,p.z]),c,.49,5)
 }
 smoothBorder([[-31,30],[-16,35],[-11,42],[-17,48],[-27,44],[-33,37]],'#7f9144')
 smoothBorder([[-35,57],[-23,57],[-15,61],[-8,70],[-12,73],[-26,66],[-35,62]],'#88a438')
 smoothBorder([[17,28],[31,23],[34,25],[30,38],[23,42]],'#819947')
 smoothBorder([[-34,17],[-31,10],[-24,8],[-21,15],[-19,21],[-23.6,26],[-34,23]],'#566757')
 box('#445553',-28.264,.514,17.8,10.24,.071,10.78,1)
 for(let k=0;k<18;k++){
   const a=k*.175
   metal('#928b7d',-17.2+21.42*Math.cos(a),.149,36.6+21.42*Math.sin(a),.117,.015,3.86,-a)
 }
 for(let i=0;i<6;i++){
   const a=i*.84
   piece(bush,i%3?'#7d9f39':'#833b3c',5,-22+5.4*Math.cos(a),.95,39+2.23*Math.sin(a),2.52,1.07,2.26)
 }
 for(let k=0;k<6;k++){
   const z=51+k*3.8
   box('#739849',18.76,.26,z,12.36+k*.93,.219,3.9,5)
   box('#933e42',18.76,.42,z,4.81,.229,3.88,5)
 }
 post('#929183',18.76,.301,69.71,9.23,.27,7)
 post('#748f42',18.76,.414,69.71,8.86,.21,5)
 post('#938578',18.76,.559,69.71,5.47,.14,7)
 post('#d1c9b6',18.76,.646,69.71,5.13,.096,4)
 for(let k=0;k<12;k++){
    const a=k*pi/6
    metal('#8b8379',18.76+3.18*Math.cos(a),.704,69.71+3.18*Math.sin(a),2.99,.026,.049,-a)
 }
 post('#afa89b',18.76,.719,69.71,1.82,.064,7)
 for(let j=0;j<5;j++)tree(32.11,57.51+j*4.55,6.8+(j%2),0)

 // The main entry has six evenly spaced apertures in a heavy stone band.
 // Beyond it the shadowed glass and ceiling both return into the atrium.
 for(let i=0;i<6;i++){
   const x=-22.78+i*9.11
   for(let j=0;j<3;j++)metal('#b1b2a5',x-2.58+j*2.58,26.16,-8.81,.083,.187,17.19)
   box('#b0a696',x,25.77,-4.28,8.17,.468,1.04)
   for(const z of [-5.02,-13.43]){
     metal('#707376',x,25.887,z,2.28,.134,.447)
     metal('#efe7cd',x,25.801,z,2.12,.059,.396)
   }
 }
 for(let f of [-1,1]){
   windowBay(f*15.82,7.89,-10.55,12.82,4.47,7,0,true,'#304552')
   metal('#435351',f*15.82,10.21,-10.09,13.12,.294,1.89)
   for(let j=0;j<7;j++)metal('#c8cecb',f*(9.47+j*2.11),14.32,-10.39,.108,8.48,.227)
   for(let j=0;j<=7;j++)metal('#b8ac9f',f*32.79,4.51+j*3.39,2.537,11.15,.042,.086)
   for(let i=0;i<5;i++)metal('#c7b8a7',f*(28.88+1.99*i),21.04,2.534,.045,20.8,.083)
   for(let y of [3.91,8.18,12.36,16.44])metal('#a09990',f*38.57,y,-10.12,.754,.158,24.86)
   for(let j=0;j<=8;j++){
     const z=2.03+1.68*j
     metal('#94867b',f*9.31,5.56-.66*j,z,.109,.092,.443)
   }
 }
 for(let k=0;k<7;k++)metal('#697271',0,11.13+k*.936,-3.293,12.91,.036,.059)
 metal('#766958',0,10.23,-3.09,13.77,.222,.997)
 for(let j=0;j<26;j++){
   const z=15.3-j*.51,y=.21*(j+1)
   metal('#98968d',0,y-.057,z+.259,28.94,.079,.033)
 }
 // A low skylight deck pinches the space between west and main wings.
 for(let j=0;j<6;j++)for(let k=0;k<4;k++){
   const x=-37.17+j*3.11,z=-19.31+k*3.27
   box((j+k)%2?'#abc4c9':'#617f91',x,13.49,z,3.07,.194,3.18,1)
   metal('#b9bfba',x,13.63,z,3.09,.073,.129)
 }
 for(let k=0;k<=4;k++)metal(white,-29.58,13.71,-20.96+k*3.27,18.81,.117,.154)
 for(let k=0;k<=6;k++)metal(white,-38.71+k*3.11,13.71,-14.46,.149,.119,13.14)
 solid(-29.45,-14.42,18.64,13.09,13.84,13.28)
 // Rails return around the upper edge, not across the courtyard.
 for(let s of [-1,1])rails(-54.48+9.26*s,-55.31,-54.48+9.26*s,-19.06,14.08,.84,3.28)
 for(let j=0;j<5;j++){
   const a=(j-2)*.492
   metal('#c89f47',-39.98+4.46*Math.cos(a),9.72,60.88+7.11*Math.sin(a),.121,2.58,.144)
 }
 // The northeast block looks directly over the new residence site.
 // Thin white reveals form a continuous frame on the upper return.
 for(let j=0;j<5;j++){
   const x=-8.78+j*4.64
   box('#e4ded1',x,16.16,-72.17,.72,14.81,1.35)
   metal('#757a77',x+2.31,11.14,-72.56,4.01,.29,.51)
 }
 box('#e2dbce',1.11,23.21,-72.39,26.16,1.58,2.01)
 box('#5b6264',.61,9.88,-72.81,26.41,1.09,3.09)
 for(let k=0;k<3;k++){
   const x=-7.11+k*8.09
   box('#c8beb2',x,4.93,-74.19,1.27,9.83,1.36)
   solid(x,-74.19,1.27,1.36,9.84)
 }
 complete()


 // The engineering centre wraps an open workshop yard. The three
 // portals share the public path running north/south at x ≈ 421.
 start('工程实践训练中心 · 工训院',437,468)
 const sand='#b5ab9d',clay='#988e82'
 // All three transverse halls carry continuously curved metal roofs. Side
 // corridors terminate against the clerestory rather than crossing its roof.
 function shallowVault(x,z,y,w,d,rise,color){
   const top=v=>y+rise*(1-v*v)
   const geo=new T.PlaneGeometry(1,1,2,16),p=geo.attributes.position
   for(let i=0;i<p.count;i++){
     const u=p.getX(i)*2,v=-2*p.getY(i)
     p.setXYZ(i,x+u*w/2,top(v),z+v*d/2)
   }
   geo.computeVertexNormals()
   piece(geo,color,6,0,0,0)
   for(let f of [-1,1]){
     metal('#d0d8d8',x,y-.13,z+f*d/2,w+.34,.271,.39)
     metal('#68787b',x,y-.39,z+f*d/2,w+.13,.23,.27)
     const cheek=new T.PlaneGeometry(1,1,14,1)
     const pts=cheek.attributes.position
     for(let i=0;i<pts.count;i++){
       const v=pts.getX(i)*2
       pts.setXYZ(i,x+f*w*.5,pts.getY(i)>0?top(v):y-.58,z+v*d*.5)
     }
     cheek.computeVertexNormals();piece(cheek,'#7596a1',7,0,0,0)
   }
   nearOnly=true
   const n=Math.ceil(w/3.09)
   for(let j=0;j<=n;j++){
     const u=x+w*(j/n-.5)
     for(let i=0;i<6;i++){
       const a=i/3-1,b=a+1/3
       rod(j%5?'#7db0c3':'#b7cacf',[u,top(a)+.082,z+d*a*.5],[u,top(b)+.082,z+d*b*.5],j%5?.083:.176,true)
     }
   }
   metal('#aec7d4',x,top(0)+.083,z,w,.186,.271)
   nearOnly=false
 }

 for(let s of [-1,1]){
   const z=s*56,a=s<0?pi:0,h=23.7
   mass(0,z,104,19.84,h,sand,-11.6,10.46,5.02)
   // The plant is single-storey with high level glazing. The number of
   // glazing tiers in the aerial is not a count of residential floors.
   for(const t of [-1,1]){
     windowBay(t*52.09,14.34,z,16.62,8.31,8,t*pi/2,false,'#334955')
     windowBay(t*52.11,4.41,z,13.71,4.78,6,t*pi/2,false,'#2f4149')
     for(const y of [6.94,9.94,18.58])metal('#b8b5aa',t*52.4,y,z,.677,.318,18.34)
     metal('#c9c3b7',t*52.23,21.48,z,.396,3.62,19.51)
     for(const f of [-1,1]){
       const u=z+8.79*f
       box('#c7c5bf',52.36*t,11.45,u,.705,22.89,.482)
       metal('#747d7e',52.708*t,11.48,u-.327,.136,22.94,.108)
     }
   }
   windowBay(0,16.78,z-s*10.03,59.84,7.26,23,pi+a,false,'#2a3f4e')
   for(const line of [12.88,20.61])metal('#bec1b8',0,line,z-s*10.32,60.23,.31,.393)
   for(const [x,w] of [[-24,11.87],[23.86,11.46]]){
      windowBay(x,6.224,z-s*10.03,w,5.12,5,pi+a,false,'#39505d')
      metal('#bbc1bd',x,8.946,z-s*10.31,w+.19,.196,.43)
   }
   for(let k=-4;k<=4;k++)metal('#798383',k*7.09,16.69,z-s*10.38,.109,7.471,.128)
   if(s<0){
     // From the northwest, two dark ribbons of high windows run almost
     // uninterrupted along the north workshop below a blue sheet roof.
     const f=z-10.07
     for(let [y,h] of [[7.78,3.82],[16.92,6.04]]){
       windowBay(0,y,f,100.26,h,57,pi,false,'#21343f')
       for(let t of [-1,1])metal('#b2b6b7',0,y+t*(h*.5+.18),f-.21,101.91,.334,.601)
       for(let k=-6;k<=6;k++)metal('#4b5e64',k*7.83,y,f-.26,.155,h,.394)
     }
     box('#acada9',0,12.12,f-.22,102.63,3.56,.51)
     box('#a7afa9',0,21.69,f-.16,103.11,3.52,.43)
     for(let k=-5;k<=5;k++)box('#8b918e',k*9.26,12.11,f-.5,.054,3.56,.067)
     for(let k of [-4,-3,-2,0,1,2,3,4]){
       const x=k*11.33
       bay(11,x,2.91,f-.18,7.92,2.57,pi)
       metal('#8b9390',x,4.42,f-.48,8.47,.23,1.11)
     }
     for(let x of [-50.55,-27.19,17.51,42.86,50.55]){
       metal('#e2e1d9',x,12.13,f-.61,.237,24.15,.268)
       for(let k=1;k<7;k++)metal('#818c89',x,k*3.42,f-.59,.355,.105,.389)
     }
     for(let j of [-1,1]){
       const x=-11.6+j*5.45
       box('#c2c9c4',x,2.54,f-.51,.53,5.09,.94)
       for(let i=0;i<5;i++)metal(i%2?'#465054':'#d7ae46',x,.49+.31*i,f-1.02,.533,.302,.069)
     }
     metal('#53696e',-11.6,5.32,f-1.74,13.21,.53,3.75)
     shallowVault(0,z,24.54,104.96,20.57,2.48,'#409ab9')
     for(let k=0;k<3;k++)roofDisc(22.51-k*12.67,26.98,z-2,1.39)
     for(let j=0;j<4;j++)vent(-42+j*5.67,26.99,z-1.62,2)
   }else{
     // Both oblique and overhead photographs show this third roof
     // continuing to the east wall. The name tower belongs across the lane.
     shallowVault(0,z,24.47,104.96,20.54,2.21,'#4c9eb8')
     const front=z+10.037
     windowBay(0,16.68,front,100.48,6.14,49,0,false,'#253c48')
     for(const [x,w] of [[-34.66,32.41],[22.1,55.79]]){
       windowBay(x,7.346,front,w,4.28,Math.round(w/2.13),0,false,'#324752')
       metal('#afb1aa',x,4.973,front+.313,w+.417,.338,.606)
       metal('#bcc2bb',x,9.671,front+.301,w+.343,.283,.634)
     }
     for(const x of [-44,-31.7,-19.49,2.33,14.76,27.12,39.45]){
       windowBay(x,2.69,front+.01,8.41,2.69,4,0,false,'#445a65')
       metal('#898f90',x,4.18,front+.63,8.65,.183,1.64)
     }
     for(const x of [-50.53,-37.85,-25.49,-17.27,-5.83,8.49,20.87,33.41,46.01,50.51]){
       box('#bfc2bc',x,11.61,front+.284,.376,23.23,.703)
       metal('#838a85',x+.256,11.669,front+.517,.137,23.17,.183)
       for(const y of [4.35,11.86,20.71])metal('#6f797b',x+.26,y,front+.525,.233,.138,.279)
     }
     for(const y of [13.36,20.061])metal('#b2b6b7',0,y,front+.227,101.91,.312,.527)
     metal('#53696e',-11.6,5.33,front+1.67,13.14,.408,3.92)
     for(let i of [-34,0,18])vent(i,26.65,z)
   }
   mass(s*42.04,0,19.82,92,18.85,'#aba499')
   if(s>0){
     for(const t of [-1,1]){
       windowBay(52.12,12.659,t*22.86,40.47,7.02,17,pi/2,false,'#344e5a')
       for(const y of [8.96,16.46])metal('#bfc1b9',52.38,y,t*22.86,.69,.342,42.04)
       for(const k of [-1,1])windowBay(52.12,4.47,t*23.11+k*11.98,9.08,4.12,4,pi/2)
     }
   }
   else{
     // Broad side lights below the eaves of the two workshops.
     for(let t of [-1,1]){
       const z=t*22.74
       windowBay(-52.12,12.87,z,39.76,7.16,18,-pi/2,false,'#223845')
       metal('#bbc2c0',-52.43,16.68,z,.954,.304,41.53)
       metal('#919594',-52.46,8.91,z,1.02,.583,41.53)
       for(let j of [-1,1])windowBay(-52.19,4.42,z+j*12,10.69,4.34,5,-pi/2)
     }
     for(let j=-2;j<=2;j++){
       const z=j*21.74
       box('#c2c5bf',-52.62,9.59,z,1.21,19.24,1.14)
       metal('#b9bebb',-52.82,19.32,z,1.89,.392,1.69)
     }
   }
   for(const t of [-1,1]){
     windowBay(s*32.03,12.99,t*25.92,36.97,6.78,16,-s*pi/2,false,'#374e5c')
     windowBay(s*32.04,4.37,t*26.54,29.03,4.71,13,-s*pi/2,false,'#344857')
     for(const y of [6.91,9.32,16.63])metal('#bbc1bd',s*31.76,y,t*26,.51,.231,37.16)
     for(let j=-2;j<=2;j++)box('#a7acaa',s*31.756,9.184,t*26+8.62*j,.59,18.343,.244)
   }
   for(let i=-4;i<=4;i++){
     box(ivory,s*52.2,9.43,11*i,.66,18.86,.48)
     if(i%2===0)box(clay,s*42.03,19.36,i*10,12.27,1.04,4.67)
   }
   for(let t of [-1,1]){
     const sheet=s===-1?'#9e9d97':'#aaa7a2'
     box(sheet,s*42.04+t*4.94,20.54,0,10.03,.271,91.84,6,0,0,-t*.095)
     metal('#c2d3d3',s*42.04+t*9.82,20.04,0,.213,.27,91.84)
     for(let j of [-1,1]){
       const x=s*42.04+t*4.94,z=j*22.73
       box('#7199a4',x,20.78,z,2.18,.191,27.09,1,0,0,-t*.095)
       for(let k=-3;k<=3;k++)metal('#c8cec8',x,20.91,z+k*4.21,2.31,.15,.128,0,0,-t*.095)
     }
   }
   metal('#c5dcdf',s*42.04,21.09,0,.51,.204,92.18)
   if(s>0){
     // Sheltered east loading approach, with a shallow trussed canopy.
     metal('#6c9097',55.58,7.54,0,7.65,.27,24.08)
     for(let i=-2;i<=2;i++){
       const z=i*5.7
       metal(iron,58.57,3.68,z,.235,7.36,.224)
       rod(silver,[58.57,5.02,z],[54.19,7.49,z],.162)
       rod(silver,[58.57,5.53,z],[58.57,7.48,z+1.62],.134)
       metal('#e0e3da',55.56,7.77,z,7.61,.161,.116)
     }
     windowBay(52.45,3.63,-.29,12.77,6.25,8,pi/2,true)
     box('#a7a499',57.24,.127,0,10.24,.23,24.25,4)
   }
   for(let t of [-1,1]){
     const x=s*52.54,k=t*22.19
     box('#8a877f',x,3.53,k,.98,7.13,10.74)
     metal('#47545b',x+s*.56,3.22,k,.176,6.21,9)
     for(let j=0;j<12;j++)metal(j===8?'#2f5766':'#919ea3',x+s*.659,.339+j*.503,k,.127,.452,8.74)
     for(let j of [-1,1]){
       metal('#343c41',x+s*.78,1.04,k+4.36*j,.177,2.1,.199)
       for(let y of [.57,1.16,1.75])metal('#eabc47',x+s*.888,y,k+4.36*j,.051,.211,.201)
     }
     metal('#51666e',x+s*1.54,7.01,k,4.81,.267,11.61)
     box('#b1afa8',x+s*3.71,.058,k,7.08,.118,12.96,4)
   }
   for(let i=-2;i<=1;i++)metal('#777876',-23+i*10,12.23,z+s*10.075,.181,23.96,.345)
 }
 // The map shows a transverse wing between two workshop yards.
 // Its central service portal follows the existing north/south path.
 mass(0,1,64.16,14.51,13.88,'#a8a396',-11.6,10.46,5.38)
 for(let s of [-1,1]){
   const z=1+s*7.28
   windowBay(0,10.928,z+s*.086,60.27,4.24,27,s>0?0:pi,false,'#293c48')
   for(const x of [-24.41,25.219])windowBay(x,4.983,z+s*.107,9.36,4.267,4,s>0?0:pi)
   metal('#acadab',0,8.519,z+s*.249,61.03,.212,.441)
   metal('#b0beba',0,13.96,z+s*.223,64.63,.275,.447)
   box('#737271',11.64,3.36,z+s*.37,16.28,6.72,.904)
   metal('#7b9198',11.64,3.29,z+s*.88,14.82,6.35,.166)
   nearOnly=true
   for(let n=0;n<12;n++)metal('#475962',11.64,.46+.493*n,z+s*.98,14.71,.088,.079)
   for(let k of [-1,1])metal('#c69a47',11.64+k*7.34,1.19,z+s*1.04,.205,2.31,.208)
   nearOnly=false
   metal('#3c5960',11.64,6.89,z+s*1.26,17.64,.365,3.31)
 }
 // Raised central clerestory and broad end sashes between the two yards.
 box('#a9a7a0',0,17.64,1,64.24,7.58,14.56)
 solid(0,1,64.24,14.56,21.45,13.86)
 shallowVault(0,1,21.56,104.88,20.44,2.71,'#479cb8')
 for(const s of [-1,1]){
   windowBay(0,17.89,1+s*7.37,61.24,4.59,31,s>0?0:pi,false,'#284454')
   for(const y of [15.37,20.41])metal('#cfccc1',0,y,1+s*7.64,64.28,.239,.417)
   for(let i=-5;i<=5;i++){
     metal('#68828a',i*5.61,17.88,1+s*7.71,.191,4.93,.315)
     rod('#b2bcb7',[i*5.61,18.91,1+s*7.77],[i*5.61,21.31,1+s*9.62],.183,true)
   }
   box('#4c616b',s*52,16.18,1,.944,8.65,18.76,7)
   windowBay(s*52.57,16.13,1,16.89,6.31,9,s*pi/2,false,'#2f505d')
   metal('#d4d3cd',s*52.48,19.57,1,.86,.297,18.98)
 }
 // Two matching escape stair volumes and elevated return walkways on
 // the unlettered western flank. Keep the exterior route clear.
 for(let z of [-35.21,34.97]){
   box('#918575',-53.42,9.82,z,3.28,19.64,9.72)
   windowBay(-55.11,10.23,z,6.46,16.78,4,-pi/2)
   solid(-53.48,z,3.48,9.77,19.73)
   for(let k=0;k<2;k++){
     let y=k*8.99+1.31
     metal(silver,-55.79,y,z,1.52,.29,8.51)
     rails(-56.43,z-4.13,-56.43,z+4.13,y+.14,1.09,2.08)
   }
   metal('#538497',-54.73,19.86,z,5,.29,10.24)
   box('#bfb9a9',-56.34,.084,z,6.39,.167,12.16,4)
 }
 box('#c3bfb0',0,.054,0,63.58,.109,92,4)
 // Both utility-plan courts have a square planted bed with a diamond
 // inside. Keep the service route at x = -11.6 unobstructed.
 for(const z of [-26,27]){
    const x=4.71
    box('#b4afa2',x,.19,z,17.97,.167,18.97,4)
    for(const s of [-1,1])for(const t of [-1,1]){
      const u=x+s*8.71,v=z+t*9.16
      const poly=[[u,v],[u-s*7.71,v],[u,v-t*8.05]]
      bed(poly,'#69844a',.317,3)
      piece(bush,s===t?'#537636':'#4d6c34',5,u-1.82*s,.883,v-1.88*t,1.67,1.17,1.626)
      tree(u-3.33*s,v-2.71*t,6.54+t*.58,0)
    }
    box('#d1cabb',x,.297,z,11.73,.119,11.73,4,pi/4)
    post('#a6a591',x,.379,z,4.045,.096,4)
    post('#d5c9b1',x,.448,z,3.538,.056,4)
    post('#a69a7d',x,.511,z,1.12,.083,4)
    for(let i=0;i<4;i++){
       let theta=pi/2*i
       const px=x+Math.sin(theta)*5.542,pz=z+Math.cos(theta)*5.542
       box('#a69576',px,.375,pz,1.814,.074,.384,7,theta)
    }
 }
 // Main workshop court. The published programme puts a demonstration
 // line on the ground floor and the innovation community in section B.
 for(let s of [-1,1]){
   windowBay(9.18,2.22,s*45.98,13.04,4.12,8,s===1?pi:0,true)
   metal('#426276',9.18,4.78,s*44.65,16.68,.4,4.63)
   sign(s===1?'工程实践训练中心':'智能制造',9.18,4.85,s*42.25,8.68,1.34,s===1?pi:0)
 }
 for(let z of [-26,27]){
   lawn(-24,z,8,26);lawn(27,z,7,26)
   for(let s of [-1,1])for(let k of [-1,1])tree(s*25,z+k*6.35,9+(k>0?1:0),1)
 }
 const roofCloser=part=>part.name.includes('三跨弧顶')
 addStudioModel(group,workshop.filter(roofCloser),.003,[0,0,0])
 complete()

 // The 2025 site drawing identifies the office and teaching block south
 // of the cross path. Four storeys face the south street. A two-storey
 // west return and single-storey northern service wing wrap a narrow yard.
 start('工程实践训练中心 · 南楼',441,590)
 const officeGate=-16.45
 mass(-.19,13.25,83.62,26.25,19.48,sand,officeGate,10,5.19)
 mass(-32.72,-13.971,18.52,28.17,10.57,'#b1aba0')
 mass(9.14,-14.74,64.96,14.34,7.67,'#a7a599',officeGate,10,5.22)
 mass(35.27,-3.73,12.38,7.69,7.66,'#aaa497')
 box('#b9b4a9',-.3,.069,-3.785,80.41,.134,8.24,4)
 for(const [x,w] of [[-32,16.12],[-5.98,9.31],[5.92,12.33],[18.32,9.74]]){
   for(let i=1;i<4;i++){
     const y=2.67+4.752*i
     windowBay(x,y,26.5,w,3.046,Math.round(w/1.75),0,false,i%2===0?'#435a67':'#4a6169')
     metal('#bcbcb2',x,y-1.622,26.875,w+.4,.149,.683)
     metal('#9f9b92',x,y+1.736,26.79,w+.46,.177,.665)
   }
 }
 for(const x of [-41.427,-22.206,-.401,22.871]){
    box('#918b80',x,9.637,26.469,.128,19.12,.396)
    metal('#737977',x,9.723,26.733,.16,19.31,.128)
    for(let j=1;j<=5;j++)metal('#a2a599',x,j*3.721,26.799,.27,.09,.121)
 }
 for(const x of [-30.8,-8.48,5.28]){
   windowBay(x,2.444,26.781,6.08,3.86,4,0,true)
   metal('#536f78',x,4.683,28.111,7.414,.281,3.16)
   for(const k of [-1,1])rod(silver,[x+k*2.91,4.731,29.418],[x+k*2.91,5.758,26.918],.114)
   box('#b4b1ab',x,.106,29.011,7.261,.212,4.45,4)
 }
 // Dark corridor, horizontal slab noses and full-height piers visible
 // behind the three barrel roofs in the northwest aerial.
 for(let i=1;i<=3;i++){
   const y=2.423+i*4.799
   windowBay(6.78,y,-.014,67.41,3.816,39,pi,false,'#253842')
   metal('#555d61',6.78,y-.83,-.391,67.93,.141,.294)
   box('#c7c6bf',6.78,y-1.47,-1.904,68.311,.869,.191)
   metal('#929794',6.78,y-.991,-1.927,68.41,.088,.23)
   for(let j=0;j<=9;j++){
      const x=-27.119+j*7.539
      box('#d4d1c7',x,y-.15,-.969,.591,4.597,2.131)
      metal('#a0a39f',x,y-.86,-2.047,.59,.149,.186)
   }
 }
 for(let j=1;j<=4;j++){
    const y=j*4.811
    box('#dedcd4',6.58,y,-.951,68.36,.632,2.081)
    metal('#adb2b1',6.58,y+.36,-2.063,68.433,.091,.172)
 }
 windowBay(7.69,2.451,-.019,16.29,3.806,9,pi,true)
 metal('#53717d',7.69,4.583,-1.823,17.417,.277,4.118)
 for(const x of [-5,22])windowBay(x,2.769,-.01,8.634,2.983,4,pi)
 for(const x of [-36.51,-30.93]){
   windowBay(x,14.516,-.04,4.51,7.748,2,pi,false,'#2d4a58')
   metal('#adb9b7',x,14.277,-.239,4.55,.142,.297)
 }
 for(const [z,w,h,floors] of [[13.253,25.48,4.825,4],[-14.118,26.34,5.172,2]]){
   const u=z>0?-42.086:-42.093
   bays(u,z,w,6,floors,h,-pi/2)
   for(let i=1;i<=floors;i++){
     const y=i*h
     metal('#b6b6ad',u-.12,y-.169,z,.57,.21,w+.44)
   }
   for(let j of [-1,1])metal('#848886',u-.45,h*floors*.5,z+j*w*.48,.166,h*floors,.198)
 }
 windowBay(-32.67,5.52,-28.136,14.61,8.341,6,pi,false,'#2c4d58')
 metal('#b9c0bf',-32.67,5.479,-28.53,15.413,.414,.774)
 for(let j of [-1,1]){
   box('#b1aa9e',-32.67+j*7.431,5.211,-28.614,.327,10.493,1.314)
   box('#bcbcb4',-32.69+j*7.499,5.131,-28.917,.286,10.028,1.29)
 }
 // One storey of tall lights along the northern return. Door advance
 // stops short of the cross-campus walk, leaving the gate passable.
 for(let k=0;k<3;k++){
   const x=-3.63+k*17.831
   if(k!==1)windowBay(x,3.873,-22.027,16.47,4.513,7,pi,false,'#2c404d')
   else windowBay(x,3.048,-22.027,13.526,5.327,7,pi,true)
   metal('#b1b6b2',x,6.379,-22.342,16.87,.353,.872)
   for(let s of [-1,1])box('#b1ab9f',x+s*8.497,3.768,-22.411,.32,7.58,1.21)
 }
 metal('#536d77',14.19,5.83,-24.271,16.125,.397,4.801)
 for(const x of [7.11,21.19]){
   box('#a2a092',x,2.892,-25.817,.536,5.719,.617)
   metal(iron,x,.589,-25.817,.637,1.083,.635)
 }
 box('#aea99f',14.22,.078,-25.272,17.993,.156,7.241,4)
 for(let i=0;i<4;i++)box('#aaa395',14.19,.076*i+.137,-27.223+.56*i,12.11,.143*i+.221,.573,4)
 windowBay(41.719,3.929,-13.859,12.683,4.634,6,pi/2,false,'#344c58')
 for(let x of [25.18,-1.488]){
    box('#aba79c',x,8.01,-14.717,12.61,.451,4.373)
    for(let k=-2;k<=2;k++)metal('#526a76',x+k*2.39,8.274,-14.717,2.154,.219,4.15)
 }
 for(let j of [-1,1])vent(-32.81,10.836,-14.92+j*6.381,2)
 // The dark roof strip on the four-level wing is visible from above.
 // The raised lights and vents on this strip remain an interpretation.
 const roofY=19.712,curbY=roofY+.69,rise=1.06,run=3.75,ridgeY=curbY+rise
 const slope=Math.atan2(rise,run),span=Math.hypot(rise,run)
 const flatSheet=new T.PlaneGeometry().rotateX(-pi/2)
 const endWall=new T.BufferGeometry()
 endWall.setAttribute('position',new T.Float32BufferAttribute([-run,0,0, run,0,0, 0,rise,0],3))
 endWall.computeVertexNormals()
 const glazing=['#456975','#537783','#406273','#476978','#497482','#526e77','#436776']
 const trim='#bdc7c6',flashing='#919c9f',seal='#394b53'
 function workshopLight(x,z,index){
   // Stepped curb with a folded metal weathering apron.
   nearOnly=true
   box('#757e7e',x,roofY+.069,z,7.92,.143,17.72,7)
   nearOnly=false
   box('#b6b1a6',x,roofY+.371,z,7.44,.649,17.22)
   nearOnly=true
   metal(seal,x,curbY-.033,z,7.59,.18,17.38)
   metal(trim,x,curbY+.028,z,7.69,.09,17.46)
   contact(x,z,13.5,29.5,.65,roofY+.019)
   for(let s of [-1,1]){
     const angle=-s*slope,px=x+s*run*.5,py=ridgeY-rise*.5
     // Each half has two panes across and ten bays along the ridge.
     // Dark glazing stops remain visible beside the raised aluminium caps.
     // At long range only the tinted pitched sheets and ridge silhouette
     // remain. The closer view layers seals and individual panes on top.
     nearOnly=false
     box(glazing[(index*3+(s>0?1:0))%7],px,py,z,span+.01,.067,17.29,1,0,0,angle)
     piece(endWall,'#9ba6a7',2,x,curbY,z+s*8.617,1,1,1,s===1?0:pi)
     nearOnly=true
     piece(flatSheet,seal,2,px,py+.054,z,span,.02,17.28,0,0,angle)
     for(let j=0;j<10;j++){
       const q=z-7.749+j*1.722
       for(let k=0;k<2;k++){
         const u=.25+.5*k,tint=(index*3+j*3+k*5+(s>0?1:0))%glazing.length
         const gx=x+s*run*u,gy=ridgeY-rise*u+.084
         piece(flatSheet,glazing[tint],1,gx,gy,q,span*.5-.137,.02,1.593,0,0,angle)
       }
     }
     for(let j=0;j<=10;j++){
       let q=z+(j-5)*1.722
       metal(j===0||j===10?trim:flashing,px,py+.116,q,span+.12,.104,j===0||j===10?.142:.078,0,0,angle)
     }
     metal(trim,px,py+.164,z,.096,.091,17.41,0,0,angle)
     metal(trim,x+s*(run+.032),curbY+.043,z,.17,.21,17.46)
     metal(flashing,x+s*(run+.197),curbY-.086,z,.262,.09,17.5)
     metal(smoke,x+s*(run+.197),curbY-.029,z,.173,.032,17.44)
     metal(trim,x+s*(run+.338),curbY-.036,z,.043,.165,17.55)
     // A dark gable grille with canted louvres and a folded return.
     const v=z+s*8.617
     metal(seal,x,curbY+.051,v+s*.117,2.97,.94,.126)
     for(let j=-3;j<=3;j++){
       piece(flatSheet,j===3?trim:flashing,2,x,curbY+.053+j*.123,v+s*.207,2.84,.02,.194,0,s*.345)
     }
     for(let side of [-1,1]){
       metal(trim,x+side*1.47,curbY+.053,v+s*.215,.073,.98,.146)
       metal('#8b9492',x+side*2.63,curbY-.223,v+s*.042,.057,.529,.053)
     }
     metal(trim,x,curbY+.04,v+s*.253,.048,.926,.061)
   }
   nearOnly=false
   metal('#a5b5bb',x,ridgeY+.132,z,.354,.183,17.62)
   nearOnly=true
   metal('#e0e3dc',x,ridgeY+.22,z,.143,.073,17.73)
   for(let i=-2;i<=2;i++)metal(iron,x,ridgeY+.16,z+i*3.44,.367,.228,.122)
   nearOnly=false
 }
 box('#6b818a',-4.137,roofY-.038,13.217,75.11,.076,25.882,4)
 for(let j=-3;j<=2;j++)workshopLight(-1.47+j*10.884,13.94,j+3)
 nearOnly=true
 for(let j=-3;j<=3;j++){
   const x=3.97+10.884*j
   metal('#7a8282',x,roofY+.06,13.191,.27,.071,23.48)
   metal('#adb5b2',x,roofY+.114,13.19,.066,.054,23.48)
 }
 box('#7e8686',-5.071,roofY+.04,2.742,71.412,.076,2.94,7)
 for(let i=-16;i<=11;i++)box(i%3?'#bbc0ba':'#b0b7b2',i*2.44,roofY+.109,2.734,2.382,.099,2.71,4)
 // Low-profile exhaust units in the service gaps. Top grilles sit on
 // raised circular collars; the dark slots on both flanks are air inlets.
 for(const [x,z] of [[-6.91,7.341],[3.975,15.364],[14.856,8.043]]){
   box('#898d86',x,roofY+.166,z,2.21,.329,4.38,7)
   metal('#9ba7aa',x,roofY+.858,z,1.91,1.14,3.98)
   metal('#ced1ce',x,roofY+1.474,z,2.01,.113,4.06)
   for(let s of [-1,1]){
     const q=z+s*.987,fy=roofY+1.58
     post(iron,x,fy,q,.793,.134)
     post('#37484c',x,fy+.081,q,.677,.052)
     post(silver,x,fy+.137,q,.154,.058)
     for(let j=0;j<4;j++)metal(iron,x,fy+.176,q,1.47,.034,.045,j*pi/4)
     metal(seal,x+s*.969,roofY+.879,z,.047,.794,3.68)
     for(let k=-2;k<=2;k++)metal(trim,x+s*1.01,roofY+.898+k*.156,z,.09,.068,3.74)
     metal(trim,x+s*1.025,roofY+.882,z,.095,1.02,.079)
   }
   metal('#687d87',x,roofY+.912,z+2.018,1.62,.708,.11)
   metal('#f4bf60',x-.39,roofY+1.028,z+2.091,.239,.109,.053)
   contact(x,z,4.09,7.11,.69,roofY+.024)
 }
 for(const z of [1.017,24.922]){
   for(const dz of [-.208,.208])rod(dz>0?silver:iron,[-40.12,20.021,z+dz],[25.94,20.021,z+dz],.123)
   for(let k=-6;k<=4;k++){
      box('#888d8a',k*6.517,19.826,z,.441,.216,1.07,7)
      metal('#68726f',k*6.517,19.999,z,.159,.28,.26)
   }
 }
 for(let k=-7;k<=4;k++){
   const x=k*5.779
   metal(iron,x,20.163,26.184,.104,.074,.412)
   metal(iron,x,20.163,.283,.104,.074,.412)
 }
 nearOnly=false
 complete()

 start('工程实践训练中心 · 教学楼东南门厅',431,550)
 // Engineering office. The south-east name blade ends flush with the
 // return wall. The glazed stair landing stepped back to its west carries
 // an open roof crown. Its closer shell is from modeling/north-workshop.py.
 solid(40.79,52.412,22.56,29.01,26.95)
 solid(38.91,67.144,11.15,1.148,19.56)
 solid(50.48,67.158,3.76,1.69,27.79,4.02)
 solid(36.56,69.112,39.72,6.221,5.005,4.011)
 box(sand,44.78,13.45,52.15,14.46,26.9,28.91)
 box(sand,33.61,9.75,52.15,7.86,19.5,28.91)
 // The top storey is partly masked from the northwest by the north
 // annexe. Limit the hidden stair core to a coping and expansion joints.
 metal('#b6b9ae',44.76,26.966,51.19,14.54,.167,27.134)
 box('#969280',44.76,26.571,37.651,14.39,.386,.175)
 for(const x of [37.95,42.53,47.04,51.62]){
    metal('#978d81',x,17.44,37.642,.076,18.17,.121)
    if(x>50){
      metal('#777e7b',x,17.602,37.486,.171,18.192,.144)
      for(let k=0;k<5;k++)metal('#8d948f',x,10.79+3.527*k,37.45,.283,.123,.202)
    }
 }
 for(let k=0;k<4;k++){
    metal('#9b9589',37.479,23.082,40.83+6.717*k,.136,6.38,.085)
    box('#9a9288',44.77,11.129+k*4.721,37.632,14.211,.124,.208)
 }
 box('#b7aea1',50.46,16.28,65.63,3.48,22.58,4.71)
 box('#afa593',38.86,11.84,62.77,11.29,15.67,9.95)
 box(sand,51.44,16.41,52.99,1.43,22.82,30.12)
 for(let k=0;k<3;k++){
   const y=6.98+k*4.79
   windowBay(38.83,y,67.82,9.69,3.26,5,0,false,'#415260')
 }
 // The corner canopy wraps onto the east side. Leave access to the shop
 // entrance clear across the full distance from the court walkway.
 box(sand,36.56,4.41,69.03,39.72,.81,6.17)
 metal('#737775',36.56,4.91,69.05,40.12,.164,6.56)
 box(sand,54.24,4.41,53.42,4.36,.81,25.05)
 metal('#737775',54.31,4.91,53.38,4.61,.164,24.79)
 box('#9d978b',26.69,2.14,66.11,6.72,4.24,.989)
 box(deep,31.94,2.204,66.734,16.98,3.73,.2,7)
 windowBay(46.98,2.204,66.753,8.17,3.534,5,0,false,'#213940')
 for(let x of [18.17,26.15,41.25,51.24]){
   box(ash,x,2.12,71.34,.97,4.2,.97)
   solid(x,71.34,.97,.97,4.38)
 }
 // The belt is interrupted at the doors and alternates blue and white
 // on the side lights. Geometry for those bands is in the Blender study.
 box('#b4b0a7',35.11,.191,68.52,31.93,.382,3.02,4)
 box('#bcb7ac',35.11,.133,70.28,31.97,.267,.53,4)
 solid(35.11,68.52,31.93,3.02,.382)
 solid(35.11,70.28,31.97,.53,.267)
 solid(54.3,53.47,4.46,24.84,5.03,4.01)
 solid(54.1,42.04,4.18,.42,26.1)
 lawn(21,72.85,14,2.62);lawn(44.23,72.85,11,2.62)
 for(let x of [18,26,39])tree(x,72.71,9.57,0)
 const hedge=new T.IcosahedronGeometry(1,2),leaves=hedge.attributes.position
 for(let j=0;j<leaves.count;j++){
   const x=leaves.getX(j),y=leaves.getY(j),z=leaves.getZ(j)
   const noise=1+.063*Math.sin(7*x+9*z+4*y)+.049*Math.sin(16*y-4*z+3*x)
   leaves.setXYZ(j,x*noise,Math.max(-.731,y*noise),z*noise)
 }
 function shrub(x,z,w,h,d,a){
   piece(hedge,a%2?'#385535':'#526a3c',5,x,h*.55,z,w,h,d,a)
   for(let j=-1;j<=1;j++){
     const u=j*2.11+a
     piece(bush,j===1?'#56773b':'#486432',5,x+w*.51*Math.cos(u),h*.93,z+d*.5*Math.sin(u),w*.55,h*.55,d*.57,u)
   }
 }
 for(const [x,h,w] of [[19,1.37,1.8],[24,1.54,1.88],[41,2.38,2.82],[44,1.92,2.21],[48,1.49,2.07]])shrub(x,72.43,w,h,1.99,x)
 box('#c3b9ad',32,.063,72,47,.128,11.5,4)
 for(let j=0;j<25;j++)if(j<11||j>15)box(j%2?'#e2b960':'#474c4d',6+j*2,.172,73.91,1.97,.321,.286,7)
 lawn(56.99,55.74,2.31,21.49)
 for(let z of [48.26,59.12])tree(57.37,z,10.79,0)
 for(const [z,h] of [[63.12,1.41],[65.64,1.64],[68.22,1.25]])shrub(56.46,z,1.73,h,1.79,z)
 for(const [x,w] of [[19.16,7.66],[45.18,8.61]]){
   metal('#917f71',x,3.941,69.57,w,.143,.198)
   for(let j=0;j<4;j++)metal('#ede6d5',x+w*((j+.5)/4-.5),3.966,69.66,.25,.086,.23)
 }
 addStudioModel(group,workshop.filter(part=>!roofCloser(part)),.003,[0,0,0])
 complete()


 // The west end is a sheltered entrance. Its recessed stair lighting,
 // paired cream piers, dark header and grey banded parapet follow the
 // sports department's 2016 view of the training hall.
 start('体育部综合训练馆 · 西入口',426,839,-2)
 const yellow='#ece0ae',lilac='#a29e9e',basalt='#787882'
 mass(0,0,16.4,94,15.7,lilac)
 for(let s of [-1,1]){
   for(let j=0;j<=13;j++){
     let z=46.3-j*(92.6/13)
     box(yellow,s*8.39,7.64,z,.43,15.23,.693,7)
     for(let [y,w,h] of [[.58,.69,1.16],[1.2,.85,.176],[14.42,.68,.32],[14.73,.83,.249]])box(yellow,s*8.44,y,z,w,h,w+.363,7)
     if(j===13)continue
     for(let k=0;k<3;k++){
       const u=z-3.56,y=k*4.05+5.03
       windowBay(s*8.24,y,u,4.26,2.16,3,s*pi/2,false,k===0?'#354650':'#546774')
       box(yellow,s*8.45,y-1.176,u,.483,.151,4.68,7)
       if(k===2)box(yellow,s*8.45,y+1.176,u,.483,.151,4.68,7)
     }
     if([4,9].includes(j)){
       metal(ivory,s*8.9,9.6,z+1.5,1.64,1.11,2.34)
       bay(10,s*9.74,9.6,z+1.5,2.27,1.04,s*pi/2)
     }
   }
   metal(basalt,s*8.25,1.2,0,.19,2.39,93.83)
   for(let z of [21,-25])metal(smoke,s*8.95,7.33,z,.14,14.66,.14)
   for(let z of [47.05,-47.05]){
     let a=z>0?0:pi
     windowBay(s*1.51,9.98,z,1.64,8.34,1,a,false,'#516677')
     for(let t of [-1,1])box(yellow,s*1.51+t*.992,9.98,z+Math.cos(a)*.144,.214,8.66,.33,7)
     for(let y of [8.12,12.48,14.22])metal(y===14.22?yellow:smoke,s*1.51,y,z+Math.cos(a)*.237,2.11,.185,.157)
   }
 }
 for(let [y,w,h,c] of [[14.98,.45,.226,basalt],[15.28,.87,.23,stone],[15.81,1.34,.83,basalt],[16.17,1.75,.248,smoke],[16.67,2.03,.408,basalt],[16.93,2.22,.143,stone]]){
   box(c,0,y,0,w+16.47,h,94+w,7)
 }
 windowBay(0,2.87,47.32,7.73,4.91,6,0,true)
 box('#a4a2a4',0,.333,51.56,10.56,.664,9.68,4)
 for(let i=0;i<4;i++)box('#aaa8a3',0,.086*i+.113,58.39-.547*i,11.64,.16*i+.221,.657,4)
 for(let s of [-1,1]){
   let x=s*4.21
   box(yellow,x,3.91,54.96,1.21,7.13,1.55,7)
   for(let t of [-1,1])box('#ece6c7',x+t*.438,3.91,55.72,.25,6.97,.227,7)
   box('#99989b',x,.62,54.96,1.55,1.219,1.92)
   box(yellow,x,7.34,54.96,1.59,.37,1.97)
   box('#aaa99b',s*7.56,.32,49.07,5,.47,2.79,4,0,0,-s*.077)
   rails(s*5.29,50.4,s*10.36,50.4,.51,1.04,1.4)
 }
 box(basalt,0,6.14,51.48,11.85,1.36,9.32,7)
 box('#888897',0,6.87,51.48,12.07,.217,9.47,7)
 metal(smoke,0,6.12,56.19,11.51,1.29,.141)
 ink((p,w,h)=>{
   p.fillStyle='#281d1a';p.fillRect(0,0,w,h)
   p.fillStyle='#ff5540';p.font='bold 98px Microsoft YaHei';p.textBaseline='middle';p.textAlign='center'
   p.fillText('增强体质  健身为国',w/2,h/2,w-15)
   p.fillStyle='#2f1818';for(let i=0;i<h;i+=5)p.fillRect(0,i,w,1)
 },0,6.12,56.29,10.99,1.22,0,0,972)
 sign('综合训练馆',5.26,3.92,47.27,3.19,.857)
 box(pave,0,.059,55,28,.12,16,4)
 for(let i=0;i<4;i++){
   const x=i<2?6.81+i*1.42:-6.22-i*1.21,z=55.3+Math.sin(i)*1.54
   for(let s of [-1,1]){
     piece(wheel,'#383938',7,x,.53,z+s*.69,1,1,1,pi/2)
     rod(smoke,[x,.5,z+s*.69],[x,1.22,z+s*.42],.059,true)
     rod('#6089a2',[x,.443,z],[x,1.18,z+s*.414],.057,true)
   }
   metal(smoke,x,1.23,z+.46,.29,.107,.43)
   metal(smoke,x,1.27,z-.46,.67,.087,.081)
   contact(x,z,1.8,3.22)
 }
 for(let i=0;i<3;i++)vent(-4,17.02,19*i-28)
 // The front and long side are photographed. The opposite landing
 // and its service visor are inferred from the circulation pattern.
 for(let s of [-1,1]){
   for(let j=-4;j<=4;j++){
     const z=j*10.47
     metal('#8c8e88',s*8.66,2.22,z,.131,.107,8.63)
     metal('#b7b1a2',s*8.79,14.88,z,.493,.127,9.81)
   }
   for(let z of [-35.81,11.21,39.11]){
     metal('#85867e',s*8.94,7.29,z,.188,14.57,.191)
     for(let j=0;j<4;j++)metal('#9d9f96',s*8.95,1.13+3.92*j,z,.31,.118,.271)
   }
   box('#cfccc5',s*8.82,1.61,41.04,.321,2.28,1.23)
   box('#416479',s*9.009,2.33,41.04,.069,.423,1.19,7)
   solid(s*4.21,54.96,1.26,1.55,7.38)
 }
 windowBay(0,2.13,-47.24,6.99,3.72,4,pi,true,'#4c5a5f')
 metal('#66696f',0,4.34,-48.06,9.42,.286,2.29)
 for(let j=0;j<4;j++){
   const y=.66-.146*j
   box('#b4b3ab',0,y*.5,-47.79-j*.52,8.17,y,.539,4)
   solid(0,-47.79-j*.52,8.17,.539,y)
   solid(0,58.39-j*.547,11.68,.55,.219+j*.16)
 }
 solid(0,51.56,10.56,9.68,.664)
 for(let j=0;j<5;j++)metal('#d7dbcd',-3.94+j*1.97,5.427,51.41,.36,.071,.381)
 for(let i=0;i<12;i++)metal('#8c8c88',0,16.996,-41.74+7.58*i,16.32,.064,.061)
 complete()


 // Yun Tian Yuan running track. Z points east here, towards the field.
 start('云天苑田径场 · 西看台',1477,315,2)
 const shell='#f3ede0',truss='#d3ceca'
 box('#a5a09c',0,4.66,-6.85,184.5,9.31,4.3)
 box('#a9a5a1',0,1.13,1.96,184.5,2.26,14.34)
 for(let j=-7;j<=7;j++){
   const x=j*12.3
   windowBay(x,3.39,-9.04,7.7,3.38,4,pi,j%3===0)
   metal(ivory,x,7.62,-9.085,9.68,1.25,.153)
   for(let k=0;k<4;k++)metal(iron,x,7.31+.215*k,-9.23,9.43,.086,.16)
   for(let k=0;k<18;k++){
     let z=8.33-.79*k,y=2.14+k*.415
     const isCenter=Math.abs(j)<2
     let tint=Math.abs(j)>=4?'#4594bf':'#cb665c'
     if(k%6===1)tint=Math.abs(j)>=4?'#81b9ca':'#e79c92'
     if(isCenter)tint=k<6?'#d9dddb':'#8ca5b7'
     box('#a7a6a4',x,y-.38,z,12.285,.75,.82,7)
     if(!isCenter||k>=6){
       metal(tint,x,y+.14,z,10.96,.24,.528)
       box(tint,x,y+.45,z-.242,10.982,.598,.141,7)
     }else metal('#f2f3ef',x,y+.141,z,10.96,.235,.495)
     if(!isCenter)box('#d1d5c9',x+5.83,y+.09,z-.2,.624,.18,.413)
   }
   // Split the solid for stepping onto the viewing terrace.
   if(j%2===0)windowBay(x,1.08,9.18,5.57,1.9,4,0,true)
 }
 for(let j=0;j<9;j++)solid(0,8.093-j*1.58,184.6,1.58,2.65+j*.83)
 solid(0,-7.74,184.6,2.73,9.86)
 rails(-92.25,9.1,92.25,9.1,2.28,1.13,2.37)
 rails(-92.25,-7.74,92.25,-7.74,9.34,1.29,2.46)
 for(let s of [-1,1]){
   let x=s*92.25
   for(let k=0;k<18;k++){
     const z=8.33-.79*k,y=2.14+k*.415
     box('#ded9cf',x,y*.5,z,.45,y+.45,.814)
     if(k%3===1)post(iron,x,y+.64,z,.072,1.18)
   }
   rod(silver,[x,3.54,8.77],[x,10.87,-5.14],.094)
   box(stone,x,4.91,-6.93,.5,9.8,4.34)
 }
 // Four conical membrane peaks pulled over a triangulated steel lattice.
 const cx=13.8
 for(let j=-2;j<=2;j++){
   const x=j*cx
   post(truss,x,12.31,-7.16,.244,7.42)
   post(truss,x,9.14,3.82,.197,12.97)
   for(let n=0;n<5;n++){
     let z=n*4.46-9.24
     rod(truss,[x,14.95,z],[x,14.95,z+4.46],.097)
     rod(truss,[x,16.19,z],[x,16.19,z+4.46],.099)
     rod(truss,[x,14.95,z],[x,16.19,z+2.23],.076)
     rod(truss,[x,16.19,z+2.23],[x,14.95,z+4.46],.076)
   }
   for(let s of [-1,1]){
     rod(truss,[x,10.96,-7.18],[x+s*5.79,15.12,-7.18],.149)
     rod(truss,[x,11.48,3.84],[x+s*5.79,15.12,3.84],.133)
     rod(truss,[x,9.59,-7.18],[x,15.14,-7.18+6.91],.127)
   }
   if(j===2)continue
   for(let z of [-8.67,3.82,13.02]){
     rod(truss,[x,16.19,z],[x+cx,16.19,z],.114)
     rod(truss,[x,16.13,z],[x+cx/2,14.92,z],.139)
     rod(truss,[x+cx,16.13,z],[x+cx/2,14.92,z],.139)
     for(let i=1;i<8;i++){
       let t=i/8
       rod(truss,[x+cx*t,16.19,z],[x+cx*t,16.19-2.52*Math.min(t,1-t),z],.064)
     }
   }
   const cloth=new T.PlaneGeometry(cx,22.53,18,22)
   const pos=cloth.attributes.position
   for(let i=0;i<pos.count;i++){
     const u=pos.getX(i)/(cx*.5),v=pos.getY(i)/11.265
     let ridge=4.97*Math.pow(Math.max(0,(1-u*u)*(1-v*v)),2.18)/(1+2.99*Math.hypot(u,v))
     pos.setXYZ(i,x+cx*(u+1)*.5,16.27+ridge+.17*u*u,2.04-v*11.265)
   }
   cloth.computeVertexNormals()
   piece(cloth,shell,6,0,0,0)
   piece(new T.CylinderGeometry(.411,1.16,2.83,12),shell,7,x+cx/2,20.47,2.04)
   post(truss,x+cx/2,21.64,2.04,.209,2.11)
   post(smoke,x+cx/2,21.43,2.04,.552,.171)
   post(smoke,x+cx/2,22.11,2.04,.344,.124)
   for(let s of [-1,1])rod(truss,[x+cx/2,20.65,2.04],[x+cx/2+s*cx*.5,16.33,2.04],.054)
 }
 box('#aea9a5',0,11.02,-5.7,25.25,6.44,5.89)
 windowBay(0,12.31,-2.72,24,2.96,12)
 box('#868985',0,13.27,-6.34,14.25,4.09,5.24)
 post(iron,2.56,17.11,-6.35,.137,7.41)
 for(let j=0;j<3;j++)metal(silver,2.56+j*.35,19.11,-6.35,.165,1.51,.183)
 for(let j=0;j<3;j++){
   let y=2.72+1.25*j,z=7.91-2.33*j
   box('#74352d',0,y,z,29,.89,.52,7)
   metal('#b88269',0,y+.463,z,29.23,.091,1.14)
 }

 // Individual dark expansion slots divide the moulded seats. Treat the
 // narrow slots as planes within the existing batch, not thousands of
 // individual chairs, so the native exporter drops them at distance.
 nearOnly=true
 const slot=new T.PlaneGeometry(1,1)
 for(let j=-7;j<=7;j++){
   const x=j*12.3
   for(let k=0;k<18;k++){
     if(Math.abs(j)<2&&k<6)continue
     const z=8.33-.79*k,y=2.14+k*.415
     for(let m=-5;m<=5;m++)
       piece(slot,'#5b6466',7,x+m*.921,y+.443,z-.164,.068,.589,1)
   }
   for(let k=0;k<9;k++){
     const z=8.59-k*1.58,y=2.51+k*.83
     metal('#cfccc3',x+5.92,y,z,.577,.136,.34)
     if(k%3===0)metal('#65706f',x+5.91,y+.417,z,.088,.968,.081)
   }
   rod('#989e9a',[x+5.92,3.36,8.59],[x+5.92,10.19,-4.71],.097,true)
   metal('#748187',x+5.84,4.73,-9.58,.155,9.54,.193)
   if(j%3===0)metal('#607582',x,5.18,-10.01,8.66,.202,2.07)
 }
 nearOnly=false
 for(let k=0;k<4;k++){
   const x=-20.71+k*13.8
   for(let j=0;j<7;j++){
     const z=-8.53+j*3.47
     rod('#9a9994',[x-6.69,14.96,z],[x,16.19,z+1.62],.132,true)
     rod('#a5a298',[x+6.69,14.96,z],[x,16.19,z+1.62],.132,true)
   }
 }
 // Gentle end flights maintain a continuous walking route to the first row.
 for(const s of [-1,1]){
   for(let k=0;k<12;k++){
     const x=s*(92.53+k*.456),h=(12-k)*.185
     box('#bdb9ad',x,h/2,5.78,.46,h,5.44,4)
     solid(x,5.78,.459,5.44,h)
   }
   rod(silver,[s*92.63,3.22,8.43],[s*97.47,1.22,8.43],.085,true)
   for(let k=0;k<4;k++)metal(iron,s*(92.63+k*1.56),2.63-k*.631,8.43,.083,1.07,.087)
 }
 contact(0,0,226,31,.79)
 complete()


 // Older courtyard context from the campus guide. The underpasses follow
 // the two paths on the playable map; these are not surveyed dimensions.
 // A shade canopy, hoops, lock rail and a flush apron for the bike bays.
 function parkingCanopy(x,z,length){
   box('#a9a59c',x,.091,z,length+.83,.18,4.77,4)
   for(let j=-1;j<=1;j++){
     const u=x+j*(length*.5-.43)
     metal(iron,u,1.682,z-1.45,.119,3.31,.136)
     metal(silver,u,3.16,z,.119,.118,4.08,0,.094)
     rod(iron,[u,2.39,z-1.46],[u,3.06,z+.79],.097,true)
   }
   box('#6893a3',x,3.31,z,length,.131,4.17,8,0,.094)
   metal(silver,x,3.14,z+2.11,length,.147,.146)
   nearOnly=true
   metal(iron,x,.42,z-.53,length,.081,.085)
   for(let i=0;i<=length;i++){
     const u=x+i-length*.5
     metal(iron,u,.53,z-.58,.058,.71,.21)
     metal('#a4bdc0',u,3.397,z,.058,.071,4.13,0,.094)
   }
   nearOnly=false
 }

 // Construction snapshots, not the finished competition renderings.
 // A September 2026 visit shows hoists, green netting, two cranes and a
 // temporary red cabinet at Star Court. A July view of
 // Cloud Court shows the ground slab with projecting columns, debris
 // screens, formwork, cyan hoarding and two tower cranes. Both precincts
 // keep clear footpaths around them and an open access at each end.
 function hoarding(ax,az,bx,bz){
   const dx=bx-ax,dz=bz-az,angle=-Math.atan2(dz,dx),len=Math.hypot(dx,dz)
   const x=(ax+bx)*.5,z=(az+bz)*.5
   box('#e3e5db',x,1.67,z,len,2.96,.183,7,angle)
   metal('#348297',x,3.07,z,len,.329,.239,angle)
   metal('#225d72',x,.47,z,len,.58,.223,angle)
   box('#aaa797',x,.19,z,len,.338,.51,4,angle)
   const n=Math.ceil(len/5.02)
   for(let j=0;j<=n;j++){
     const u=ax+dx*j/n,v=az+dz*j/n
     metal('#82929a',u,1.68,v,.141,3.15,.262,angle)
     if(j%5===1)metal('#c8d5d6',u,3.39,v,.514,.327,.313,angle)
   }
   const parts=Math.abs(dx)<.01||Math.abs(dz)<.01?1:Math.ceil(len/6)
   for(let j=0;j<parts;j++)solid(ax+dx*(j+.5)/parts,az+dz*(j+.5)/parts,Math.abs(dx)/parts+.38,Math.abs(dz)/parts+.38,3.21)
 }
 function siteGate(x,z,flip,name){
   for(const s of [-1,1]){
     box('#266079',x+s*5.57,2.79,z,1.12,5.62,1.21,7)
     solid(x+s*5.57,z,1.12,1.21,5.62)
     for(let j=0;j<4;j++)metal(j%2?'#37383b':'#e1b947',x+s*5.57,.45+j*.212,z,1.16,.192,1.234)
   }
   box('#225577',x,5.87,z,12.29,1.42,1.17,7)
   solid(x,z,12.29,1.17,6.58,5.13)
   sign(name,x,5.87,z+.607*flip,11.43,1.27,flip<0?pi:0)
   box('#978f83',x,.102,z,10.2,.189,12.31,4)
   for(let j=0;j<5;j++)metal('#666b68',x,.217,z+flip*(.41+j*.327),10.11,.059,.106)
 }
 function crane(x,z,h,head){
   const yellow='#d8a03e',beam='#dca34a',shadow='#ae7944'
   const radius=1.16
   box('#a19d8e',x,.59,z,6.47,1.19,6.47,4)
   solid(x,z,4.79,4.79,h)
   for(let a of [-1,1])for(let b of [-1,1])metal(yellow,x+a*radius,h/2,z+b*radius,.195,h,.195)
   const levels=Math.ceil(h/3.49)
   for(let i=0;i<levels;i++){
     const y=i*h/levels,dy=h/levels
     for(const s of [-1,1]){
       const u=(i%2?-1:1)*s*radius
       metal(yellow,x+s*radius,y+.47,z,.18,.153,2.37)
       metal(yellow,x,y+.47,z+s*radius,2.37,.153,.18)
       rod(shadow,[x+s*radius,y,z-u],[x+s*radius,y+dy,z+u],.132,true)
       rod(yellow,[x+u,y,z+s*radius],[x-u,y+dy,z+s*radius],.132,true)
     }
   }
   const cos=Math.cos(head),sin=Math.sin(head)
   const pt=(a,y,d=0)=>[x+a*cos+d*sin,h+y,z-a*sin+d*cos]
   const turn=(c,a,y,v,w,t,d)=>metal(c,...pt(a,y,v),w,t,d,head)
   turn('#96743c',0,-.24,0,3.46,.97,3.47)
   turn('#d4a54e',0,1.11,0,3.31,1.86,3.42)
   turn('#336886',1.54,1.42,0,.66,1.21,2.86)
   turn('#e0d4b7',.83,2.17,0,2.62,.162,3.16)
   for(let s of [-1,1]){
     turn(beam,13.11,2.47,s*1.13,51.61,.243,.192)
     turn(yellow,13.11,4.12,s*.27,51.61,.188,.167)
     for(let n=0;n<22;n++){
       const u=-12.69+n*2.346,ptZ=n%2===0?1.13:.27
       rod(beam,pt(u,n%2===0?2.47:4.12,ptZ*s),pt(u+2.346,n%2===0?4.12:2.47,(1.4-ptZ)*s),.113,true)
     }
     rod(yellow,pt(s*1.58,2.31),pt(0,9.14),.223,true)
     for(let d of [-11.92,21.58,35.28])rod('#666762',pt(0,9.14,.19*s),pt(d,4.16,.28*s),.069,true)
   }
   for(let k=0;k<5;k++)turn('#999782',-12.19+k*.78,2.02,0,.702,2.59,2.87)
   turn('#806c48',20.42,2.21,0,1.46,.39,2.51)
   for(let s of [-1,1])rod('#626564',pt(20.42+s*.43,2.22),pt(20.42+s*.43,-10.24),.063,true)
   turn('#ac6b27',20.42,-10.24,0,1.41,.941,.74)
 }
 // In the July panorama the ground deck sits above two open courts.
 // Turquoise screens stop below the tops of the vertical tubes, with
 // raking yellow braces outside and a shorter orange rail on the inside.
 function scaffold(x,z,w,h,a,inside=false,green=false){
   const vx=Math.cos(a),vz=-Math.sin(a),ux=-vz,uz=vx
   const P=(u,y,t=0)=>[x+vx*u+ux*t,y,z+vz*u+uz*t]
   const board=(c,u,y,t,W,H,D,f=7)=>box(c,...P(u,y,t),W,H,D,f,a)
   const n=Math.max(3,Math.round(w/(inside?3.3:2.51)))
   const top=inside?1.68:h
   const base=inside?h-.28:.42
   const color=inside?'#448277':green?'#4e9e79':'#2d5c50'
   board(color,0,base+top*.49,0,w,top*.978,.082)
   board(inside?'#bd6841':'#334e49',0,base+.108,.086,w,.194,.101)
   board(inside?'#e6a860':'#a7bdb2',0,base+top+.049,.072,w,.085,.112,2)
   nearOnly=true
   for(let j=0;j<=n;j++){
     const u=w*(j/n-.5),extra=!inside&&j%5===1?1.69:.31
     board(inside?'#ce9664':j%4===0?'#d1b471':'#b4bbb0',u,base+(top+extra)*.5,.082,.084,top+extra,.097,2)
     if(!inside&&j%3===0&&j+2<=n){
        const s=j%2===0?.24:top-.24
        rod(j%2?'#bfad7c':'#d1ae55',P(u,base+s,.165),P(u+w*2/n,base+top-s,.165),.103,true)
     }
   }
   if(!inside){
     const bays=Math.max(2,Math.round(w/5.33))
     for(let j=0;j<bays;j++){
       const u=(j+.5)*w/bays-w*.5
       const tone=green?(j%2?'#398164':'#579a6e'):(j%2?'#39695e':'#31594b')
       board(tone,u,base+top*.494,.052,w/bays-.064,top*.973,.017)
     }
   }
   if(inside){
     // A dark layer of shoring is visible under the green netting. Thin
     // galvanized posts in front remain individually legible at ground level.
     const m=Math.max(2,Math.round(w/7.5)),span=w/m
     for(let j=0;j<m;j++){
       const u=w*((j+.5)/m-.5)
       board(j%3===1?'#343533':'#484644',u,base*.5+.26,-.64,span-.291,base-.88,.09)
       board(j%3?'#c56946':'#cc8c56',u,base-.146,.053,span-.033,.314,.097)
       for(const sign of [-1,1]){
         const U=u+sign*span*.249
         board(j%2?'#888172':'#b08a61',U,base*.5+.19,.065,.083,base-.37,.095,2)
       }
       if(j%2===1)rod('#918779',P(u-span*.236,.851,.136),P(u+span*.42,base-.423,.136),.076,true)
     }
     for(let k=0;k<Math.floor(base/1.225);k++){
       board(k%2?'#847c70':'#686459',0,.934+1.21*k,.104,w,.059,.071,2)
     }
   }
   const count=Math.max(1,Math.ceil(top/1.47))
   for(let i=1;i<count;i++)board(inside?'#efb371':'#57716b',0,base+top*i/count,.128,w,.084,.079,2)
   nearOnly=false
 }
 // Formwork, protruding reinforcement cages and plywood cover plates.
 // Use one shared near batch. The broad slab colour blocks persist in LOD.
 function formwork(x,z,w,d,y,axis=false){
   const a=axis?pi/2:0
   const P=(u,h,v)=>axis?[x+v,h,z-u]:[x+u,h,z+v]
   const plate=(c,u,h,v,W,H,D)=>box(c,...P(u,h,v),W,H,D,7,a)
   const n=Math.max(3,Math.floor(w/9.46)),span=w/n
   for(let j=0;j<n;j++){
     const u=(j+.5)*span-w*.5
     const v=(j%2?1:-1)*d*.287
     plate(j%3===2?'#918d86':'#b3ada3',u,y+.026,0,span-.14,.049,d-.318)
     plate('#7b7264',u,y+.109,v,1.492,.176,1.094)
     plate(j%2?'#b4aaa0':'#c9c9be',u,y+.247,v,1.861,.114,1.449)
     nearOnly=true
     if(j%3===0){
       const q=u+1.34
       for(let k=0;k<3;k++)plate('#8e7766',q,y+.519+k*.632,-v,1.012,.084,1.267)
       for(const f of [-1,1])for(let b of [-1,1])plate('#734936',q+f*.432,y+1.31,-v+b*.571,.058,2.621,.074)
     }else for(let f of [-1,1])plate('#605e56',u+.528*f,y+.331,v,.158,.119,.456)
     nearOnly=false
   }
   const U=w*(x<0?-.261:.257)
   plate('#473f39',U,y+.091,.016,4.98,.168,3.04)
   for(const r of [-1,1]){
     plate('#b59062',U+r*2.55,y+.297,0,.146,.486,3.28)
     plate('#a68661',U,y+.297,r*1.583,5.12,.486,.137)
     for(const b of [-1,1])plate('#8c7351',U+r*2.549,y+.91,b*1.582,.108,1.83,.121)
     plate('#bdb191',U,y+1.644,r*1.582,5.15,.114,.092)
     plate('#bdb191',U+r*2.549,y+1.644,0,.113,.091,3.15)
   }
 }
 function stageBoards(x,z,span,front=true){
   const dir=front?1:-1
   for(let k=-1;k<=1;k++){
     const u=x+k*(span/3)
     box(k===0?'#b35745':'#317796',u,1.761,z,span*.262,1.219,.083,7)
     nearOnly=true
     for(let j=-2;j<=2;j++)metal('#d1d7cb',u+.127*j,1.76,z+dir*.057,.063,.584,.027)
     for(let j of [-1,1])for(let m=0;m<3;m++)
       metal('#d0d7d5',u+span*.071*j,1.49+m*.231,z+dir*.053,span*.065,.056,.029)
     nearOnly=false
   }
 }
 function frame(x,z,w,d,floors,screen,roof){
   const H=floors*3.42+.52,edge='#a3a094',grid='#86796c'
   box('#aba393',x,.349,z,w,.687,d,4)
   solid(x,z,w,d,.69)
   const nx=Math.ceil(w/8.4),nz=Math.ceil(d/8.31)
   for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
     if(i*j!==0&&i!==nx&&j!==nz&&i%3)continue
     const u=x+(w-1)*(i/nx-.5),v=z+(d-1)*(j/nz-.5)
     box(i%3?'#aaa59c':'#958e85',u,(H+.73)/2,v,.604,H+.73,.603,7)
     solid(u,v,.61,.61,H+.74)
     if(j%2===0&&i%2===0)for(let k of [-1,1])metal('#805842',u+k*.19,H+1.31,v,.072,1.191,.073)
   }
   for(let k=1;k<=floors;k++){
     const y=3.42*k+.52
     box(edge,x,y,z,w+.23,.35,d+.23,7)
     solid(x,z,w,d,y+.17,y-.22)
     for(const s of [-1,1]){
       box(grid,x,y-.28,z+s*(d*.5-.65),w,.51,.39,7)
       box(grid,x+s*(w*.5-.65),y-.28,z,.39,.51,d,7)
       metal('#cba067',x,y+.89,z+s*d/2,w,.11,.09)
       metal('#cba067',x+s*w/2,y+.89,z,.09,.11,d)
     }
   }
   if(!floors||roof){
     for(let j=0;j<Math.ceil(w/1.24);j++)metal('#897569',x+(j+.5)*1.24-w/2,H+.217,z,.057,.071,d-.55)
     for(let j=0;j<Math.ceil(d/1.24);j++)metal('#8b7364',x,H+.224,z-d/2+(j+.5)*1.24,w-.41,.067,.054)
     for(let i=0;i<3;i++)box('#c4945f',x+(i-1)*4.29,H+.38,z-.57,2.59,.331,1.94,7)
   }
   if(screen){
     const side=screen===1?1:-1
     box('#588e80',x,H*.5+.67,z+side*(d*.5+.27),w+.16,H-.13,.118,7)
     for(let i=0;i<=nx*2;i++)
       metal('#82958c',x+w*(i/(nx*2)-.5),H*.5+.84,z+side*(d*.5+.41),.088,H+.52,.098)
     for(let j=0;j<=floors*2;j++)metal('#6b746c',x,1.067+j*1.71,z+side*(d*.5+.42),w,.102,.106)
     for(let i=0;i<nx;i++)rod('#9b9a83',[x+w*(i/nx-.5),.68,z+side*(d*.5+.51)],[x+w*((i+1)/nx-.5),H+.04,z+side*(d*.5+.51)],.098,true)
   }
 }
 function siteShed(x,z,w,d){
   box('#c6cdcb',x,1.87,z,w,3.6,d,7)
   solid(x,z,w,d,3.96)
   metal('#3979a1',x,3.82,z,w+.41,.28,d+.59)
   for(let i=0;i<Math.round(w/3.2);i++){
     const u=x+(i+.5)*w/Math.round(w/3.2)-w*.5
     if(i===1)box('#626c70',u,1.42,z+d*.5+.06,1.58,2.56,.141,7)
     else box('#405e70',u,2.11,z+d*.5+.06,1.62,1.29,.14,1)
     metal('#4b7d98',u-1.51,1.91,z+d*.5+.136,.093,3.58,.147)
   }
 }
 function stock(x,z){
   for(let j=0;j<5;j++)metal('#826148',x,.53+.115*j,z+j*.23,7.46,.149,.157)
   for(let j=0;j<4;j++)box('#c6a076',x+6.97,.34+j*.373,z,3.76,.344,1.83,7)
   box('#66917d',x+2.53,.594,z+4.33,11.48,1.16,3.17,7)
   for(let j=0;j<5;j++)metal('#7b9b8a',x-1.41+j*2.03,1.192,z+4.33,.114,.086,3.16)
 }
 start('星天苑 · 新宿舍组团施工区',735,425)
 bed([[-53,-98],[29,-98],[56,96],[-26,96]],'#ab9680',.14,7)
 hoarding(-53,-98,-26,96);hoarding(29,-98,56,96)
 hoarding(-53,-98,-46,-98);hoarding(-34,-98,29,-98)
 hoarding(-26,96,40,96);hoarding(52,96,56,96)
 siteGate(-40,-98,-1,'星天苑学生宿舍组团');siteGate(46,96,1,'施工区域')
 // North and south spines are offset on opposite sides of the S plan.
 frame(-5,-72,65,17,1,0,true)
 frame(1,-3,69,17,1,0,true)
 frame(12,67,71,17,1,0,false)
 frame(-18,-37,14,51,1,0,true)
 frame(24,32,14,52,1,0,false)
 scaffold(-5,-80.83,65.24,4.98,pi,false,true)
 scaffold(1,-11.86,69.27,4.41,pi,false,true)
 scaffold(12,75.87,71.11,5.26,0,false,true)
 scaffold(-25.57,-37,51,4.6,-pi/2,false,true)
 scaffold(31.57,32,52,4.6,pi/2,false,true)
 formwork(12,67,71,17,4.13)
 formwork(-18,-37,51,14,4.13,true)
 stageBoards(-2,-98.15,50,false);stageBoards(5,96.15,39)
 // The south service bay and the freestanding green unit are Blender
 // assemblies. The aisle along the fence stays open in both directions.
 solid(-14,86,6.83,3.46,3.49)
 solid(-19.93,87.11,1.71,2.18,2.81)
 contact(-14,86,10.93,6.92,.58,.155)
 contact(-19.93,87.11,3.31,3.72,.63,.152)
 contact(-19.93,88.11,3.21,2.04,.49,.208)
 crane(-3,-33,29.43,-.43)
 crane(8.17,36.4,34.14,2.48)
 siteShed(-22,-89,26.69,5.84)
 siteShed(13,86,36.41,6.21)
 stock(16,-49);stock(-7,35);stock(6,16)
 complete()
 // Campus map: K is an L-shaped hall opening to a west court, with
 // two detached low volumes at its southern edge.
 start('星天苑 K · 西院',447,352)
 const kWall='#b6b3a6'
 mass(21.95,-13.7,65.96,15.42,13.58,kWall)
 mass(45.81,7.28,18.18,26.14,13.58,kWall)
 for(let s of [-1,1]){
   const z=-13.7+s*7.71,n=s>0?10:14
   bays(s>0?12.98:21.95,z,n*4.29,n,3,4.32,s===1?0:pi,s>0?1:0)
   for(let t of [-1,1]){
     let x=12.95+t*18.33
     box('#81837f',x,6.63,z+s*.79,4.42,13.16,1.84)
     for(let j=0;j<3;j++)bay(7,x,2.34+4.24*j,z+s*1.754,2.37,2.48,s>0?0:pi)
     metal(ivory,x,13.74,z+s*.89,4.84,.266,2.19)
   }
   if(s<0)for(let z of [-13.63,13.28]){
     bays(54.96,z,10.04,2,3,4.32,pi/2,1)
     for(let j=0;j<3;j++)box('#e3e2da',56.31,.67+4.32*j,z,.156,1.35,10.38,7)
     box('#ebe7df',56.12,13.21,z,2.54,.86,10.71,7)
     tree(59.22,z,7.32,1)
   }
 }
 bays(-11.06,-13.71,12.5,3,3,4.32,-pi/2)
 bays(36.691,7.38,23.11,5,3,4.32,-pi/2)
 bays(45.85,20.41,14.45,3,3,4.32)
 // The open court faces the western path. A covered, stepped entrance
 // and a west stair window occupy the return, clear of that path.
 box('#838680',35.77,6.69,7.24,2.27,13.3,9.92)
 windowBay(34.53,9.14,7.24,7.24,8.01,3,-pi/2)
 windowBay(34.53,2.16,7.24,7.24,3.72,4,-pi/2,true)
 metal('#577583',32.67,4.38,7.24,5.14,.267,11.81)
 sign('星天苑 K',30.04,4.48,7.24,5.91,1.33,-pi/2)
 // Sheltered walk between the west stair and the low building visible
 // in the aerial. Keep the route beside the detached shed unobstructed.
 for(let j=0;j<7;j++){
   const x=-7.68+5.71*j
   metal('#537488',x,3.84,-2.93,5.82,.194,5.51)
   metal('#9eaeb1',x,3.99,-.24,5.77,.143,.199)
   for(let k of [-1,1]){
     box('#bcb8a7',x-2.81,1.91,-2.94+k*2.48,.318,3.82,.342)
     rod('#839093',[x-2.81,2.84,-2.94+k*2.48],[x-1.78,3.77,-2.94+k*2.48],.084)
   }
   box('#d1c7b7',x,.11,-2.93,5.72,.205,5.4,4)
 }
 for(let i=0;i<3;i++){
   box('#837667',31.28,5.18+4.32*i,7.32,4.16,.26,10.52)
   if(i<2)rails(29.23,2.1,29.23,12.44,5.32+4.32*i,1.06,1.23)
 }
 for(let j=0;j<4;j++)box(stone,28.34+j*.533,.12+j*.067,7.27,.56,.24+j*.126,11.41,4)
 box('#888984',55.32,6.63,0,1.34,13.41,10.91,7)
 windowBay(56,8.88,0,8.71,8.28,4,pi/2,false,'#3e6574')
 windowBay(56,2.04,0,8.71,3.81,6,pi/2,true)
 for(let k=0;k<3;k++)metal(ivory,56.43,4.71+k*4.06,0,.731,.29,9.36)
 for(let t of [-1,1]){
   box('#b7b9b4',56.92,6.68,t*4.79,2.45,13.33,.687)
   box('#e8e3d8',57.57,7.37,5.31*t,1.54,12.23,.83)
 }
 metal('#536b76',58.39,4.36,0,5.13,.412,11.27)
 box('#e5e1d8',56.68,13.48,0,3.23,1.94,11.46)
 for(let j=-1;j<=1;j++)windowBay(58.31,13.56,2.58*j,1.07,1.17,1,pi/2)
 sign('星天苑 K',61.03,4.57,0,6.38,1.52,pi/2)
 box(pave,59.44,.11,0,8.33,.213,12.11,4)
 // Aerial fit puts the pale L-shaped roof between H and the blue
 // workshop roofs. Conceal service details within a single low upstand.
 box('#bec0b1',21.94,13.819,-13.708,64.96,.151,14.438,7)
 box('#b8bba9',45.781,13.806,7.28,17.094,.119,25.29,7)
 for(let j=0;j<4;j++){
   const x=-2.52+j*14.01
   box('#afaca0',x,13.946,-15.49,11.952,.154,6.96,7)
   for(let k=-3;k<=3;k++)metal('#989e9b',x+k*1.64,14.055,-15.494,.063,.096,6.98)
 }
 for(let j=0;j<5;j++){
   metal('#a6ab9b',45.781,13.934,-3.13+j*5.19,16.77,.103,.186)
   if(j<4)metal('#96998d',42.45,13.942,-2.72+j*5.18,.214,.115,5.2)
 }
 for(const x of [-6.76,14.61,31.89,52.3]){
   metal('#85897d',x,6.88,-21.633,.19,13.52,.146)
   for(let j=1;j<5;j++)metal('#b2b5ac',x,2.801*j,-21.674,.303,.104,.186)
 }
 vent(42.22,13.89,4.57,2)
 for(let u of [6.79,28.26])roofDisc(u,13.901,-10.76,1.094)
 for(let j=0;j<6;j++){
   const y=.2+j*.14
   box('#bcb9ae',60.31-j*.42,y*.5,0,.434,y,9.31,4)
   solid(60.31-j*.42,0,.431,9.31,y)
 }
 solid(55.69,0,1.49,11.01,13.25)
 for(let x of [-44.37,-4.4]){
   let w=x< -40?13.13:14.07
   mass(x,17.81,w,7.33,4.23,'#b4ae9f')
   windowBay(x,2.07,14.09,w-1.3,3.68,7,pi,true)
   metal('#5e7481',x,4.68,17.29,w+.88,.237,9.67)
   parkingCanopy(x,25.49,w)
 }
 box('#c6bfb3',6.44,.058,7.16,44.93,.107,22.17,4)
 lawn(9.31,1.98,15.48,3.18)
 lawn(9.31,14.76,15.48,3.18)
 for(let z of [-4,8.42,21.21])tree(-26.57,z,8.78,1)
 complete()
 function solarRack(x,y,z,w){
   const solarTilt=.19,count=Math.round(w/2.5)
   metal('#34434d',x,y+.35,z,w,.179,3.16,0,solarTilt)
   box('#2a455e',x,y+.446,z,w-.092,.071,3.02,8,0,solarTilt)
   nearOnly=true
   for(let j=0;j<=count;j++)metal('#a5b6bb',x+w*(j/count-.5),y+.508,z,.062,.068,3.16,0,solarTilt)
   for(let j=-2;j<=2;j++)metal('#728b95',x,y+.497-j*.142,z+j*.736,w,.032,.035)
   nearOnly=false
 }

 start('云天苑 · 北院与南院施工区',1065,320)
 const fence=[[-86,-115],[44,-115],[68,-27],[91,110],[-54,110]]
 bed(fence,'#af9f89',.158,7)
 hoarding(-86,-115,-54,110)
 hoarding(-86,-115,-70,-115);hoarding(-58,-115,44,-115)
 hoarding(44,-115,68,-27);hoarding(68,-27,91,110)
 hoarding(-54,110,40,110);hoarding(52,110,91,110)
 siteGate(-64,-115,-1,'云天苑学生宿舍组团');siteGate(46,110,1,'施工区域')
 // Four wings in each enclosure. Keep the central holes roofless so that
 // the builders' access and the steel formwork are visible in plan.
 for(const [x,z,w,d,n,veiled,deck] of [
   [-13,-95,105,17,2,0,true],[-13,-22,105,18,1,0,false],
   [-57,-58.75,17,55,2,0,true],[31,-58.75,17,55,2,0,true],
   [12,7,115,17,1,0,true],[12,82,115,18,2,0,false],
   [-37,44.22,17,57.21,1,0,false],[61,44.22,17,57.21,2,0,true]
 ])frame(x,z,w,d,n,veiled,deck)
 // North: dark perimeter screening under the reinforcement mat. South:
 // shorter central deck and long, stepped scaffold ending at the sheds.
 scaffold(-13,-104,105.19,8.24,pi)
 scaffold(-65.92,-67.13,73.18,8.03,-pi/2)
 scaffold(39.96,-67.13,73.18,8.1,pi/2)
 scaffold(-13,-12.62,105.13,4.22,0)
 scaffold(12,-1.92,115.15,4.28,pi)
 scaffold(-45.92,35.63,74.15,4.4,-pi/2)
 scaffold(69.87,35.63,74.15,8.21,pi/2)
 scaffold(12,91.51,115.23,8.14,0)
 for(let [x,z,w,h,a]of [[-13,-86.22,88,7.65,0],[-48.13,-58.76,55,7.68,pi/2],
       [22.12,-58.76,55,7.71,-pi/2],[12,72.61,98,7.61,pi],
       [12,15.88,98,4.22,0],[52.18,44.22,57,7.74,-pi/2]])
   scaffold(x,z,w,h,a,true)
 // The dark reinforcement mat is most visible in the near west corner.
 // Each course is a single horizontal strip at close range. The rolled
 // bundles and falsework at its boundaries are actual section geometry.
 const barTop=new T.PlaneGeometry(1,1).rotateX(-pi/2)
 function reinforcement(x,z,w,d,y,axis,completeMat=false){
   const a=axis?pi/2:0
   const P=(u,h,v)=>axis?[x+v,h,z-u]:[x+u,h,z+v]
   const sheet=(c,u,h,v,W,D,f=7)=>piece(barTop,c,f,...P(u,h,v),W,1,D,a)
   const timber=(c,u,h,v,W,H,D,f=7)=>box(c,...P(u,h,v),W,H,D,f,a)
   const patches=completeMat?[[0,w-.609]]:[[w*.217,w*.378],[-w*.33,w*.166]]
   for(const [u,W] of patches){
      sheet(completeMat?'#765f50':'#917e71',u,y+.108,0,W,d-.684)
      nearOnly=true
      const n=Math.max(4,Math.round(W/.619)),m=29
      for(let j=0;j<=n;j++)sheet('#584338',u+(j/n-.5)*W,y+.124,0,.056,d-.659,2)
      for(let k=0;k<=m;k++)sheet(k%3?'#695146':'#997963',u,y+.142,(k/m-.5)*(d-.657),W,.056,2)
      nearOnly=false
   }
   // A few tie-downs, stacked shutter panels and half-connected rods
   // break the repeating edge of the slab. Positioning is approximate.
   const m=Math.max(3,Math.floor(w/13.12))
   for(let j=0;j<m;j++){
     const u=(j+.43)*w/m-w*.5
     const side=Math.sin(j*29+x+z)>0?1:-1,v=side*d*.22
     const W=2.11+.96*Math.sin(j*17+5)
     const colour=j%3===0?'#c49065':j%3===1?'#7b5341':'#9e785f'
     timber(colour,u,y+.292,v,W,.266,1.186)
     nearOnly=true
     for(let t of [-1,1]){
        timber('#453e36',u+t*W*.337,y+.469,v,.127,.119,1.247,2)
        timber('#734f35',u+t*2.081,y+.477,-v,.071,.751,.081,2)
     }
     timber('#c9ad89',u,y+.406,-v,4.39,.141,.587)
     if(j%3===0)timber('#be7339',u+.732,y+.723,-v,.672,.479,.519)
     if(j%2===1)for(let k=0;k<4;k++)timber('#806652',u+.463,y+.233+k*.147,-.58+k*.145,4.216,.108,.137,2)
     nearOnly=false
   }
 }
 const slabs=[
   [-13,-95,105,17,7.59,false,false],[-57,-58.75,55,17,7.59,true,true],
   [31,-58.75,55,17,7.59,true,false],[-13,-22,105,18,4.14,false,true],
   [12,7,115,17,4.14,false,false],[12,82,115,18,7.59,false,false],
   [-37,44.22,57.21,17,4.14,true,true],[61,44.22,57.21,17,7.59,true,false]
 ]
 for(const [x,z,w,d,y,a,b]of slabs){
    formwork(x,z,w,d,y,a)
    reinforcement(x,z,w,d,y,a,b)
 }
 // Timber shores and covered panel stacks at the edges of the two pits.
 for(const [u,v] of [[-36,-75],[6,-79],[-31,-42],[13,-41],
                       [-16,25],[33,24],[-14,59],[38,62]]){
   for(let j=-1;j<=1;j++){
      metal('#6e5649',u,.386,v+1.22*j,7.61,.451,.773)
      metal('#bb956e',u-1.98,.618,v+1.22*j,.161,.182,.81)
      metal('#b78e67',u+2.21,.615,v+1.22*j,.16,.192,.821)
   }
   box('#6a7766',u-2.33,.518,v+4.09,4.82,.731,2.36,7)
   box('#b5b5aa',u-2.33,.911,v+4.09,4.78,.087,2.27,7)
 }
 for(let u of [-27,18]){
   stageBoards(u,-115.15,41,false)
   stageBoards(u+1,110.15,40)
 }
 for(let u of [-17.58,11.22]){
   const z=u<0?-58:47.81
   box('#a39889',u,1.38,z,4.29,1.26,4.34,7)
   for(let s of [-1,1])metal('#277ab1',u,12.41,z+s*1.341,3.17,1.82,.223)
 }
 box('#687975',-15,.193,-7.38,67.4,.191,10.61,7)
 for(let b of [-1,1])for(let k=0;k<3;k++){
   const x=-12+k*16+3.3*b
   box('#755944',x,.46,-7.551,5.12,.31,1.29,7)
   for(let m=0;m<3;m++)metal('#866951',x,.69,-7.91+m*.423,5.14,.166,.29)
 }
 // Blue safety shelter and galvanised material racks on the north
 // service lane. Text comes from the lettering in the July photograph.
 const shelterX=-37.88
 box('#dce1d9',shelterX,3.093,-109.17,12.44,.311,5.526)
 box('#1e789f',shelterX,2.994,-112.021,12.48,.92,.209,7)
 sign('抓好安全生产',shelterX,2.973,-112.174,12.47,1.097,pi)
 for(let s of [-1,1]){
   const x=shelterX+5.87*s
   for(let t of [-1,1]){
     metal('#277ba2',x,1.519,-109.17+2.42*t,.189,2.996,.187)
     solid(x,-109.17+2.42*t,.199,.197,3.27)
   }
   box('#377a94',x,1.23,-109.11,.16,2.251,4.67,7)
   rod('#87b7c9',[x+.09*s,.251,-111.57],[x+.09*s,2.749,-106.77],.105,true)
 }
 for(const x of [-48.7,-24.46,29.48]){
   box('#5f4c42',x,.411,-109.36,8.21,.493,2.083,7)
   for(let j=0;j<7;j++)metal(j%3?'#8d7764':'#715447',x,.726,-110.239+j*.291,8.267,.213,.211)
   for(let s of [-1,1])metal('#aaa59a',x+s*2.77,.808,-109.35,.134,.124,2.116)
 }
 // Temporary slab extensions inset from the perimeter. The July photo
 // shows shoring and dark formwork in both courts, not an empty lawn.
 function pitStage(x,z,w,d,y){
   box('#675f56',x,y-.178,z,w,.351,d,7)
   box('#8a8278',x,y+.016,z,w-.11,.091,d-.149,7)
   solid(x,z,w,d,y+.061)
   for(const s of [-1,1]){
     box('#3d403c',x,(y-.155)*.5,z+s*(d*.5-.466),w-.78,y-.486,.193,7)
     box('#424039',x+s*(w*.5-.431),(y-.155)*.5,z,.171,y-.488,d-.716,7)
     box('#a36545',x,y-.082,z+s*d*.5,w,.314,.134,7)
     metal('#cc9567',x,y+.449,z+s*d*.5,w,.091,.073)
     const n=Math.ceil(w/2.59)
     for(let j=0;j<=n;j++){
       const u=x+w*(j/n-.5)
       metal(j%2?'#665d52':'#927455',u,y*.5+.473,z+s*d*.5,.074,y+.916,.089)
     }
     for(let k=0;k<=3;k++)metal('#726c61',x,(k+.613)*y/4.47,z+s*d*.5,w,.062,.067)
     for(let j=0;j<=3;j++)metal('#82735d',x+s*w*.5,y*.5,z+d*(j/3-.5),.083,y,.081)
   }
   nearOnly=true
   for(let j=-2;j<=2;j++)box('#a0988e',x+j*w*.193,y+.083,z,w*.184,.058,d-.233,7)
   for(let k=0;k<12;k++)metal(k%3?'#70594b':'#554339',x,y+.149,z+(k-5.5)*.421,w-.35,.064,.046)
   for(let s of [-1,1]){
     box('#cbaa82',x+w*s*.319,y+.191,z,2.953,.271,1.493,7)
     for(let t of [-1,1])metal('#6d513a',x+w*s*.319+t*1.289,y+.332,z,.107,.076,1.539)
   }
   nearOnly=false
 }
 for(const [u,v,w,d,h] of [[6.47,-58.83,22.61,12.1,3.89],[-36.29,-56.18,18.51,9.1,2.93],
      [-16.29,-80.23,28.53,9.93,3.04],[29.36,40.13,22.51,9.91,3.84],[-14.28,43.73,19.51,9.4,2.8]])
   pitStage(u,v,w,d,h)
 for(const [x,z,w,d]of [[-13,-58.71,70.46,54.39],[12,44.26,80.86,56.24]]){
   box('#7d766b',x,.188,z,w,.047,d,4)
   nearOnly=true
   for(let k=-4;k<=4;k++){
     const u=x+w*k/9
     box(k%3===0?'#8b847a':'#7c7b73',u,.224,z,w/9-.158,.039,d-.174,7)
   }
   for(let j=-4;j<=4;j++)metal('#615c56',x,.253,z+d*j/9,w-.31,.037,.076)
   nearOnly=false
 }
 crane(-17.58,-58,56.13,-.07)
 crane(11.22,47.81,53.09,1.14)
 siteShed(-25,100,31.62,6.97)
 siteShed(2,-109,35.22,5.81)
 stock(-39,-78);stock(-29,28);stock(6,59)
 stock(77,12);stock(48,-28)
 complete()

 // The innovation building has a detached western bar. The eastern half
 // turns back twice around the grass strip. On the old aerial the two
 // ends are markedly lower than a central stair. The refurbishment
 // notice does not establish today's door design.
 start('大学生双创楼',591,255)
 const putty='#c3bba5',dualTrim='#d4cec3'
 mass(-25.93,-1.06,17.27,79.49,8.86,putty)
 for(const s of [-1,1]){
   bays(-25.93+s*8.67,-1.06,74.52,15,2,4.36,s*pi/2)
   bays(-25.93,-1.06+s*39.79,14.78,3,2,4.36,s>0?0:pi)
   for(let j=0;j<2;j++){
      const y=4.39*j+4.04
      metal(dualTrim,-25.94+s*8.87,y,-1.07,.76,.159,79.47)
      metal('#9e9c91',-25.95,y+.142,-1+s*39.95,17.91,.145,.42)
   }
   for(let z of [-36,-22.3,-7.4,7.91,22.27,36.96])
     metal('#aaa395',-25.93+s*8.83,4.48,z,.347,8.93,.331)
   box('#928c80',-25.93+s*8.99,4.32,13.21,1.36,8.64,7.37)
   windowBay(-25.93+s*9.72,6.61,13.21,5.93,3.91,3,s*pi/2)
   windowBay(-25.93+s*9.73,2.13,13.21,6.23,3.91,4,s*pi/2,true)
   metal('#5f7482',-25.93+s*11.09,4.26,13.21,3.53,.243,7.79)
   for(let j=0;j<1;j++)metal('#a5acaa',-25.93+s*9.93,6.72+j*3.49,13.21,.493,.153,6.21)
 }
 // The western bar has low continuous eaves in the oblique view.
 // Keep services below a shallow roof upstand rather than three towers.
 box('#afa99b',-25.93,9.104,-1.04,16.476,.16,78.63,7)
 for(let j=0;j<17;j++)metal('#9d9c8e',-25.94,9.231,-39.24+j*4.719,16.09,.103,.069)
 for(let s of [-1,1]){
   metal('#c1c2b3',-25.93+s*7.33,9.295,-1.05,.338,.168,78.62)
   box('#9da097',-25.94+s*7.929,4.602,-40.857,.299,8.919,.487)
   metal('#8f9084',-25.94+s*7.971,4.227,-41.186,.154,8.39,.178)
 }
 for(let z of [-33.64,-17.24,-1.57]){
   box('#a4a59e',-25.93,9.391,z,5.57,.416,5.51)
   metal('#c4c7bf',-25.93,9.625,z,6.26,.133,5.94)
   bay(11,-25.93,9.414,z+2.796,4.11,.317)
 }
 const cxEast=20.97
 mass(cxEast,-.44,18.99,42.53,15.11,'#b6b3a9')
 for(const s of [-1,1]){
   const z=s*29.43+(s>0?1.83:0),x=s>0?18.11:15.6,a=s<0?pi:0
   mass(x,z,42.17,20.16,13.28,putty)
   // Flat parapet conceals the long narrow roof voids on the two returns.
   box('#303937',x,13.602,z,21.36,.461,3.27,7)
   for(let k=0;k<9;k++)metal('#7e8d8c',x-10.84+k*2.71,13.84,z,.141,.139,3.31)
   metal('#878a81',x,13.79,z+1.77,21.85,.202,.289)
   metal('#878a81',x,13.79,z-1.77,21.85,.202,.289)
   for(const k of [-1,1]){
     const u=x+21.11*k
     windowBay(u,9.22,z,13.23,3.81,6,k*pi/2)
     windowBay(u,3.03,z,13.21,2.73,7,k*pi/2)
     for(let y of [4.69,6.21,11.74])metal(dualTrim,u+k*.247,y,z,.67,.232,20.69)
     for(let j=-2;j<=2;j++)metal('#a6a59e',u+k*.395,6.64,z+j*4.28,.298,13.03,.256)
   }
   for(let j=0;j<2;j++){
     windowBay(x,7.12+3.35*j,z+s*10.19,37.86,2.28,17,a,false,'#53676b')
     metal(dualTrim,x,5.93+3.35*j,z+s*10.43,38.25,.242,.853)
   }
   for(let k of [-1,1]){
     windowBay(x+13.58*k,2.74,z+s*10.17,10.24,2.28,4,a)
     box('#9f9e94',x+7.15*k,6.64,z+s*10.52,.736,13.45,1.14)
     metal('#8e9189',x+18.55*k,6.73,z+s*10.55,.213,13.48,.257)
     bays(x+15.79*k,z-s*10.12,9.81,2,3,4.39,a+pi)
   }
   windowBay(x,2.12,z+s*10.19,11.73,3.98,7,a,true)
   metal('#466774',x,4.53,z+s*11.72,14.36,.237,3.53)
   for(let j=-3;j<=3;j++)metal('#a9b4b6',x+j*2.32,4.71,z+s*11.67,.126,.123,3.71)
   for(let j=0;j<3;j++)box('#b1aba1',x,.132+j*.067,z+s*(13.44-j*.68),13.98,.211+j*.132,.691,4)
   windowBay(cxEast+s*9.57,9.48,-.33,32.41,9.83,13,s*pi/2)
   windowBay(cxEast+s*9.63,2.12,-.32,7.43,3.99,4,s*pi/2,true)
   for(let j=0;j<3;j++)metal('#bdb9a8',cxEast+s*9.69,4.12+j*4.82,-.47,.576,.395,39.58)
   for(let j=0;j<7;j++)metal('#d8d5ca',cxEast+s*9.77,7.44,-18.24+j*6.02,.533,14.87,.334)
 }
 title('大学生双创楼',18.11,5.31,42.21,16.11,1.395)
 box('#b0ac9b',18.11,5.24,41.746,18.72,1.87,.591)
 box('#cac4b9',6,.062,42.03,70,.119,5.5,4)
 box('#cabfaa',1.76,.083,0,10.33,.16,77.44,4)
 for(let x of [-9.96,8.39]){
   lawn(x,0,3.69,29.48)
   for(let z of [-11.1,.32,11.74])tree(x,z,7.25+1.22*Math.cos(z),1)
 }
 for(let j=0;j<5;j++)metal('#a6a69d',18.16+j*1.17,15.76,-.83,.555,.71,30.77)
 vent(14.53,16.05,14.22,4)
 complete()

 start('翱翔健身中心 · 大黄楼',414,1110)
 const ochre='#e6d190',cream='#f4eddb',gymSlate='#3c4562'
 const gymRadius=71,gymCentre=-72.4,gymStep=.0806
 // Continuous radial strips, so the ridge curves with the window wall
 // instead of stepping at the junctions between the wall bays.
 function gymStrip(angle0,angle1,r0,y0,r1,y1,c,f=7){
   const points=[]
   for(let [a,r,y] of [[angle0,r0,y0],[angle0,r1,y1],[angle1,r1,y1],[angle1,r0,y0]])
     points.push(Math.sin(a)*r,y,gymCentre+Math.cos(a)*r)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setIndex([0,1,2,0,2,3,2,1,0,3,2,0]);g.computeVertexNormals()
   // Give opposite faces independent normals for the roof soffit.
   const q=g.toNonIndexed();q.computeVertexNormals()
   piece(q,c,f,0,0,0)
 }
 for(let i=-6;i<=6;i++){
   const a=i*gymStep,sn=Math.sin(a),cs=Math.cos(a),x=sn*gymRadius,z=gymCentre+cs*gymRadius
   const part=(c,u,y,v,w,h,d,f=0)=>box(c,x+u*cs+v*sn,y,z-u*sn+v*cs,w,h,d,f,a)
   part(ochre,0,4.83,0,6.09,9.66,8.24)
   part('#ac9e7b',0,.36,0,6.14,.72,8.47)
   solid(x,z,5.93,8.26,10.94)
   contact(x,z,12.64,15.42,.47)
   for(let t of [-1,1]){
     // Broad horizontal two-storey windows face the service road. The
     // sports field side is a narrow continuous band of black frames.
     const width=t>0?4.13:4.86
     if(t<0||Math.abs(i)>=3){
       for(let j=0;j<2;j++){
         const height=t>0?2.56:3.57,y=2.69+4.41*j
         windowBay(x+sn*t*4.16,y,z+cs*t*4.16,width,height,t>0?4:5,a+(t<0?pi:0),false,'#30464c')
         part('#e6e0cb',0,y-height*.5-.11,t*4.38,width+.29,.146,.382,7)
         if(t<0)part('#263238',0,y-.62,-4.37,width,.064,.084,2)
       }
     }
     part(cream,0,4.91,t*4.22,6.13,.247,.39)
     part(cream,0,9.49,t*4.28,6.22,.432,.606)
     if(t===-1||Math.abs(i)>2)part('#eedfac',-t*(t>0?2.95:2.66),4.81,t*4.22,.203,9.37,.279)
   }
   for(let n=-2;n<2;n++){
     const b=a+gymStep*n/4,c=b+gymStep/4
     for(let t of [-1,1]){
       const outer=gymRadius+t*4.75
       gymStrip(b,c,gymRadius,11.92,outer,9.76,gymSlate,6)
       gymStrip(b,c,outer,9.76,outer,9.48,cream)
       gymStrip(b,c,outer,9.48,gymRadius+t*3.94,9.48,cream)
       gymStrip(b,c,gymRadius,11.97,gymRadius+t*.195,11.97,'#e7e4d3',2)
       nearOnly=true
       rod('#4b5670',[snOf(b,gymRadius),11.93,csOf(b,gymRadius)],[snOf(b,outer),9.789,csOf(b,outer)],.027)
       nearOnly=false
     }
   }
   function snOf(b,r){return Math.sin(b)*r}
   function csOf(b,r){return gymCentre+Math.cos(b)*r}
 }
 const triangle=new T.BufferGeometry()
 triangle.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,0,1,0],3))
 triangle.computeVertexNormals()
 // Narrow end elevations under the two slopes.
 for(let s of [-1,1]){
   const a=s*6.5*gymStep,x=gymRadius*Math.sin(a),z=gymCentre+gymRadius*Math.cos(a),face=a+s*pi/2
   const pt=(c,y,o,w,h,d)=>box(c,x+o*Math.sin(face),y,z+o*Math.cos(face),w,h,d,7,face)
   pt(ochre,4.82,.08,8.51,9.64,.72)
   piece(triangle,ochre,7,x+.424*Math.sin(face),9.54,z+.424*Math.cos(face),8.89,2.16,1,face)
   for(let k=0;k<2;k++)windowBay(x+.49*Math.sin(face),2.71+k*4.41,z+.49*Math.cos(face),5.99,2.61,5,face,false,'#324e54')
   pt(cream,4.92,.49,8.98,.271,.649)
   for(let t of [-1,1]){
     const u=4.49*t
     rod(cream,[x+.52*Math.sin(face),11.99,z+.52*Math.cos(face)],
       [x+.52*Math.sin(face)+u*Math.cos(face),9.66,z+.52*Math.cos(face)-u*Math.sin(face)],.173)
   }
 }
 // Two projecting stair gables either side of the low central link.
 const archedGlass=new T.Shape()
 archedGlass.moveTo(-1,0);archedGlass.absarc(0,0,1,pi,0,true);archedGlass.lineTo(-1,0)
 const semi=new T.ShapeGeometry(archedGlass,20)
 const rib=new T.RingGeometry(.998,1.088,20,1,0,pi)
 function gymArch(x,y,z,a,rise,width,stem){
   const sn=Math.sin(a),cs=Math.cos(a),r=width*.5
   windowBay(x,y-stem*.5,z,width,stem,4,a,false,'#243b43')
   piece(semi,'#243b43',1,x+.111*sn,y,z+.111*cs,r,rise,1,a)
   piece(rib,cream,7,x+.253*sn,y,z+.253*cs,r,rise+.18,1,a)
   for(let i=-2;i<=2;i++){
     const u=i*r/3,h=rise*Math.sqrt(1-(u/r)**2)
     metal(iron,x+u*cs+.212*sn,y+h*.5,z-u*sn+.212*cs,.068,h,.077,a)
   }
 }
 for(let s of [-1,1]){
   const x=s*9.25
   mass(x,5.31,6.36,6.64,10.98,ochre)
   piece(triangle,ochre,7,x,10.97,8.66,6.77,2.18,1)
   for(let t of [-1,1]){
     box(gymSlate,x+t*1.79,12.11,5.37,4.29,.22,7.25,6,0,0,-t*.561)
     metal(cream,x+t*1.79,12.09,9.01,4.36,.24,.246,0,0,-t*.561)
     box(cream,x+3.05*t,5.44,8.69,.31,10.89,.233)
     metal(cream,x+3.57*t,10.93,5.28,.207,.27,7.48)
   }
   metal(cream,x,13.29,5.28,.242,.156,7.51)
   // The east-facing gable has a tall round stair light.
   gymArch(x,8.28,8.73,0,1.35,2.81,2.58)
   windowBay(x,2.65,8.73,2.87,3.37,2)
   windowBay(x+s*3.23,5.71,5.83,3.76,7.24,2,s*pi/2)
 }
 mass(0,10.13,12.26,16.36,5.61,ochre)
 for(let s of [-1,1]){
   for(let j=0;j<2;j++)windowBay(s*6.174,2.72,10.83+j*3.68,1.29,2.22,1,s*pi/2)
   metal('#c7b999',s*5.91,6.38,11.69,.405,.181,11.77)
 }
 mass(0,22.66,15.83,11.54,10.12,ochre)
 for(let s of [-1,1]){
   const x=10.11*s
   mass(x,23.34,5.28,10.16,5.73,ochre)
   for(let j=-2;j<=2;j++)metal('#b0b6bb',x,5.974,23.37+1.74*j,4.77,.115,.091)
   box('#d6d9d5',x,5.94,23.34,4.69,.124,9.43,7)
   gymArch(s*12.82,3.17,23.54,s*pi/2,1.13,6.29,1.99)
   box(cream,x,5.53,28.48,5.67,.463,.417)
   box('#ccc0a1',s*7.67,9.89,22.65,.71,.787,11.74)
   windowBay(5.23*s,3.17,28.51,3.86,3.43,3)
   metal('#abafa5',s*7.48,5.24,28.57,.133,10.49,.164)
 }
 box('#a9a59d',0,10.36,22.67,14.75,.18,10.68,7)
 for(let i=-2;i<=2;i++)box('#988e82',i*2.78,10.462,22.67,.066,.033,10.71)
 box('#aeafab',0,.132,31.44,19.61,.264,6.34,4)
 windowBay(0,2.14,28.56,6.03,3.91,4,0,true)
 metal('#656c64',0,4.44,29.83,8.33,.32,3.31)
 box('#ede6d6',0,5.09,28.71,8.24,1.24,.396)
 title('翱翔健身中心',0,5.11,29.07,7.81,1.03)
 for(let s of [-1,1]){
   box(cream,s*3.91,2.31,31.12,.417,4.54,.377)
   box('#bdb598',s*3.89,.36,31.12,.609,.722,.558)
 }
 for(let j=0;j<3;j++)box('#cdc4ad',0,.16+j*.077,32.8-.52*j,8.83,.317+.151*j,.575,4)
 // The access strip runs between the arc and the tree-lined footpath.
 box('#b8b7ad',37.01,.09,23.79,9.65,.18,54.54,4)
 box('#b3b4ae',15.18,.078,45.52,44.49,.152,7.53,4)
 for(let s of [-1,1]){
   for(let j=0;j<2;j++){
     const x=39.79*s,z=-19.35-j*23.88
     post('#a1aba6',x,10.31,z,.129,20.62)
     post('#777c76',x,.51,z,.375,1.02)
     if(j)rod('#848a82',[x,20.51,z],[x,20.51,z+23.88],.041)
   }
 }
 // Eaves return in short arcs around the playing field. Steel gutter
 // straps and the vertical rainwater pipes follow the radial wall bays.
 for(let j=-6;j<=6;j++){
   const a=j*gymStep
   for(const s of [-1,1]){
     const R=gymRadius+s*4.65,x=R*Math.sin(a),z=gymCentre+R*Math.cos(a)
     metal('#81838a',x,9.49,z,5.96,.196,.197,a)
     if((j+6)%3!==0)continue
     if(s>0&&Math.abs(j)<3)continue
     metal('#85847e',x,4.88,z,.181,9.32,.181,a)
     for(let k=0;k<3;k++)metal('#a49d89',x,1.28+k*3.23,z,.268,.124,.25,a)
   }
 }
 for(const s of [-1,1]){
   for(let j=0;j<6;j++){
     const z=18.76+j*1.54
     metal('#878680',s*6.33,10.62,z,.97,.076,.081)
     box('#6f7f7b',s*11.39,.515,z,.299,.825,.336,7)
   }
   windowBay(s*4.41,7.74,28.51,4.57,2.07,3,0,false,'#354955')
   metal('#ede3cc',s*4.41,6.57,28.84,5.31,.213,.643)
   for(let j=0;j<3;j++){
     const z=20.52+j*3.47
     metal('#a99877',s*12.84,1.11,z,.286,1.91,.267)
   }
 }
 for(let j=0;j<3;j++)solid(0,32.8-.52*j,8.83,.52,.317+.151*j)
 metal('#ccb896',0,9.31,28.72,15.53,.321,.51)
 box('#b9ae96',0,.16,38.01,5.26,.295,8.71,4)
 complete()
 // The university map labels two different facilities here. The outdoor
 // lanes run south with the covered pool to the viewer's left (east).
 start('体育专业教育实验中心',515,1155.4)
 const lab='#bdb5a6',coreH=12.83
 // Narrow waist between wider end halls. The angular north return and
 // the jog at the southern entrance follow the map, not a survey.
 mass(0,-.74,13.91,43.56,coreH,lab)
 mass(0,28.65,19.73,15.39,coreH+.84,lab)
 mass(0,-28.64,16.58,12.19,coreH+1.08,lab)
 for(let s of [-1,1]){
   bays(s*6.985,-.74,40.57,8,3,4.21,s*pi/2)
   bays(s*9.921,28.64,13.94,3,3,4.49,s*pi/2)
   bays(s*8.34,-28.64,11.14,2,3,4.51,s*pi/2)
   // Finned sunshades above the principal testing rooms.
   for(let i=0;i<3;i++)metal('#a5ada9',s*7.51,3.91+4.18*i,-.74,1.34,.184,43.38)
   for(let i=0;i<9;i++)box(cream,s*7.48,6.38,-21.42+5.16*i,1.26,12.82,.327,7)
   for(let t of [-1,1]){
     let z=t*17.48-.68
     box('#928d80',s*7.68,6.64,z,1.39,13.27,5.99)
     windowBay(s*8.46,7.04,z,4.41,10.67,3,s*pi/2,false,'#365461')
     for(let k=1;k<=2;k++)metal(silver,s*8.82,k*4.28,z,.68,.236,5.05)
   }
   // An angled blade at each north corner, a longer return on the east.
   const length=s>0?7.08:4.59
   box('#c7bfb2',s*7.18,6.82,-33.07,.91,13.68,length,0,-s*.51)
   metal(iron,s*7.18,13.81,-33.07,1.04,.233,length+.2,-s*.51)
   windowBay(s*4.93,7.44,-34.76,3.73,10.18,2,pi)
   metal(smoke,s*4.24,2.23,-36.68,.189,4.46,.187)
   metal('#b5c1bf',s*4.29,2.07,38.97,.237,4.07,.232)
   metal('#9da29f',s*5.82,13.22,-1,.177,.279,42.93)
   solarRack(0,13.06,s*5.17,9.67)
   vent(-2.87,14.21,s*28.77,3)
 }
 box('#8e8879',0,7.38,-34.97,5.23,14.75,1.24)
 windowBay(0,2.23,-35.65,4.91,3.77,4,pi,true)
 windowBay(0,9.85,-35.67,3.96,8.09,2,pi,false,'#335763')
 metal('#647674',0,4.42,-36.09,12.03,.32,4.33)
 sign('体育专业教育实验中心',0,4.71,-38.36,9.26,1.17,pi)
 // Two recessed equipment doors on the service side and an inclined
 // ramp serving the upper platform, both clear of the pool fence.
 for(let i=0;i<2;i++){
   const z=-8.19+i*15.72
   windowBay(-7.91,2.02,z,6.24,3.41,4,-pi/2,true)
   metal('#4f7177',-9.29,3.91,z,4.87,.25,7.63)
   for(let k of [-1,1]){
     metal('#a2b0ab',-11.37,1.99,z+k*3.56,.177,3.91,.177)
     rod('#acc1c3',[-11.37,2.73,z+k*3.56],[-9.97,3.83,z+k*3.56],.061)
   }
   box('#bbb6a8',-9.66,.327,z,5.94,.621,7.17,4)
   rails(-12.57,z-3.4,-12.57,z+3.4,.653,1.01,1.57)
   solid(-9.66,z,5.94,7.17,.638)
   contact(-10.49,z,7.72,10.04,.48,.103)
   // Keep the thin canopy posts on their bases at the west platform.
   for(const side of [-1,1])solid(-11.37,z+side*3.56,.23,.23,3.91,.637)
   // Only the north end needs steps. The second stair used to be
   // buried inside the raised connector between the two platforms.
   if(i===0)for(let j=0;j<4;j++){
      const t=z-5.68+.595*j,h=.203+.143*j
      box('#c7c1b8',-10,h*.5,t,4.49,h,.607,4)
      solid(-10,t,4.49,.595,h)
   }
 }
 box('#b5b2a8',-10.17,.562,-.34,4.23,.167,8.92,4)
 for(let t of [-1,1])rails(-10.17+t*2.04,-4.81,-10.17+t*2.04,4.13,.651,1.03,1.72)
 box('#b7b3a6',-10.19,.37,15.05,4.29,.155,8.11,4,0,.078)
 for(let t of [-1,1]){
   const x=-10.19+t*2.04
   for(let k=0;k<5;k++)metal(iron,x,1.11-k*.143,11.16+1.92*k,.068,1.03,.076)
   for(let y of [1.17,1.63])rod(iron,[x,y,11.16],[x,y-.59,18.84],.062)
 }
 for(let k=-2;k<=2;k++){
   box('#617d88',k*2.29,4.679,-36.49,2.17,.097,3.62,1)
   metal('#929c9e',k*2.29-.98,4.77,-36.49,.131,.139,3.74)
 }
 box('#c8bfb3',0,.081,-37.22,16.59,.154,5.96,4)
 windowBay(0,1.99,36.39,9.78,3.54,6,0,true)
 bays(0,36.41,17.27,4,2,4.44,0,0,null,4.32)
 metal('#47575d',0,3.92,38.12,12.21,.29,4.22)
 sign('体育专业教育实验中心',0,4.19,40.39,9.47,1.17)
 for(let i=0;i<3;i++)box(stone,0,.106+i*.076,40.41-.58*i,12.75,.182+i*.134,.655,4)
 // The pool-side return is narrower than both service blocks. A bank
 // of louvers and two low eaves stop below the upper course of windows.
 for(let j=0;j<4;j++){
   const z=-11.81+j*7.58
   box('#617278',7.18,2.39,z,.371,2.33,3.53,7)
   for(let i=0;i<8;i++)metal('#a1aaa5',7.43,1.42+.284*i,z,.224,.133,3.671)
   metal('#b6b7a9',7.71,3.76,z,1.32,.223,4.05)
 }
 for(let s of [-1,1]){
   const z=s*28.48
   for(let k=0;k<3;k++)metal('#a3a294',s*7.13,14.41,z+(k-1)*3.18,.321,.331,2.83)
   metal('#80847c',s*6.46,13.71,.36,.19,.296,42.41)
   metal('#8b8a82',s*8.12,6.78,s*24.27,.213,13.28,.204)
 }
 solid(-10.17,-.34,4.23,8.92,.646)
 for(let j=0;j<9;j++)solid(-10.19,11.45+j*.891,4.29,.896,.711-.071*j)
 for(let j=0;j<3;j++)solid(0,40.41-.58*j,12.75,.58,.18+.134*j)
 complete()

 start('室外游泳池',548.4,1157)
 const poolDeck='#cecbbf'
 // A dry deck surrounds a recessed sheet of water. Leave the pool floor
 // collision-free so the existing swimming controller can cover it.
 for(let s of [-1,1]){
   box(poolDeck,s*15.43,.156,0,6.86,.312,50.15,4)
   box(poolDeck,0,.156,s*28.58,37.71,.312,7.14,4)
   box('#efebe1',s*12.21,.316,0,.444,.105,50.39,7)
   box('#efebe1',0,.316,s*25.2,24.84,.105,.417,7)
   metal('#687678',s*12.62,.331,0,.241,.059,50.49)
   metal('#687678',0,.331,s*25.59,24.89,.059,.221)
   for(let k=-5;k<=5;k++)metal(silver,s*12.584,.375,k*4.76,.252,.047,.076)
   // Side shelters in the PE department photograph have a translucent
   // curved polycarbonate skin and regularly spaced white supports.
   const bx=s*15.38
   for(let j=0;j<=10;j++){
     const z=-24.6+j*4.92
     for(let side of [-1,1]){
       metal(white,bx+side*1.77,2.335,z,.128,4.193,.139)
       metal('#78898a',bx+side*1.77,.532,z,.242,.453,.242)
       rod(white,[bx+side*1.77,3.64,z],[bx+side*.87,4.716,z],.089,true)
     }
   }
   const arcR=4.11,arc=.56
   for(let j=0;j<6;j++){
     const a=-arc+arc*(j+.5)/3,u=bx+arcR*Math.sin(a),v=4.48+arcR*(Math.cos(a)-Math.cos(arc))
     const w=2*arcR*Math.sin(arc/6)
     box('#67a4be',u,v,0,w+.018,.077,49.86,8,0,0,-a)
     for(let k=-5;k<=5;k++)metal('#d3e4e8',u,v+.041,k*4.92,w+.063,.107,.102,0,0,-a)
   }
   for(let side of [-1,1])metal(white,bx+side*2.19,4.43,0,.132,.194,50.16)
   solid(bx,0,4.41,49.86,5.21,4.39)
   // Starting platforms with footboard, pedestal and hand grip.
   for(let k=0;k<10;k++){
     const x=(k-4.5)*2.4
     metal('#f6f2df',x,.679,s*25.69,.47,.697,.556)
     metal('#c7d8d2',x,1.05,s*25.43,.892,.141,1.188,0,-s*.085)
     box('#65aeb4',x,1.143,s*25.43,.844,.071,1.13,7,0,-s*.085)
     metal('#bec7bd',x,.817,s*25.19,.751,.051,.078)
   }
   for(let k of [-1,1]){
     const z=k*18.71
     // Steel ladders curved over the pool coping.
     for(let t of [-1,1]){
       const q=z+t*.821
       const rail=[[11.75,.328],[11.75,1.02],[11.91,1.284],[12.26,1.35],[12.74,1.02],[12.86,.363]]
       for(let n=1;n<rail.length;n++)rod(silver,[s*rail[n-1][0],rail[n-1][1],q],[s*rail[n][0],rail[n][1],q],.049)
     }
     metal('#dae0dc',s*11.76,.458,z,.132,.081,1.62)
     // Four floodlight towers; each fixture has its own yoke and lens.
     const x=s*18.05,t=k*26.97
     post(silver,x,6.47,t,.094,12.36)
     post(iron,x,.95,t,.206,1.66)
     for(let j of [-1,1]){
       metal(iron,x,12.52+j*.34,t,1.36,.14,.137)
       for(let m of [-1,1]){
         metal('#425359',x+m*.35,12.76+j*.34,t,.56,.422,.434)
         metal('#e4e5ca',x+m*.35,12.71+j*.34,t-k*.242,.517,.343,.045,0,-k*.246)
       }
     }
   }
   for(let i=0;i<4;i++){
     const z=-13.82+i*9.16
     metal('#d6e5db',bx,.847,z,1.05,.152,5.2)
     metal('#97b1b3',bx+s*.47,1.086,z,.126,.695,5.18)
     for(let k of [-1,1])metal(iron,bx,.542,z+k*1.91,.781,.5,.151)
   }
   for(let j=-3;j<=3;j++){
     const x=j*5.08
     if(s<0&&j===0)continue
     box('#c3b7a7',x,1.69,s*31.97,5.05,3.37,.286)
     box('#8e877f',x,3.39,s*31.97,5.07,.188,.462,7)
     solid(x,s*31.97,5.05,.286,3.46)
   }
   for(let j=-3;j<=4;j++)box('#979184',(j-.5)*5.076,1.75,s*31.97,.226,3.53,.5,7)
   rails(s*18.12,-30.6,s*18.12,30.6,.309,1.43,3.2)
 }
 for(let j=-4;j<=4;j++)metal('#a4cbd0',j*2.4,.338,0,.034,.023,49.83)
 for(let n=0;n<44;n++){
   const x=(n-21.5)*.541
   box(n%2?'#d4e9dc':'#4995a5',x,.365,2.03,.51,.09,.113,7)
 }
 // Tile bands, a gated north access and narrow deck channels remain
 // visible at water level even without the browser's refraction shader.
 for(let s of [-1,1]){
   for(let j=0;j<24;j++){
     const z=(j-11.5)*2.06
     metal('#96a5a4',s*12.97,.358,z,.229,.058,1.974)
     metal('#c6cfc9',s*13.06,.396,z,.058,.046,1.913)
   }
   for(let j=0;j<=10;j++){
     const z=-24.6+4.92*j
     box('#4f8699',s*15.38,4.24,z,3.77,.146,.147,7)
     for(let f of [-1,1])metal('#a8b6be',s*15.38+f*1.77,1.18,z,.173,.169,.191)
   }
   metal('#6f818a',s*2.48,1.89,-31.98,.253,3.78,.285)
   metal('#6c8a92',s*2.48,3.61,-31.16,.215,.281,3.44)
   box('#bead98',s*10.19,1.78,31.81,8.8,2.25,.129)
   for(let j=0;j<8;j++)metal('#8c8f84',s*(6.29+j*1.13),1.78,31.71,.074,2.24,.079)
 }
 metal('#5a7f8b',0,3.72,-31.55,6.48,.216,3.04)
 sign('室外游泳池',0,3.66,-33.136,5.79,.858,pi)
 // Analytic refraction reveals lane markings and tile seams beneath
 // moving ripples. No screen capture, panorama or external texture.
 const poolMat=new T.ShaderMaterial({
   uniforms:{seconds:{value:0},mist:{value:new T.Color('#bbd7e8')}},
   vertexShader:`varying vec3 poolWorld;
     void main(){poolWorld=(modelMatrix*vec4(position,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(poolWorld,1.);}`,
   fragmentShader:`
    varying vec3 poolWorld;
    uniform float seconds;
    uniform vec3 mist; uniform samplerCube campusProbe; uniform float probeWeight;
    void main(){
      vec2 q=poolWorld.xz-vec2(548.4,1157.);
      vec3 view=normalize(cameraPosition-poolWorld);
      float d=length(cameraPosition-poolWorld);
      float t=seconds;
      vec2 r=vec2(sin(q.x*4.1+q.y*2.9+t*.86)+cos(q.y*6.6-q.x*3.2-t*1.2),
                  sin(q.y*4.1-q.x*2.5+t*1.5)+cos(q.x*7.3+q.y*4.2+t*.73));
      r+=.34*sin(q.yx*18.+r*2.6+t);
      vec3 n=normalize(vec3(r.x*.039,1.,r.y*.041));
      vec3 ray=refract(-view,n,.751);
      vec2 floorUV=q+ray.xz*1.47/max(.52,-ray.y);
      float seam=abs(fract(floorUV.x/2.4)-.5)*2.4;
      float edge=abs(abs(floorUV.y)-23.);
      float aa=clamp(fwidth(floorUV.x)*.63,.025,.16);
      float lane=1.-smoothstep(.091,.091+aa,seam);
      float bar=(1.-smoothstep(.45,.45+aa,seam))*(1.-smoothstep(.11,.22,edge));
      lane=max(bar,lane*(1.-smoothstep(22.82,23.27,abs(floorUV.y))));
      vec2 grout=abs(fract(floorUV*3.)-.5);
      float tile=smoothstep(.451,.495,max(grout.x,grout.y))*(1.-smoothstep(10.,33.,d));
      float light=pow(max(0.,1.-abs(sin(q.x*6.3+r.y*2.)+.8*cos(q.y*5.9+r.x*1.8))),5.);
      float shade=1.-.38*smoothstep(9.,11.72,abs(q.x));
      float sun=clamp(mist.g*1.72,.19,1.);
      vec3 ocean=mix(vec3(.095,.68,.69),vec3(.017,.155,.258),lane);
      ocean*=shade*(.915-.11*tile+.21*light+.083*r.y);
      float fr=pow(1.-clamp(dot(n,view),0.,1.),3.);
      vec3 sky=mix(vec3(.125,.31,.42),vec3(.57,.79,.91),.47+r.x*.18);
      vec3 c=mix(ocean,sky,fr*.692+.064)*sun;
      if(probeWeight>.5&&d<125.){
        vec3 worldReflection=reflect(-view,normalize(vec3(r.x*.071,1.,r.y*.078)));
        vec3 local=textureCube(campusProbe,worldReflection).rgb;
        c=mix(c,local*vec3(.74,.938,.99),(.1+.45*fr)*(1.-smoothstep(66.,125.,d)));
      }
      c+=vec3(.72,.88,.92)*pow(max(dot(reflect(-view,n),normalize(vec3(.56,.84,.35))),0.),72.)*sun;
      c=mix(c,mist,smoothstep(135.,1150.,d));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 })
 const surface=new T.Mesh(new T.PlaneGeometry(24.05,50.06).rotateX(-pi/2),poolMat)
 surface.name='室外泳池 · 水面';surface.position.y=.32
 surface.onBeforeRender=()=>{
   poolMat.uniforms.seconds.value=(performance.now()*.001)%628.31853
   if(scene.fog)poolMat.uniforms.mist.value.copy(scene.fog.color)
 }
 group.add(surface);complete()
 north22(root)
 tex.needsUpdate=true
}
