// Offline conversion of the existing road furniture, not the road geometry.
import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {zstdCompressSync} from 'node:zlib'
import {chromium} from 'playwright-core'
const source=`
 import {ready} from './surfaces.js'
 import {initWorld} from './world.js'
 import {bins,model} from './road-castings.js'
 window.extract=async()=>{
  await ready;initWorld()
  return bins.map((bin,k)=>{
   const a=model(k).attributes
   const positions=bin.map(t=>{
    const m=t.m.elements
    return [m[12],m[13],m[14],m[0],m[2]]
   })
   return {positions,p:[...a.position.array],n:[...a.normal.array],c:[...a.color.array]}
  })
 }
`
const bundle=await build({bundle:true,write:false,stdin:{resolveDir:'src',contents:source},loader:{'.jpg':'dataurl'},plugins:[{name:'offline',setup(b){
 b.onLoad({filter:/world\.js$/},a=>({contents:readFileSync(a.path,'utf8').replace('plantTrees(scene,trees);initVerge(scene,ground,trees);atmosphere();finishCampus(scene);bindWindowLight(scene)','')}))
 b.onLoad({filter:/road-castings\.js$/},a=>({contents:readFileSync(a.path,'utf8')+'\nexport {bins,model}'}))
}}]})
const browser=await chromium.launch({channel:'chrome',headless:true})
const out=[],int=(...n)=>out.push(Buffer.from(Int32Array.from(n).buffer)),floats=a=>out.push(Buffer.from(Float32Array.from(a).buffer))
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e))
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 const content=await page.evaluate(()=>window.extract())
 for(const {positions,p,n,c} of content){
    const cells=new Map()
    for(const row of positions){
      const k=Math.floor(row[0]/24)+256*Math.floor(row[2]/24)
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(...row)
    }
    const vertices=new Map(),v=[],normal=[],color=[],indices=[]
    for(let i=0;i<p.length;i+=3){
      const xyz=p.slice(i,i+3),uvw=n.slice(i,i+3),rgb=c.slice(i,i+3)
      const key=[...xyz,...uvw,...rgb].join()
      if(!vertices.has(key)){
        vertices.set(key,v.length/3)
        v.push(...xyz);normal.push(...uvw);color.push(...rgb.map(x=>Math.pow(x,.455)),1)
      }
      indices.push(vertices.get(key))
    }
    for(let i=0;i<indices.length;i+=3)[indices[i],indices[i+1]]=[indices[i+1],indices[i]]
    int(v.length/3,indices.length);floats(v);floats(normal);floats(color)
    out.push(Buffer.from(Int32Array.from(indices).buffer))
    int(cells.size)
    for(const [k,a] of cells){int(k,a.length/5);floats(a)}
    console.log(positions.length,'objects',indices.length/3,'triangles',cells.size,'cells',positions[0])
 }
 const raw=Buffer.concat(out),packed=zstdCompressSync(raw)
 writeFileSync('native/castings/hardware.bin',Buffer.concat([Buffer.from(new Uint32Array([raw.length]).buffer),packed]))
 console.log('Stored',packed.length,'bytes')
}finally{await browser.close()}
