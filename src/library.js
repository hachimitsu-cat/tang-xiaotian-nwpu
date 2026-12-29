import * as T from 'three'
import figure from './statue-mesh.json'
import parts from './library-mesh.json'

import {addStudioModel} from './studio.js'
export function library(scene,wall){
 const group=new T.Group();group.name='图书馆与启真楼';scene.add(group)
 addStudioModel(group,parts,.01,[1128,0,1176])
 const X=1128,Z=1176,A=105,B=96,base=10.2,start=X-A,end=X+A
 const cap=x=>Math.min(61.94,20.84+(x-start)*.197)
 const arc=(a,r=0)=>[X+(A+r)*Math.sin(a),Z-(B+r)*Math.cos(a)]
 const lowerH=25.25,b1=9.68,theta=1.398,rad=131
 const west=(a,r=0)=>[1125-(111+r)*Math.cos(a),Z+(rad+r)*Math.sin(a)]
 const D=west(theta),J=[1086,Z],runLength=D[1]-Z,drift=(D[0]-J[0])/runLength
 const east=(z,r=0)=>[J[0]+drift*(z-Z)+r,z],roll=Math.atan(drift)
 // Free passage below the north wall, the return facade and both canopies.
 for(let i=0;i<140;i+=4)wall(...arc((i/140-.5)*Math.PI,-1.7),1.29,1.29,base)
 for(let i=0;i<=17;i++)wall(1030+i*11.48,Z-.95,1.39,1.55,base)
 for(let x of [1119,1141])wall(x,Z+5.281,.39,.39,6.1)
 wall(end,Z,1.49,1.49,96.4)
 for(let i=0;i<64;i++){
    const w=2*A/64,x=start+(i+.5)*w,dep=B*Math.sqrt(1-((x-X)/A)**2)
    if(dep>9.4)wall(x,Z-dep/2-.82,w,dep-9.4,cap(x)+.394)
    wall(x,Z-dep/2,w,dep,cap(x)+.394,base-.55)
 }
 for(let i=0;i<62;i+=4)wall(...west(theta*i/62,-1.37),1.31,1.41,b1)
 for(let i=2;i<54;i+=5)wall(...east(Z+runLength*i/54,-.837),1.41,1.41,b1)
 for(let i=0;i<39;i++){
    const delta=runLength/39,z=Z+(i+.5)*delta,xL=1125-111*Math.sqrt(1-((z-Z)/rad)**2),xR=east(z)[0]
    const w=xR-xL
    if(w>10.4)wall((xL+xR)*.5-.6,z,w-10,delta,lowerH+.29)
    wall((xL+xR)*.5,z,w,delta,lowerH+.29,b1-.5)
 }
 const rise=z=>.087+1.415*Math.sin(Math.PI*Math.max(0,Math.min(1,(z-1170)/134)))**.845
 const limit=z=>[east(z)[0]-.5,1095+141*Math.sqrt(Math.max(0,1-((z-1174)/131)**2))]
 for(let i=0;i<67;i++){
    const z=1172+i*2,[a,b]=limit(z)
    wall((a+b)*.5,z,b-a,2,rise(z),0,true)
 }
 for(let i=0;i<18;i++)wall(1227+i+.5,1216.5,1,33,.921-.786*Math.min(1,(i+.5)/18),0,true)
 for(let z of [1182,1265])for(let i=0;i<(z===1182?24:32);i+=2){
   const a=z+i+1;wall(...east(a,6.7),1.36,2,rise(a)+2.22)
 }
 for(let i=0;i<14;i++){
    const z=1211+i*2,w=2*Math.sqrt(Math.max(0,13.7**2-(z-1224)**2))
    if(w>.1)wall(1154,z,w,2,rise(1224)+10.18)
 }
 let seed=2607
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const frames=[],d=new T.Object3D()
 function block(c,x,y,z,w,h,b,yaw=0,angle=0,roll=0){
    d.position.set(x,y,z);d.rotation.set(roll,yaw,angle,'YXZ');d.scale.set(w,h,b)
    d.updateMatrix();frames.push([d.matrix.clone(),new T.Color(c)])
 }

  function plaque(name,x,y,z,w,h,a=0) {
    const c=document.createElement('canvas')
    c.width=1440;c.height=148
    const g=c.getContext('2d')
    g.fillStyle='#e4e3dc';g.font='bold 113px Microsoft YaHei';g.textAlign='center';g.textBaseline='middle'
    g.fillText(name,720,74)
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
    const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true}))
    sign.position.set(x,y,z);sign.rotation.y=a;group.add(sign)
  }
  plaque('西 北 工 业 大 学   图 书 馆',X+2,7.117,Z+6.267,21.77,1.54)
  const ex=east(1230)[0]
  plaque('启   真   楼',ex+4.955,7.064,1230,15.86,1.84,Math.PI/2+roll)
  // Fine lamps, ornamental planting and slender deciduous trees beside the
  // entrance remain below the views of the upper facade.
  const buds=[]
  for(let row of [0,1])for(let x of [1138,1147,1156,1165,1174,1183,1192,1201,1210]){
    const z=1192+row*13.1+rand()*.72,hh=rise(z),len=8.15+rand()*4.7
    block('#65544a',x,hh+len*.44,z,.252,len*.882,.237)
    block('#babab1',x,hh+1.131,z,.269,2.265,.26)
    for(let j=0;j<4;j++){
      const a=j*1.571+.45,dir=Math.sin(a)
      block('#6c6855',x+dir*.75,hh+len*.68,z+Math.cos(a)*.75,.104,len*.445,.114,a,0,.384)
    }
    for(let i=0;i<21;i++){
      const a=Math.PI*i*.382,r=rand()*1.78
      d.position.set(x+r*Math.cos(a),hh+len*(.49+rand()*.47),z+r*Math.sin(a))
      d.rotation.set((rand()-.5)*1.8,a,(rand()-.5)*1.14)
      d.scale.set(1.67+rand()*1.2,2.12+rand()*1.32,1)
      d.updateMatrix()
      buds.push([d.matrix.clone(),new T.Color(((x%3===0)?'#987b2c':i%2?'#c9a029':'#a48325')).multiplyScalar(1+rand()*.46)])
    }
  }
  const canvas=document.createElement('canvas');canvas.width=canvas.height=192
  const a=canvas.getContext('2d')
  for(let i=0;i<226;i++){
    const q=rand()*Math.PI*2,r=Math.sqrt(rand())*87
    a.fillStyle='rgb('+[255,255,242].map(v=>Math.floor(v*(.56+rand()*.44))).join(',')+')'
    a.beginPath();a.ellipse(96+r*Math.sin(q),96+r*Math.cos(q),3.4,5.9,q,0,Math.PI*2);a.fill()
  }
  const leaves=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshLambertMaterial({map:new T.CanvasTexture(canvas),alphaTest:.43,side:T.DoubleSide}),buds.length)
  buds.forEach(([m,c],i)=>{leaves.setMatrixAt(i,m);leaves.setColorAt(i,c)})
  leaves.castShadow=true;group.add(leaves)
  for(const x of [1094,1110,1144,1166,1183,1203,1220]){
    const z=1185,h=rise(z)
    block('#485357',x,h+1.47,z,.128,2.985,.128)
    block('#e9eae1',x,h+3.26,z,.377,.681,.377)
    block('#5e6a67',x,h+3.59,z,.438,.093,.438)
  }
  const structure=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0xffffff}),frames.length)
  frames.forEach(([m,c],i)=>{structure.setMatrixAt(i,m);structure.setColorAt(i,c)})
  structure.castShadow=structure.receiveShadow=true
  group.add(structure)
  const x=1116,z=1196,y=rise(z)
  wall(x,z,3.03,3.03,y+8.2)
  // This static version is authored separately in Blender. Its raised thumb
  // and tucked helmet follow the supplied campus statue photograph.
  const sculpture=new T.Group()
  addStudioModel(sculpture,figure,.0002,[0,0,0],true)
  sculpture.position.set(x,y+1.026,z)
  sculpture.rotation.y=1.27
  sculpture.scale.setScalar(1.32)
  const lod=new T.LOD()
  lod.addLevel(sculpture,0);lod.addLevel(new T.Group(),206)
  lod.position.copy(sculpture.position);sculpture.position.set(0,0,0);group.add(lod)
  return group
}
