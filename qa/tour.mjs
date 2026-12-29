import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {views} from '../src/views.js'
import {writeFileSync} from 'node:fs'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width:1536,height:864}})
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,360))})
 page.on('pageerror',e=>console.log(String(e),e.stack))
 await page.goto(pathToFileURL(resolve('唐小天漫游西工大.html')).href);await page.waitForSelector('#loading',{state:'hidden',timeout:50000})
 await page.screenshot({path:'qa/new.png'})
 await page.keyboard.press('g')
 for(let i=0;i<views.length;i++){
 if(i)await page.keyboard.press('ArrowRight')
 await page.waitForTimeout(90)
 await page.screenshot({path:'qa/p'+i+'.jpg',quality:93})
 console.log(i,await page.textContent('#viewName'))
 }
 await page.keyboard.press('Enter')
 await page.waitForTimeout(1200);console.log('warp',await page.textContent('#where'))
}finally{await browser.close()}
