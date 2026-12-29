// East entrance. Plan fitted to the public north-south street (OSM way
// 177231771), both gate passages and the September 2025 east-facing apron.
// The temporary display and visitor vehicles in the photo are not permanent
// fixtures. All strip widths, rail spacing and slab divisions are estimates.
import * as T from 'three'
import {eastX,eastWidth,eastStart,eastEnd} from './street-axis.js'
const half=eastWidth*.5,lo=eastStart-1220,hi=eastEnd-1220
const road=(u,v,y=.034)=>[eastX(v+1220)+u,y,1220+v]
export function eastElevation(a,stroke){
  const axis=[eastX(eastStart),eastStart,eastX(eastEnd),eastEnd]
  // The granite apron abuts a flush pedestrian shoulder at both portals.
  a.fillStyle='rgb(82,0,0)'
  a.beginPath()
  for(const [x,z]of [[1608,1156],[eastX(1156)-half,1156],[eastX(1284)-half,1284],[1608,1284]])a.lineTo(x,z)
  a.closePath();a.fill()
  stroke(a,axis,eastWidth+5.76,'rgb(128,0,0)')
  stroke(a,axis,eastWidth,'rgb(34,0,0)')
}
export function eastWear(b,stroke){
 for(let u of [-9.6,-3.2,3.2,9.6]){
   for(let t of [-1.22,1.22]){
     const path=[eastX(eastStart)+u+t,eastStart,eastX(eastEnd)+u+t,eastEnd]
     stroke(b,path,2.8,'#002000');stroke(b,path,.96,'#004400')
   }
 }
 for(let u of [-half,half])stroke(b,[eastX(eastStart)+u,eastStart,eastX(eastEnd)+u,eastEnd],2.36,'#000076')
}
export function eastRoad(ground,paint){
 const yellow=new T.Color('#e3aa44'),white=new T.Color('#ecece6'),edge=new T.Color('#b8b3a8')
 const street=(a,b,c,d,id=4,col=white,y=.049,batch=paint)=>batch.quad(road(a,c,y),road(a,d,y),road(b,d,y),road(b,c,y),id,col)
 // Faceted joints follow the surveyed direction. There is no paved rectangle
 // extending through the field beyond the entrance.
 for(let j=lo;j<hi;j+=78){
    let end=Math.min(hi,j+78)
    street(-half,half,j,end,0,white,.034,ground)
    for(let dir of [-1,1]){
       street(dir*half,dir*(half+2.88),j,end,1,white,.128,ground)
       street(dir*(half-.2),dir*(half+.01),j,end,2,edge,.141,ground)
       ground.quad(road(dir*(half-.2),j),road(dir*(half-.2),j,.14),road(dir*(half-.2),end,.14),road(dir*(half-.2),end),2,edge,j,end)
    }
 }
 const apron=(x,z,h=.082)=>[x,h,1220+z]
 const granite=(a,b,c,d,id=1,col=white,h=.082,batch=ground)=>batch.quad(apron(a,c,h),apron(a,d,h),apron(b,d,h),apron(b,c,h),id,col)
 ground.quad(apron(1608,-64),apron(1608,64),road(-half-2.84,64,.082),road(-half-2.84,-64,.082),1,white)
 // Four long granite courses interrupt the grid at the driveways.
 for(const k of [-1,1]){
    for(const v of [23.6,45.6])paint.quad(apron(1609,k*(v-.382),.094),apron(1609,k*(v+.382),.094),road(-half-2.94,k*(v+.382),.094),road(-half-2.94,k*(v-.382),.094),9,new T.Color('#837e79'))
    for(let j=0;j<5;j++){
       const d=38.2+4.66*j
       granite(1615.3,1622.08,k*d-.064,k*d+.064,4,white,.105,paint)
    }
    granite(1621.93,1622.09,k*38.2,k*56.8,4,white,.103,paint)
    for(let i=0;i<19;i++){
       const v=69.5+1.252*i
       street(-13.16,13.16,k*v,k*(v+.613),4,white,.053)
    }
 }
 // Use a clipped pair of diagonal families rather than a repeating decal.
 // This preserves a thin border right through the bend in the road.
 const left=-half+.68,right=4.06,north=-56,south=56
 for(let i of [left,right])street(i-.111,i+.111,north,south,4,yellow,.0558)
 for(let v of [north,south])street(left,right,v-.111,v+.111,4,yellow,.0558)
 for(let dir of [-1,1])for(let j=-20;j<=20;j++){
    const origin=j*3.694,low=Math.max(left,dir>0?north-origin:origin-south),high=Math.min(right,dir>0?south-origin:origin-north)
    if(high-low<.168)continue
    const h=dir>0?.0502:.053,width=.132
    const line=(q,offset)=>road(q,origin+q*dir+offset,h)
    paint.quad(line(low,-width),line(low,width),line(high,width),line(high,-width),4,yellow)
 }
 for(let i=lo+8;i<hi-7;i+=12.64){
    if(Math.abs(i+522)<29||Math.abs(Math.abs(i)-80)<19)continue
    for(let u of [-8.42,7.33])if(Math.abs(i)>65||u>0)street(u-.112,u+.112,i,i+4.46)
 }
 for(let [a,b]of [[lo,-550],[-491,-98],[98,hi]]){
    for(let u of [-.178,.178])street(u-.082,u+.082,a,b,4,yellow)
    for(let u of [-half+.63,half-.63])street(u-.107,u+.107,a,b)
 }
 for(let j of [-33.,-7.9,28.33]){
    street(-4.8,-3.52,j-.639,j+.639,6,edge,.0642)
 }
}

