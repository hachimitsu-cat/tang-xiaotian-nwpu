// Build the student and bicycle batches from the same parametric source used
// by the campus plan. Only the final native vertex buffers ship with the game.
import fs from 'node:fs'
import * as T from 'three'
import {roads,blocks,water,stops} from '../../src/plan.js'
const original=fs.readFileSync(new URL('../../src/campuslife.js',import.meta.url),'utf8')
const source=original.slice(original.indexOf('const TAU='),original.indexOf('export function updatePeople'))
  .replace('export function initPeople','function initPeople')
  .replace(/for\(const \[key,n\].*$/gm,'')
  .replace('updatePeople(V(1663,0,1220),0)','return bikes')
const data=new Function('T','roads','blocks','water','stops',source+'\nconst bikes=initPeople(null,stops);return {forms,bikes,racks,walkers,student}')(T,roads,blocks,water,stops)
const {bikes,racks,walkers,student,forms}=data
forms.ball=new T.SphereGeometry(1,8,6)
forms.taper=new T.CylinderGeometry(1,.77,1,7)
forms.tube=new T.CylinderGeometry(1,1,1,7)
const pieces=[]
const push=arr=>pieces.push(Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength))
function bake(root){
 const p=[],n=[],uv=[],color=[],aux=[],index=[],m=new T.Matrix3(),v=new T.Vector3()
 root.updateMatrixWorld(true)
 function visit(node,id=0){
   if (node.part!==undefined) id=node.part
   if(node.kind&&node.kind!=='shadow'){
     const geo=forms[node.kind],attrs=geo.attributes,start=p.length/3
     m.getNormalMatrix(node.matrixWorld)
     const tint=node.tint.clone().convertLinearToSRGB()
     for(let i=0;i<attrs.position.count;i++){
       p.push(...v.fromBufferAttribute(attrs.position,i).applyMatrix4(node.matrixWorld).toArray())
       n.push(...v.fromBufferAttribute(attrs.normal,i).applyMatrix3(m).normalize().toArray())
       uv.push(id,tint.r)
       aux.push(tint.g,tint.b)
       color.push(tint.r,tint.g,tint.b,1)
     }
     const indices=geo.index.array
     for(let j=0;j<indices.length;j+=3)index.push(start+indices[j],start+indices[j+2],start+indices[j+1])
   }
   for(const child of node.children)visit(child,id)
 }
 visit(root)
 push(new Uint32Array([p.length/3,index.length]))
 for(const group of [p,n,uv,color,aux])push(new Float32Array(group))
 push(new Uint32Array(index))
}
for(let i=0;i<6;i++){
 const x=student(i)
 x.body.scale.setScalar(1)
 x.arms.forEach((n,k)=>n.part=k+1)
 x.legs.forEach((n,k)=>n.part=k+3)
 x.knees.forEach((n,k)=>n.part=k+5)
 x.feet.forEach((n,k)=>n.part=k+7)
 x.head.part=9
 bake(x.body)
}
for(const bike of bikes)bake(bike)
const routes=walkers.map(({x,z,dx,dz,length,angle,phase,pace,body})=>[x,z,dx,dz,length,angle,phase,pace,body.scale.x])
const parking=racks.map(({x,z,angle,bike})=>[x,z,angle,bikes.indexOf(bike)])
const meta=Buffer.from(JSON.stringify({routes,parking}))
push(new Uint32Array([meta.length]));pieces.push(meta)
const buf=Buffer.concat(pieces)
fs.writeFileSync(new URL('./life.bin',import.meta.url),buf)
console.log('Student paths',routes.length,'bikes',parking.length,'bytes',buf.length)
