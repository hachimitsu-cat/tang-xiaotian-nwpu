// Static relief under proxy trees and buildings beyond the last directional
// cascade. RG stores the day pair, BA the low-angle evening pair. Coordinates
// use the same X/Z extent as the lane and canopy atlas.
export function bakeShadows({trees,walls}){
 const w=1280,h=2560
 const canvas=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const out=canvas(),tmp=canvas(),soft=canvas()
 const dest=out.getContext('2d'),data=dest.createImageData(w,h)
 const g=tmp.getContext('2d'),b=soft.getContext('2d',{willReadFrequently:true})
 g.setTransform(w/1536,0,0,h/3072,-240*w/1536,0)
 function copy(i,blur){
   b.clearRect(0,0,w,h);b.filter='blur('+blur+'px)';b.drawImage(tmp,0,0)
   let channel=b.getImageData(0,0,w,h).data
   // Use an opaque alpha pedestal so premultiplied PNG processing cannot
   // discard the projected masks where there are no sunset tree shadows.
   for(let j=0;j<channel.length;j+=4)data.data[j+i]=i<3?channel[j+3]:96+channel[j+3]*159/255
   g.clearRect(240,0,1536,3072)
 }
 function hull(points){
   points.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
   function side(){
     const edge=[]
     for(let p of points){
       while(edge.length>1){
          const [v,u]=edge.slice(-2)
          if((u[0]-v[0])*(p[1]-v[1])>(u[1]-v[1])*(p[0]-v[0]))break
          edge.pop()
       }
       edge.push(p)
     }
     edge.pop();return edge
   }
   const first=side();points.reverse()
   return first.concat(side())
 }
 for(let phase=0;phase<2;phase++){
   const x=phase?.97/.213:-.96/1.22,z=phase?-.269/.213:-1.14/1.22
   g.fillStyle='#fff'
   for(const s of walls){
     if(s.grade||s.h<3.7||s.lo>14||(s.b-s.a)*(s.r-s.l)<5.5)continue
     const pts=[]
     for(const a of [s.a,s.b])for(const b of [s.l,s.r])for(const h of [Math.max(0,s.lo),s.h])pts.push([a+h*x,b+h*z])
     g.beginPath()
     for(const p of hull(pts))g.lineTo(...p)
     g.closePath();g.fill()
   }
   copy(phase*2,phase?2.75:.77)
   const angle=Math.atan2(z,x),length=Math.hypot(x,z)
   for(const t of trees){
     if(t.h<2.2)continue
     const r=t.h*(t.style===3?.231:t.style===4?.408:.344)
     const h=t.h*.655
     const span=Math.hypot(r,t.h*.272*length)
     const a=t.x+x*h,b=t.z+z*h
     g.globalAlpha=.55
     g.beginPath();g.ellipse(a,b,span,r,angle,0,Math.PI*2);g.fill()
     g.globalAlpha=.43
     for(let j=0;j<5;j++){
       const u=j*1.25664+Math.sin(t.x),m=Math.cos(u)*span*.55,n=Math.sin(u)*r*.55
       g.beginPath()
       g.ellipse(a+Math.cos(angle)*m-Math.sin(angle)*n,b+Math.sin(angle)*m+Math.cos(angle)*n,span*.587,r*.568,angle,0,Math.PI*2)
       g.fill()
     }
     g.globalAlpha=.38;g.lineWidth=Math.max(.18,r*.137)
     g.strokeStyle='#fff';g.beginPath();g.moveTo(t.x,t.z);g.lineTo(a,b);g.stroke()
   }
   g.globalAlpha=1
   copy(phase*2+1,phase?1.21:.76)
 }
 dest.putImageData(data,0,0)
 return out.toDataURL().split(',')[1]
}
