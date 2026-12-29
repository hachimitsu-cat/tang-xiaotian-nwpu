import * as T from 'three'
import {water,roads,blocks,grounds} from './plan.js'
import {foliageLevel,groundView} from './trees.js'

// One byte per square metre. The low bits identify planted ground or a bank,
// the high bits record the tree dropping its leaves over the cell.
const W=1536,H=3072,TAU=2*Math.PI
const BANK=1,PATH=2
function mapCover(ground,trees){
 const patch=document.createElement('canvas')
 patch.width=W;patch.height=H
 const a=patch.getContext('2d',{willReadFrequently:true})
 a.drawImage(ground,0,0,W,H)
 a.translate(-240,0);a.lineCap=a.lineJoin='round'
 const rect=(x,z,w,d,c='#000')=>{a.fillStyle=c;a.fillRect(x,z,w,d)}
 const trace=(ps,closed=false)=>{
  a.beginPath()
  for(let i=0;i<ps.length;i+=2)a.lineTo(ps[i],ps[i+1])
  if(closed)a.closePath()
 }
 // Cover only the land side of the bank. The setbacks match lakes.js.
 for(const ps of water){
   trace(ps,true);a.strokeStyle='#0000ff';a.lineWidth=4.4;a.stroke()
 }
 for(const ps of water){
   trace(ps,true);a.fillStyle=a.strokeStyle='#000';a.lineWidth=.95;a.fill();a.stroke()
 }
 for(const {x,z,w,d} of blocks)rect(x-w/2-7,z-d/2-7,w+14,d+14)
 for(const {x,z,w,d} of grounds)rect(x-w/2,z-d/2,w,d)
 for(const {ps,w} of roads){
   trace(ps);a.lineWidth=w+(w>=20?9.8:w>=9?7.3:5.6);a.stroke()
 }
 for(const [x,z,r] of [[822,2224,34],[1192,1942,52]]){
   a.beginPath();a.arc(x,z,r,0,TAU);a.fill()
 }
 // Custom architectural meshes extend beyond their plan footprints.
 for(const box of [
  [980,1192,312,47],[1291,1163,330,108],[801,2451,359,199],[1008,2676,92,92],
  [517,2364,82,125],[378,2548,374,92],[625,2826,75,96],[650,2703,78,85],[1380,703,65,92],[1440,765,151,74],[848,549,150,105],[713,532,103,112],[1190,556,175,114],[539,1737,119,108],[1103,697,181,157],[735,679,183,135],[653,204,136,98],[577,1106,117,99],[1421,845,202,112],[1448,1420,125,104],[1470,440,143,243],
  [885,870,113,107],[1027,1078,208,118],[1102,1190,118,134],
  [1156,1319,71,108],[1480,1189,84,63],[1598,1139,11,162],
  [1667,518,48,1403],[1609,1158,59,124]
 ])rect(...box)
 a.save();a.translate(1136,1879);a.rotate(-Math.PI/4)
 rect(-23,-18,46,60);a.restore()
 // The eastern lawns are painted in the ground shader, not the plan.
 const grass='#9fc865'
 rect(1314,1193,166,54,grass)
 for(const x of [1325,1356,1438,1463])rect(x-3.3,1192,6.6,56)
 rect(1389,1201,33,38)
 for(const s of [-1,1]){
   rect(1387,1220+s*23.5-5,41,10)
   rect(1565,1220+s*23.5-5,6,10,grass)
   rect(1573,1220+s*23.5-5,22,10,grass)
   rect(1603,1220+s*27-24,2,48,grass)
 }
 const px=a.getImageData(0,0,W,H).data,mask=new Uint8Array(W*H)
 for(let i=0,j=0;i<px.length;i+=4,j++){
   const r=px[i],g=px[i+1],b=px[i+2]
   if(b>211&&r<25&&g<25)mask[j]=BANK
   else if(g>r*1.16&&g>b*1.43&&r>g*.57&&g>60)mask[j]=Math.min(31,Math.max(8,g>>3))
   else if(r>=163&&g>150&&b>116&&r>=g&&r-b<63)mask[j]=PATH
 }
 patch.width=patch.height=1
 for(const tree of trees){
   if(tree.style===3||tree.h<7)continue
   const x=Math.floor(tree.x-240),z=Math.floor(tree.z),r=Math.min(12,Math.ceil(tree.h*.42))
   if(x<r||z<r||x+r>=W||z+r>=H)continue
   const kind=(tree.style+1)<<5
   for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    if(i*i+j*j>r*r)continue
    const k=(z+j)*W+x+i
    if(mask[k])mask[k]|=kind
   }
 }
 return mask
}

