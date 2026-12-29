// Sweep pedestrian centres or both traffic lanes along each entire segment.
// A zero count means no mathematical overlap with the game's current static
// proxies. Visual accuracy and every side of an intersection are separate checks.
import fs from 'node:fs'
import {bodyRadius,headroom} from '../../src/avatar-size.js'
import {divided} from '../../src/circulation.js'
const data=JSON.parse(fs.readFileSync('native/data/info.json'))
const {trees,walls,fixtures,roads,stops}=data
const posts=trees.filter(t=>t.h>4.5).map(t=>({x:t.x,z:t.z,r:Math.min(1.2,bodyRadius+.018*t.h),kind:'tree'}))
for(const [x,z,r] of fixtures)posts.push({x,z,r,kind:'fixture'})
const low=walls.filter(w=>!w.grade&&w.lo<headroom+.19&&w.h>.32)
function segment(a,b,dx,dz,w){
 let lo=0,hi=1
 for(const [x,v,min,max]of [[a,dx,w.a-bodyRadius,w.b+bodyRadius],[b,dz,w.l-bodyRadius,w.r+bodyRadius]]){
   if(Math.abs(v)<.0000001){if(x<min||x>max)return null;continue}
   const t=(min-x)/v,u=(max-x)/v
   lo=Math.max(lo,Math.min(t,u));hi=Math.min(hi,Math.max(t,u))
   if(lo>=hi)return null
 }
 return [lo,hi]
}
const results=[],count={bodyRadius,headroom,lines:roads.length,legs:0,sweeps:0,trees:posts.length-fixtures.length,fixtures:fixtures.length,walls:low.length,stops:stops.length}
for(const [id,{w,ps,sourceId}]of roads.entries()){
 for(let i=2;i<ps.length;i+=2){
  const x=ps[i-2],z=ps[i-1],dx=ps[i]-x,dz=ps[i+1]-z,l2=dx*dx+dz*dz,L=Math.sqrt(l2)
  count.legs++
  const split=divided({id,x,z,dx:dx/L})
  for(const off of split?[-(w/2+4.18)/2,(w/2+4.18)/2]:[0]){
   count.sweeps++
   const a=x+dz/L*off,b=z-dx/L*off
   const left=Math.min(a,a+dx),right=Math.max(a,a+dx),top=Math.min(b,b+dz),bottom=Math.max(b,b+dz)
   const hit=(kind,ox,oz,gap)=>results.push({sourceId,id,leg:i/2,lane:+off.toFixed(2),kind,x:+ox.toFixed(2),z:+oz.toFixed(2),gap:+gap.toFixed(3)})
   for(const o of posts){
     if(o.x<left-1.3||o.x>right+1.3||o.z<top-1.3||o.z>bottom+1.3)continue
     const u=Math.max(0,Math.min(1,((o.x-a)*dx+(o.z-b)*dz)/l2))
     const gap=Math.hypot(o.x-a-dx*u,o.z-b-dz*u)-o.r
     if(gap<0)hit(o.kind,o.x,o.z,gap)
   }
   for(const o of low){
     if(o.a>right+.59||o.b<left-.59||o.l>bottom+.59||o.r<top-.59)continue
     const cross=segment(a,b,dx,dz,o)
     if(cross)hit('wall',a+dx*cross[0],b+dz*cross[0],(cross[0]-cross[1])*L)
   }
  }
 }
}
for(const s of stops){
 for(const o of posts)if(Math.hypot(o.x-s.x,o.z-s.z)<o.r)results.push({stop:s.id,post:o})
 for(const o of low)if(s.x>o.a-bodyRadius&&s.x<o.b+bodyRadius&&s.z>o.l-bodyRadius&&s.z<o.r+bodyRadius)results.push({stop:s.id,wall:o})
}
console.log(count,results.length,'intersections')
for(const t of results.slice(0,25))console.log(JSON.stringify(t))
fs.writeFileSync('qa/real-core/after/continuous.json',JSON.stringify({count,results},null,2))
process.exitCode=Number(results.length>0)

