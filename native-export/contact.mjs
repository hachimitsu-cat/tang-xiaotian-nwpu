// Top-down baked ambient attenuation for walls, tree pits, and colonnades.
import {bakeShadows} from './shadows.mjs'
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync} from 'node:fs'
const {trees,walls}=JSON.parse(readFileSync('native/data/info.json'))
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await browser.newPage()
 const data=await p.evaluate(({trees,walls})=>{
   const c=document.createElement('canvas');c.width=2048;c.height=4096
   const g=c.getContext('2d')
   g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)
   g.scale(4/3,4/3);g.translate(-240,0)
   for(const t of trees){
     const r=Math.min(9.5,t.h*.37)
     if(r<.5)continue
     const fill=g.createRadialGradient(t.x,t.z,0,t.x,t.z,r)
     fill.addColorStop(0,'#07150fd0');fill.addColorStop(.12,'#0a17126b');fill.addColorStop(.54,'#0a171227');fill.addColorStop(1,'#10170c00')
     g.fillStyle=fill;g.fillRect(t.x-r,t.z-r,r*2,r*2)
   }
   for(const w of walls){
     if(w.lo>5||w.h<1)continue
     const r=Math.min(5.2,.38+Math.sqrt(w.h)*.81),dx=w.b-w.a,dz=w.r-w.l
     for(let i=6;i>=1;i--){
        const d=r*(i/6)**1.7
        g.beginPath();g.roundRect(w.a-d,w.l-d,dx+2*d,dz+2*d,d)
        g.fillStyle=w.lo>0?'#201f220c':'#201f2219';g.fill()
     }
   }
   const contact=c.toDataURL('image/jpeg',.92).split(',')[1]
   // Each texel stores the height of a facade and the upper / lower bounds
   // of a crown. The glass shader uses these for off-screen silhouettes.
   const n=768,h=1536,mask=document.createElement('canvas')
   mask.width=n;mask.height=h
   const ctx=mask.getContext('2d'),pixel=ctx.createImageData(n,h),rgba=pixel.data
   for(let i=3;i<rgba.length;i+=4)rgba[i]=255
   for(const w of walls){
     if(w.h<4.65||w.lo>12||(w.r-w.l)*(w.b-w.a)<8)continue
     const top=Math.round(w.h*2.8)
     for(let j=Math.max(0,Math.floor(w.l*.5));j<Math.min(h,w.r*.5);j++)
     for(let i=Math.max(0,Math.floor((w.a-240)*.5));i<Math.min(n,(w.b-240)*.5);i++){
        const k=(i+n*j)*4
        rgba[k]=Math.max(rgba[k],top)
     }
   }
   for(const t of trees){
     if(t.h<4.5)continue
     const x=(t.x-240)*.5-.5,z=t.z*.5-.5,r=t.h*.201
     for(let j=Math.max(0,Math.ceil(z-r));j<Math.min(h,z+r);j++)
     for(let i=Math.max(0,Math.ceil(x-r));i<Math.min(n,x+r);i++){
        const d=Math.hypot(i-x,j-z)/r
        if(d>=1)continue
        const k=(i+n*j)*4,halfHeight=(t.style===3?1-d:Math.sqrt(1-d*d))*.337
        const top=t.h*(.67+halfHeight)*2.8
        if(rgba[k+1]<top){rgba[k+1]=top;rgba[k+2]=t.h*(.67-halfHeight)*2.8}
     }
   }
   ctx.putImageData(pixel,0,0)
   return [contact,mask.toDataURL().split(',')[1]]
 },{trees,walls})
 const shade=await p.evaluate(bakeShadows,{trees,walls})
 writeFileSync('native/data/shadows.png',Buffer.from(shade,'base64'))
 writeFileSync('native/data/contact.jpg',Buffer.from(data[0],'base64'))
 writeFileSync('native/data/skyline.png',Buffer.from(data[1],'base64'))
}finally{await browser.close()}
