import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true})
const key='txt.game.4'
try{
 const web=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 const watch=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})}
 watch(web)
 await web.addInitScript(k=>localStorage.setItem(k,JSON.stringify({seen:[0,9],taken:[6,7],races:{0:22,2:19.5},skin:3,hat:true,sound:false})),key)
 await web.goto(pathToFileURL(resolve('唐小天漫游西工大.html')).href)
 await web.waitForSelector('#loading',{state:'hidden',timeout:80000})
 await web.keyboard.press('Escape')
 const wait=web.waitForEvent('download')
 await web.click('[data-action=exportSave]')
 const bytes=readFileSync(await (await wait).path())
 assert.equal(JSON.parse(bytes.toString()).format,'NPU.Tang.1')
 await web.close()
 const app=await browser.newPage({viewport:{width:900,height:552},deviceScaleFactor:1.5})
 watch(app)
 await app.route('https://campus.local/**',r=>{
   const path=new URL(r.request().url()).pathname.slice(1)
   if(!/^[a-z0-9_.-]+$/i.test(path)||path==='favicon.ico')return r.abort()
   return r.fulfill({path:resolve('desktop/build',path)})
 })
 await app.addInitScript(k=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({seen:[0,4],taken:[8],races:{0:17},quality:1,sound:false}))},key)
 await app.goto('https://campus.local/index.html')
 const loaded=()=>app.waitForSelector('#loading',{state:'hidden',timeout:80000})
 await loaded();await app.keyboard.press('Escape')
 const choice=app.waitForEvent('filechooser')
 await app.click('[data-action=importSave]')
 await (await choice).setFiles({name:'save.json',mimeType:'application/json',buffer:bytes})
 await app.waitForFunction(()=>document.querySelector('#saveNote')?.textContent.includes('合并成功'))
 const assertState=async()=>{
   const data=await app.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
   assert.deepEqual(data.seen,[0,4,9]);assert.deepEqual(data.taken,[8,6,7]);assert.deepEqual(data.races,{0:17,2:19.5})
   assert.equal(data.skin,3);assert.equal(data.hat,true);assert.equal(data.quality,1)
 }
 await assertState();await app.reload();await loaded();await assertState()
 console.log('Transfer and reload passed')
 await app.keyboard.press('F3');await app.waitForFunction(()=>document.querySelector('#meter')?.textContent.includes('FPS'))
 await app.keyboard.press('F3')
 for(const q of [0,2,1]){
   await app.keyboard.press('Escape')
   await app.click('[data-action=quality][data-value="'+q+'"]')
   await app.click('[data-action=day][data-value="'+q+'"]')
   await app.keyboard.press('Escape');await app.waitForTimeout(600)
   await app.keyboard.press('p');await app.waitForTimeout(400);await app.keyboard.press('p')
 }
 assert.deepEqual(errors,[]);console.log('All quality and light modes passed')
}finally{await browser.close()}
