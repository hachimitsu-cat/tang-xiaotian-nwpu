import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Coalesce rigid parts in joint space. The hat, blinking eyes, helmet,
// wings, jet flames and every animated limb keep their own transforms.
// The exported GLB is built from makeTang directly and does not use this.
export function batchTang(tang){
 const {body,head,hat,eyes,arms,elbows,legs,knees,helmet,pack,fins,fires,trim}=tang
 const joints=new Set([body,head,hat,...eyes,...arms,...elbows,...legs,...knees,helmet,pack,...fins])
 const materials=new Map()
 for(const joint of joints){
   const sets=new Map()
   function collect(o,parent){
     if(joints.has(o)||fires.includes(o))return
     o.updateMatrix()
     const transform=parent.clone().multiply(o.matrix)
     if(o.isMesh&&o.material.isMeshStandardMaterial&&!o.children.length){
       const m=o.material
       if(m.transparent||m.map)return
       // Trim stays independently recolourable by setSkin.
       const key=m===trim?'trim':m.roughness+'/'+m.metalness
       if(!sets.has(key))sets.set(key,[])
       sets.get(key).push({o,transform})
     }
     for(const child of o.children)collect(child,transform)
   }
   for(const child of joint.children)collect(child,new T.Matrix4())
   for(const [key,parts] of sets){
     if(parts.length<2)continue
     const first=parts[0].o.material
     if(!materials.has(key)){
       const mat=first===trim?trim:first.clone()
       if(mat!==trim){mat.color.set(0xffffff);mat.vertexColors=true}
       materials.set(key,mat)
     }
     const geometry=mergeGeometries(parts.map(({o,transform})=>{
       const g=o.geometry.clone().applyMatrix4(transform)
       const n=g.attributes.position.count
       g.deleteAttribute('uv')
       if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i))
       if(first!==trim){
         const c=new Float32Array(n*3)
         for(let i=0;i<n;i++)o.material.color.toArray(c,3*i)
         g.setAttribute('color',new T.BufferAttribute(c,3))
       }
       return g
     }))
     const combined=new T.Mesh(geometry,materials.get(key))
     combined.castShadow=combined.receiveShadow=true
     for(const {o} of parts)o.removeFromParent()
     joint.add(combined)
   }
 }
}
