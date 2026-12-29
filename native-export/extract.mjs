import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync,appendFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
const root='native-tools/raw'
mkdirSync(root,{recursive:true})
const game=readFileSync('src/game.js','utf8')
const routes=game.slice(game.indexOf('const routes='),game.indexOf('const hoops='))
const code=`
import * as T from 'three'
import {initWorld,walls,scene,trees,fixtures,ground,mapArt} from './world.js'
import {streetHeight} from './roads.js'
import {updateJoinery} from './joinery.js'
import {ready} from './surfaces.js'
import {stops,water,roads,blocks,grounds,zones} from './plan.js'
import {placeAreas} from './residences.js'
import {views} from './views.js'
import {items} from './actor.js'
`+routes+readFileSync('native-export/extract-client.js','utf8')
const bundle=await build({bundle:true,write:false,stdin:{resolveDir:'src',contents:code},loader:{'.jpg':'dataurl'},plugins:[{name:'static',setup(b){
 b.onLoad({filter:/streetlife\.js$/},a=>({contents:readFileSync(a.path,'utf8')
    .replace('o.count=0;o.instanceMatrix','o.count=0;if(near===0&&name!=="light spill"){list.forEach((entry,i)=>o.setMatrixAt(i,entry.m));o.count=list.length};o.instanceMatrix')}))
 b.onLoad({filter:/joinery\.js$/},a=>({contents:readFileSync(a.path,'utf8')
    .replace('profile(parts),material,capacity','profile(parts),material,50000')
    .replace(/   if\(dist<-.51.*continue/,'')
    .replace('d=dist*dist+(along-q)**2','d=0')
    .replace('if((p.y-y)**2+d>112**2)continue','')}))
 b.onLoad({filter:/world\.js$/},a=>({contents:readFileSync(a.path,'utf8').replace('const trees=[]','export const trees=[]').replace('const ground=canvas','export const ground=canvas').replace('plantTrees(scene,trees);initVerge(scene,ground,trees);atmosphere();finishCampus(scene);bindWindowLight(scene)','')}))
}}]})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await browser.newPage()
 p.on('pageerror',e=>console.log(String(e),e.stack));p.on('console',e=>console.log(e.text().slice(0,240)))
 await p.exposeFunction('storeBinary',(f,b,append=false)=>{
    if(!/^[A-Za-z0-9._-]+$/.test(f))throw Error(f)
    const path=(['info.json','map.png','floor.jpg','elevation.bin'].includes(f)?'native/data/':root+'/')+f
    ;(append?appendFileSync:writeFileSync)(path,Buffer.from(b,'base64'))
 })
 await p.addScriptTag({content:bundle.outputFiles[0].text})
 await p.evaluate(()=>window.exportNative())
}finally{await browser.close()}
