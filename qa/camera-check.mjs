import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {views} from '../src/views.js'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1224,height:745}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,400))})
 await p.goto(pathToFileURL(resolve('唐小天漫游西工大.html')).href+'?view=7')
 await p.waitForSelector('#tourbar',{timeout:55000})
 assert.match(await p.textContent('#viewName'),/图书馆/)
 const capture=()=>p.evaluate(()=>document.querySelector('#game').toDataURL('image/jpeg',.63).length)
 const a=await capture()
 await p.mouse.move(426,361);await p.mouse.down();await p.mouse.move(508,393,{steps:5});await p.mouse.up()
 await p.mouse.wheel(0,-290)
 await p.keyboard.down('w');await p.waitForTimeout(520);await p.keyboard.up('w')
 assert.notEqual(await capture(),a)
 await p.click('#originalView')
 await p.screenshot({path:'qa/lens-test.jpg',quality:92})
 for(let i=0;i<views.length;i++){
   await p.selectOption('#places',String(i))
   assert.equal(await p.textContent('#viewName'),views[i][0])
   if(i===6){for(let j=0;j<3;j++)await p.click('#tourTime')}
 }
 await p.selectOption('#places','163')
 const down=p.waitForEvent('download')
 await p.click('#saveView')
 console.log((await down).suggestedFilename(),views.length+' views')
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(250)
 const rect=await p.locator('#game').boundingBox()
 assert(Math.abs(rect.width/rect.height-1.5)<.025)
 await p.screenshot({path:'qa/lens-mobile.png'})
 await p.click('#enterView')
 assert(await p.locator('#hud').isVisible())
 assert.equal((await p.locator('#game').boundingBox()).height,844)
 await p.locator('#visitRoom').waitFor({state:'visible',timeout:8000})
 await p.click('#visitRoom')
 assert.match(await p.textContent('#viewName'),/D102/)
 await p.keyboard.press('Enter')
 await p.keyboard.press('r')
 assert.match(await p.textContent('#viewName'),/D102/)
 await p.selectOption('#places','154')
 assert.equal((await p.locator('#game').boundingBox()).height,844)
 console.log('camera test',errors);assert.deepEqual(errors,[])
}finally{await browser.close()}
