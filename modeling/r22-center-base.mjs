// Project-only context. These parts stay editable in the Blender file but are
// discarded at export so they are not sent to the runtime a second time.
// Run from repository root before r22-center.py. No external assets.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
const dir='qa/r22-center/'
mkdirSync(dir,{recursive:true})
const capture=()=>{
 const scene=new T.Scene(),trees=[]
 academic(scene,()=>{},trees,{})
 const g=scene.getObjectByName('2 号实验楼')
 if(!g||g.position.x!==919||g.position.z!==1473||Math.abs(g.rotation.y-Math.PI/2)>1e-6)throw Error('Laboratory position changed')
 const context=[]
 const mx=new T.Matrix4(),rgb=new T.Color()
 g.traverse(o=>{
    if(!o.isInstancedMesh||o.material.map)return
    const k=o.material.customProgramCacheKey()
    const geo=o.geometry, instances=[]
    for(let i=0;i<o.count;i++){
       o.getMatrixAt(i,mx);o.getColorAt(i,rgb)
       instances.push([rgb.getHexString(),...mx.elements.map(v=>+v.toFixed(5))])
    }
    const f=k==='school-wings-glazing'?1:k==='school-wings-leaves'?5:k==='school-wings-wall'?0:2
    context.push({finish:f,vertices:[...geo.getAttribute('position').array],triangles:[...geo.index.array],instances})
 })
 return context
}
const prefix="import * as T from 'three';import {academic} from './academic.js';window.capture="
const bundle=await build({bundle:true,write:false,stdin:{resolveDir:'src',contents:prefix+capture.toString()},loader:{'.jpg':'dataurl'},plugins:[{name:'context',setup(b){
 b.onLoad({filter:/[\\/]round22-center\.js$/},()=>({contents:'export const lab22=()=>{}'}))
 b.onLoad({filter:/surfaces\.js$/},()=>({contents:'export const textures={},finish=x=>x'}))
}}]})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage()
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 const model=await page.evaluate(()=>capture())
 writeFileSync(dir+'context.json',JSON.stringify(model))
 console.log('Context',model.length,'batches,',model.reduce((n,o)=>n+o.instances.length,0),'instances')
}finally{await browser.close()}
