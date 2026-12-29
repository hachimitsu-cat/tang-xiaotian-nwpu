// Out-of-bounds backdrop. The 10 m satellite composite suggests where roofs
// cluster, not building footprints or heights. No POIs or collision boxes.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import hints from './fringe.json'
const random=(x,z,k)=>{const u=Math.sin(x*8.474+z*31.22+k*14.67)*25317.072;return u-Math.floor(u)}
function silhouette(tall,blue){
 const parts=[]
 const box=(x,y,z,w,h,d,color)=>{
    const g=new T.BoxGeometry(w,h,d)
    const tint=new T.Color(color)
    const colors=[]
    for(let i=0;i<24;i++)colors.push(tint.r,tint.g,tint.b)
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    parts.push(g.translate(x,y,z))
 }
 const n=tall?6:2,W=tall?36:20,D=tall?15:14,H=n*4.64
 const wall=tall?'#b9ae99':'#ada598'
 box(0,H*.5-.36,0,W,H+.72,D,wall)
 const edge=blue?'#698696':tall?'#777673':'#878079'
 box(0,H+.22,0,W+.64,.48,D+.64,edge)
 box(W*.23,H+.98,D*.151,W*.22,1.43,D*.32,wall)
 box(W*.23,H+1.78,D*.151,W*.241,.22,D*.35,edge)
 for(let f=0;f<n;f++){
    const y=2.71+4.64*f
    box(0,y,0,W*.90,1.93,D+.12,tall?'#525d61':'#5f5b55')
    box(0,y,0,W+.12,1.75,D*.53,'#596061')
 }
 for(let s of [-1,1]){
    box(W*.18*s,H*.48,0,W*.057,H*.96,D+.33,wall)
    if(tall)box(W*.37*s,H*.48,0,W*.038,H*.96,D+.27,wall)
 }
 return mergeGeometries(parts)
}
export function outskirts(scene,trees){
 const object=new T.Object3D(),tint=new T.Color()
 for(const tall of [0,1])for(const blue of [0,1]){
    const sites=hints.filter(p=>p[2]===tall&&p[3]===blue)
    if(!sites.length)continue
    const geo=silhouette(tall,blue)
    const mat=new T.MeshLambertMaterial({vertexColors:true})
    const group=new T.InstancedMesh(geo,mat,sites.length)
    group.name='校界以外 · 远景'
    let i=0
    for(const [x,z] of sites){
       object.position.set(x,0,z)
       object.rotation.y=(tall?-.045:.034)+(random(x,z,2)-.5)*.09
       object.scale.set(.81+.281*random(x,z,3),.79+.44*random(x,z,4),.811+.32*random(x,z,5))
       object.updateMatrix()
       group.setMatrixAt(i,object.matrix)
       group.setColorAt(i++,tint.setRGB(.74+.21*random(x,z,6),.741+.149*random(x,z,7),.74+.218*random(x,z,8)))
    }
    scene.add(group)
 }
 // Windbreaks thin out to show real gaps between fields and villages.
 let seed=190441
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 for(let i=0;i<1420;i++){
    let z=r()*3110,x=i%2?268-r()*221:1740+r()*206-Math.max(0,z-2120)*.605
    if(z>1147&&z<1304&&x>1680)continue
    trees.push({x,z,h:9+r()*15.7,style:i%5===0?3:0})
 }
}
