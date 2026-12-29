import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// The far facade represents the same window openings as these full-depth
// reveals, sills and glazing bars. Close geometry is shared in camera space.
const faces=[],elements=[]
const obj=new T.Object3D(),prev=new T.Vector3(1e5,1e5,1e5)
export function registerBays(x,z,normal,len,cols,rows,opening,color,style){
 const u=Math.sin(normal),v=Math.cos(normal)
 faces.push({x,z,u,v,normal,len,pitch:len/cols,cols,rows,opening,color,style})
}
function profile(parts){
 const shapes=[]
 for(const [x,y,z,w,h,d,col]of parts){
   let g=new T.BoxGeometry(w,h,d).translate(x,y,z)
   const c=new T.Color(col),attr=new Float32Array(g.attributes.position.count*3)
   for(let i=0;i<attr.length;i+=3)c.toArray(attr,i)
   g.setAttribute('color',new T.BufferAttribute(attr,3));shapes.push(g)
 }
 return mergeGeometries(shapes)
}
export function initJoinery(scene){
 const mesh=(parts,capacity)=>{
   const material=new T.MeshLambertMaterial({vertexColors:true})
   let m=new T.InstancedMesh(profile(parts),material,capacity)
   m.frustumCulled=false;m.name='建筑近景构件'
   m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   m.castShadow=m.receiveShadow=true;scene.add(m);elements.push(m)
   return m
 }
 const surround=[
   [0,1.702,.163,1.146,.146,.355,'#dedbd5'],
   [0,-1.585,.233,1.138,.184,.55,'#e7e5df'],
   [0,-1.689,.439,1.145,.062,.139,'#959492'],
   [0,-1.82,.157,1.09,.29,.336,'#898889']
 ]
 for(let k of [-1,1])surround.push([k*.533,0,.148,.065,3.23,.367,'#dbdbd6'])
 mesh(surround,1600)
 const sash=[]
 for(let k of [-1,0,1]){
   sash.push([.488*k,.006,.088,.022,3.193,.169,'#384044'])
   sash.push([.488*k+.006,.009,.176,.006,3.146,.019,'#95a4ac'])
 }
 for(let s of [-1,1]){
   sash.push([.252*s,.012,.086,.012,3.196,.111,'#43535c'])
   sash.push([.228*s,-.186,.121,.01,.372,.148,'#9b9e9d'])
 }
 for(let y of [-1.471,.56,1.558])sash.push([0,y,.089,1.008,.092,.134,'#3e4a50'])
 mesh(sash,1600)
 const unit=[[0,0,0,1.24,.845,.657,'#d3d2cb'],[.432,0,.342,.29,.74,.059,'#858481'],[-.18,0,.348,.724,.721,.039,'#525d60']]
 for(let i=-5;i<=5;i++)unit.push([-.18,.065*i,.384,.726,.029,.059,'#c6c7c2'])
 for(let k of [-1,1])unit.push([.452*k,-.478,0,.094,.135,.932,'#787978'],[.452*k,-.642,-.37,.096,.435,.114,'#6b7479'])
 mesh(unit,280)
}
export function updateJoinery(cam){
 const p=cam.position
 if(prev.distanceToSquared(p)<6)return
 prev.copy(p)
 for(const g of elements)g.count=0
 const put=(id,x,y,z,a,w,c)=>{
   const m=elements[id]
   if(m.count===m.instanceMatrix.count)return
   obj.position.set(x,y,z);obj.rotation.set(0,a,0);obj.scale.set(w,1,1);obj.updateMatrix()
   m.setMatrixAt(m.count,obj.matrix)
   if(c)m.setColorAt(m.count,color.set(c))
   m.count++
 }
 const color=new T.Color()
 for(const {x,z,u,v,normal:a,len,pitch,cols,rows,opening,color:tint,style}of faces){
   const dx=p.x-x,dz=p.z-z,dist=u*dx+v*dz,along=v*dx-u*dz
   if(dist<-.51||dist>112||Math.abs(along)>len*.5+112||p.y-rows*5.25>103)continue
   const w=pitch*(opening-4)/128
   for(let i=0;i<cols;i++){
     const q=(i+.5)*pitch-len*.5,X=x+v*q,Z=z-u*q,d=dist*dist+(along-q)**2
     if(d>112*112)continue
     for(let j=0;j<rows;j++){
       const y=(j+.535)*5.25
       if((p.y-y)**2+d>112**2)continue
       const fade=T.MathUtils.smoothstep(Math.sqrt((p.y-y)**2+d),86,112)
       const offset=-.46*fade
       put(0,X+u*offset,y,Z+v*offset,a,w,tint)
       put(1,X+u*offset,y,Z+v*offset,a,w)
       if(j>0&&style!=='screen'&&style!=='factory'&&style!=='vertical'&&d<79*79&&(i*41+j*11+Math.floor(x))%8===0){
        put(2,X+u*.69+v*w*.31,y-1.875,Z+v*.69-u*w*.31,a,1)
       }
     }
   }
 }
 for(const m of elements){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
}
