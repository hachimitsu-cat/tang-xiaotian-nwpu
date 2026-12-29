// Render the actual game model straight into a multi-resolution Windows icon.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {makeTang} from './tang.js'
 const s=new T.Scene(), cam=new T.OrthographicCamera(-1.195,1.195,1.195,-1.195,.05,15)
 const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
 r.setSize(768,768)
 const {model,helmet}=makeTang();helmet.visible=false;s.add(model)
 cam.position.set(.94,3.38,5.1);cam.lookAt(0,3.04,0)
 s.add(new T.HemisphereLight(0xfffaff,0xbacaf5,2.08))
 for(const [x,y,z,c,p] of [[-4,6,6,0xffecd5,2.23],[1,4,-5,0xb7eeff,4.2],[4,1,2,0xffffff,.74]]){
  const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);s.add(l)
 }
 r.render(s,cam)
 const b=document.createElement('canvas');b.width=b.height=768
 const c=b.getContext('2d'),g=c.createLinearGradient(50,0,590,750)
 c.beginPath();c.roundRect(10,10,748,748,170);c.clip()
 g.addColorStop(0,'#143665');g.addColorStop(.73,'#287fa3');g.addColorStop(1,'#93e4e2')
 c.fillStyle=g;c.fillRect(0,0,768,768)
 c.strokeStyle='#d7f4ff88';c.lineWidth=6;c.beginPath();c.ellipse(361,379,444,143,-.61,0,Math.PI*2);c.stroke()
 c.fillStyle='#ffedb6';c.beginPath();c.arc(664,99,28,0,Math.PI*2);c.fill()
 c.drawImage(r.domElement,0,0)
 window.icons=[16,24,32,48,64,128,256].map(n=>{
 const t=document.createElement('canvas');t.width=t.height=n;const a=t.getContext('2d')
 a.imageSmoothingQuality='high';a.drawImage(b,0,0,n,n);return [n,t.toDataURL().split(',')[1]]
 })
`,resolveDir:'src'},write:false,bundle:true})
const app=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await app.newPage()
 await page.addScriptTag({content:outputFiles[0].text})
 const frames=await page.evaluate(()=>window.icons)
 const header=Buffer.alloc(6+16*frames.length),buf=[header]
 header.writeUInt16LE(1,2);header.writeUInt16LE(frames.length,4)
 let offset=header.length
 for(const [i,[n,src]] of frames.entries()){
 const data=Buffer.from(src,'base64'),p=6+16*i
 header[p]=header[p+1]=n%256;header.writeUInt16LE(1,p+4);header.writeUInt16LE(32,p+6)
 header.writeUInt32LE(data.length,p+8);header.writeUInt32LE(offset,p+12);offset+=data.length;buf.push(data)
 }
 writeFileSync('desktop/tang.ico',Buffer.concat(buf));writeFileSync('desktop/tang.png',buf.at(-1))
}finally{await app.close()}
