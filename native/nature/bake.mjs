// Offline conversion only. The native game uses the baked geometry buffers and textures.
// Run from the source directory with node native/nature/bake.mjs.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {basename} from 'node:path'
const modules={
 'world.js':'ground,paint',
 'lakes.js':'mapDepth,makeRipples,lotuses',
 'trees.js':'bark,template,foliage',
 'verge.js':'shape,mapCover'
}
function convert(){
 const blob=b=>{
    const bytes=new Uint8Array(b.buffer,b.byteOffset,b.byteLength)
    let raw=''
    for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
    return btoa(raw)
 }
 const out=[],images={}
 function pack(g){
   if(!g){out.push(blob(new Int32Array([0,0])));return}
   const n=g.attributes.position.count
   const colors=new Float32Array(4*n).fill(1)
   if(g.attributes.color)for(let i=0;i<n;i++)for(let j=0;j<3;j++){
     const c=g.attributes.color.array[i*3+j]
     colors[4*i+j]=Math.min(1,Math.pow(c,.4545))
   }
   const idx=Int32Array.from(g.index?g.index.array:Array.from({length:n},(_,i)=>i))
   for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]]
   const uv=g.attributes.uv?.array.slice()||new Float32Array(n*2)
   for(let i=1;i<uv.length;i+=2)uv[i]=1-uv[i]
   for(const a of [new Int32Array([n,idx.length]),g.attributes.position.array,g.attributes.normal.array,uv,colors,idx])out.push(blob(a))
 }
 function canvas(w,h=w){
   const c=document.createElement('canvas');c.width=w;c.height=h;return c
 }
 function pixels(src){
   const {width:w,height:h,data}=src.image
   const c=canvas(w,h)
   c.getContext('2d').putImageData(new ImageData(Uint8ClampedArray.from(data),w,h),0,0)
   return c
 }
 function image(tag,c,w=c.width,h=c.height){
   const r=canvas(w,h),ctx=r.getContext('2d');ctx.imageSmoothingQuality='high'
   ctx.drawImage(c,0,0,w,h);images[tag]=r.toDataURL().split(',')[1]
 }
 image('bark',bark().image)
 const far=canvas(1536),f=far.getContext('2d');f.imageSmoothingQuality='high'
 let k=0
 for(let i=0;i<5;i++){
    const tile=foliage(i);image('twig'+i,tile,512,512)
    for(let j=0;j<(i===0?3:1);j++,k++){
      const tree=template(i,j,tile)
      pack(tree.wood);pack(tree.crown);pack(tree.tips)
      for(let u=0;u<2;u++){
        const b=k+8*u
        f.drawImage(tree.sprite.image,512*u,0,512,1024,(b%4)*384+3,Math.floor(b/4)*384+3,378,378)
      }
    }
 }
 image('grove',far)
 for(const g of ['grass','sward','cover','bloom','reed'])pack(shape(g))
 paint(false)
 const mask=mapCover(ground,[])
 const banks=[]
 for(let i=0;i<mask.length;i++){
    if(mask[i]===1)banks.push(i)
 }
 out.push(blob(new Int32Array([banks.length])),blob(Int32Array.from(banks)))
 const c=canvas(1536,3072),ctx=c.getContext('2d')
 const pic=ctx.createImageData(c.width,c.height)
 for(let i=0;i<mask.length;i++){
    pic.data[4*i]=mask[i];pic.data[4*i+3]=255
 }
 ctx.putImageData(pic,0,0);image('groundmap',c)
 image('ripples',pixels(makeRipples()))
 const map=mapDepth()
 image('depth',map.texture.image,768,1792)
 const flowers=[]
 lotuses({add(o){flowers.push(o)}},map.depth)
 for(const o of flowers){
   const col=Float32Array.from(o.instanceColor.array,x=>Math.pow(x,.455))
   out.push(blob(new Int32Array([o.count])),blob(o.instanceMatrix.array),blob(col))
 }
 return {out,images,bankCount:banks.length}
}
const source=Object.entries(modules).map(([f,names])=>"import {"+names+"} from './"+f+"'").join('\n')+'\nwindow.convert='+convert.toString()
const result=await build({stdin:{contents:source,resolveDir:process.cwd()+'/src'},bundle:true,loader:{'.jpg':'dataurl'},minify:false,write:false,
 plugins:[{name:'editor',setup(b){
 b.onLoad({filter:/\.(?:js)$/},arg=>{
   const names=modules[basename(arg.path)]
   if(!names)return
   return {contents:readFileSync(arg.path,'utf8')+'\nexport {'+names+'}'}
 })
 }}]})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.log(e))
 await page.addScriptTag({content:result.outputFiles[0].text})
 const {out,images,bankCount}=await page.evaluate(()=>window.convert())
 const bin=Buffer.concat(out.map(b=>Buffer.from(b,'base64')))
 writeFileSync('native/nature/trees.bin',bin)
 for(const [tag,b] of Object.entries(images))writeFileSync('native/nature/'+tag+'.png',Buffer.from(b,'base64'))
 console.log('Geometry',bin.length,'bytes;',bankCount,'bank cells;',Object.keys(images))
}finally{await browser.close()}
