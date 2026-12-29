// Offline conversion: Three coordinates -> native clockwise indexed surfaces and
// Godot MultiMesh instance buffers. Runtime needs no JS, HTML or browser.
import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync as copy,existsSync} from 'node:fs'
import {zstdCompressSync} from 'node:zlib'
import * as T from 'three'
import './size.mjs'
const raw='native-tools/raw/',out='native/data/'
mkdirSync(out+'art',{recursive:true})
const bytes=read(raw+'raw.bin'),{list,mats,geos}=JSON.parse(read(raw+'info-raw.json'))
const outData=[],meshes=[],groups=[],keys=new Map()
let nbytes=0,verts=0,tris=0,num=0
const readArray=d=>d?new globalThis[d[3]](bytes.buffer,bytes.byteOffset+d[0],d[1]):null
const append=(a)=>{
 const data=Buffer.from(a.buffer,a.byteOffset,a.byteLength)
 const z=zstdCompressSync(data)
 outData.push(z);nbytes+=z.length
 return [data.length,z.length]
}
const rgb=v=>Math.min(1,v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)
function type(m){
 if(m.light)return 15
 const q=m.key
 if(/glass|glazing|lakeside-1|automation-water/.test(q))return 1
 if(/clay|brick/.test(q))return 12
 if(/leaves|hedge|foliage/.test(q))return 5
 if(/sod|turf/.test(q))return 3
 if(/paving/.test(q))return 4
 if(/frames|roof/.test(q))return 6
 if(/hall-spill|classroom-ceiling/.test(q))return 13
 if(m.type==='MeshBasicMaterial')return 14
 return 0
}
function buildMesh(g,m,sel){
 const a=g.attrs,src=readArray(a.position),norm=readArray(a.normal),t=readArray(a.uv),c=readArray(a.color),finish=readArray(a.finish||a.finishId)
 const original=readArray(g.idx),size=sel?.length||original?.length||src.length/3
 const vs=[],ns=[],uv=[],cs=[],idx=new Int32Array(size)
 const lookup=new Map()
 const isRoad=!!a.finishId,preset=type(m),tex=m.tex??-1
 for(let i=0;i<size;i++){
   const j=sel?sel[i]:original?original[i]:i
   const p=3*j,x=src[p],y=src[p+1],z=src[p+2],h=2*j
   const key=original||sel&&original?j:[x,y,z,norm[p],norm[p+1],norm[p+2],c?.[p],c?.[p+1],c?.[p+2],finish?.[j],t?.[h],t?.[h+1]].join(',')
   let n=lookup.get(key)
   if(n===undefined){
     n=vs.length/3;lookup.set(key,n)
     vs.push(x,y,z);ns.push(norm[p],norm[p+1],norm[p+2])
     if(t)uv.push(t[h]*(m.repeat?.[0]??1),isRoad?t[h+1]:1-t[h+1]*(m.repeat?.[1]??1))
     let id=finish?Math.round(finish[j]):preset
     if(!isRoad)id=id===11?4:id===16?11:id
     for(let d=0;d<3;d++)cs.push(rgb((c?c[p+d]:1)*m.color[d]))
     cs.push((id+1)/16)
   }
   idx[i%3===1?i+1:i%3===2?i-1:i]=n
 }
 verts+=vs.length/3;tris+=idx.length/3
 const item={t:tex,k:isRoad?1:m.fence?2:0,w:m.side===2||isRoad,a:m.transparent||m.cut>0,b:m.type==='MeshBasicMaterial',blobs:[]}
 if(m.key==='boxwood-foliage')item.boxwood=true
 for(const arr of [vs,ns,cs,uv,idx])item.blobs.push(arr.length?append(arr===idx?idx:new Float32Array(arr)):null)
 return meshes.push(item)-1
}
const sizes=new Map(),matrix=new T.Matrix4(),mt=new T.Matrix4()
function instance(o,m,g,id){
 const source=readArray(o.instances),colors=readArray(o.tints)
 let size=sizes.get(o.g)
 if(!size){
  let box=new T.Box3().setFromArray(readArray(g.attrs.position))
  size=box.getSize(new T.Vector3());sizes.set(o.g,size)
 }
 const buckets=new Map(),bush=type(m)===5
 const trim=o.name==='建筑近景构件',street=o.name.startsWith('路侧')
 const cellSize=trim?77:street?112:bush?80:o.instances[1]/16>3500?145:240
 matrix.fromArray(o.mt)
 const column=(e,i)=>Math.hypot(e[i],e[i+1],e[i+2])
 for(let j=0;j<source.length/16;j++){
   mt.fromArray(source,j*16);mt.premultiply(matrix)
   const a=mt.elements,x=a[12],z=a[14],w=column(a,0)*size.x,h=column(a,4)*size.y,d=column(a,8)*size.z
   const weight=Math.max(w*d,w*h,h*d,.017*Math.max(w*w,h*h,d*d))*(m.key.includes('curtain-frames')?5:1)
   const tier=weight>26?0:weight>4?1:weight>.8?2:weight>.15?3:4
   const key=Math.floor(x/cellSize)+2048*Math.floor(z/cellSize)
   let bucket=buckets.get(key)
   if(!bucket)buckets.set(key,bucket={cells:[[],[],[],[],[]],x0:x,x1:x,z0:z,z1:z})
   bucket.x0=Math.min(bucket.x0,x-w-d);bucket.x1=Math.max(bucket.x1,x+w+d)
   bucket.z0=Math.min(bucket.z0,z-w-d);bucket.z1=Math.max(bucket.z1,z+w+d)
   const t=j*3
   bucket.cells[tier].push(a[0],a[4],a[8],a[12],a[1],a[5],a[9],a[13],a[2],a[6],a[10],a[14],colors?rgb(colors[t]):1,colors?rgb(colors[t+1]):1,colors?rgb(colors[t+2]):1,1)
 }
 for(const {cells,x0,x1,z0,z1} of buckets.values()){
   let count=0
   const limits=cells.map(v=>count+=v.length/16)
   num+=count
   groups.push({id,shade:o.shadow,limit:trim?91:street?(/lamp|banner|local/.test(o.name)?354:141):bush?220:0,box:[x0,z0,x1,z1],limits,leaf:bush,buff:new Float32Array(cells.flat())})
 }
}
for(const o of list){
 const g=geos[o.g],m=mats[o.m]
 if(o.lod>=250||!o.visible)continue
 if(o.name.endsWith('lamp lens'))m.light=true
 if(o.name.endsWith('运动场围网'))m.fence=true
 
 if(o.name==='路网 · 人行道与路缘'||o.road){
  const a=readArray(g.attrs.position),kind=readArray(g.attrs.finishId),idx=readArray(g.idx),parts=new Map()
  for(let i=0;i<idx.length;i+=3){
    const j=idx[i],type=kind[j]
    const k=type<2&&!o.name.startsWith('标线')?-1:Math.floor(a[j*3]/205)+4096*Math.floor(a[j*3+2]/205)
    if(!parts.has(k))parts.set(k,[])
    parts.get(k).push(idx[i],idx[i+1],idx[i+2])
  }
  for(const [k,arr] of parts)groups.push({id:buildMesh(g,m,arr),mt:o.mt,end:k===-1?0:315,shade:false})
  continue
 }
 const key=o.g+'/'+o.m
 if(!keys.has(key)){
    // Separate tiny trim from the main mass. The two sets join at close range.
    if(g.attrs.finish&&!g.idx&&!o.instances&&g.attrs.position[1]>60000){
      const a=readArray(g.attrs.position),shell=[],trim=[]
      for(let i=0;i<a.length;i+=9){
         const ux=a[i+3]-a[i],uy=a[i+4]-a[i+1],uz=a[i+5]-a[i+2],vx=a[i+6]-a[i],vy=a[i+7]-a[i+1],vz=a[i+8]-a[i+2]
         const sq=(uy*vz-uz*vy)**2+(uz*vx-ux*vz)**2+(ux*vy-uy*vx)**2
         ;(sq>.45?shell:trim).push(i/3,i/3+1,i/3+2)
      }
      if(trim.length)groups.push({id:buildMesh(g,m,trim),mt:o.mt,end:245,shade:false})
      if(shell.length)groups.push({id:buildMesh(g,m,shell),mt:o.mt,shade:o.shadow})
      continue
    }
    keys.set(key,buildMesh(g,m))
 }
 const id=keys.get(key)
 if(o.instances)instance(o,m,g,id)
 else if(m.type==='MeshStandardMaterial'&&m.tex!=null&&o.mt[12]===1511&&g.idx?.[1]>20000)groups.push({id,mt:o.mt,start:o.lod,end:o.lod>100?1270:o.lod>0?145:61,shade:o.shadow})
 else groups.push({id,mt:o.mt,end:o.maxRange||(g.kind==='PlaneGeometry'?222:0),shade:o.shadow})
}
for(const entry of groups)if(entry.buff)entry.buff=append(entry.buff)
for(const i of new Set(meshes.map(m=>m.t).filter(t=>t>=0)))copy(raw+'tex'+i+'.png',out+'art/t'+i+'.png')
for(const name of ['leafy_grass','clean_asphalt','clean_asphalt_nor_gl','concrete_wall_007','concrete_wall_007_nor_gl','concrete_pavement','red_brick','asphalt_02'])copy('assets/'+name+'.jpg',out+name+'.jpg')
copy(raw+'streetlight.jpg',out+'streetlight.jpg')
copy(raw+'road-mask.png',out+'road-mask.png')
copy('desktop/tang.png','native/icon.png')
write(out+'city.bin',Buffer.concat(outData));write(out+'city.json',JSON.stringify({meshes,groups}))
console.log({nbytes,verts,tris,num,meshes:meshes.length,groups:groups.length})
