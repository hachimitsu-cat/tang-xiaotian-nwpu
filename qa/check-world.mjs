import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const base=readFileSync('src/index.html','utf8').replace('/* STYLE */',()=>readFileSync('src/style.css','utf8')).replace('/* GAME */','')
const source=readFileSync('src/game.js','utf8').replace('async function launch()',`window.testCampus=()=>{
 const problems=[]
 // The library lawn has a modelled grade and explicit walkable strips.
 const spawnable=(x,z)=>{
  let rise=x>1090&&x<1235&&z>1171&&z<1299?.087+1.415*Math.sin(Math.PI*(z-1170)/134)**.845:0
  // Independently predict the two Blender decks, never use the tested floor query as the reference.
  if(x>=702.84&&x<=729.3&&Math.abs(z-601)<=35.41)rise=.139
  if(x>=785.48&&x<=835.96&&Math.abs(z-272)<=10.20){
    let u=Math.min(1,(x-785.48)/45.42), shoulder=Math.min(1,(10.20-Math.abs(z-272))/4.46)
    rise=.189+1.001*u*u*(3-2*u)*shoulder
  }
  return inside(x,z)&&Math.abs(height(x,z,4)-Math.max(rise,streetHeight(x,z)))<.1
 }
 for(const s of stops)if(!spawnable(s.x,s.z))problems.push([s.n,height(s.x,s.z,4)])
 for(const s of items)if(!spawnable(s.x,s.z))problems.push(['medal',s.x,s.z,height(s.x,s.z,4)])
 for(const [id,r]of routes.entries()){
 startRace(id)
 let prev=[p.x,r.route[0][1],p.z]
 for(const [j,q]of r.route.entries()){
 let hits=0
 for(let i=0;i<=200;i++){
 let [x,y,z]=prev.map((v,k)=>v+(q[k]-v)*i/200)
 if(!inside(x,z)||height(x,z,y+2)>y-1.69||!streetClear(x,z,y-1.9))hits++
 }
 if(hits)problems.push(['ring intersect',id,j,hits])
 p.set(q[0],q[1]-1.9,q[2]);raceStep();prev=q
 }
 if(race)problems.push(['race not completable',id])
 }
 // Lane, gutter ramp, paving and planting must read back in physical units.
 const planting=streetHeight(1015.45,670),lane=streetHeight(696.5,1335),paving=streetHeight(716.2,1275)
 if(planting<.16||Math.abs(lane-.034)>.002||paving<.162)problems.push(['road grade',planting,lane,paving])
 for(const i of streetViews){
   let [,x,y,z,a,b,c]=views[i]
   let v=new T.Vector3(x,y,z),s=walkingStart(i,v,new T.Vector3(a,b,c).sub(v))
   if(s.id!=null||!streetClear(s.x,s.z,0)||!spawnable(s.x,s.z)||Math.hypot(s.x-x,s.z-z)>32)problems.push(['street view',i,s])
 }
 for(const r of rooms){
   const [,x,y,z,a,b,c]=views[r.i]
   const site=walkingStart(r.i,new T.Vector3(x,y,z),new T.Vector3(a-x,b-y,c-z))
   warp(site,false);move(0)
   if(!spawnable(p.x,p.z)||hallEntry!==r||$('visitRoom').hidden)problems.push(['hall door',r.i,site])
   const origin=p.clone()
   hallVisit()
   if(!touring||viewIndex!==r.i)problems.push(['hall visit',r.i])
   $('enterView').click()
   if(touring||origin.distanceTo(p)>.3)problems.push(['hall exit',r.i])
 }
 warp({x:547,z:1146,yaw:0,n:'室外泳池'},false);move(.02)
 if(p.y>.35||!isOutdoorPool(p.x,p.z)||$('where').textContent!=='室外游泳池')problems.push(['pool',p.y])
 for(let s of stops){warp(s,false);move(.016)}
 const stamps=seen.size
 for(let s of items){warp(s,false);move(.016)}
 const medals=taken.size
 warp(stops[0]);jump()
 for(let i=0;i<21;i++)move(1/60)
 const jumpHeight=p.y
 setFly(true);keys.add('KeyW')
 for(let i=0;i<135;i++)move(1/60)
 keys.clear()
 const flight=[p.x,p.y]
 warp(stops[0]);groove()
 return {problems,grade:[planting,lane,paving],streetStarts:streetViews.size,stamps,medals,jumpHeight,flight,dance,draw:renderer.info.render.calls}
}
async function launch()`)
const file=await build({stdin:{contents:source,resolveDir:process.cwd()+'/src'},bundle:true,loader:{'.jpg':'dataurl'},write:false,minify:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:800,height:450}})
 let errors=[]
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
 page.on('pageerror',e=>errors.push(String(e)))
 await page.setContent(base)
 await page.addScriptTag({content:file.outputFiles[0].text})
 await page.waitForSelector('#loading',{state:'hidden',timeout:100000}).catch(async e=>{console.error(await page.textContent('#loadingText'),errors);throw e})
 let r=await page.evaluate(()=>window.testCampus())
 console.log(r,errors)
 assert.deepEqual(errors,[]);assert.deepEqual(r.problems,[])
 assert.equal(r.stamps,59);assert.equal(r.medals,73)
 assert.ok(r.jumpHeight>3&&r.flight[1]>8&&r.flight[0]<1600&&r.dance)
}finally{await browser.close()}
