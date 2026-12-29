import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1})
 const logs=[]
 page.on('console',m=>{if(logs.length<12)console.log(m.text().slice(0,210));logs.push(m.text())})
 page.on('pageerror',e=>console.log(String(e),e.stack))
 await page.goto(pathToFileURL(resolve('唐小天漫游西工大.html')).href)
 await page.waitForSelector('#loading',{state:'hidden',timeout:60000});await page.waitForTimeout(700)
 const shot=async n=>{await page.screenshot({path:'qa/'+n+'.png',timeout:40000});console.log(n,Date.now())}
 console.log(await page.locator('#loadingText').textContent())
 await shot('start')
 if(process.argv.length<3)process.exitCode=0
 else{
 await page.keyboard.press('m');await shot('map')
 await page.fill('#find','胖妞')
 const match=page.locator('#list button')
 if(await match.count()!==1||!(await match.textContent()).includes('运-20'))throw Error('aircraft search')
 await match.click();await page.click('#warp');await page.waitForTimeout(650);await shot('kunpeng-map')
 await page.keyboard.press('m');await page.fill('#find','启翔湖');await page.locator('#list button').first().click()
 await page.locator('#warp').click();await page.waitForTimeout(800);await shot('lake')
 await page.keyboard.press('f');await page.keyboard.down('Space');await page.waitForTimeout(3500);await page.keyboard.up('Space');await shot('flying');await page.keyboard.press('f');await page.waitForTimeout(3150);if(await page.textContent('#flying')!=='起飞')throw Error('landing mode')
 await page.keyboard.press('j');await shot('book')
 await page.locator('[data-action=race]').first().click();await page.waitForTimeout(500);await shot('race')
 await page.keyboard.press('Escape');await page.locator('[data-action=home]').click()
 await page.keyboard.press('e');await shot('dance')
 await page.keyboard.press('e');await page.keyboard.press('p');let saved=page.waitForEvent('download');await page.click('#snap');console.log((await saved).suggestedFilename());await page.click('#back');await page.setViewportSize({width:390,height:844});await shot('phone')
 }
}finally{await browser.close()}
