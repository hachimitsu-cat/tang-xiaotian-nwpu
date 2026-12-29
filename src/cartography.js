// Draw the public game map from the same plan and assembled ground-level walls
// used by movement. This keeps open courts, arcades and linked wings legible.
import {roads,water,grounds} from './plan.js'
import {apronEdge,exhibits,roundEdges,plane,planePoint} from './airfield.js'
import {divided} from './circulation.js'
export function siteMap(canvas,walls,trees){
 const g=canvas.getContext('2d'),{width,height}=canvas
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#95b9a1';g.fillRect(0,0,width,height)
 g.translate(-240,0);g.lineJoin='round';g.lineCap='round'
 const line=(p,c,w=0)=>{
   g.beginPath()
   for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
   if(!w){g.closePath();g.fillStyle=c;g.fill()}
   else {g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 }
 const rect=(x,z,w,h,c)=>{g.fillStyle=c;g.fillRect(x-w*.5,z-h*.5,w,h)}
 const ring=(x,z,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fill()}
 const outline=[328,136,1697,135,1632,2112,1021,3010,316,3010,328,136]
 line(outline,'#73977e',8);line(outline,'#c7ddaa')
 for(const {x,z,h}of trees)if(h>=6)ring(x,z,Math.min(8.6,h*.41),'#74ab7988')
 for(const p of water){line(p,'#e9edc9',7);line(p,'#5fb9cf')}
 line(apronEdge.flat(),'#faf6e2')
 for(const p of exhibits)line(roundEdges(p).flat(),'#a0c57e')
 for(const {x,z,w,d,k} of grounds){
    g.save();g.translate(x,z)
    if(k===0){
     for(const [e,c]of [[0,'#ce7855'],[4,'#f9b985'],[7,'#d57856'],[15,'#79b577']]){
        g.beginPath();g.roundRect(-w*.5+e,-d*.5+e,w-2*e,d-2*e,w/2);g.fillStyle=c;g.fill()
     }
    }else{
     rect(0,0,w,d,k===1?'#69ad73':'#75a6ac')
     const cols=Math.max(1,Math.floor(w/32)),rows=Math.max(1,Math.floor(d/55))
     if(k>1)for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)rect((i+.5)*w/cols-w/2,(j+.5)*d/rows-d/2,w/cols-4,d/rows-4,k===2?'#cb8369':'#6689a0')
    }
    if(k<2){
     g.strokeStyle='#d1edbf';g.lineWidth=1.2;g.strokeRect(-w/2+20,-(d-w+30)/2,w-40,d-w+30)
     line([-w/2+20,0,w/2-20,0],'#c6e5bf',1.3)
    }
    g.restore()
 }
 rect(1400,1220,214,68,'#afd288');rect(1518,1220,109,70,'#e7dfc7')
 rect(1522,1220,78,58,'#54b3cc')
 for(const {ps,w}of roads)if(w>=9)line(ps,'#b3b5a4',w+5.5)
 for(const {ps,w}of roads)line(ps,w>=9?'#fffaf1':'#faf1d7',w+1.8)
 for(const [id,{ps,w}] of roads.entries())for(let i=2;i<ps.length;i+=2){
    const dx=ps[i]-ps[i-2]
    if(w>=20&&divided({id,x:ps[i-2],z:ps[i-1],dx})){
      const d=ps[i+1]-ps[i-1],q=Math.min(.46,15/Math.hypot(dx,d))
      line([ps[i-2]+dx*q,ps[i-1]+d*q,ps[i]-dx*q,ps[i+1]-d*q],'#84b580',7)
    }
 }
 ring(1015.45,670,7,'#689358')
 // Rasterise roofs independently of the outdated planning rectangles.
 // Overhead walkways are lighter than occupied ground-floor rooms.
 const arch=walls.filter(b=>b.h>=4.4&&(b.b-b.a)*(b.r-b.l)>6&&!(b.z>2460&&b.z<2656&&b.x>1060))
 for(const wall of arch){
    let {a,b,l,r}=wall;rect((a+b)/2+2,(l+r)/2+3,b-a+2,r-l+2,'#7e9688')
 }
 for(const wall of arch.sort((a,b)=>b.lo-a.lo)){
    const {a,b,l,r,lo,x,z}=wall
    const fill=lo>3?'#e1d0aa':z<669||x<670&&z<2200?'#ebb68c':x>1430&&z<650?'#afc0da':z<1420&&x>965&&x<1252?'#dc9164':'#ecba77'
    rect((a+b)/2,(l+r)/2,b-a+.68,r-l+.68,fill)
 }
 // Only art of static museum models, no external basemap or satellite pixels.
 const drawPlane=(fn,tint)=>{
   const points=[[0,33],[4,26],[4,8],[36,-10],[36,-15],[4,-6],[2,-22],[12,-30],[12,-34],[0,-31]]
   line([...points,...points.slice(1,-1).reverse().map(([a,b])=>[-a,b])].flatMap(([a,b])=>fn(a,b)),tint)
 }
 drawPlane(planePoint,'#264965')
 for(let [x,z,t,k]of [[1105,2522,.498,.75],[1096,2578,-1.018,.49],[1071,2525,.66,.28],[1145,2581,-3,.27],[1158,2576,-3,.2],[1172,2581,-3,.28],[1187,2582,-3,.28],[1118,2628,2.4,.24],[1129,2615,2.4,.24],[1140,2601,2.4,.21]]){
    drawPlane((a,b)=>[x+k*(a*Math.cos(t)+b*Math.sin(t)),z+k*(b*Math.cos(t)-a*Math.sin(t))],'#fffaf0')
 }
 ring(1138,2518,6,'#6b8064')
 rect(548.4,1157,24,50,'#59bfd6')
 rect(1601,1220,9,100,'#d68059')
 rect(1018,154,28,6,'#d68059')
 ring(1511,1220,7,'#896343')
 g.setTransform(1,0,0,1,0,0)
}