let seed=11981
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function shape(type){
 const pos=[],col=[],normal=[],index=[]
 const v=(x,y,z,c,f=1,nx=0,nz=0)=>{
  pos.push(x,y,z);col.push(c.r*f,c.g*f,c.b*f);normal.push(nx,1,nz);return pos.length/3-1
 }
 // Tapered curving blades with shaded lower sheaths.
 function blade(x,z,a,w,h,bend,color){
  const s=Math.sin(a),c=Math.cos(a),C=new T.Color(color)
  const y=type==='reed'?.023:-.008
  const k=v(x-c*w,y,z+s*w,C,.17)
  v(x+c*w,y,z-s*w,C,.29)
  const m=bend*.29
  v(x-c*w*.69+s*m,h*.64,z+s*w*.69+c*m,C,.77,-s*.43,-c*.43)
  v(x+c*w*.69+s*m,h*.64,z-s*w*.69+c*m,C,1.06,s*.34,c*.34)
  v(x+s*bend,h,z+c*bend,C,1.22,s*.42,c*.42)
  index.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)
 }
 function leaf(x,y,z,a,w,h,d,c){
   const s=Math.sin(a),r=Math.cos(a),C=new T.Color(c)
   const k=v(x,y,z,C,.43)
   v(x+r*w+s*d*.38,y+h*.72,z-s*w+r*d*.38,C,.83,s*.45,r*.45)
   v(x-r*w+s*d*.38,y+h*.75,z+s*w+r*d*.38,C,.66,-s*.33,-r*.33)
   v(x+s*d*.45,y+h,z+r*d*.45,C,1.25)
   v(x+s*d,y+h*.48,z+r*d,C,1.09)
   index.push(k,k+1,k+3,k,k+3,k+2,k+3,k+1,k+4,k+3,k+4,k+2)
 }
 if(type==='grass'){
   for(let i=0;i<8;i++){
    const a=i*2.39,d=.2*Math.sqrt(rnd())
    blade(d*Math.sin(a),d*Math.cos(a),a+rnd()-.5,.005+rnd()*.007,.074+rnd()*.112,.03+rnd()*.11,
      ['#678438','#8d9a45','#779736','#a2a952','#778e3e'][i%5])
   }
 }else if(type==='sward'){
   // Independent, finer shoots instead of flat cards at eye level.
   for(let i=0;i<35;i++){
     const a=rnd()*TAU,s=Math.sin(a),c=Math.cos(a),w=.006+rnd()*.009
     const x=rnd()*.82-.41,z=rnd()*.82-.41,h=.051+rnd()*.097,bend=.018+rnd()*.076
     const C=new T.Color([0x93a94d,0x789335,0x879740,0x9fab47][i%4])
     const k=v(x-c*w,-.009,z+s*w,C,.3)
     v(x+c*w,-.009,z-s*w,C,.37)
     v(x+s*bend,h,z+c*bend,C,1.3,s*.37,c*.37)
     index.push(k,k+1,k+2)
   }
 }else if(type==='cover'||type==='bloom'){
   for(let i=0;i<10;i++)leaf(0,.008,0,i*2.39,.026+rnd()*.029,.073+rnd()*.087,.16+rnd()*.118,i%2?'#729345':'#90a342')
   if(type==='bloom')for(let i=0;i<3;i++){
     const x=rnd()*.24-.12,z=rnd()*.24-.12,h=.167+rnd()*.13
     blade(x,z,rnd()*TAU,.008,h,.006,'#698031')
     for(let k=0;k<6;k++)leaf(x,h,z,k*TAU/6,.014,.018,.039,0xfff7dd)
     leaf(x-.012,h+.013,z,Math.PI/2,.015,.01,.026,0xffc629)
   }
 }else if(type==='reed'){
   for(let i=0;i<29;i++){
     const a=i*2.39,d=.32*Math.sqrt(rnd())
     blade(d*Math.sin(a),d*Math.cos(a),a+.6*rnd(),.013+.023*rnd(),.49+rnd()*.71,.08+.42*rnd(),
       ['#63792d','#7e9634','#a5a34d','#9a8e44'][i%4])
   }
   for(let j=0;j<4;j++){
     const a=j*2.39,x=.2*Math.sin(a),z=.2*Math.cos(a),h=.9+rnd()*.43
     for(let k=0;k<2;k++){
       const angle=a+k*Math.PI/2,dx=Math.cos(angle),dz=Math.sin(angle),C=new T.Color('#89754b')
       const q=v(x-dx*.01,0,z-dz*.01,C,.37)
       v(x+dx*.01,0,z+dz*.01,C,.39)
       v(x-dx*.005,h,z-dz*.005,C,1.1)
       v(x+dx*.005,h,z+dz*.005,C,1.13)
       index.push(q,q+1,q+2,q+1,q+3,q+2)
       const B=new T.Color('#c1a668')
       for(let l=0;l<13;l++){
         const y=h+l*.018,w=.054*(1-l*.051)*(.7+((l*79)%13)/30)
         const b=v(x,y-.016,z,B,.64)
         v(x+dx*w,y+.059,z+dz*w,B,1.02)
         v(x-dx*w,y+.059,z-dz*w,B,.93)
         index.push(b,b+1,b+2)
       }
     }
   }
 }else leaf(0,.008,0,0,.053,.03,.179,0xffffff)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 g.setIndex(index)
 return g
}

