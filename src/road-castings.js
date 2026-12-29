import * as T from 'three'
import {textures} from './surfaces.js'

// Hardware is instanced from the same stations as the painted fallback LOD.
// Local X runs along the street, local Z across it.
const tau=2*Math.PI,bins=Array.from({length:6},()=>[]),batches=[]
const last=new T.Vector3(1e4,1e4,1e4),dummy=new T.Object3D()
function place(k,x,h,z,angle,s=1){
 dummy.position.set(x,h,z);dummy.rotation.y=angle;dummy.scale.setScalar(s);dummy.updateMatrix()
 bins[k].push({x,z,m:dummy.matrix.clone()})
}
export function hardware(type,e,t,p,y){
 let [x,z]=e.at(t,p),a=-Math.atan2(e.dz,e.dx)
 if(type===5){
   place(0,x,y+.0007,z,a)
   place(3,x,y+.043,z,a)
 }else if(type===6){
   place(1,x,y+.001,z,a)
 }else if(type===3){
   for(let k=-4;k<=4;k++)place(5,x+e.dx*k*.463,y+.003,z+e.dz*k*.463,a)
 }
}
export function tactile(e,start,end,p){
 let a=-Math.atan2(e.dz,e.dx)
 for(let k=start+.232;k<end-.224;k+=.463){
    const [x,z]=e.at(k,p)
    place(2,x,.196,z,a)
 }
}
export function curbScatter(e,start,end,p){
 let r=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
 let s=(Math.abs(e.x*4571+e.z*1279+p*943)+start*31187)|0
 for(let t=start+2+r()*3;t<end-1;t+=3.7+r()*6.6){
    const n=4+Math.floor(r()*9)
    for(let i=0;i<n;i++){
      let [x,z]=e.at(t+(r()-.5)*1.76,p-Math.sign(p)*(.053+.61*r()**2))
      place(4,x,.054+r()*.003,z,tau*r(),.55+r()*.93)
    }
 }
}
function model(k){
 const pos=[],col=[],nor=[],c=new T.Color(),v=new T.Vector3()
 function use(geo,color){
   let p=geo.attributes.position,n=geo.attributes.normal
   c.set(color)
   for(let j=0;j<(geo.index?.count||p.count);j++){
      const i=geo.index?geo.index.getX(j):j
      pos.push(p.getX(i),p.getY(i),p.getZ(i))
      nor.push(n.getX(i),n.getY(i),n.getZ(i))
      col.push(c.r,c.g,c.b)
   }
   geo.dispose()
 }
 const box=(x,y,z,w,h,d,color,angle=0)=>use(new T.BoxGeometry(w,h,d).rotateY(angle).translate(x,y,z),color)
 const disc=(x,y,z,r,h,color,segments=12)=>use(new T.CylinderGeometry(r,r,h,segments).translate(x,y,z),color)
 const ring=(r,h,thick,color)=>use(new T.TorusGeometry(r,thick,6,60).rotateX(Math.PI/2).translate(0,h,0),color)
 const iron='#5b564d',lip='#938678',soot='#201f1d'
 if(k===0){
   box(0,.002,0,1.333,.004,.795,'#131617')
   for(let i of [-1,1]){
     box(i*.619,.015,0,.091,.032,.784,iron)
     box(0,.015,i*.354,1.22,.032,.076,'#635b51')
     box(0,.031,i*.381,1.319,.009,.012,lip)
     box(i*.661,.031,0,.009,.009,.762,lip)
     for(let j of [-1,1]){
       disc(i*.611,.034,.339*j,.035,.009,soot)
       disc(i*.611,.038,.339*j,.023,.008,'#958a74',6)
     }
   }
   box(0,.021,0,1.15,.027,.061,iron)
   for(let i=-6;i<=6;i++){
     box(i*.088,.018,0,.041,.032,.637,'#625749')
     box(i*.088-.016,.034,0,.007,.004,.638,'#988571')
     for(let dir of [-1,1])box(i*.088,.028,dir*.268,.049,.014,.078,'#695e50')
   }
 }else if(k===1){
   disc(0,.003,0,.735,.006,'#302c27',64)
   disc(0,.008,0,.704,.01,iron,64)
   disc(0,.016,0,.645,.008,'#383735',64)
   disc(0,.02,0,.613,.008,'#524c45',64)
   for(const r of [.679,.63,.594,.239,.206])ring(r,.024,.008,'#817565')
   for(let i=0;i<6;i++){
      let a=i*tau/6,x=Math.cos(a)*.669,z=Math.sin(a)*.669
      disc(x,.024,z,.039,.007,soot)
      disc(x,.027,z,.024,.012,lip,6)
   }
   for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
      const x=i*.085+(j%2)*.0425,z=j*.085,r=Math.hypot(x,z)
      if(r<.266||r>.552)continue
      box(x,.029,z,.068,.011,.019,'#797169',(i%2?.73:-.73))
   }
   for(let d of [-1,1]){
      box(.491*d,.037,0,.074,.014,.126,soot)
      box(.491*d,.042,0,.079,.016,.029,iron)
   }
   // Raised 雨 on the centre medallion.
   for(let [x,z,w,d]of [[0,-.129,.215,.015],[0,-.003,.016,.247],[0,-.062,.206,.016],[-.101,.027,.015,.19],[.101,.027,.015,.19],[.084,.118,.046,.014]])
       box(x,.031,z,w,.015,d,'#ac9c83')
   for(let x of [-.052,.052])for(let z of [-.018,.042])box(x,.031,z,.041,.013,.016,'#ac9c83',-.4)
 }else if(k===2){
    for(let j=-1;j<=1;j++){
      let z=j*.143
      box(0,.007,z,.36,.014,.061,'#a88446')
      box(0,.017,z,.349,.011,.047,'#cba553')
      for(let i of [-1,1])disc(i*.173,.009,z,.026,.018,'#b4914e',8)
    }
 }else if(k===3||k===4){
   const addLeaf=(x,z,a,w,color)=>{
     const cos=Math.cos(a),sin=Math.sin(a)
     const leaf=new T.BufferGeometry()
     function P(i,j,h){return [x+w*(i*cos+j*sin),w*h,z+w*(-i*sin+j*cos)]}
     const a0=P(-.49,0,.01),b=P(-.11,-.198,.034),b2=P(.247,-.144,.078),t=P(.516,0,.114)
     const d=P(-.13,.193,.061),d2=P(.221,.134,.021),mid=P(0,0,.084)
     leaf.setAttribute('position',new T.Float32BufferAttribute([a0,b,mid,b,b2,mid,b2,t,mid,a0,mid,d,d,mid,d2,d2,mid,t].flat(),3))
     leaf.computeVertexNormals();use(leaf,color)
     box(x-.23*w*cos,.045*w,z+.23*w*sin,.82*w,.0021,.0026,'#b79854',a)
   }
   if(k===3){
     addLeaf(-.447,.28,.718,.218,'#a8813e')
     addLeaf(-.488,.359,1.54,.138,'#856032')
     addLeaf(.28,-.232,2.67,.129,'#968440')
   }else addLeaf(0,0,.2,.141,'#93753b')
 }else{
   for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)disc(x*.145,.009,z*.145,.039,.021,'#c49e55',10)
 }
 const g=new T.BufferGeometry()
 for(let [name,buf] of [['position',pos],['color',col],['normal',nor]])g.setAttribute(name,new T.Float32BufferAttribute(buf,3))
 return g
}
export function makeHardware(scene){
 for(let k=0;k<bins.length;k++){
   const list=bins[k],metal=k<2
   const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:metal?.38:0,roughness:metal?.583:.81,side:T.DoubleSide})
   mat.onBeforeCompile=s=>{
      s.uniforms.oxide={value:textures.cracks};s.uniforms.cutMetal={value:textures.masonry}
      s.fragmentShader='uniform sampler2D oxide,cutMetal;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec3 castingPos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
        vec2 steel=castingPos.xz;
        float weather=texture2D(oxide,steel*.89).g;
        float pitting=texture2D(cutMetal,steel*2.17).r;
        diffuseColor.rgb*=clamp(.18+1.16*pitting+1.03*weather,.39,1.38);
        diffuseColor.rgb*=mix(vec3(1.),vec3(1.39,.713,.47),smoothstep(.26,.49,weather));
      `)
   }
   const mesh=new T.InstancedMesh(model(k),mat,Math.min(list.length,620))
   mesh.count=0;mesh.frustumCulled=false;mesh.receiveShadow=true
   mesh.name=['铸铁雨水篦','球墨铸铁井盖','行进盲道','落叶','沟边落叶','提示盲道'][k]
   scene.add(mesh);batches.push({mesh,list,radius2:(metal?47:k===2?19:24)**2})
 }
}
export function refreshHardware(p){
 if(last.distanceToSquared(p)<2.25)return
 last.copy(p)
 for(const {mesh,list,radius2} of batches){
   let i=0
   for(let j=0;j<list.length&&i<mesh.instanceMatrix.count;j++){
      let a=list[j]
      if((p.x-a.x)**2+(p.z-a.z)**2+p.y*p.y<radius2)mesh.setMatrixAt(i++,a.m)
   }
   mesh.count=i;mesh.visible=i>0;mesh.instanceMatrix.needsUpdate=true
 }
}
