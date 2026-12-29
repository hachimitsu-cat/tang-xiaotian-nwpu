import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
const html=read('src/index.html','utf8').replace('/* STYLE */',()=>read('src/style.css','utf8')).replace('/* GAME */','')
const source=read('src/game.js','utf8').replace('async function launch()',`window.direction=()=>cam.getWorldDirection(new T.Vector3()).toArray()
async function launch()`)
const file=await build({stdin:{contents:source,resolveDir:process.cwd()+'/src'},bundle:true,loader:{'.jpg':'dataurl'},write:false,minify:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1024,height:620}})
 p.on('pageerror',e=>console.log(e.message))
 await p.setContent(html)
 await p.addScriptTag({content:file.outputFiles[0].text})
 await p.waitForSelector('#loading',{state:'hidden',timeout:60000})
 async function dir(){return p.evaluate(async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return window.direction()})}
 async function drag(dx,dy){
  await p.mouse.move(420,288);await p.mouse.down();await p.mouse.move(420+dx,288+dy,{steps:3});await p.mouse.up()
 }
 for(const [mode,key] of [['third person',''],['first person','v'],['free camera','g']]){
  if(key)await p.keyboard.press(key)
  const initial=await dir()
  await drag(88,0);const right=await dir()
  const dot=-initial[2]*right[0]+initial[0]*right[2]
  assert(dot>.04,mode+' drag right')
  await drag(-88,0);const reset=await dir()
  assert(Math.hypot(...reset.map((x,i)=>x-initial[i]))<.01,mode+' drag left')
  await drag(0,-55);const up=await dir();assert(up[1]>reset[1]+.03,mode+' drag up')
  await drag(0,55);const down=await dir()
  assert(Math.abs(down[1]-reset[1])<.01,mode+' drag down')
  console.log(mode, 'right',dot.toFixed(3),'up',(up[1]-reset[1]).toFixed(3))
 }
}finally{await browser.close()}