// The same stone grain is sampled by the flat sediment and the boulders.
function sediment(){
 const N=256,px=new Uint8Array(N*N*4)
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   const x=(j-128)/128,z=(i-128)/128,r=Math.hypot(x,z),k=4*(N*i+j)
   const v=171+12*Math.sin(x*29+z*7)+9*Math.cos(z*36-x*16)+19*Math.cos(5*x+4*z)+69*(rnd()-.5)
   px[k]=v;px[k+1]=v*.97;px[k+2]=v*.904
   px[k+3]=Math.max(0,Math.min(255,(.94+.046*Math.sin(x*17+z*13)-r)*1350+255*(rnd()-.51)))
 }
 const t=new T.DataTexture(px,N,N)
 t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true
 return t
}

const clock={value:0},M=new T.Matrix4(),C=new T.Color()
const clip=groundView(),grassScale={value:1}
let soil,field,layers,lastX,lastY,lastZ,grain
function layer(scene,type,n,radius,wind){
 const rock=type==='stone',bank=type==='bank'
 const geo=rock?new T.IcosahedronGeometry(1,2):bank?new T.PlaneGeometry(2,2).rotateX(-Math.PI/2):shape(type)
 if(rock){
   const p=geo.attributes.position
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
     const r=1+.116*Math.sin(6*x+6*y+3*z)
     p.setXYZ(i,r*x,Math.min(.67+.09*z+.02*x,y*r),z*r)
   }
   geo.computeVertexNormals()
   const normal=geo.attributes.normal
   for(let i=0;i<p.count;i++)normal.setXYZ(i,normal.getX(i)+p.getX(i)*1.9,normal.getY(i)+p.getY(i)*1.9,normal.getZ(i)+p.getZ(i)*1.9)
   geo.normalizeNormals()
 }
 const mat=new T.MeshLambertMaterial({vertexColors:!rock&&!bank,side:rock||bank?T.FrontSide:T.DoubleSide})
 if(rock||bank)mat.map=grain
 if(bank)mat.alphaTest=.33
 mat.customProgramCacheKey=()=>type
 mat.onBeforeCompile=shader=>{
   shader.uniforms.breezeTime=clock
   const lawn=type==='grass'||type==='sward'
   if(lawn)shader.uniforms.grassScale=grassScale
   shader.vertexShader=(lawn?'uniform float grassScale;\n':'')+'uniform float breezeTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 root=instanceMatrix[3].xyz;
   float range=distance(root,cameraPosition)${lawn?'/grassScale':''};
   float blend=1.-smoothstep(${(radius*.63).toFixed(1)},${radius.toFixed(1)},range);
   ${wind?`
   float gust=sin(dot(root.xz,vec2(.52,.32))+breezeTime*1.67);
   float flutter=sin(dot(root.xz,vec2(2.37,1.49))+breezeTime*3.98);
   float flex=max(0.,position.y)*${wind.toFixed(3)}*(gust+.3*flutter);
   transformed.xz+=vec2(dot(instanceMatrix[0].xz,vec2(1.,.38)),dot(instanceMatrix[2].xz,vec2(1.,.38)))*flex;
   `:''}
   transformed*=blend;
   `)
   // Both sides of a narrow grass blade receive light from the sky.
   if(!rock&&!bank)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
 }
 const o=new T.InstancedMesh(geo,mat,n)
 o.name='近地植被 / '+type
 o.userData.fadeDistance=radius
 o.receiveShadow=true;o.frustumCulled=false;o.count=0
 o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 o.setColorAt(0,C);o.instanceColor.setUsage(T.DynamicDrawUsage)
 scene.add(o);return o
}
function put(o,x,z,size,tone,brightness=1){
 const i=o.count
 if(i>=o.instanceMatrix.count)return
 const rock=o===field.stone
 const h=size*(rock?.32+.47*rnd():.77+.42*rnd()),d=size*(.65+rnd()*.62)
 const angle=TAU*rnd(),c=Math.cos(angle),s=Math.sin(angle)
 const y=rock?.025:o===field.bank?.012+.021*rnd():0
 M.set(size*c,0,d*s,x,0,h,0,y,-size*s,0,d*c,z,0,0,0,1)
 o.setMatrixAt(i,M)
 o.setColorAt(i,C.set(tone).multiplyScalar(brightness))
 o.count++
}
export function initVerge(scene,ground,trees){
 soil=mapCover(ground,trees)
 grain=sediment()
 field={
   grass:layer(scene,'grass',6200,16,.17),
   sward:layer(scene,'sward',3100,12,.13),
   cover:layer(scene,'cover',730,29,.1),
   bloom:layer(scene,'bloom',115,28,.084),
   litter:layer(scene,'litter',1750,21,0),
   reed:layer(scene,'reed',510,52,.092),
   bank:layer(scene,'bank',760,64,0),
   stone:layer(scene,'stone',670,64,0)
 }
 layers=Object.values(field)
 lastX=lastY=lastZ=Infinity
}
const litter=[0x917246,0xb39a46,0x95643d,0xbb7336,0x89903a,0xa09661]
const stone=[0xbdb5a6,0xe2dbd1,0x9e9a87,0xe7dad6,0xbeb7af]
export function updateVerge(p,cam,t,daylight){
 clock.value=t
 const {x:X,y:Y,z:Z}=cam.position,q=foliageLevel(cam)
 grassScale.value=[.67,.84,1][q]
 for(const layer of layers){
   const scale=layer===field.grass||layer===field.sward?grassScale.value:1
   layer.visible=Y<layer.userData.fadeDistance*scale+.1
 }
 if(Y>=64||!clip.refresh(cam,q)&&Math.abs(X-lastX)<2.6&&Math.abs(Z-lastZ)<2.6&&(q===2||Math.abs(Y-lastY)<2.6))return
 lastX=X;lastY=Y;lastZ=Z
 for(const layer of layers)layer.count=0
 const blades=(16*grassScale.value+4)**2,shoots=(12*grassScale.value+4)**2
 // Build a small stable neighbourhood. Each cell has its own seed so moving
 // the window or jumping between landmarks never re-rolls the vegetation.
 for(let z=Math.max(0,Math.floor(Z-68));z<Math.min(H,Z+68);z++){
   for(let x=Math.max(240,Math.floor(X-68));x<Math.min(240+W,X+68);x++){
     const key=z*W+x-240,cell=soil[key],surface=cell&31
     if(!surface)continue
     const d=(X-x-.5)**2+(Z-z-.5)**2
     if(d>(surface===BANK?68**2:33**2))continue
     // Reeds and stones must remain on both sides for lake reflections.
     // Lawn cells can be skipped before their deterministic scatter pass.
     if(surface!==BANK&&clip.outside(x+.5-X,-Y,z+.5-Z))continue
     seed=Math.imul(key^0x7fa43f1,0x9e3779b9)
     seed=Math.imul(seed^(seed>>>15),0x85ebca6b)
     const cover=.49+.23*Math.sin(x*.56+z*.29)+.23*Math.cos(x*.45-z*.379)
     if(surface===BANK){
       put(field.bank,x+.49,z+.49,1.17+.25*rnd(),0xb2b09a,.82+.32*rnd())
       if(d<56**2&&rnd()<.11+cover*.81){
         const scale=.49+.62*rnd()
         put(field.reed,x+.16+.66*rnd(),z+.16+.66*rnd(),scale,0xffffff,.69+.36*rnd())
       }
       if(rnd()<.74)put(field.stone,x+rnd(),z+rnd(),.135+.45*rnd(),stone[Math.floor(rnd()*stone.length)])
       continue
     }
     const tree=cell>>>5
     if(tree&&d<25**2){
       const count=tree===3?4:2
       for(let j=0;j<count;j++)if(rnd()<(surface===PATH?.34:.6)){
         const tone=tree===2&&rnd()>.45?0xe8b4ad:litter[Math.floor(rnd()*litter.length)]
         put(field.litter,x+rnd(),z+rnd(),.68+rnd()*.73,tone,.8+rnd()*.48)
       }
     }
     if(surface===PATH)continue
     const shade=Math.min(1,surface/26),lush=cover+(.5-rnd())*.24
     if(lush>.52&&rnd()<.69){
       const bloom=lush>.77&&rnd()<.19
       put(bloom?field.bloom:field.cover,x+rnd(),z+rnd(),.44+.87*rnd(),0xffffff,shade*(.71+.36*rnd()))
     }
     if(d<shoots){
       const count=2+Math.floor(cover*2.6)
       for(let j=0;j<count;j++)put(field.sward,x+rnd(),z+rnd(),.7+.38*rnd(),0xffffff,shade*(.69+.39*rnd()))
     }
     if(d>=blades)continue
     seed=Math.imul(key,0xaef12f61)
     const num=2+Math.floor(cover*4.9+rnd())
     for(let i=0;i<num;i++){
       const scale=.51+cover*.51+rnd()*.45
       put(field.grass,x+rnd(),z+rnd(),scale,rnd()<.047?0xffcd74:0xffffff,shade*(.61+.59*rnd()))
     }
   }
 }
 for(const layer of layers){
   if(!layer.count)continue
   for(const attribute of [layer.instanceMatrix,layer.instanceColor]){
     attribute.clearUpdateRanges();attribute.addUpdateRange(0,layer.count*attribute.itemSize);attribute.needsUpdate=true
   }
 }
}
