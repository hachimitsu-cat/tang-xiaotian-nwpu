// Refresh the editable context used by north-workshop.py. No live pages,
// external photographs or other buildings are exported. Run from repo root.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
const out='qa/real-north/workshop'
mkdirSync(out,{recursive:true})
const src=process.argv.includes('--candidate')?'qa/real-north/candidate-northern.js':'src/northern.js'
const base=readFileSync(src,'utf8')
 .replace(/^import workshop from .*$/m,'const workshop=[]')
const capture=async()=>{
 await ready
 const scene=new T.Scene()
 northern(scene,()=>{},[])
 const groups=['工训院','南楼','教学楼东南门厅'].map(n=>scene.getObjectByName('工程实践训练中心 · '+n))
 if(groups.some(g=>!g||g.rotation.y!==0))throw Error('Unexpected workshop placement')
 const [plant,south,corner]=groups
 if(corner.position.x!==431||corner.position.z!==550)throw Error('Corner origin changed')
 const save=async(name,data)=>{
   const blob=new Blob([data])
   for(let i=0;i<blob.size;i+=2**20) {
     const r=await new Promise(ok=>{
       const f=new FileReader()
       f.onload=()=>ok(f.result.split(',')[1])
       f.readAsDataURL(blob.slice(i,i+2**20))
     })
     await writeOutput(name,r,i>0)
   }
 }
 let triangles=0
 const faces=[],layers=new Map()
 for(const g of groups){
   const dx=g.position.x-corner.position.x,dz=g.position.z-corner.position.z
   const body=g.children.find(v=>v.isLOD).levels[0].object.geometry.attributes.position.data
   if(body.stride!==10||body.array.length%30)throw Error('Unexpected vertex layout')
   const a=body.array.slice()
   for(let i=0;i<a.length;i+=10){a[i]+=dx;a[i+2]+=dz}
   faces.push(a)
   triangles+=a.length/30
   for(const o of g.children){
      const tex=o.material?.map
      if(!o.isMesh||!tex?.isCanvasTexture)continue
      const geom=o.geometry.index?o.geometry.toNonIndexed():o.geometry
      const {position:p,uv:t,color:c}=geom.attributes
      const d=new Float32Array(p.count*8)
      for(let i=0;i<p.count;i++){
         d.set([p.getX(i)+dx,p.getY(i),p.getZ(i)+dz,t.getX(i),t.getY(i),
               c?c.getX(i):1,c?c.getY(i):1,c?c.getZ(i):1],8*i)
      }
      if(!layers.has(tex))layers.set(tex,[])
      layers.get(tex).push(d)
   }
 }
 await save('context.bin',new Blob(faces))
 if(!layers.size)throw Error('Missing procedural window textures')
 let id=0
 for(const [tex,arrays]of layers){
    await save('overlay'+id+'.bin',new Blob(arrays))
    await save('overlay'+id+'.png',await new Promise(ok=>tex.image.toBlob(ok)))
    id++
 }
 await save('info.json',JSON.stringify({layers:id,triangles,origin:[431,0,550]}))
 return {layers:id,triangles}
}
const entry="import * as T from 'three';import{ready}from'./surfaces.js';import{northern}from'./northern.js';window.capture="+capture.toString()
const bundle=await build({bundle:true,write:false,stdin:{resolveDir:'src',contents:entry},loader:{'.jpg':'dataurl'},
 plugins:[{name:'workshop-only',setup(b){b.onLoad({filter:/[\\/]northern\.js$/},()=>({contents:base,resolveDir:resolve('src')}))}}]})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await browser.newPage()
 await p.exposeFunction('writeOutput',(name,b,append)=>{
   if(!/^(?:context|info|overlay[0-9]+)\.(?:bin|png|json)$/.test(name))throw Error(name)
   writeFileSync(out+'/'+name,Buffer.from(b,'base64'),{flag:append?'a':'w'})
 })
 p.on('pageerror',e=>console.log(e.message))
 await p.addScriptTag({content:bundle.outputFiles[0].text})
 console.log('WORKSHOP_CONTEXT',await p.evaluate(()=>capture()))
}finally{await browser.close()}
